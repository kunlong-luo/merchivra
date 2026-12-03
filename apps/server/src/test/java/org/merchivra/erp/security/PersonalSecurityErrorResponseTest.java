package org.merchivra.erp.security;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

/** Scoped error mapping must not trigger an ERROR dispatch or serialize details. */
class PersonalSecurityErrorResponseTest {
    private final PersonalSecurityController controller = new PersonalSecurityController(
        mock(LocalPasswordService.class), mock(TenantAccessService.class));

    @Test void expectedRejectionsPreserveStatusAndSuppressBody() {
        for (HttpStatus status : new HttpStatus[]{HttpStatus.BAD_REQUEST,
                HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN, HttpStatus.CONFLICT}) {
            var response = controller.rejected(new ResponseStatusException(status));
            assertEquals(status, response.getStatusCode());
            assertEquals("no-store", response.getHeaders().getCacheControl());
            assertNull(response.getBody());
        }
    }

    @Test void databaseFailureIsNotMisreportedAsAuthenticationFailure() {
        var response = controller.databaseFailure(new DataIntegrityViolationException("synthetic failure"));
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals("no-store", response.getHeaders().getCacheControl());
        assertNull(response.getBody());
    }
}
