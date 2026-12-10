package kr.co.guljima.portal.domain.favorite;

import java.util.List;
import kr.co.guljima.portal.domain.content.ContentRepository;
import kr.co.guljima.portal.domain.content.ContentResponse;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final ContentRepository contentRepository;

    public FavoriteService(FavoriteRepository favoriteRepository, ContentRepository contentRepository) {
        this.favoriteRepository = favoriteRepository;
        this.contentRepository = contentRepository;
    }

    public List<ContentResponse> findForUser(long userId) {
        return favoriteRepository.findPublishedContentsByUserId(userId).stream()
            .map(ContentResponse::from)
            .toList();
    }

    /**
     * Adds the favorite if the content is published.
     * Returns false when the content does not exist or is not published.
     * Adding an existing favorite succeeds without change, like the former {@code INSERT IGNORE}.
     */
    public boolean addIfPublished(long userId, long contentId) {
        if (contentRepository.findByContentIdAndIsPublishedTrue(contentId).isEmpty()) return false;

        FavoriteId id = new FavoriteId(userId, contentId);
        if (favoriteRepository.existsById(id)) return true;
        try {
            favoriteRepository.saveAndFlush(new Favorite(userId, contentId));
        } catch (DataIntegrityViolationException alreadyAdded) {
            // A concurrent request inserted the same (user_id, content_id) first.
        }
        return true;
    }

    public void remove(long userId, long contentId) {
        favoriteRepository.deleteById(new FavoriteId(userId, contentId));
    }
}
