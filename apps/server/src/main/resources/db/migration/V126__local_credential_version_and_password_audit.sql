-- SEC-PASSWORD-01: PostgreSQL is the shared revocation authority.
-- Old serialized sessions without a captured version fail closed after upgrade.
ALTER TABLE local_credential ADD COLUMN credential_version BIGINT NOT NULL DEFAULT 1
    CHECK (credential_version >= 1);

-- Global identity audit, not a tenant-owned business event.
-- Retain historical UUID even if the identity is later removed; no secret, hash,
-- login name, IP or session token is recorded. CLI is not an authenticated user.
CREATE TABLE local_password_audit (
    target_user_id UUID NOT NULL,
    credential_version BIGINT NOT NULL CHECK (credential_version > 1),
    action VARCHAR(32) NOT NULL CHECK (action IN ('SELF_CHANGE','LOCAL_RECOVERY')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (target_user_id, credential_version)
);
