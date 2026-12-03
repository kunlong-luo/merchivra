package org.merchivra.erp.config;

import java.io.IOException;
import java.util.Map;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.annotation.Configuration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.MutablePropertySources;
import org.springframework.core.env.PropertySourcesPropertyResolver;
import org.springframework.core.io.ClassPathResource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocalConnectionConfigTest {
    private PropertySourcesPropertyResolver resolver(Map<String, Object> overrides) throws IOException {
        var sources = new MutablePropertySources();
        sources.addFirst(new MapPropertySource("syntheticOverrides", overrides));
        for (var source : new YamlPropertySourceLoader().load("application", new ClassPathResource("application.yml"))) {
            sources.addLast(source);
        }
        return new PropertySourcesPropertyResolver(sources);
    }

    @Test
    void devProfileUsesSharedLoopbackAndNonConflictingPort() throws IOException {
        var sources = new MutablePropertySources();
        var loader = new YamlPropertySourceLoader();
        for (var source : loader.load("dev", new ClassPathResource("application-dev.yml"))) {
            sources.addLast(source);
        }
        for (var source : loader.load("base", new ClassPathResource("application.yml"))) {
            sources.addLast(source);
        }
        sources.addFirst(new MapPropertySource("devSecrets", Map.of("DB_PASSWORD", "synthetic-dev-db", "REDIS_PASSWORD", "synthetic-dev-redis")));
        var config = new PropertySourcesPropertyResolver(sources);
        assertEquals("jdbc:postgresql://127.0.0.1:5432/merchivra", config.getProperty("spring.datasource.url"));
        assertEquals("merchivra", config.getProperty("spring.datasource.username"));
        assertEquals("synthetic-dev-db", config.getProperty("spring.datasource.password"));
        assertEquals("127.0.0.1", config.getProperty("spring.data.redis.host"));
        assertEquals("6379", config.getProperty("spring.data.redis.port"));
        assertEquals("synthetic-dev-redis", config.getProperty("spring.data.redis.password"));
        assertEquals("127.0.0.1", config.getProperty("server.address"));
        assertEquals("8081", config.getProperty("server.port"));
        assertEquals("false", config.getProperty("merchivra.redis.sessions-enabled"));
        assertEquals("false", config.getProperty("merchivra.spapi.rate-limit.enabled"));
        assertEquals("false", config.getProperty("merchivra.spapi.oauth.enabled"));
    }

    @Test
    void baseConfigurationHasNoImplicitBusinessConnectionOrTestCredentials() throws IOException {
        var config = resolver(Map.of());
        assertEquals("jdbc:postgresql://127.0.0.1:1/merchivra_test", config.getProperty("spring.datasource.url"));
        assertEquals("1", config.getProperty("spring.data.redis.port"));
        assertEquals("", config.getProperty("spring.datasource.password"));
        assertEquals("", config.getProperty("spring.data.redis.password"));
        assertEquals("127.0.0.1", config.getProperty("server.address"));
        assertEquals("", config.getProperty("merchivra.bootstrap.username"));
        assertEquals("", config.getProperty("merchivra.bootstrap.password"));
        assertEquals("Merchivra", config.getProperty("merchivra.bootstrap.tenant-name"));
    }

    @Test
    void commonLoggingDefaultsRemainConsoleOnlyWithBoundedOptionalFiles() throws IOException {
        var config = resolver(Map.of());
        assertEquals("INFO", config.getProperty("logging.level.root"));
        assertEquals("INFO", config.getProperty("logging.level.org.merchivra.erp"));
        assertEquals("INFO", config.getProperty("logging.level.org.springframework.security"));
        assertEquals("WARN", config.getProperty("logging.level.org.springframework.jdbc.core.StatementCreatorUtils"));
        assertEquals("OFF", config.getProperty("logging.level.org.apache.http.wire"));
        assertEquals("OFF", config.getProperty("logging.level.org.apache.hc.client5.http.wire"));
        assertEquals("10MB", config.getProperty("logging.logback.rollingpolicy.max-file-size"));
        assertEquals("7", config.getProperty("logging.logback.rollingpolicy.max-history"));
        assertEquals("100MB", config.getProperty("logging.logback.rollingpolicy.total-size-cap"));
        org.junit.jupiter.api.Assertions.assertNull(config.getProperty("logging.file.name"));
        org.junit.jupiter.api.Assertions.assertNull(config.getProperty("logging.file.path"));
        assertTrue(config.getProperty("logging.pattern.console").contains("Asia/Shanghai"));
        assertTrue(config.getProperty("logging.pattern.console").contains("%ex"));
        assertTrue(config.getProperty("logging.pattern.console").contains("%clr(%5p)"));
        assertEquals("ALWAYS", config.getProperty("spring.output.ansi.enabled"));
        org.junit.jupiter.api.Assertions.assertFalse(config.getProperty("logging.pattern.file").contains("%clr"));
    }

    @Test
    void fullJdbcUrlOverridesSplitInputs() throws IOException {
        var config = resolver(Map.of("DB_URL", "jdbc:postgresql://127.0.0.1:5544/isolated",
                "DB_HOST", "unused", "DB_PORT", "1234", "DB_NAME", "unused",
                "DB_PASSWORD", "synthetic-only", "SERVER_PORT", "8081"));
        assertEquals("jdbc:postgresql://127.0.0.1:5544/isolated", config.getProperty("spring.datasource.url"));
        assertEquals("synthetic-only", config.getProperty("spring.datasource.password"));
        assertEquals("8081", config.getProperty("server.port"));
    }

    @Test
    void conciseNamesResolveWithoutLegacyPlaceholderAliases() throws IOException {
        var config = resolver(Map.of(
                "REDIS_HOST", "shared-redis",
                "BOOTSTRAP_USERNAME", "local-admin",
                "EVIDENCE_AV_REQUIRED", "true",
                "EVIDENCE_AV_HOST", "clamd.internal",
                "EVIDENCE_AV_PORT", "3311",
                "SPAPI_OAUTH_ENABLED", "true",
                "OPS_SCAN_INTERVAL_MS", "12345"));
        assertEquals("shared-redis", config.getProperty("spring.data.redis.host"));
        assertEquals("local-admin", config.getProperty("merchivra.bootstrap.username"));
        assertEquals("true", config.getProperty("merchivra.evidence.av-required"));
        assertEquals("clamd.internal", config.getProperty("merchivra.evidence.av-host"));
        assertEquals("3311", config.getProperty("merchivra.evidence.av-port"));
        assertEquals("true", config.getProperty("merchivra.spapi.oauth.enabled"));
        assertEquals("12345", config.getProperty("merchivra.operations.scan-interval-ms"));
    }

    @Test
    void yamlContainsNoLegacyEnvironmentPlaceholders() throws IOException {
        for (String resource : new String[]{"application.yml", "application-dev.yml", "application-test.yml", "application-prod.yml"}) {
            try (var in = new ClassPathResource(resource).getInputStream()) {
                String yaml = new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                org.junit.jupiter.api.Assertions.assertFalse(yaml.contains("MERCHIVRA_"));
                org.junit.jupiter.api.Assertions.assertFalse(yaml.contains("${LOCAL_"));
                org.junit.jupiter.api.Assertions.assertFalse(yaml.contains("${R1_"));
            }
        }
    }

    @Test
    void existingComposeInputsAndFailClosedFeatureDefaultsArePreserved() throws IOException {
        var config = resolver(Map.of("DB_HOST", "postgres", "DB_PORT", "5432", "DB_NAME", "merchivra",
                "DB_PASSWORD", "synthetic-compose-password", "REDIS_PASSWORD", "",
                "SERVER_ADDRESS", "0.0.0.0", "BOOTSTRAP_USERNAME", "", "BOOTSTRAP_PASSWORD", ""));
        assertEquals("jdbc:postgresql://postgres:5432/merchivra", config.getProperty("spring.datasource.url"));
        assertEquals("merchivra", config.getProperty("spring.datasource.username"));
        assertEquals("synthetic-compose-password", config.getProperty("spring.datasource.password"));
        assertEquals("", config.getProperty("spring.data.redis.password"));
        assertEquals("8080", config.getProperty("server.port"));
        assertEquals("0.0.0.0", config.getProperty("server.address"));
        assertEquals("", config.getProperty("merchivra.bootstrap.username"));
        assertEquals("", config.getProperty("merchivra.bootstrap.password"));
        assertEquals("true", config.getProperty("spring.flyway.validate-on-migrate"));
        assertEquals("false", config.getProperty("merchivra.spapi.enabled"));
        assertEquals("false", config.getProperty("merchivra.spapi.oauth.enabled"));
    }
    // Minimal Spring context exercises real ConfigData profile selection without a DB or network.
    @Configuration(proxyBeanMethods = false)
    static class ConfigOnly {}

    private SpringApplication configApp() {
        var app = new SpringApplication(ConfigOnly.class);
        // The fixture must not inherit developer or full-CI profile/secret overrides.
        var env = new org.springframework.core.env.StandardEnvironment();
        env.getPropertySources().remove(org.springframework.core.env.StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
        env.getPropertySources().remove(org.springframework.core.env.StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);
        app.setEnvironment(env);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setBannerMode(Banner.Mode.OFF);
        app.setLogStartupInfo(false);
        app.setRegisterShutdownHook(false);
        return app;
    }

    @Test
    void realConsoleEncoderColorsDevButNotTestOrProd() {
        // Run the actual Boot logging initialization, without auto-configured DB/network.
        for (String profile : new String[]{"dev", "test", "prod"}) {
            try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                    "--spring.profiles.active=" + profile,
                    "--DB_PASSWORD=synthetic-db", "--REDIS_PASSWORD=synthetic-redis")) {
                boolean colored = profile.equals("dev");
                assertEquals(colored ? "ALWAYS" : "NEVER",
                        ctx.getEnvironment().getProperty("spring.output.ansi.enabled"));
                var logContext = (ch.qos.logback.classic.LoggerContext)
                        org.slf4j.LoggerFactory.getILoggerFactory();
                var logger = logContext.getLogger(org.slf4j.Logger.ROOT_LOGGER_NAME);
                var appender = (ch.qos.logback.core.OutputStreamAppender<ch.qos.logback.classic.spi.ILoggingEvent>)
                        logger.getAppender("CONSOLE");
                org.junit.jupiter.api.Assertions.assertNotNull(appender);
                for (var level : java.util.List.of(ch.qos.logback.classic.Level.INFO,
                        ch.qos.logback.classic.Level.WARN, ch.qos.logback.classic.Level.ERROR)) {
                    var event = new ch.qos.logback.classic.spi.LoggingEvent(
                            getClass().getName(), logger, level, "synthetic-color-probe", null, null);
                    String encoded = new String(appender.getEncoder().encode(event),
                            java.nio.charset.StandardCharsets.UTF_8);
                    assertTrue(encoded.contains("synthetic-color-probe"));
                    assertTrue(encoded.contains(level.toString()));
                    assertEquals(colored, encoded.contains("\u001b["), profile + " " + level);
                }
            }
        }
    }

    @Test
    void activeDevLoadsWithoutPrivateFileOrWorkingDirectory(@TempDir Path module) {
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--user.dir=" + module.resolve("absent"),
                "--DB_PASSWORD=synthetic-existing-db", "--REDIS_PASSWORD=synthetic-redis")) {
            var env = ctx.getEnvironment();
            assertTrue(java.util.Arrays.asList(env.getActiveProfiles()).contains("dev"));
            assertEquals("jdbc:postgresql://127.0.0.1:5432/merchivra", env.getProperty("spring.datasource.url"));
            assertEquals("merchivra", env.getProperty("spring.datasource.username"));
            assertEquals("synthetic-existing-db", env.getProperty("spring.datasource.password"));
            assertEquals("6379", env.getProperty("spring.data.redis.port"));
            assertEquals("0", env.getProperty("spring.data.redis.database"));
            assertEquals("synthetic-redis", env.getProperty("spring.data.redis.password"));
            assertTrue(env.getProperty("merchivra.bootstrap.password").length() >= 16);
            assertEquals("admin", env.getProperty("merchivra.bootstrap.username"));
            assertEquals("8081", env.getProperty("server.port"));
            assertEquals("true", env.getProperty("management.health.redis.enabled"));
            assertEquals("true", env.getProperty("merchivra.spapi.sandbox"));
            assertEquals("MOCK", env.getProperty("merchivra.orders-sync.mode"));
            org.junit.jupiter.api.Assertions.assertFalse(new ClassPathResource("application-r1.yml").exists());
            org.junit.jupiter.api.Assertions.assertFalse(new ClassPathResource("application-local.yml").exists());
            for (String gate : new String[]{"merchivra.demo.enabled", "merchivra.redis.sessions-enabled", "merchivra.team.enabled",
                    "merchivra.spapi.rate-limit.enabled", "merchivra.spapi.private.enabled",
                    "merchivra.spapi.enabled", "merchivra.spapi.oauth.enabled",
                    "merchivra.spapi.allow-writes", "merchivra.spapi.private-import.enabled",
                    "merchivra.spapi.verification.enabled", "merchivra.orders-sync.enabled",
                    "merchivra.catalog-sync.enabled", "merchivra.finances-sync.enabled",
                    "merchivra.spapi.reports.enabled", "merchivra.spapi.reports.scheduler-enabled",
                    "merchivra.spapi.orders-role-review.enabled", "merchivra.spapi.finances-role-review.enabled",
                    "merchivra.orders-sync.live-approved", "merchivra.orders-sync.scheduler-enabled",
                    "merchivra.catalog-sync.scheduler-enabled", "merchivra.finances-sync.scheduler-enabled",
                    "merchivra.operations.scheduler-enabled", "merchivra.finance.profit-report.scheduler-enabled"}) {
                assertEquals("false", env.getProperty(gate), gate);
            }
        }
    }

    @Test
    void explicitProfilesOverrideActiveDev(@TempDir Path module) {
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--spring.profiles.active=dev", "--user.dir=" + module,
                "--DB_PASSWORD=synthetic-dev-only", "--REDIS_PASSWORD=synthetic-dev-redis")) {
            var env = ctx.getEnvironment();
            assertEquals("merchivra", env.getProperty("spring.datasource.username"));
            assertEquals("synthetic-dev-only", env.getProperty("spring.datasource.password"));
            assertEquals("synthetic-dev-redis", env.getProperty("spring.data.redis.password"));
            assertEquals("6379", env.getProperty("spring.data.redis.port"));
            assertEquals("0", env.getProperty("spring.data.redis.database"));
        }
        for (String profile : new String[]{"test", "prod"}) {
            try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                    "--spring.profiles.active=" + profile, "--DB_HOST=postgres",
                    "--DB_PASSWORD=synthetic-container", "--TEST_DB_URL=jdbc:postgresql://postgres:5432/merchivra", "--DB_NAME=merchivra", "--DB_PORT=5432", "--REDIS_PASSWORD=synthetic-redis")) {
                var env = ctx.getEnvironment();
                assertEquals("jdbc:postgresql://postgres:5432/merchivra", env.getProperty("spring.datasource.url"));
                assertEquals("synthetic-container", env.getProperty("spring.datasource.password"));
                assertEquals("8080", env.getProperty("server.port"));
            }
        }
    }

    @Test
    void testProfileDefaultsCannotTargetExistingBusinessDatabase() {
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--spring.profiles.active=test", "--DB_URL=jdbc:postgresql://127.0.0.1:5432/merchivra",
                "--DB_HOST=127.0.0.1", "--DB_PORT=5432", "--REDIS_PORT=6379")) {
            var env = ctx.getEnvironment();
            assertEquals("jdbc:postgresql://127.0.0.1:1/merchivra_test", env.getProperty("spring.datasource.url"));
            assertEquals("merchivra_test", env.getProperty("spring.datasource.username"));
            assertEquals("synthetic-test-only", env.getProperty("spring.datasource.password"));
            assertEquals("admin", env.getProperty("merchivra.bootstrap.username"));
            assertTrue(env.getProperty("merchivra.bootstrap.password").length() >= 16);
            assertEquals("1", env.getProperty("spring.data.redis.port"));
            assertEquals("false", env.getProperty("merchivra.spapi.enabled"));
        }
    }

    @Test
    void prodProfileKeepsSafetyDefaults() {
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--spring.profiles.active=prod", "--DB_PASSWORD=synthetic-db", "--REDIS_PASSWORD=synthetic-redis")) {
            var env = ctx.getEnvironment();
            assertEquals("true", env.getProperty("server.servlet.session.cookie.secure"));
            assertEquals("true", env.getProperty("merchivra.evidence.av-required"));
            assertEquals("false", env.getProperty("merchivra.demo.enabled"));
            assertEquals("false", env.getProperty("merchivra.spapi.enabled"));
            assertEquals("false", env.getProperty("merchivra.spapi.oauth.enabled"));
            assertEquals("false", env.getProperty("merchivra.spapi.allow-writes"));
            assertEquals("", env.getProperty("merchivra.bootstrap.password"));
        }
    }

    @Test
    void devUsesRedisPasswordAndAllowsReservedDatabaseOverride() {
        for (String profile : new String[]{"dev"}) {
            try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                    "--spring.profiles.active=" + profile,
                    "--DB_PASSWORD=synthetic-db",
                    "--REDIS_PASSWORD=synthetic-shared",
                    "--REDIS_DATABASE=4")) {
                var env = ctx.getEnvironment();
                assertEquals("6379", env.getProperty("spring.data.redis.port"));
                assertEquals("4", env.getProperty("spring.data.redis.database"));
                assertEquals("jdbc:postgresql://127.0.0.1:5432/merchivra", env.getProperty("spring.datasource.url"));
                assertEquals("merchivra", env.getProperty("spring.datasource.username"));
                assertEquals("synthetic-db", env.getProperty("spring.datasource.password"));
                assertEquals("synthetic-shared", env.getProperty("spring.data.redis.password"));
                assertEquals("false", env.getProperty("merchivra.redis.sessions-enabled"));
                assertEquals("false", env.getProperty("merchivra.spapi.rate-limit.enabled"));
            }
        }
    }

    @Test
    void devIgnoresRetiredLocalAndR1Variables() {
        for (String profile : new String[]{"dev"}) {
            try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                    "--spring.profiles.active=" + profile,
                    "--LOCAL_DB_PASSWORD=synthetic-retired-local-db",
                    "--LOCAL_REDIS_PASSWORD=synthetic-retired-redis",
                    "--LOCAL_REDIS_DATABASE=4", "--LOCAL_BOOTSTRAP_USERNAME=retired-user",
                    "--LOCAL_BOOTSTRAP_PASSWORD=synthetic-retired-bootstrap",
                    "--R1_DB_PASSWORD=synthetic-retired-db")) {
                var env = ctx.getEnvironment();
                assertEquals("jdbc:postgresql://127.0.0.1:5432/merchivra", env.getProperty("spring.datasource.url"));
                assertEquals("merchivra", env.getProperty("spring.datasource.username"));
                assertEquals("merchivra", env.getProperty("spring.datasource.password"));
                assertTrue(!env.getProperty("spring.data.redis.password").isBlank());
                assertEquals("0", env.getProperty("spring.data.redis.database"));
                assertEquals("admin", env.getProperty("merchivra.bootstrap.username"));
                assertTrue(env.getProperty("merchivra.bootstrap.password").length() >= 16);
                assertEquals("false", env.getProperty("merchivra.demo.enabled"));
                assertEquals("false", env.getProperty("merchivra.spapi.enabled"));
                assertEquals("false", env.getProperty("merchivra.spapi.oauth.enabled"));
            }
        }
    }

    @Test
    void explicitExternalYamlCanSupplyExistingPrivateSecrets(@TempDir Path module) throws IOException {
        var file = module.resolve("dev.yml");
        Files.writeString(file, """
                spring:
                  datasource:
                    password: synthetic-external-db
                  data:
                    redis:
                      password: synthetic-external-redis
                """);
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--spring.profiles.active=dev", "--spring.config.additional-location=" + file.toUri())) {
            var env = ctx.getEnvironment();
            assertEquals("synthetic-external-db", env.getProperty("spring.datasource.password"));
            assertEquals("synthetic-external-redis", env.getProperty("spring.data.redis.password"));
            assertEquals("merchivra", env.getProperty("spring.datasource.username"));
        }
    }

    @Test
    void devUsesConfiguredDefaultsAndProdRequiresExplicitSecrets() throws IOException {
        var loader = new YamlPropertySourceLoader();
        for (String profile : new String[]{"dev", "prod"}) {
            var sources = new MutablePropertySources();
            for (var source : loader.load(profile, new ClassPathResource("application-" + profile + ".yml"))) {
                sources.addLast(source);
            }
            for (var source : loader.load("base", new ClassPathResource("application.yml"))) {
                sources.addLast(source);
            }
            var config = new PropertySourcesPropertyResolver(sources);
            if (profile.equals("dev")) {
                assertEquals("merchivra", config.getProperty("spring.datasource.password"));
                assertTrue(!config.getProperty("spring.data.redis.password").isBlank());
            } else {
                assertThrows(IllegalArgumentException.class, () -> config.getProperty("spring.datasource.password"));
                assertThrows(IllegalArgumentException.class, () -> config.getProperty("spring.data.redis.password"));
            }
        }
    }
    @Test
    void composeShortTimingInputsBindWithoutEnablingSchedulers() {
        for (String profile : new String[]{"dev", "test", "prod"}) {
            try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                    "--spring.profiles.active=" + profile,
                    "--DB_PASSWORD=synthetic-db", "--REDIS_PASSWORD=synthetic-redis",
                    "--OPS_SCAN_INTERVAL_MS=123456", "--OPS_LOW_STOCK_THRESHOLD=7",
                    "--CATALOG_SYNC_SCHEDULER_MS=22000", "--FINANCES_SYNC_SCHEDULER_MS=45000")) {
                var env = ctx.getEnvironment();
                assertEquals("123456", env.getProperty("merchivra.operations.scan-interval-ms"));
                assertEquals("7", env.getProperty("merchivra.operations.low-stock-threshold"));
                assertEquals("22000", env.getProperty("merchivra.catalog-sync.scheduler-ms"));
                assertEquals("45000", env.getProperty("merchivra.finances-sync.scheduler-ms"));
                for (String gate : new String[]{"merchivra.operations.scheduler-enabled",
                        "merchivra.catalog-sync.enabled", "merchivra.catalog-sync.scheduler-enabled",
                        "merchivra.finances-sync.enabled", "merchivra.finances-sync.scheduler-enabled",
                        "merchivra.spapi.enabled", "merchivra.spapi.oauth.enabled"}) {
                    assertEquals("false", env.getProperty(gate), gate);
                }
            }
        }
    }

    @Test
    void ordinaryShortVariablesCannotOverrideSharedDevFixedProfileValues() {
        try (var ctx = configApp().run("--spring.config.location=classpath:/application.yml",
                "--spring.profiles.active=dev", "--DEMO_ENABLED=true", "--TEAM_ENABLED=true",
                "--REDIS_SESSIONS_ENABLED=true", "--SPAPI_RATE_LIMIT_ENABLED=true",
                "--SPAPI_ENABLED=true", "--SPAPI_OAUTH_ENABLED=true", "--SPAPI_SANDBOX=false",
                "--SPAPI_ALLOW_WRITES=true", "--ORDERS_SYNC_ENABLED=true", "--ORDERS_SYNC_MODE=LIVE",
                "--ORDERS_SYNC_LIVE_APPROVED=true", "--ORDERS_SYNC_SCHEDULER_ENABLED=true",
                "--OPS_SCHEDULER_ENABLED=true", "--CATALOG_SYNC_ENABLED=true",
                "--CATALOG_SYNC_SCHEDULER_ENABLED=true", "--FINANCES_SYNC_ENABLED=true",
                "--FINANCES_SYNC_SCHEDULER_ENABLED=true", "--BOOTSTRAP_TENANT_NAME=ignored")) {
            var env = ctx.getEnvironment();
            for (String gate : new String[]{"merchivra.demo.enabled", "merchivra.team.enabled",
                    "merchivra.redis.sessions-enabled", "merchivra.spapi.rate-limit.enabled",
                    "merchivra.spapi.enabled", "merchivra.spapi.oauth.enabled", "merchivra.spapi.allow-writes",
                    "merchivra.orders-sync.enabled", "merchivra.orders-sync.live-approved",
                    "merchivra.orders-sync.scheduler-enabled", "merchivra.operations.scheduler-enabled",
                    "merchivra.catalog-sync.enabled", "merchivra.catalog-sync.scheduler-enabled",
                    "merchivra.finances-sync.enabled", "merchivra.finances-sync.scheduler-enabled"}) {
                assertEquals("false", env.getProperty(gate), gate);
            }
            assertEquals("true", env.getProperty("merchivra.spapi.sandbox"));
            assertEquals("MOCK", env.getProperty("merchivra.orders-sync.mode"));
            assertEquals("Merchivra", env.getProperty("merchivra.bootstrap.tenant-name"));
        }
    }

}
