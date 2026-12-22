package kr.co.guljima.portal.domain.auth;

import kr.co.guljima.portal.domain.user.LoginProvider;
import kr.co.guljima.portal.domain.user.PortalUser;

/** @param interest null if the user chose none or nobody is signed in */
public record AuthResponse(boolean authenticated, String displayName, String mode, String interest) {
    public static AuthResponse of(PortalUser user) {
        String mode = user.getProvider() == LoginProvider.DEMO ? "LOCAL_DEMO" : user.getProvider().name();
        return new AuthResponse(true, user.getNickname(), mode, user.getInterest());
    }

    public static AuthResponse anonymous() {
        return new AuthResponse(false, "", "ANONYMOUS", null);
    }
}
