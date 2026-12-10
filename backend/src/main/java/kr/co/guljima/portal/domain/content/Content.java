package kr.co.guljima.portal.domain.content;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "content")
public class Content {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long contentId;

    private String sourceCode;
    private String sourceItemId;
    private String title;
    private String category;
    private String summary;
    private String body;
    private String sourceUrl;
    private Boolean isPublished;
    private LocalDateTime approvedAt;
    private LocalDateTime updatedAt;

    protected Content() {
    }

    public Long getContentId() { return contentId; }
    public String getSourceCode() { return sourceCode; }
    public String getSourceItemId() { return sourceItemId; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getSummary() { return summary; }
    public String getBody() { return body; }
    public String getSourceUrl() { return sourceUrl; }
    public Boolean getIsPublished() { return isPublished; }
    public LocalDateTime getApprovedAt() { return approvedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
