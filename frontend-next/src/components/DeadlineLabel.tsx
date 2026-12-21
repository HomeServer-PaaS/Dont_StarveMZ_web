import type { Deadline } from "@/lib/period";
import styles from "./DeadlineLabel.module.css";

export function DeadlineLabel({ deadline }: { deadline: Deadline }) {
  return <span className={`${styles.label} ${styles[deadline.status]}`}>{deadline.label}</span>;
}
