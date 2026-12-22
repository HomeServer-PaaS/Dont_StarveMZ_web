import Link from "next/link";
import type { ReviewSummary } from "@/lib/api";
import { Bowl } from "./Bowl";
import list from "./ContentList.module.css";
import { ReviewByline } from "./ReviewByline";

/** For reviews without a rating. An empty bowl would look like a rating of zero. */
const SPEECH = (
  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#b4bfcc" />
  </svg>
);

/** Looks like ContentList, with a bowl filled to the rating in place of the category icon. */
export function ReviewList({
  reviews,
  showContent = false,
}: {
  reviews: ReviewSummary[];
  /** Whether to say which content each review is about. */
  showContent?: boolean;
}) {
  return (
    <ul className={list.list}>
      {reviews.map((review) => (
        <li className={list.row} key={review.reviewId}>
          <Link className={list.link} href={`/reviews/${review.reviewId}`}>
            <span className={list.icon}>
              {review.rating === null ? SPEECH : <Bowl small fill={review.rating / 5} />}
            </span>
            <span className={list.text}>
              <span className={list.title}>{review.title}</span>
              {showContent && <span className={list.summary}>{review.contentTitle}</span>}
              <ReviewByline review={review} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
