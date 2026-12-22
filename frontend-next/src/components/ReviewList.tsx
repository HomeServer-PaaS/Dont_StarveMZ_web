import Link from "next/link";
import type { ReviewSummary } from "@/lib/api";
import { formatDate } from "@/lib/formatDate";
import styles from "./Reviews.module.css";

export function ReviewList({
  reviews,
  showContent = false,
}: {
  reviews: ReviewSummary[];
  /** Whether to say which content each review is about. */
  showContent?: boolean;
}) {
  return (
    <ul className={styles.list}>
      {reviews.map(({ reviewId, contentTitle, title, rating, author, createdAt }) => (
        <li key={reviewId}>
          <Link className={styles.link} href={`/reviews/${reviewId}`}>
            {showContent && <span className={styles.meta}>{contentTitle}</span>}
            <span className={styles.title}>{title}</span>
            <span className={styles.meta}>
              {author} · {formatDate(createdAt)}
              {rating !== null && ` · 별점 ${rating}점`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
