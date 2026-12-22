package kr.co.guljima.portal.domain.favorite;

import java.util.List;
import kr.co.guljima.portal.domain.content.Content;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FavoriteRepository extends JpaRepository<Favorite, FavoriteId> {
    @Query("""
        SELECT c
        FROM Favorite f
        JOIN Content c ON c.contentId = f.contentId
        WHERE f.userId = :userId AND c.isPublished = TRUE
        ORDER BY f.favoritedAt DESC
        """)
    List<Content> findPublishedContentsByUserId(@Param("userId") long userId);

    @Modifying
    @Query("DELETE FROM Favorite f WHERE f.userId = :userId")
    void deleteAllByUserId(@Param("userId") long userId);
}
