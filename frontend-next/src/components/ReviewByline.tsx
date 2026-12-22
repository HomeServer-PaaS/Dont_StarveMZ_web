import type { ReviewSummary } from "@/lib/api";
import { formatDate } from "@/lib/formatDate";
import styles from "./Reviews.module.css";

/** Who wrote a review, when, and their rating. */
export function ReviewByline({
  review: { author, createdAt, rating },
  edited = false,
}: {
  review: ReviewSummary;
  edited?: boolean;
}) {
  return (
    <span className={styles.byline}>
      {rating !== null && <strong>별점 {rating}점</strong>}
      <span>{author}</span>
      <span>
        {formatDate(createdAt)}
        {edited && " (수정됨)"}
      </span>
    </span>
  );
}
