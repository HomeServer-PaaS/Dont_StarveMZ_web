export type Me = {
  authenticated: boolean;
  displayName: string;
  mode: string;
  /** A content category, or null for none. */
  interest: string | null;
};

export type Profile = {
  /** Null for the demo account. */
  email: string | null;
  nickname: string;
  interest: string | null;
  joinedAt: string;
  editable: boolean;
};

export type ContentDetails = {
  schemaVersion: number;
  eligibility: string[];
  benefits: Array<{ label: string; value: string }>;
  period: {
    startDate: string | null;
    endDate: string | null;
    displayText: string | null;
  };
  conditions: string[];
  application: { method: string | null; steps: string[] };
  documents: string[];
  cautions: string[];
};

export type Content = {
  contentId: number;
  sourceCode: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  sourceUrl: string | null;
  details: ContentDetails | null;
};

/** What the author writes. The rating is 1 to 5, or null for none. */
export type ReviewValues = {
  title: string;
  body: string;
  rating: number | null;
};

export type ReviewSummary = {
  reviewId: number;
  contentId: number;
  contentTitle: string;
  title: string;
  rating: number | null;
  author: string;
  createdAt: string;
};

export type Review = ReviewSummary & {
  body: string;
  /** Whether the signed-in user wrote it. */
  mine: boolean;
  updatedAt: string;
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

let lastChange: Promise<unknown> = Promise.resolve();

/**
 * Sends a state-changing request. The backend rotates the CSRF token on every request, so changes
 * run one at a time, each with a freshly fetched token.
 */
function change(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<Response> {
  const result = lastChange.then(async () => {
    await request("/auth/csrf");
    return request(path, {
      method,
      headers: { "Content-Type": "application/json", "X-XSRF-TOKEN": csrfToken() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  });
  lastChange = result.catch(() => {});
  return result;
}

export async function getMe(): Promise<Me> {
  return (await request("/auth/me")).json();
}

export async function signup(values: {
  email: string;
  password: string;
  nickname: string;
  interest: string | null;
}): Promise<Me> {
  return (await change("POST", "/auth/signup", values)).json();
}

export async function login(values: { email: string; password: string }): Promise<Me> {
  return (await change("POST", "/auth/login", values)).json();
}

export async function logout(): Promise<void> {
  await change("POST", "/auth/logout");
}

export async function getContents(): Promise<Content[]> {
  return (await request("/public/contents")).json();
}

export async function getContent(id: string): Promise<Content> {
  return (await request(`/public/contents/${encodeURIComponent(id)}`)).json();
}

export async function getFavorites(): Promise<Content[]> {
  return (await request("/me/favorites")).json();
}

export async function setFavorite(contentId: number, favorite: boolean): Promise<void> {
  await change(favorite ? "POST" : "DELETE", `/me/favorites/${contentId}`);
}

export async function getProfile(): Promise<Profile> {
  return (await request("/me/profile")).json();
}

export async function updateProfile(values: {
  nickname: string;
  interest: string | null;
}): Promise<Profile> {
  return (await change("PUT", "/me/profile", values)).json();
}

/** Closes the account and signs out. */
export async function withdraw(): Promise<void> {
  await change("DELETE", "/me/profile");
}

/** The reviews of one content, or of all contents. */
export async function getReviews(contentId?: number): Promise<ReviewSummary[]> {
  const query = contentId === undefined ? "" : `?contentId=${contentId}`;
  return (await request(`/public/reviews${query}`)).json();
}

export async function getReview(id: string): Promise<Review> {
  return (await request(`/public/reviews/${encodeURIComponent(id)}`)).json();
}

export async function createReview(values: ReviewValues & { contentId: number }): Promise<Review> {
  return (await change("POST", "/me/reviews", values)).json();
}

export async function updateReview(reviewId: number, values: ReviewValues): Promise<Review> {
  return (await change("PUT", `/me/reviews/${reviewId}`, values)).json();
}

export async function deleteReview(reviewId: number): Promise<void> {
  await change("DELETE", `/me/reviews/${reviewId}`);
}

/** Whether what was asked for does not exist. A malformed ID in the URL gives 400. */
export function isMissing(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.status === 400);
}

export function isSignedOut(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : REJECTED;
}
