package org.merchivra.erp.security;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

/** The same transaction is used by the web and by the isolated operator CLI. */
@Service
public final class LocalPasswordService {
    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final PasswordEncoder encoder;

    public LocalPasswordService(JdbcTemplate jdbc, TransactionTemplate tx, PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.tx = tx;
        this.encoder = encoder;
    }

    record RecoveryTarget(UUID userId, String login, long version) {}
    private record Credential(UUID userId, String login, String hash, long version) {}

    private static final String ACTIVE_OWNER = """
        AND EXISTS (
          SELECT 1 FROM membership m JOIN role_binding rb
            ON rb.tenant_id=m.tenant_id AND rb.user_id=m.user_id
          JOIN tenant t ON t.id=m.tenant_id
          WHERE m.user_id=u.id AND m.status='ACTIVE' AND t.status='ACTIVE'
            AND rb.role_code='OWNER' AND rb.seller_account_id IS NULL
        )
        """;

    RecoveryTarget recoveryTarget(String login) {
        if (login == null || !login.matches("[A-Za-z0-9._-]{3,64}")) throw invalid();
        return jdbc.query("""
            SELECT u.id, c.login_name, c.credential_version
            FROM local_credential c JOIN app_user u ON u.id=c.user_id
            WHERE c.login_name=? AND u.status='ACTIVE'
            """ + ACTIVE_OWNER, (rs, row) -> new RecoveryTarget(
                rs.getObject("id", UUID.class), rs.getString("login_name"),
                rs.getLong("credential_version")), login)
            .stream().findFirst().orElseThrow(LocalPasswordService::invalid);
    }

    void changeOwn(UUID userId, long expectedVersion, String currentPassword, String newPassword) {
        validateNew(newPassword);
        if (currentPassword == null || currentPassword.isEmpty() || currentPassword.length() > 128)
            throw invalid();
        tx.executeWithoutResult(transaction -> {
            Credential row = locked(userId, false);
            if (row.version() != expectedVersion) throw stale();
            if (!matches(currentPassword, row.hash()) || matches(newPassword, row.hash())) throw invalid();
            write(row, newPassword, "SELF_CHANGE");
        });
    }

    void recover(RecoveryTarget target, String newPassword) {
        validateNew(newPassword);
        tx.executeWithoutResult(transaction -> {
            Credential row = locked(target.userId(), true);
            if (row.version() != target.version() || !row.login().equals(target.login())) throw stale();
            if (matches(newPassword, row.hash())) throw invalid();
            write(row, newPassword, "LOCAL_RECOVERY");
        });
    }

    private Credential locked(UUID id, boolean ownerOnly) {
        return jdbc.query("""
            SELECT u.id, c.login_name, c.password_hash, c.credential_version
            FROM local_credential c JOIN app_user u ON u.id=c.user_id
            WHERE c.user_id=? AND u.status='ACTIVE'
            """ + (ownerOnly ? ACTIVE_OWNER : "") + " FOR UPDATE OF c, u",
            (rs, row) -> new Credential(rs.getObject("id", UUID.class),
                rs.getString("login_name"), rs.getString("password_hash"),
                rs.getLong("credential_version")), id)
            .stream().findFirst().orElseThrow(LocalPasswordService::invalid);
    }

    private boolean matches(String raw, String hash) {
        try { return encoder.matches(raw, hash); }
        catch (IllegalArgumentException invalid) { throw invalid(); }
    }

    private void write(Credential old, String password, String action) {
        long next = Math.addExact(old.version(), 1);
        int updated = jdbc.update("""
            UPDATE local_credential SET password_hash=?, credential_version=?
            WHERE user_id=? AND credential_version=?
            """, encoder.encode(password), next, old.userId(), old.version());
        if (updated != 1) throw stale();
        int audited = jdbc.update("""
            INSERT INTO local_password_audit(target_user_id, credential_version, action)
            VALUES (?,?,?)
            """, old.userId(), next, action);
        if (audited != 1) throw new IllegalStateException("Password audit was not recorded");
    }

    private static void validateNew(String password) {
        if (!LocalPasswordPolicy.isValid(password)) throw invalid();
    }

    private static ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid account or password");
    }
    private static ResponseStatusException stale() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Credential changed; sign in again");
    }
}
