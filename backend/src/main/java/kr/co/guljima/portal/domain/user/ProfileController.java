package kr.co.guljima.portal.domain.user;

import jakarta.validation.Valid;
import kr.co.guljima.portal.global.jwt.JwtCookieFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me/profile")
public class ProfileController {
    private final ProfileService profileService;
    private final JwtCookieFactory jwtCookieFactory;

    public ProfileController(ProfileService profileService, JwtCookieFactory jwtCookieFactory) {
        this.profileService = profileService;
        this.jwtCookieFactory = jwtCookieFactory;
    }

    @GetMapping
    public ProfileResponse profile(Authentication authentication) {
        return profileService.find(currentUserId(authentication));
    }

    @PutMapping
    public ProfileResponse update(
        @Valid @RequestBody ProfileUpdateRequest request,
        Authentication authentication
    ) {
        return profileService.update(currentUserId(authentication), request);
    }

    @DeleteMapping
    public ResponseEntity<Void> withdraw(Authentication authentication) {
        profileService.withdraw(currentUserId(authentication));
        return ResponseEntity.noContent()
            .header(HttpHeaders.SET_COOKIE, jwtCookieFactory.expire().toString())
            .build();
    }

    private long currentUserId(Authentication authentication) {
        return Long.parseLong(authentication.getPrincipal().toString());
    }
}
