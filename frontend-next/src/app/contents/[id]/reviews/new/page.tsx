import type { Metadata } from "next";
import { DynamicPage } from "@/components/DynamicPage";
import { NewReview } from "./NewReview";

export const metadata: Metadata = { title: "후기 쓰기" };

export default function NewReviewPage() {
  return (
    <DynamicPage>
      <NewReview />
    </DynamicPage>
  );
}
