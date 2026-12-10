package kr.co.guljima.portal.domain.favorite;

import java.io.Serializable;
import java.util.Objects;

/** Composite key of {@link Favorite}: (user_id, content_id). */
public class FavoriteId implements Serializable {
    private Long userId;
    private Long contentId;

    protected FavoriteId() {
    }

    public FavoriteId(long userId, long contentId) {
        this.userId = userId;
        this.contentId = contentId;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof FavoriteId that)) return false;
        return Objects.equals(userId, that.userId) && Objects.equals(contentId, that.contentId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, contentId);
    }
}
