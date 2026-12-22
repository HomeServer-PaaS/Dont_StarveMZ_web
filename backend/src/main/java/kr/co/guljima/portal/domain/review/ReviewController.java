package kr.co.guljima.portal.domain.review;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/reviews")
public class ReviewController {
    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public List<ReviewSummaryResponse> reviews(@RequestParam(required = false) Long contentId) {
        return reviewService.findAll(contentId);
    }

    /** @param authentication null if nobody is signed in */
    @GetMapping("/{id}")
    public ReviewResponse review(@PathVariable long id, Authentication authentication) {
        Long viewerId = authentication == null ? null : Long.valueOf(authentication.getPrincipal().toString());
        return reviewService.find(id, viewerId);
    }
}
