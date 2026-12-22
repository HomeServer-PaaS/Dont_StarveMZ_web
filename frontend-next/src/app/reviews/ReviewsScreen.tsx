"use client";

import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { ContentListPlaceholder } from "@/components/ContentList";
import { Nav } from "@/components/Nav";
import { Problem } from "@/components/Problem";
import { ReviewList } from "@/components/ReviewList";
import { BackLink, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import { getMe, getReviews, messageOf, type Me, type ReviewSummary } from "@/lib/api";

export function ReviewsScreen() {
  const [me, setMe] = useState<Me>();
  const [reviews, setReviews] = useState<ReviewSummary[]>();
  const [problem, setProblem] = useState("");

  function load() {
    Promise.all([getMe(), getReviews()]).then(
      ([loadedMe, loadedReviews]) => {
        setMe(loadedMe);
        setReviews(loadedReviews);
        setProblem("");
      },
      (error) => setProblem(messageOf(error)),
    );
  }

  // Runs on every visit. Next.js keeps the list and scroll position in between.
  useEffect(() => {
    load();
  }, []);

  return (
    <Screen back={<BackLink href="/" />} nav={<Nav me={me} path="/reviews" />}>
      <h1 className={screen.title}>혜택 후기</h1>
      <Problem message={problem} />
      {!reviews && problem && (
        <div className={screen.fields}>
          <Button onClick={load}>다시 시도</Button>
        </div>
      )}
      {!reviews && !problem && <ContentListPlaceholder />}
      {reviews?.length === 0 && (
        <>
          <p className={screen.lead}>아직 후기가 없어요. 써 본 혜택의 첫 후기를 남겨 보세요.</p>
          <div className={screen.fields}>
            <ButtonLink href="/">혜택 둘러보기</ButtonLink>
          </div>
        </>
      )}
      {reviews && reviews.length > 0 && <ReviewList reviews={reviews} showContent />}
    </Screen>
  );
}
