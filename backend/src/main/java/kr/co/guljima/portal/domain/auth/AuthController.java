package kr.co.guljima.portal.domain.auth;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;
import kr.co.guljima.portal.domain.user.PortalUser;
import kr.co.guljima.portal.domain.user.PortalUserService;
import kr.co.guljima.portal.domain.user.UserStatus;
import kr.co.guljima.portal.global.jwt.JwtCookieFactory;
import kr.co.guljima.portal.global.jwt.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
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

    @GetMapping("/me")
    public AuthResponse authMe(Authentication authentication) {
        boolean authenticated = authentication != null
            && authentication.isAuthenticated()
            && !"anonymousUser".equals(authentication.getPrincipal());
        if (!authenticated) return AuthResponse.anonymous();

        return portalUserService.findById(Long.parseLong(authentication.getPrincipal().toString()))
            .map(AuthResponse::of)
            .orElseGet(AuthResponse::anonymous);
    }

    @PostMapping("/demo-login")
    public ResponseEntity<AuthResponse> demoLogin(HttpServletResponse response) {
        if (!demoAuthEnabled) return ResponseEntity.notFound().build();

        PortalUser user = portalUserService.getOrCreateDemoUser();
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "이용할 수 없는 계정이에요.");
        }
        String token = jwtService.issue(user.getUserId());
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookieFactory.create(token).toString());
        return ResponseEntity.ok(AuthResponse.of(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookieFactory.expire().toString());
        return ResponseEntity.noContent().build();
    }
}
