import type { Metadata } from "next";
import { DynamicPage } from "@/components/DynamicPage";
import { ReviewDetail } from "./ReviewDetail";

export const metadata: Metadata = { title: "후기 자세히 보기" };

export default function ReviewPage() {
  return (
    <DynamicPage>
      <ReviewDetail />
    </DynamicPage>
  );
}
