import type { Metadata } from "next";
import { ReviewsScreen } from "./ReviewsScreen";

export const metadata: Metadata = { title: "혜택 후기" };

export default function ReviewsPage() {
  return <ReviewsScreen />;
}
