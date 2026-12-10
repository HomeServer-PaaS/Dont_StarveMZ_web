package kr.co.guljima.portal.domain.auth;

import jakarta.validation.Valid;
import kr.co.guljima.portal.domain.user.PortalUser;
import kr.co.guljima.portal.global.jwt.JwtCookieFactory;
import kr.co.guljima.portal.global.jwt.JwtService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class EmailAuthController {
    private final EmailAuthService emailAuthService;
    private final JwtService jwtService;
    private final JwtCookieFactory jwtCookieFactory;

    public EmailAuthController(
        EmailAuthService emailAuthService,
        JwtService jwtService,
        JwtCookieFactory jwtCookieFactory
    ) {
        this.emailAuthService = emailAuthService;
        this.jwtService = jwtService;
        this.jwtCookieFactory = jwtCookieFactory;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        return signedIn(HttpStatus.CREATED, emailAuthService.signup(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return signedIn(HttpStatus.OK, emailAuthService.login(request));
    }

    private ResponseEntity<AuthResponse> signedIn(HttpStatus status, PortalUser user) {
        String token = jwtService.issue(user.getUserId());
        return ResponseEntity.status(status)
            .header(HttpHeaders.SET_COOKIE, jwtCookieFactory.create(token).toString())
            .body(AuthResponse.of(user));
    }
}
