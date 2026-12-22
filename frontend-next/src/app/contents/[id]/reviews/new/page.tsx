import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentListPlaceholder } from "@/components/ContentList";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Screen } from "@/components/Screen";
import { NewReview } from "./NewReview";

export const metadata: Metadata = { title: "후기 쓰기" };

export default function NewReviewPage() {
  return (
    <Suspense
      fallback={
        <Screen wide>
          <ContentListPlaceholder />
        </Screen>
      }
    >
      <FreshOnVisit>
        <NewReview />
      </FreshOnVisit>
    </Suspense>
  );
}
