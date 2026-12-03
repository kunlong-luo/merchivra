package org.merchivra.erp.security;

import java.util.List;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

/** Serializable Spring Security principal; User erases the checked hash after authentication. */
final class LocalCredentialPrincipal extends User {
    private static final long serialVersionUID = 1L;
    private final long credentialVersion;

    LocalCredentialPrincipal(String userId, String hash, long credentialVersion) {
        super(userId, hash, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        this.credentialVersion = credentialVersion;
    }

    long credentialVersion() { return credentialVersion; }
}
