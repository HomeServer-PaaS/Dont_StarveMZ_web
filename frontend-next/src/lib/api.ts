export type Me = {
  authenticated: boolean;
  displayName: string;
  mode: string;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const UNREACHABLE = "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.";
const REJECTED = "요청을 처리하지 못했어요. 다시 시도해 주세요.";

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { cache: "no-store", ...init });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  }
  if (response.ok) return response;

  const body = await response.json().catch(() => null);
  const fallback = response.status >= 500 ? UNREACHABLE : REJECTED;
  throw new ApiError(response.status, body?.message ?? fallback);
}

function csrfToken(): string {
  const cookie = document.cookie.split("; ").find((part) => part.startsWith("XSRF-TOKEN="));
  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : "";
}

async function post(path: string, body?: unknown): Promise<Response> {
  // The backend rotates the token, so fetch a current one before every change.
  await request("/auth/csrf");
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-XSRF-TOKEN": csrfToken() },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function getMe(): Promise<Me> {
  return (await request("/auth/me")).json();
}

export async function signup(values: {
  email: string;
  password: string;
  nickname: string;
}): Promise<Me> {
  return (await post("/auth/signup", values)).json();
}

export async function login(values: { email: string; password: string }): Promise<Me> {
  return (await post("/auth/login", values)).json();
}

export async function logout(): Promise<void> {
  await post("/auth/logout");
}

export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : REJECTED;
}
