"use client";

import Link from "next/link";
import { logout, messageOf, type Me } from "@/lib/api";
import { loginPath } from "@/lib/loginPath";
import styles from "./Nav.module.css";

/** The menu at the right end of the top bar. Empty until we know who is signed in. */
export function Nav({
  me,
  path,
  onSignedOut,
  onProblem,
}: {
  me: Me | undefined;
  /** The current page, to return to after logging in. */
  path: string;
  onSignedOut: () => void;
  onProblem: (message: string) => void;
}) {
  if (!me) return null;

  async function signOut() {
    try {
      await logout();
      onSignedOut();
    } catch (error) {
      onProblem(messageOf(error));
    }
  }

  return (
    <nav className={styles.nav} aria-label="메뉴">
      <Link
        className={styles.item}
        href="/favorites"
        aria-current={path === "/favorites" ? "page" : undefined}
      >
        내 찜
      </Link>
      {me.authenticated ? (
        <>
          <Link
            className={styles.item}
            href="/mypage"
            aria-current={path === "/mypage" ? "page" : undefined}
          >
            내 정보
          </Link>
          <button className={styles.item} type="button" onClick={signOut}>
            로그아웃
          </button>
        </>
      ) : (
        // Replacing keeps "back" from showing this page twice after logging in.
        <Link className={styles.item} href={loginPath(path)} replace={path !== "/"}>
          로그인
        </Link>
      )}
    </nav>
  );
}
