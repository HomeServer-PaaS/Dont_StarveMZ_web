package kr.co.guljima.portal.domain.user;

import java.time.OffsetDateTime;
import java.time.ZoneId;

/**
 * @param email null for the demo user, which has none
 * @param interest null if the user chose none
 * @param editable whether the user may change the profile or withdraw
 */
public record ProfileResponse(
    String email,
    String nickname,
    String interest,
    OffsetDateTime joinedAt,
    boolean editable
) {
    public static ProfileResponse of(PortalUser user) {
        return new ProfileResponse(
            user.getProvider() == LoginProvider.EMAIL ? user.getLoginId() : null,
            user.getNickname(),
            user.getInterest(),
            // The column has no time zone. The JDBC driver runs the database session in the JVM's zone.
            user.getCreatedAt().atZone(ZoneId.systemDefault()).toOffsetDateTime(),
            user.getProvider() != LoginProvider.DEMO
        );
    }
}
