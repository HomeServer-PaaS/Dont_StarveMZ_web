package kr.co.guljima.portal.domain.auth;

import java.nio.charset.StandardCharsets;

final class PasswordRule {
    /** BCrypt ignores everything after this many bytes. */
    private static final int MAX_BYTES = 72;

    private PasswordRule() {
    }

    static boolean fitsBcrypt(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length <= MAX_BYTES;
    }
}
