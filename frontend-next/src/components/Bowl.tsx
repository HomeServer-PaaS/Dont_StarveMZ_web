import { useId } from "react";
import styles from "./Bowl.module.css";

/** The bowl is heaped once this many contents are favorited. */
const FULL_BOWL = 5;

export function favoritesFill(count: number): number {
  return Math.min(count / FULL_BOWL, 1);
}

/** A rice bowl that fills up. `fill` runs from 0 (empty) to 1 (heaped and steaming). */
export function Bowl({
  fill,
  small = false,
}: {
  fill: number;
  /** For lists. Never steams. */
  small?: boolean;
}) {
  const clipId = useId();
  return (
    <svg
      className={small ? `${styles.bowl} ${styles.small}` : styles.bowl}
      viewBox="0 0 120 112"
      aria-hidden="true"
    >
      <clipPath id={clipId}>
        <rect width="120" height="62" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g className={styles.rice} style={{ transform: `translateY(${(1 - fill) * 29}px)` }}>
          <path
            d="M18 64c0-11 6-17 13-19 2-9 10-14 18-13 5-6 18-7 24 0 9-2 17 4 18 12 8 2 13 9 13 20z"
            fill="#e6ebf2"
          />
          <path
            d="M36 50l5-3M48 40l5 2M62 36l5-2M56 52l5 2M72 46l5-3M84 52l4 2M70 56l5 1M44 58l4-2"
            fill="none"
            stroke="#b4bfcc"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </g>
      {fill >= 1 && !small && (
        <path
          className={styles.steam}
          d="M50 22c-5-5 5-9 0-15M70 22c-5-5 5-9 0-15"
          fill="none"
          stroke="#b4bfcc"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      <path d="M44 98h32l3 10a2 2 0 0 1-2 2H43a2 2 0 0 1-2-2z" fill="#1b53c9" />
      <path d="M8 60h104c0 24-19 42-44 42H52C27 102 8 84 8 60z" fill="#2468f2" />
      <rect x="4" y="56" width="112" height="10" rx="5" fill="#5b90fb" />
    </svg>
  );
}
