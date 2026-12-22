import Link from "next/link";
import type { Content } from "@/lib/api";
import { deadlineOf } from "@/lib/period";
import { CategoryIcon } from "./CategoryIcon";
import styles from "./ContentList.module.css";
import { DeadlineLabel } from "./DeadlineLabel";

export function ContentList({
  contents,
  favoriteIds,
  onToggle,
}: {
  contents: Content[];
  favoriteIds: ReadonlySet<number>;
  onToggle: (contentId: number) => void;
}) {
  return (
    <ul className={styles.list}>
      {contents.map(({ contentId, title, category, summary, details }) => {
        const deadline = details && deadlineOf(details.period);
        return (
          <li className={styles.row} key={contentId}>
            <Link className={styles.link} href={`/contents/${contentId}`}>
              <span className={styles.icon}>
                <CategoryIcon category={category} />
              </span>
              <span className={styles.text}>
                <span className={styles.title}>{title}</span>
                <span className={styles.summary}>{summary}</span>
                {deadline && <DeadlineLabel deadline={deadline} />}
              </span>
            </Link>
            <button
              className={styles.heart}
              type="button"
              aria-label={`${title} 찜`}
              aria-pressed={favoriteIds.has(contentId)}
              onClick={() => onToggle(contentId)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20.5S3 15.2 3 8.9A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 9 2.7c0 6.3-9 11.6-9 11.6z" />
              </svg>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Stands in for the list while it loads. */
export function ContentListPlaceholder() {
  return (
    <div className={styles.list} role="status" aria-label="불러오는 중이에요">
      {[0, 1, 2, 3].map((row) => (
        <div className={styles.row} key={row}>
          <span className={styles.icon} />
          <span className={styles.bar} />
        </div>
      ))}
    </div>
  );
}
