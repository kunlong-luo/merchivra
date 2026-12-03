package org.merchivra.erp.security;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CredentialVersionFilterTest {
    final TenantAccessService access = mock(TenantAccessService.class);
    final CredentialVersionFilter guard = new CredentialVersionFilter(access);
    final FilterChain chain = mock(FilterChain.class);

    @AfterEach void clear() { SecurityContextHolder.clearContext(); }

    @Test void outdatedVersionInvalidatesSessionAndNeverInvokesApplication() throws Exception {
        var principal = new LocalCredentialPrincipal(UUID.randomUUID().toString(), "synthetic", 1);
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal, null, principal.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(auth);
        var request = new MockHttpServletRequest();
        var session = (org.springframework.mock.web.MockHttpSession)request.getSession();
        var response = new MockHttpServletResponse();
        when(access.isCurrentCredential(auth)).thenReturn(false);
        guard.doFilter(request,response,chain);
        assertEquals(401,response.getStatus());
        assertTrue(session.isInvalid());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verifyNoInteractions(chain);
    }

    @Test void currentVersionPassesButDatabaseFailureDoesNot() throws Exception {
        var principal = new LocalCredentialPrincipal(UUID.randomUUID().toString(),"synthetic",2);
        var auth = UsernamePasswordAuthenticationToken.authenticated(principal,null,principal.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(auth);
        var req = new MockHttpServletRequest();
        var res = new MockHttpServletResponse();
        when(access.isCurrentCredential(auth)).thenReturn(true).thenThrow(new IllegalStateException("database unavailable"));
        guard.doFilter(req,res,chain);
        verify(chain).doFilter(req,res);
        assertThrows(IllegalStateException.class,()->guard.doFilter(req,res,chain));
        verifyNoMoreInteractions(chain);
    }

    @Test void oldSerializedPrincipalWithoutVersionIsRejectedByRealChecker() {
        var jdbc = mock(org.springframework.jdbc.core.JdbcTemplate.class);
        var tenants = new TenantAccessService(jdbc);
        var legacy = User.withUsername(UUID.randomUUID().toString()).password("synthetic").roles("USER").build();
        var auth = UsernamePasswordAuthenticationToken.authenticated(legacy,null,legacy.getAuthorities());
        assertFalse(tenants.isCurrentCredential(auth));
        verifyNoInteractions(jdbc);
    }

    @Test void credentialVersionSurvivesPasswordErasureAndSerialization() throws Exception {
        var p = new LocalCredentialPrincipal(UUID.randomUUID().toString(),"synthetic",7);
        p.eraseCredentials();
        var bytes = new java.io.ByteArrayOutputStream();
        try (var out = new java.io.ObjectOutputStream(bytes)) { out.writeObject(p); }
        try (var in = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray()))) {
            var restored = (LocalCredentialPrincipal)in.readObject();
            assertEquals(7,restored.credentialVersion());
            assertNull(restored.getPassword());
        }
    }
}
