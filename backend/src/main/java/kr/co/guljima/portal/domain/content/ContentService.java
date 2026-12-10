package kr.co.guljima.portal.domain.content;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class ContentService {
    private final ContentRepository contentRepository;

    public ContentService(ContentRepository contentRepository) {
        this.contentRepository = contentRepository;
    }

    public List<ContentResponse> findPublished() {
        return contentRepository.findByIsPublishedTrueOrderByUpdatedAtDescContentIdDesc().stream()
            .map(ContentResponse::from)
            .toList();
    }

    public Optional<ContentResponse> findPublishedById(long contentId) {
        return contentRepository.findByContentIdAndIsPublishedTrue(contentId)
            .map(ContentResponse::from);
    }
}
