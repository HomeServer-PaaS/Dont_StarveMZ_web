import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentListPlaceholder } from "@/components/ContentList";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Screen } from "@/components/Screen";
import { ContentDetail } from "./ContentDetail";

export const metadata: Metadata = { title: "혜택 자세히 보기" };

export default function ContentPage() {
  return (
    <Suspense
      fallback={
        <Screen wide>
          <ContentListPlaceholder />
        </Screen>
      }
    >
      <FreshOnVisit>
        <ContentDetail />
      </FreshOnVisit>
    </Suspense>
  );
}
