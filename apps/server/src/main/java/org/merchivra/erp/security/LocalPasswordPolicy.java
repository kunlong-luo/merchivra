package org.merchivra.erp.security;

import java.nio.CharBuffer;
import java.nio.charset.StandardCharsets;

/** Common policy for new local credentials; never trim or normalize a password. */
final class LocalPasswordPolicy {
    static final int MIN_CODE_POINTS = 16;
    static final int MAX_UTF8_BYTES = 72;

    private LocalPasswordPolicy() {}

    static boolean isValid(String password) {
        if (password == null || password.length() > MAX_UTF8_BYTES
            || password.isBlank()
            || password.codePointCount(0, password.length()) < MIN_CODE_POINTS
            || password.indexOf('\0') >= 0) {
            return false;
        }
        // Reject malformed UTF-16 rather than silently replacing a surrogate.
        if (!StandardCharsets.UTF_8.newEncoder().canEncode(CharBuffer.wrap(password))) {
            return false;
        }
        return password.getBytes(StandardCharsets.UTF_8).length <= MAX_UTF8_BYTES;
    }
}
