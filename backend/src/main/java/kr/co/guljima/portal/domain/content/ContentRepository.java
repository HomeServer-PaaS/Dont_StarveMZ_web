package kr.co.guljima.portal.domain.content;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContentRepository extends JpaRepository<Content, Long> {
    List<Content> findByIsPublishedTrueOrderByUpdatedAtDescContentIdDesc();

    Optional<Content> findByContentIdAndIsPublishedTrue(long contentId);
}
