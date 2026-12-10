package kr.co.guljima.portal.global.jwt;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/** Builds the JWT cookie. Its lifetime follows the JWT's own expiration. */
@Component
public class JwtCookieFactory {
    static final String COOKIE_NAME = "portal_jwt";

    private final boolean secure;
    private final Duration lifetime;

    public JwtCookieFactory(
        @Value("${app.jwt.cookie-secure:false}") boolean secure,
        @Value("${app.jwt.expiration-seconds:1800}") long lifetimeSeconds
    ) {
        this.secure = secure;
        this.lifetime = Duration.ofSeconds(lifetimeSeconds);
    }

    public ResponseCookie create(String token) {
        return build(token, lifetime);
    }

    /** A cookie that makes the browser delete the stored JWT. */
    public ResponseCookie expire() {
        return build("", Duration.ZERO);
    }

    private ResponseCookie build(String value, Duration maxAge) {
        return ResponseCookie.from(COOKIE_NAME, value)
            .httpOnly(true)
            .secure(secure)
            .sameSite("Lax")
            .path("/")
            .maxAge(maxAge)
            .build();
    }
}
