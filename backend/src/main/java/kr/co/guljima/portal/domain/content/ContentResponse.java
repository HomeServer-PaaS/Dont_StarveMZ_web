package kr.co.guljima.portal.domain.content;

import java.time.LocalDateTime;

/** API response for a content item. Keeps the JSON fields of the former MyBatis result class. */
public record ContentResponse(
    Long contentId,
    String sourceCode,
    String sourceItemId,
    String title,
    String category,
    String summary,
    String body,
    String sourceUrl,
    Boolean isPublished,
    LocalDateTime approvedAt,
    LocalDateTime updatedAt,
    ContentDetails details
) {
    public static ContentResponse from(Content content) {
        return new ContentResponse(
            content.getContentId(),
            content.getSourceCode(),
            content.getSourceItemId(),
            content.getTitle(),
            content.getCategory(),
            content.getSummary(),
            content.getBody(),
            content.getSourceUrl(),
            content.getIsPublished(),
            content.getApprovedAt(),
            content.getUpdatedAt(),
            content.getDetails() != null && content.getDetails().schemaVersion() != null
                ? content.getDetails()
                : null
        );
    }
}
