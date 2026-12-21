package kr.co.guljima.portal.domain.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PortalUserRepository extends JpaRepository<PortalUser, Long> {
    Optional<PortalUser> findByProviderAndLoginId(LoginProvider provider, String loginId);

    boolean existsByUserIdAndStatus(long userId, UserStatus status);
}
