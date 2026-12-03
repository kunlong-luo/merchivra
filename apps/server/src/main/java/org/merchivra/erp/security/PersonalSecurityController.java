package org.merchivra.erp.security;

import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.dao.DataAccessException;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public final class PersonalSecurityController {
    private final LocalPasswordService passwords;
    private final TenantAccessService tenants;

    public PersonalSecurityController(LocalPasswordService passwords, TenantAccessService tenants) {
        this.passwords = passwords;
        this.tenants = tenants;
    }

    // Deliberately no target user/tenant identifier in the request contract.
    public record PasswordChange(String currentPassword, String newPassword) {
        @Override public String toString() { return "PasswordChange[REDACTED]"; }
    }

    // Direct response preserves API status without a secondary Servlet ERROR dispatch.
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Void> rejected(ResponseStatusException failure) {
        return ResponseEntity.status(failure.getStatusCode()).cacheControl(CacheControl.noStore()).build();
    }

    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<Void> databaseFailure(DataAccessException failure) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .cacheControl(CacheControl.noStore()).build();
    }

    @io.swagger.v3.oas.annotations.Operation(operationId = "changePersonalPassword")
    @PostMapping("/api/v1/auth/password")
    public ResponseEntity<Void> changePassword(Authentication authentication,
        HttpServletRequest request, @RequestBody PasswordChange body) {
        if (authentication == null ||
            !(authentication.getPrincipal() instanceof LocalCredentialPrincipal principal))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        UUID user = tenants.authenticatedUser(authentication);
        tenants.currentReadTenant(authentication, request);
        passwords.changeOwn(user, principal.credentialVersion(), body.currentPassword(), body.newPassword());
        // DB commit has succeeded. Even if Redis invalidation fails, the old
        // version cannot authorize another request. No distributed atomicity claim.
        CredentialVersionFilter.invalidate(request);
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
