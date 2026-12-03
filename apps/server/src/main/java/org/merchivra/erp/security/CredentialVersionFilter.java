package org.merchivra.erp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/** PostgreSQL is the revocation authority for both local and Redis sessions.
 * Never downgrade to a local session or cache a successful version check.
 */
final class CredentialVersionFilter extends OncePerRequestFilter {
    private final TenantAccessService tenants;

    CredentialVersionFilter(TenantAccessService tenants) { this.tenants = tenants; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
        FilterChain chain) throws IOException, ServletException {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)
            && !tenants.isCurrentCredential(auth)) {
            reject(request, response);
            return;
        }
        // Database / session store exceptions must not fall through to the application.
        chain.doFilter(request, response);
    }

    static void reject(HttpServletRequest request, HttpServletResponse response) throws IOException {
        invalidate(request);
        response.setHeader("Cache-Control", "no-store");
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    }

    static void invalidate(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        var session = request.getSession(false);
        if (session != null) session.invalidate();
    }
}
