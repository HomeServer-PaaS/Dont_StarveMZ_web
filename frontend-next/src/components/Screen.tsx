import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Screen.module.css";

export function Screen({ back, children }: { back?: ReactNode; children: ReactNode }) {
  return (
    <main className={styles.screen}>
      <div className={styles.top}>{back}</div>
      {children}
    </main>
  );
}

export function BackLink({ href }: { href: string }) {
  return (
    <Link className={styles.back} href={href} aria-label="뒤로 가기">
      <Chevron />
    </Link>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button className={styles.back} type="button" aria-label="이전 단계로" onClick={onClick}>
      <Chevron />
    </button>
  );
}

function Chevron() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
