import type { Metadata } from "next";
import { DynamicPage } from "@/components/DynamicPage";
import { ContentDetail } from "./ContentDetail";

export const metadata: Metadata = { title: "혜택 자세히 보기" };

export default function ContentPage() {
  return (
    <DynamicPage>
      <ContentDetail />
    </DynamicPage>
  );
}
