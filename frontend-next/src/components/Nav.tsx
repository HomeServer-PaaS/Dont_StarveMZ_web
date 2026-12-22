import Link from "next/link";
import type { Me } from "@/lib/api";
import { loginPath } from "@/lib/loginPath";
import styles from "./Nav.module.css";

/** The menu at the right end of the top bar. The last item appears once we know who is signed in. */
export function Nav({
  me,
  path,
}: {
  me: Me | undefined;
  /** The current page, to mark it and to return to it after logging in. */
  path: string;
}) {
  const item = (href: string, label: string) => (
    <Link className={styles.item} href={href} aria-current={path === href ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <nav className={styles.nav} aria-label="메뉴">
      {item("/reviews", "후기")}
      {item("/favorites", "내 찜")}
      {me?.authenticated && item("/mypage", "내 정보")}
      {me && !me.authenticated && (
        // Replacing keeps "back" from showing this page twice after logging in.
        <Link className={styles.item} href={loginPath(path)} replace={path !== "/"}>
          로그인
        </Link>
      )}
    </nav>
  );
}
