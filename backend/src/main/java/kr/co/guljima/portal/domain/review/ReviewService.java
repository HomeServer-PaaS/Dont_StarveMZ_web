package kr.co.guljima.portal.domain.review;

import java.util.List;
import kr.co.guljima.portal.domain.content.ContentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final ContentRepository contentRepository;

    public ReviewService(ReviewRepository reviewRepository, ContentRepository contentRepository) {
        this.reviewRepository = reviewRepository;
        this.contentRepository = contentRepository;
    }

    /** @param contentId null for the reviews of all contents */
    public List<ReviewSummaryResponse> findAll(Long contentId) {
        return reviewRepository.findSummaries(contentId);
    }

    /** @param viewerId null if nobody is signed in */
    public ReviewResponse find(long reviewId, Long viewerId) {
        return reviewRepository.findResponse(reviewId, viewerId).orElseThrow(ReviewService::missing);
    }

    @Transactional
    public ReviewResponse create(long userId, ReviewCreateRequest request) {
        if (contentRepository.findByContentIdAndIsPublishedTrue(request.contentId()).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "없어진 혜택이라 후기를 쓸 수 없어요.");
        }
        Review review = reviewRepository.save(
            new Review(request.contentId(), userId, request.title(), request.body(), request.rating())
        );
        return find(review.getReviewId(), userId);
    }

    @Transactional
    public ReviewResponse update(long userId, long reviewId, ReviewUpdateRequest request) {
        findOwn(userId, reviewId).edit(request.title(), request.body(), request.rating());
        return find(reviewId, userId);
    }

    @Transactional
    public void delete(long userId, long reviewId) {
        reviewRepository.delete(findOwn(userId, reviewId));
    }

    private Review findOwn(long userId, long reviewId) {
        Review review = reviewRepository.findById(reviewId).orElseThrow(ReviewService::missing);
        if (review.getUserId() != userId) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "내가 쓴 후기만 수정하거나 지울 수 있어요.");
        }
        return review;
    }

    private static ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "없어진 후기예요.");
    }
}
