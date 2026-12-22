package kr.co.guljima.portal.domain.user;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PortalUserRepository extends JpaRepository<PortalUser, Long> {
    Optional<PortalUser> findByProviderAndLoginId(LoginProvider provider, String loginId);

    boolean existsByUserIdAndStatus(long userId, UserStatus status);

    /** Locks the row, so that a concurrent change cannot overwrite a withdrawal. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM PortalUser u WHERE u.userId = :userId")
    Optional<PortalUser> findByIdForUpdate(@Param("userId") long userId);
}
