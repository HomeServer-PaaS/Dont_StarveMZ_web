package kr.co.guljima.portal.domain.auth;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;
import kr.co.guljima.portal.domain.user.PortalUserService;
import kr.co.guljima.portal.global.jwt.JwtCookieFactory;
import kr.co.guljima.portal.global.jwt.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AuthController {
    private static final long DEMO_KAKAO_USER_ID = 990000000000L;

    private final PortalUserService portalUserService;
    private final JwtService jwtService;
    private final JwtCookieFactory jwtCookieFactory;
    private final boolean demoAuthEnabled;

    public AuthController(
        PortalUserService portalUserService,
        JwtService jwtService,
        JwtCookieFactory jwtCookieFactory,
        @Value("${app.demo-auth.enabled:true}") boolean demoAuthEnabled
    ) {
        this.portalUserService = portalUserService;
        this.jwtService = jwtService;
        this.jwtCookieFactory = jwtCookieFactory;
        this.demoAuthEnabled = demoAuthEnabled;
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }

    @GetMapping("/auth/me")
    public Map<String, Object> authMe(Authentication authentication) {
        boolean authenticated = authentication != null
            && authentication.isAuthenticated()
            && !"anonymousUser".equals(authentication.getPrincipal());
        return Map.of(
            "authenticated", authenticated,
            "displayName", authenticated ? "로컬 데모 사용자" : "",
            "mode", authenticated ? "LOCAL_DEMO" : "ANONYMOUS"
        );
    }

    @PostMapping("/auth/demo-login")
    public ResponseEntity<Map<String, Object>> demoLogin(HttpServletResponse response) {
        if (!demoAuthEnabled) return ResponseEntity.notFound().build();

        long userId = portalUserService.getOrCreateUserId(DEMO_KAKAO_USER_ID);
        String token = jwtService.issue(userId);
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookieFactory.create(token).toString());
        return ResponseEntity.ok(Map.of(
            "authenticated", true,
            "displayName", "로컬 데모 사용자",
            "mode", "LOCAL_DEMO"
        ));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookieFactory.expire().toString());
        return ResponseEntity.noContent().build();
    }
}
