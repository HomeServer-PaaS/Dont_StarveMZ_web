package kr.co.guljima.portal.domain.user;

import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class PortalUserService {
    private static final String DEMO_LOGIN_ID = "demo";
    private static final String DEMO_NICKNAME = "로컬 데모 사용자";

    private final PortalUserRepository portalUserRepository;

    public PortalUserService(PortalUserRepository portalUserRepository) {
        this.portalUserRepository = portalUserRepository;
    }

    public Optional<PortalUser> findById(long userId) {
        return portalUserRepository.findById(userId);
    }

    public boolean isActive(long userId) {
        return portalUserRepository.existsByUserIdAndStatus(userId, UserStatus.ACTIVE);
    }

    public Optional<PortalUser> findByEmail(String email) {
        return portalUserRepository.findByProviderAndLoginId(LoginProvider.EMAIL, email);
    }

    /**
     * @throws DataIntegrityViolationException if the email is already registered, including by a
     *     concurrent request
     */
    public PortalUser createWithEmail(String email, String passwordHash, String nickname, String interest) {
        return portalUserRepository.saveAndFlush(
            PortalUser.withEmail(email, passwordHash, nickname, interest)
        );
    }

    /**
     * Returns the demo user, creating it if missing. If another request creates it first, the
     * unique key rejects ours and we read the existing row instead.
     */
    public PortalUser getOrCreateDemoUser() {
        return findDemoUser().orElseGet(() -> {
            try {
                return portalUserRepository.saveAndFlush(PortalUser.demo(DEMO_LOGIN_ID, DEMO_NICKNAME));
            } catch (DataIntegrityViolationException alreadyCreated) {
                return findDemoUser().orElseThrow(() -> alreadyCreated);
            }
        });
    }

    private Optional<PortalUser> findDemoUser() {
        return portalUserRepository.findByProviderAndLoginId(LoginProvider.DEMO, DEMO_LOGIN_ID);
    }
}
