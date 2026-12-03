package org.merchivra.erp.security;

import java.io.Console;
import java.util.Arrays;
import java.util.regex.Pattern;
import org.springframework.boot.context.config.ConfigDataEnvironmentPostProcessor;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.bind.Bindable;
import org.springframework.core.env.SimpleCommandLinePropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

/** Operator-only JAR mode. No application context, web server, Flyway, runners,
 * Redis clients, scheduled jobs, or Amazon SDK are constructed.
 */
public final class PasswordRecoveryCommand {
    private static final Pattern SIMPLE_POSTGRES = Pattern.compile(
        "jdbc:postgresql://[A-Za-z0-9.\\-]+:[0-9]{1,5}/([A-Za-z0-9_\\-]+)");

    private PasswordRecoveryCommand() {}

    public static int run(String[] args) {
        Console console = System.console();
        if (console == null || !console.isTerminal()) {
            System.err.println("Password recovery requires an interactive terminal (TTY).");
            return 2;
        }
        // Do not accept passwords or arbitrary property overrides on the command line.
        String[] config = Arrays.copyOfRange(args, 1, args.length);
        if (Arrays.stream(config).anyMatch(arg -> !(arg.matches("--spring\\.profiles\\.active=(dev|test|prod)")
            || arg.startsWith("--spring.config.additional-location=")))) {
            console.printf("Unsupported recovery option. Use the deployment's private configuration.%n");
            return 2;
        }
        char[] first = null;
        char[] second = null;
        try {
            // This is a separate process, not the running application's logger.
            // Suppress all library logging, including potential JDBC bind diagnostics.
            if (org.slf4j.LoggerFactory.getILoggerFactory() instanceof ch.qos.logback.classic.LoggerContext logs) {
                for (var logger : logs.getLoggerList()) logger.setLevel(ch.qos.logback.classic.Level.OFF);
                logs.getLogger(org.slf4j.Logger.ROOT_LOGGER_NAME).setLevel(ch.qos.logback.classic.Level.OFF);
            }
            // Native Boot ConfigData resolution, without creating any application beans.
            var environment = new StandardEnvironment();
            // ConfigData alone does not run Boot's JSON environment postprocessor.
            // Refuse rather than silently ignore a potential datasource override.
            if (environment.getProperty("spring.application.json") != null)
                throw new IllegalArgumentException("Unsupported JSON configuration override");
            if (config.length > 0)
                environment.getPropertySources().addFirst(new SimpleCommandLinePropertySource(config));
            ConfigDataEnvironmentPostProcessor.applyTo(environment);
            String[] profiles = environment.getActiveProfiles();
            if (profiles.length != 1 || !java.util.Set.of("dev", "test", "prod").contains(profiles[0]))
                throw new IllegalArgumentException("Exactly one deployment profile is required");
            // Do not silently connect to a different database than the web application.
            var binder = Binder.get(environment);
            for (String key : new String[]{"jdbc-url","username","password","data-source-class-name",
                "data-source-jndi","schema","catalog","connection-init-sql"}) {
                if (binder.bind("spring.datasource.hikari." + key, String.class).isBound())
                    throw new IllegalArgumentException("Unsupported datasource override");
            }
            if (binder.bind("spring.datasource.hikari.data-source-properties",
                    Bindable.mapOf(String.class, String.class)).isBound()
                || binder.bind("spring.datasource.jndi-name", String.class).isBound()
                || binder.bind("spring.datasource.type", String.class).isBound()
                || !"org.postgresql.Driver".equals(binder.bind("spring.datasource.driver-class-name", String.class)
                    .orElse("org.postgresql.Driver")))
                throw new IllegalArgumentException("Unsupported datasource override");
            String url = environment.getRequiredProperty("spring.datasource.url");
            String role = environment.getRequiredProperty("spring.datasource.username");
            String dbPassword = environment.getRequiredProperty("spring.datasource.password");
            var parsed = SIMPLE_POSTGRES.matcher(url);
            if (!parsed.matches() || !role.matches("[A-Za-z0-9_.-]+") || ("prod".equals(profiles[0]) && dbPassword.isBlank()))
                throw new IllegalArgumentException("Unsupported or incomplete datasource");
            String expectedDb = parsed.group(1);
            var ds = new DriverManagerDataSource(url, role, dbPassword);
            var jdbc = new JdbcTemplate(ds);
            var tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
            var passwords = new LocalPasswordService(jdbc, tx, new BCryptPasswordEncoder(12));
            record Target(String database, String role, String address, int port, String schema) {}
            java.util.function.Supplier<Target> actualTarget = () -> jdbc.queryForObject("""
                SELECT current_database(), current_user, host(inet_server_addr()),
                    inet_server_port(), current_schema()
                """, (rs, row) -> new Target(rs.getString(1), rs.getString(2), rs.getString(3),
                    rs.getInt(4), rs.getString(5)));
            Target actual = actualTarget.get();
            if (actual == null || !expectedDb.equals(actual.database()) || !role.equals(actual.role())
                || !"public".equals(actual.schema()) || actual.address() == null)
                throw new IllegalStateException("Unexpected database identity");
            console.printf("Profile: %s%nDatabase: %s%nRole: %s%nServer: %s:%d%n",
                profiles[0], actual.database(), actual.role(), actual.address(), actual.port());
            if (!actual.database().equals(console.readLine("Type the database name to continue: "))) return 1;
            String login = console.readLine("Existing active OWNER login: ");
            var target = passwords.recoveryTarget(login);
            console.printf("Existing account: %s%n", target.login());
            first = console.readPassword("New password (16+ characters, maximum 72 UTF-8 bytes): ");
            second = console.readPassword("Confirm new password: ");
            if (first == null || second == null || !Arrays.equals(first, second)
                || !LocalPasswordPolicy.isValid(new String(first))) {
                console.printf("Password mismatch or invalid password.%n");
                return 1;
            }
            if (!"YES".equals(console.readLine("Invalidate all old sessions and reset this account? Type YES [default no]: ")))
                return 1;
            String replacement = new String(first);
            tx.executeWithoutResult(transaction -> {
                if (!actual.equals(actualTarget.get())) throw new IllegalStateException("Database target changed");
                passwords.recover(target, replacement);
            });
            console.printf("Password reset committed. Sign in again with the new password.%n");
            return 0;
        } catch (RuntimeException failure) {
            // Never print exception messages, URLs, credentials, SQL parameters or hashes.
            console.printf("Password recovery refused or failed. Verify the deployment database, schema, account and password policy.%n");
            return 1;
        } finally {
            if (first != null) Arrays.fill(first, '\0');
            if (second != null) Arrays.fill(second, '\0');
        }
    }
}
