import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary";

const classOf = (variant: Variant) => `${styles.button} ${styles[variant]}`;

export function Button({
  children,
  variant = "primary",
  type = "button",
  busy = false,
  onClick,
}: {
  children: ReactNode;
  variant?: Variant;
  type?: "button" | "submit";
  /** Dims the button but keeps focus on it. The handler must ignore clicks while busy. */
  busy?: boolean;
  onClick?: () => void;
}) {
  return (
    <button className={classOf(variant)} type={type} aria-disabled={busy} onClick={onClick}>
      {children}
    </button>
  );
}

export function ButtonLink({
  children,
  href,
  variant = "primary",
}: {
  children: ReactNode;
  href: string;
  variant?: Variant;
}) {
  return (
    <Link className={classOf(variant)} href={href}>
      {children}
    </Link>
  );
}
