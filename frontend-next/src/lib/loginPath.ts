/** Where to send someone who must log in, returning to the current page afterwards. */
export function loginPath(): string {
  return `/login?next=${encodeURIComponent(window.location.pathname)}`;
}

/** The page to open after logging in. Only paths within this site are allowed. */
export function pathAfterLogin(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(?![/\\])/.test(next) ? next : "/";
}
