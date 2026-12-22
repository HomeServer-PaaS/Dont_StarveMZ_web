package kr.co.guljima.portal.domain.content;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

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
    private static final Logger log = LoggerFactory.getLogger(ContentResponse.class);
    private static final ObjectMapper DETAILS_MAPPER = new ObjectMapper();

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
            readDetails(content)
        );
    }

    /**
     * Returns null when the details are empty, of an unknown version, or malformed, so the UI falls
     * back to the body and one bad row does not break the whole list.
     */
    private static ContentDetails readDetails(Content content) {
        JsonNode details = content.getDetails();
        if (details == null) return null;

        JsonNode version = details.path("schemaVersion");
        if (!version.isInt() || version.intValue() != ContentDetails.SCHEMA_VERSION) return null;

        try {
            return DETAILS_MAPPER.treeToValue(details, ContentDetails.class);
        } catch (JsonProcessingException exception) {
            log.warn("Ignoring malformed details of content {}: {}",
                content.getContentId(), exception.getClass().getSimpleName());
            return null;
        }
    }
}
