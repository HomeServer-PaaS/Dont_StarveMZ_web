package kr.co.guljima.portal.domain.review;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Reviews are shown only while their content is published. */
public interface ReviewRepository extends JpaRepository<Review, Long> {
    /** @param contentId null for the reviews of all contents */
    @Query("""
        SELECT new kr.co.guljima.portal.domain.review.ReviewSummaryResponse(
            r.reviewId, c.contentId, c.title, r.title, r.rating, u.nickname, r.createdAt)
        FROM Review r
        JOIN Content c ON c.contentId = r.contentId
        JOIN PortalUser u ON u.userId = r.userId
        WHERE c.isPublished = TRUE AND (:contentId IS NULL OR r.contentId = :contentId)
        ORDER BY r.reviewId DESC
        """)
    List<ReviewSummaryResponse> findSummaries(@Param("contentId") Long contentId);

    /** @param viewerId null if nobody is signed in */
    @Query("""
        SELECT new kr.co.guljima.portal.domain.review.ReviewResponse(
            r.reviewId, c.contentId, c.title, r.title, r.body, r.rating, u.nickname,
            CASE WHEN r.userId = :viewerId THEN TRUE ELSE FALSE END,
            r.createdAt, r.updatedAt)
        FROM Review r
        JOIN Content c ON c.contentId = r.contentId
        JOIN PortalUser u ON u.userId = r.userId
        WHERE c.isPublished = TRUE AND r.reviewId = :reviewId
        """)
    Optional<ReviewResponse> findResponse(@Param("reviewId") long reviewId, @Param("viewerId") Long viewerId);
}
