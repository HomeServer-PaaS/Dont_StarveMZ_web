package kr.co.guljima.portal.domain.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.Locale;

public record LoginRequest(
    @NotBlank(message = "이메일을 입력해 주세요.")
    String email,

    @NotEmpty(message = "비밀번호를 입력해 주세요.")
    String password
) {
    public LoginRequest {
        email = email == null ? null : email.strip().toLowerCase(Locale.ROOT);
    }

    /** Keeps the password out of logs. */
    @Override
    public String toString() {
        return "LoginRequest[email=" + email + "]";
    }
}
