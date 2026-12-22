import type { Metadata } from "next";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { MyPageScreen } from "./MyPageScreen";

export const metadata: Metadata = { title: "내 정보" };

export default function MyPage() {
  return (
    <FreshOnVisit>
      <MyPageScreen />
    </FreshOnVisit>
  );
}
