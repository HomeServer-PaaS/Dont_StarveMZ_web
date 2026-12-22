import { Suspense, type ReactNode } from "react";
import { ContentListPlaceholder } from "./ContentList";
import { FreshOnVisit } from "./FreshOnVisit";
import { BackLink, Screen } from "./Screen";

/** Wraps screens that read the ID in their URL, which Next.js only knows at request time. */
export function DynamicPage({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Screen back={<BackLink href="/" />}>
          <ContentListPlaceholder />
        </Screen>
      }
    >
      <FreshOnVisit>{children}</FreshOnVisit>
    </Suspense>
  );
}
