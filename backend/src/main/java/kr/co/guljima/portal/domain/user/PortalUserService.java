package kr.co.guljima.portal.domain.user;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class PortalUserService {
    private final PortalUserRepository portalUserRepository;

    public PortalUserService(PortalUserRepository portalUserRepository) {
        this.portalUserRepository = portalUserRepository;
    }

    /**
     * Returns the user_id for the Kakao user, creating the user if missing.
     * Replaces the former {@code INSERT ... ON DUPLICATE KEY UPDATE}: if another request
     * creates the same user first, the unique key on kakao_user_id rejects ours and we
     * read the existing row instead.
     */
    public long getOrCreateUserId(long kakaoUserId) {
        return portalUserRepository.findByKakaoUserId(kakaoUserId)
            .map(PortalUser::getUserId)
            .orElseGet(() -> {
                try {
                    return portalUserRepository.saveAndFlush(new PortalUser(kakaoUserId)).getUserId();
                } catch (DataIntegrityViolationException alreadyCreated) {
                    return portalUserRepository.findByKakaoUserId(kakaoUserId)
                        .orElseThrow(() -> alreadyCreated)
                        .getUserId();
                }
            });
    }
}
