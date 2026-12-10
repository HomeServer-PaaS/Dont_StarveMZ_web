package kr.co.guljima.portal.domain.user;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "portal_user")
public class PortalUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private Long kakaoUserId;

    protected PortalUser() {
    }

    public PortalUser(long kakaoUserId) {
        this.kakaoUserId = kakaoUserId;
    }

    public Long getUserId() { return userId; }
    public Long getKakaoUserId() { return kakaoUserId; }
}
