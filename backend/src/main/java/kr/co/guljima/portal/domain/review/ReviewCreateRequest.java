package kr.co.guljima.portal.domain.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** @param rating optional */
public record ReviewCreateRequest(
    @NotNull(message = "후기를 쓸 혜택을 골라 주세요.")
    Long contentId,

    @NotBlank(message = "제목을 입력해 주세요.")
    @Size(max = 100, message = "제목은 100자 이하여야 해요.")
    String title,

    @NotBlank(message = "내용을 입력해 주세요.")
    @Size(max = 2000, message = "내용은 2000자 이하여야 해요.")
    String body,

    @Min(value = 1, message = "별점은 1점부터 5점까지 줄 수 있어요.")
    @Max(value = 5, message = "별점은 1점부터 5점까지 줄 수 있어요.")
    Integer rating
) {
    public ReviewCreateRequest {
        title = title == null ? null : title.strip();
        body = body == null ? null : body.strip();
    }
}
