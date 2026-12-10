package kr.co.guljima.portal.domain.auth;

import kr.co.guljima.portal.domain.user.LoginProvider;
import kr.co.guljima.portal.domain.user.PortalUser;

public record AuthResponse(boolean authenticated, String displayName, String mode) {
    public static AuthResponse of(PortalUser user) {
        String mode = user.getProvider() == LoginProvider.DEMO ? "LOCAL_DEMO" : user.getProvider().name();
        return new AuthResponse(true, user.getNickname(), mode);
    }

    public static AuthResponse anonymous() {
        return new AuthResponse(false, "", "ANONYMOUS");
    }
}
