import type { Metadata } from "next";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { FavoritesScreen } from "./FavoritesScreen";

export const metadata: Metadata = { title: "내 찜" };

export default function FavoritesPage() {
  return (
    <FreshOnVisit>
      <FavoritesScreen />
    </FreshOnVisit>
  );
}
