package org.merchivra.erp.config;

import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;

/** Validate effective prod inputs before ordinary beans, pools or migrations initialize. */
@Configuration(proxyBeanMethods = false)
@Profile("prod")
public class ProductionCredentialConfiguration {
    @Bean
    static BeanFactoryPostProcessor productionCredentialGuard(Environment environment) {
        return beanFactory -> {
            if (environment.matchesProfiles("dev | test")) {
                throw new IllegalStateException("prod must not be combined with dev or test");
            }
            Binder binder = Binder.get(environment);
            requireSecret(binder, environment, "spring.datasource.password");
            // Hikari-specific binding can override the common datasource password.
            if (configured(binder, environment, "spring.datasource.hikari.password") != null) {
                requireSecret(binder, environment, "spring.datasource.hikari.password");
            }
            boolean redisNeeded = enabled(binder, "merchivra.redis.sessions-enabled")
                | enabled(binder, "merchivra.spapi.rate-limit.enabled")
                | enabled(binder, "management.health.redis.enabled");
            if (redisNeeded) {
                // Redis URL overrides the standalone host/password contract.
                // Do not permit URL credentials (or an ignored separate password).
                String url = configured(binder, environment, "spring.data.redis.url");
                if (url != null && !url.isBlank()) {
                    throw new IllegalStateException(
                        "prod Redis requires standalone host/port/password, not spring.data.redis.url");
                }
                requireSecret(binder, environment, "spring.data.redis.password");
            }
        };
    }

    private static boolean enabled(Binder binder, String key) {
        try {
            return binder.bind(key, Boolean.class).orElse(false);
        } catch (RuntimeException ex) {
            // Never attach a binding exception that could include configured values.
            throw new IllegalStateException("Invalid prod boolean property: " + key);
        }
    }

    private static String configured(Binder binder, Environment environment, String key) {
        try {
            String value = binder.bind(key, String.class).orElse(null);
            return value == null ? null : environment.resolveRequiredPlaceholders(value);
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Missing or invalid prod property: " + key);
        }
    }

    private static void requireSecret(Binder binder, Environment environment, String key) {
        String value = configured(binder, environment, key);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Nonblank prod credential required: " + key);
        }
    }
}
