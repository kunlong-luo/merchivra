package org.merchivra.erp.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class LocalPasswordPolicyTest {
    @Test
    void enforcesMinimumAndExactBcryptByteBoundary() {
        assertFalse(LocalPasswordPolicy.isValid("a".repeat(15)));
        assertTrue(LocalPasswordPolicy.isValid("a".repeat(16)));
        assertTrue(LocalPasswordPolicy.isValid("a".repeat(72)));
        assertFalse(LocalPasswordPolicy.isValid("a".repeat(73)));
        assertTrue(LocalPasswordPolicy.isValid("密".repeat(24)));
        assertFalse(LocalPasswordPolicy.isValid("密".repeat(25)));
        assertFalse(LocalPasswordPolicy.isValid("🔒".repeat(15)));
        assertTrue(LocalPasswordPolicy.isValid("🔒".repeat(18)));
        assertFalse(LocalPasswordPolicy.isValid("🔒".repeat(19)));
    }

    @Test
    void rejectsNullBlankNulAndMalformedUnicode() {
        assertFalse(LocalPasswordPolicy.isValid(null));
        assertFalse(LocalPasswordPolicy.isValid(" ".repeat(16)));
        assertFalse(LocalPasswordPolicy.isValid("a".repeat(16) + (char) 0));
        assertFalse(LocalPasswordPolicy.isValid("a".repeat(16) + (char) 0xD800));
    }

    @Test
    void exactBoundaryRemainsCompatibleWithExistingEncoder() {
        var encoder = new BCryptPasswordEncoder(12);
        var password = "密".repeat(24);
        assertTrue(LocalPasswordPolicy.isValid(password));
        var hash = encoder.encode(password);
        assertTrue(encoder.matches(password, hash));
        assertFalse(encoder.matches("密".repeat(23) + "码", hash));
    }
}
