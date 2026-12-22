package kr.co.guljima.portal.domain.review;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "review")
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reviewId;

    @Column(nullable = false, updatable = false)
    private Long contentId;

    /** The author. */
    @Column(nullable = false, updatable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 2000)
    private String body;

    /** 1 to 5, or null if the author gave none. */
    private Integer rating;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    protected Review() {
    }

    public Review(long contentId, long userId, String title, String body, Integer rating) {
        this.contentId = contentId;
        this.userId = userId;
        this.title = title;
        this.body = body;
        this.rating = rating;
        this.createdAt = Instant.now();
        this.updatedAt = createdAt;
    }

    public void edit(String title, String body, Integer rating) {
        this.title = title;
        this.body = body;
        this.rating = rating;
        this.updatedAt = Instant.now();
    }

    public Long getReviewId() { return reviewId; }
    public Long getContentId() { return contentId; }
    public Long getUserId() { return userId; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public Integer getRating() { return rating; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
