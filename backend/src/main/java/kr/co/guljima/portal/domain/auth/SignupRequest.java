package kr.co.guljima.portal.domain.auth;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import kr.co.guljima.portal.domain.user.Interest;

/** @param interest optional */
public record SignupRequest(
    @NotBlank(message = "이메일을 입력해 주세요.")
    @Email(regexp = ".+@.+\\..+", message = "올바른 이메일을 입력해 주세요.")
    @Size(max = 255, message = "이메일이 너무 길어요.")
    String email,

    @NotNull(message = "비밀번호를 입력해 주세요.")
    @Size(min = 8, message = "비밀번호는 8자 이상이어야 해요.")
    String password,

    @NotBlank(message = "닉네임을 입력해 주세요.")
    @Size(max = 30, message = "닉네임은 30자 이하여야 해요.")
    String nickname,

    @Pattern(regexp = Interest.PATTERN, message = Interest.MESSAGE)
    String interest
) {
    public SignupRequest {
        email = email == null ? null : email.strip().toLowerCase(Locale.ROOT);
        nickname = nickname == null ? null : nickname.strip();
    }

    @AssertTrue(message = "비밀번호가 너무 길어요.")
    boolean isPasswordShortEnough() {
        return password == null || PasswordRule.fitsBcrypt(password);
    }

    /** Keeps the password out of logs. */
    @Override
    public String toString() {
        return "SignupRequest[email=" + email + ", nickname=" + nickname + "]";
    }
}
