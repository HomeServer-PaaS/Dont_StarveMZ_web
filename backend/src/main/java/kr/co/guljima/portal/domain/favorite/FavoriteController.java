package kr.co.guljima.portal.domain.favorite;

import java.util.List;
import kr.co.guljima.portal.domain.content.ContentResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me/favorites")
public class FavoriteController {
    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public List<ContentResponse> favorites(Authentication authentication) {
        return favoriteService.findForUser(currentUserId(authentication));
    }

    @PostMapping("/{contentId}")
    public ResponseEntity<Void> addFavorite(
        @PathVariable long contentId,
        Authentication authentication
    ) {
        boolean added = favoriteService.addIfPublished(currentUserId(authentication), contentId);
        return added ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{contentId}")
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
}
