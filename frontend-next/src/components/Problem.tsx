import { Button } from "./Button";
import { ContentListPlaceholder } from "./ContentList";
import screen from "./Screen.module.css";

/** An error message, or nothing while there is none. */
export function Problem({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className={screen.problem} role="alert">
      {message}
    </p>
  );
}

/** Fills a screen whose data has not arrived: a placeholder, or what went wrong and a retry. */
export function NotLoaded({
  title,
  problem,
  onRetry,
}: {
  /** Says what could not be loaded. */
  title: string;
  problem: string;
  onRetry: () => void;
}) {
  if (!problem) return <ContentListPlaceholder />;
  return (
    <div className={screen.body}>
      <h1 className={screen.title}>{title}</h1>
      <div className={screen.bottom}>
        <Problem message={problem} />
        <Button onClick={onRetry}>다시 시도</Button>
      </div>
    </div>
  );
}
