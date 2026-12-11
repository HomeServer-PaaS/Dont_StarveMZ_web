package kr.co.guljima.portal.domain.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(
    name = "portal_user",
    uniqueConstraints = @UniqueConstraint(columnNames = {"provider", "login_id"})
)
public class PortalUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    // Stored as VARCHAR so the column is a plain string, not a database-specific enum type.
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private LoginProvider provider;

    /** The user's ID within the provider, such as the email address for EMAIL. */
    @Column(nullable = false)
    private String loginId;

    /** Only EMAIL users have a password. */
    @Column(length = 100)
    private String passwordHash;

    @Column(nullable = false, length = 30)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private UserStatus status;

    protected PortalUser() {
    }

    private PortalUser(LoginProvider provider, String loginId, String passwordHash, String nickname) {
        this.provider = provider;
        this.loginId = loginId;
        this.passwordHash = passwordHash;
        this.nickname = nickname;
        this.status = UserStatus.ACTIVE;
    }

    public static PortalUser withEmail(String email, String passwordHash, String nickname) {
        return new PortalUser(LoginProvider.EMAIL, email, passwordHash, nickname);
    }

    public static PortalUser demo(String loginId, String nickname) {
        return new PortalUser(LoginProvider.DEMO, loginId, null, nickname);
    }

    public Long getUserId() { return userId; }
    public LoginProvider getProvider() { return provider; }
    public String getLoginId() { return loginId; }
    public String getPasswordHash() { return passwordHash; }
    public String getNickname() { return nickname; }
    public UserStatus getStatus() { return status; }
}
