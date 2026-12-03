package org.merchivra.erp.config;

import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;

import static org.junit.jupiter.api.Assertions.*;

class ProductionCredentialConfigurationTest {
    private AnnotationConfigApplicationContext context(String[] profiles,
            Map<String, Object> properties, AtomicBoolean created) {
        var ctx = new AnnotationConfigApplicationContext();
        var env = ctx.getEnvironment();
        env.getPropertySources().remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
        env.getPropertySources().remove(StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);
        env.setActiveProfiles(profiles);
        env.getPropertySources().addFirst(new MapPropertySource("synthetic", properties));
        ctx.register(ProductionCredentialConfiguration.class);
        ctx.registerBean("ordinarySingleton", Object.class, () -> {
            created.set(true);
            return new Object();
        });
        return ctx;
    }

    private void rejects(Map<String, Object> properties, String expected) {
        var created = new AtomicBoolean();
        try (var ctx = context(new String[]{"prod"}, properties, created)) {
            var ex = assertThrows(RuntimeException.class, ctx::refresh);
            assertTrue(ex.getMessage().contains(expected), ex::getMessage);
            assertFalse(ex.getMessage().contains("synthetic-secret-marker"));
            assertFalse(created.get(), "Guard must fail before ordinary singleton creation");
        }
    }

    @Test void missingEmptyWhitespaceAndUnresolvedDbPasswordsFailBeforeSingletons() {
        rejects(Map.of(), "spring.datasource.password");
        for (String password : new String[]{"", "   ", "${MISSING_DB_PASSWORD}"}) {
            rejects(Map.of("spring.datasource.password", password), "spring.datasource.password");
        }
        rejects(Map.of("spring.datasource.password", "synthetic-secret-marker",
            "spring.datasource.hikari.password", ""), "spring.datasource.hikari.password");
    }

    @Test void redisFeaturesIndividuallyRequireNonblankPassword() {
        for (String flag : new String[]{"merchivra.redis.sessions-enabled",
            "merchivra.spapi.rate-limit.enabled", "management.health.redis.enabled"}) {
            rejects(Map.of("spring.datasource.password", "synthetic-secret-marker",
                flag, "true"), "spring.data.redis.password");
            rejects(Map.of("spring.datasource.password", "synthetic-secret-marker",
                flag, "true", "spring.data.redis.password", "  "), "spring.data.redis.password");
        }
        rejects(Map.of("spring.datasource.password", "synthetic-secret-marker",
            "merchivra.redis.sessions-enabled", "true",
            "spring.data.redis.password", "synthetic-redis",
            "spring.data.redis.url", "redis://:synthetic-secret-marker@localhost:6379"),
            "spring.data.redis.url");
    }

    @Test void validProdAndDisabledRedisOrDevelopmentNeedNoExtraCredentials() {
        for (Map<String, Object> properties : java.util.List.<Map<String, Object>>of(
            Map.of("spring.datasource.password", "synthetic-db"),
            Map.of("spring.datasource.password", "synthetic-db",
                "merchivra.redis.sessions-enabled", "true",
                "spring.data.redis.password", "synthetic-redis"))) {
            var created = new AtomicBoolean();
            try (var ctx = context(new String[]{"prod"}, properties, created)) {
                assertDoesNotThrow(ctx::refresh);
                assertTrue(created.get());
            }
        }
        for (String profile : new String[]{"dev", "test"}) {
            var created = new AtomicBoolean();
            try (var ctx = context(new String[]{profile}, Map.of(), created)) {
                assertDoesNotThrow(ctx::refresh);
                assertTrue(created.get());
            }
        }
    }

    @Test void prodCannotInheritDevOrTestProfile() {
        for (String profile : new String[]{"dev", "test"}) {
            var created = new AtomicBoolean();
            try (var ctx = context(new String[]{"prod", profile},
                    Map.of("spring.datasource.password", "synthetic-db"), created)) {
                var ex = assertThrows(RuntimeException.class, ctx::refresh);
                assertTrue(ex.getMessage().contains("prod must not be combined"));
                assertFalse(created.get());
            }
        }
    }
}
