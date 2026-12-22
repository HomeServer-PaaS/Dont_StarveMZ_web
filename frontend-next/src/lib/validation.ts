/** These mirror the backend's signup, profile, and review rules. Each returns an error message, or
 * undefined if valid. */

export function checkEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "이메일을 입력해 주세요.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "이메일 주소를 다시 확인해 주세요.";
  if (email.length > 255) return "이메일이 너무 길어요.";
}

export function checkNewPassword(value: string): string | undefined {
  if (value.length < 8) return "비밀번호는 8자 이상이어야 해요.";
  if (new TextEncoder().encode(value).length > 72) return "비밀번호가 너무 길어요.";
}

export function checkNickname(value: string): string | undefined {
  const nickname = value.trim();
  if (!nickname) return "닉네임을 입력해 주세요.";
  if (nickname.length > 30) return "닉네임은 30자 이하여야 해요.";
}

export function checkReviewTitle(value: string): string | undefined {
  const title = value.trim();
  if (!title) return "제목을 입력해 주세요.";
  if (title.length > 100) return "제목은 100자 이하여야 해요.";
}

export function checkReviewBody(value: string): string | undefined {
  const body = value.trim();
  if (!body) return "내용을 입력해 주세요.";
  if (body.length > 2000) return "내용은 2000자 이하여야 해요.";
}
