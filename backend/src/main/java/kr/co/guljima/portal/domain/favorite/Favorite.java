package kr.co.guljima.portal.domain.favorite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "favorite")
@IdClass(FavoriteId.class)
public class Favorite {
    @Id
    private Long userId;

    @Id
    private Long contentId;

    /** Set by the database default when the row is inserted. */
    @Column(insertable = false, updatable = false)
    private LocalDateTime favoritedAt;

    protected Favorite() {
    }

    public Favorite(long userId, long contentId) {
        this.userId = userId;
        this.contentId = contentId;
    }

    public Long getUserId() { return userId; }
    public Long getContentId() { return contentId; }
    public LocalDateTime getFavoritedAt() { return favoritedAt; }
}
