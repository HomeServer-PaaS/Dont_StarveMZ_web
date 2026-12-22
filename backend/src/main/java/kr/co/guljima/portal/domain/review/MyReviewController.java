package kr.co.guljima.portal.domain.review;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Writing reviews, which only their author may change. */
@RestController
@RequestMapping("/api/me/reviews")
public class MyReviewController {
    private final ReviewService reviewService;

    public MyReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(
        @Valid @RequestBody ReviewCreateRequest request,
        Authentication authentication
    ) {
        return reviewService.create(currentUserId(authentication), request);
    }

    @PutMapping("/{id}")
    public ReviewResponse update(
        @PathVariable long id,
        @Valid @RequestBody ReviewUpdateRequest request,
        Authentication authentication
    ) {
        return reviewService.update(currentUserId(authentication), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id, Authentication authentication) {
        reviewService.delete(currentUserId(authentication), id);
    }

    private long currentUserId(Authentication authentication) {
        return Long.parseLong(authentication.getPrincipal().toString());
    }
}
