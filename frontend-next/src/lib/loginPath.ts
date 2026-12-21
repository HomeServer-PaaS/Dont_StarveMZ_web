/** Where to send someone who must log in, returning to `path` or the current page afterwards. */
export function loginPath(path = window.location.pathname): string {
  return `/login?next=${encodeURIComponent(path)}`;
}

/** The page to open after logging in. Only paths within this site are allowed. */
export function pathAfterLogin(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(?![/\\])/.test(next) ? next : "/";
}
