package kr.co.guljima.portal.domain.review;

import java.time.Instant;

/** @param mine whether the signed-in user wrote it, and so may edit and delete it */
public record ReviewResponse(
    Long reviewId,
    Long contentId,
    String contentTitle,
    String title,
    String body,
    Integer rating,
    String author,
    boolean mine,
    Instant createdAt,
    Instant updatedAt
) {
}
