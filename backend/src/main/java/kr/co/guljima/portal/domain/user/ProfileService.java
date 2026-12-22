package kr.co.guljima.portal.domain.user;

import kr.co.guljima.portal.domain.favorite.FavoriteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfileService {
    private final PortalUserRepository portalUserRepository;
    private final FavoriteRepository favoriteRepository;

    public ProfileService(PortalUserRepository portalUserRepository, FavoriteRepository favoriteRepository) {
        this.portalUserRepository = portalUserRepository;
        this.favoriteRepository = favoriteRepository;
    }

    public ProfileResponse find(long userId) {
        return portalUserRepository.findById(userId)
            .filter(user -> user.getStatus() == UserStatus.ACTIVE)
            .map(ProfileResponse::of)
            .orElseThrow(ProfileService::signedOut);
    }

    @Transactional
    public ProfileResponse update(long userId, ProfileUpdateRequest request) {
        PortalUser user = lockEditable(userId);
        user.editProfile(request.nickname(), request.interest());
        return ProfileResponse.of(user);
    }

    @Transactional
    public void withdraw(long userId) {
        lockEditable(userId).withdraw();
        favoriteRepository.deleteAllByUserId(userId);
    }

    private PortalUser lockEditable(long userId) {
        PortalUser user = portalUserRepository.findByIdForUpdate(userId)
            .filter(found -> found.getStatus() == UserStatus.ACTIVE)
            .orElseThrow(ProfileService::signedOut);
        // Everyone shares the demo user, so one visitor must not change or close it for the others.
        if (user.getProvider() == LoginProvider.DEMO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "데모 계정은 수정하거나 탈퇴할 수 없어요.");
        }
        return user;
    }

    private static ResponseStatusException signedOut() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "다시 로그인해 주세요.");
    }
}
