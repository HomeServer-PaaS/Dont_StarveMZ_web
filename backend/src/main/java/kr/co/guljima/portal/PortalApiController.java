package kr.co.guljima.portal;

import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import kr.co.guljima.portal.auth.JwtService;
import kr.co.guljima.portal.content.ContentRepository;
import kr.co.guljima.portal.content.ContentResponse;
import kr.co.guljima.portal.user.FavoriteService;
import kr.co.guljima.portal.user.PortalUserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PortalApiController {
    private static final long DEMO_KAKAO_USER_ID = 990000000000L;

    private final ContentRepository contentRepository;
    private final FavoriteService favoriteService;
    private final PortalUserService portalUserService;
    private final JwtService jwtService;
    private final boolean demoAuthEnabled;
    private final boolean cookieSecure;

    public PortalApiController(
        ContentRepository contentRepository,
        FavoriteService favoriteService,
        PortalUserService portalUserService,
        JwtService jwtService,
        @Value("${app.demo-auth.enabled:true}") boolean demoAuthEnabled,
        @Value("${app.jwt.cookie-secure:false}") boolean cookieSecure
    ) {
        this.contentRepository = contentRepository;
        this.favoriteService = favoriteService;
        this.portalUserService = portalUserService;
        this.jwtService = jwtService;
        this.demoAuthEnabled = demoAuthEnabled;
        this.cookieSecure = cookieSecure;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }

    @GetMapping("/contents")
    public List<ContentResponse> contents() {
        return contentRepository.findByIsPublishedTrueOrderByUpdatedAtDescContentIdDesc().stream()
            .map(ContentResponse::from)
            .toList();
    }

    @GetMapping("/contents/{id}")
    public ResponseEntity<ContentResponse> content(@PathVariable long id) {
        return contentRepository.findByContentIdAndIsPublishedTrue(id)
            .map(ContentResponse::from)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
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
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookie(token, Duration.ofMinutes(30)).toString());
        return ResponseEntity.ok(Map.of(
            "authenticated", true,
            "displayName", "로컬 데모 사용자",
            "mode", "LOCAL_DEMO"
        ));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, jwtCookie("", Duration.ZERO).toString());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/favorites")
    public List<ContentResponse> favorites(Authentication authentication) {
        return favoriteService.findForUser(currentUserId(authentication));
    }

    @PostMapping("/me/favorites/{contentId}")
    public ResponseEntity<Void> addFavorite(
        @PathVariable long contentId,
        Authentication authentication
    ) {
        boolean added = favoriteService.addIfPublished(currentUserId(authentication), contentId);
        return added ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/me/favorites/{contentId}")
    public ResponseEntity<Void> removeFavorite(
        @PathVariable long contentId,
        Authentication authentication
    ) {
        favoriteService.remove(currentUserId(authentication), contentId);
        return ResponseEntity.noContent().build();
    }

    private long currentUserId(Authentication authentication) {
        return Long.parseLong(authentication.getPrincipal().toString());
    }

    private ResponseCookie jwtCookie(String value, Duration maxAge) {
        return ResponseCookie.from("portal_jwt", value)
            .httpOnly(true)
            .secure(cookieSecure)
            .sameSite("Lax")
            .path("/")
            .maxAge(maxAge)
            .build();
    }
}
