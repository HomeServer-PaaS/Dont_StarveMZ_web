package kr.co.guljima.portal.domain.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** @param interest optional; null removes it */
public record ProfileUpdateRequest(
    @NotBlank(message = "닉네임을 입력해 주세요.")
    @Size(max = 30, message = "닉네임은 30자 이하여야 해요.")
    String nickname,

    @Pattern(regexp = Interest.PATTERN, message = Interest.MESSAGE)
    String interest
) {
    public ProfileUpdateRequest {
        nickname = nickname == null ? null : nickname.strip();
    }
}
