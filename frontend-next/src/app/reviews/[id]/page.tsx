import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentListPlaceholder } from "@/components/ContentList";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Screen } from "@/components/Screen";
import { ReviewDetail } from "./ReviewDetail";

export const metadata: Metadata = { title: "후기 자세히 보기" };

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <Screen wide>
          <ContentListPlaceholder />
        </Screen>
      }
    >
      <FreshOnVisit>
        <ReviewDetail />
      </FreshOnVisit>
    </Suspense>
  );
}
