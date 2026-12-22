package kr.co.guljima.portal.domain.review;

import java.time.Instant;

/** A review in a list, without its body. */
public record ReviewSummaryResponse(
    Long reviewId,
    Long contentId,
    String contentTitle,
    String title,
    Integer rating,
    String author,
    Instant createdAt
) {
}
