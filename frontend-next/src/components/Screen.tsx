import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Screen.module.css";

export function Screen({
  top,
  wide = false,
  children,
}: {
  top?: ReactNode;
  /** For pages to read or scroll through, rather than forms. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={wide ? `${styles.screen} ${styles.wide}` : styles.screen}>
      <div className={styles.top}>{top}</div>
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

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className={styles.back} type="button" aria-label={label} onClick={onClick}>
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
