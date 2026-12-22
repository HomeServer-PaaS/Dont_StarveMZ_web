"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { Nav } from "@/components/Nav";
import { NotLoaded, Problem } from "@/components/Problem";
import { ReviewByline } from "@/components/ReviewByline";
import { ReviewForm } from "@/components/ReviewForm";
import styles from "@/components/Reviews.module.css";
import { BackButton, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  deleteReview,
  getMe,
  getReview,
  isMissing,
  isSignedOut,
  messageOf,
  updateReview,
  type Me,
  type Review,
} from "@/lib/api";
import { loginPath } from "@/lib/loginPath";

export function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [me, setMe] = useState<Me>();
  const [review, setReview] = useState<Review>();
  const [step, setStep] = useState<"view" | "edit" | "confirm" | "deleted" | "missing">("view");
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  function load() {
    Promise.all([getMe(), getReview(id)]).then(
      ([loadedMe, loadedReview]) => {
        setMe(loadedMe);
        setReview(loadedReview);
        setProblem("");
      },
      (error) => {
        if (isMissing(error)) {
          setStep("missing");
        } else {
          setProblem(messageOf(error));
        }
      },
    );
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function goTo(next: typeof step) {
    setStep(next);
    setProblem("");
    setSaved(false);
  }

  // Moves screen readers and keyboards along when the whole screen changes.
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current !== step) title.current?.focus();
    shownStep.current = step;
  }, [step]);

  async function remove() {
    if (busy) return;
    setProblem("");
    setBusy(true);
    try {
      await deleteReview(Number(id));
      goTo("deleted");
    } catch (error) {
      if (isSignedOut(error)) {
        router.replace(loginPath(`/reviews/${id}`));
      } else {
        setProblem(messageOf(error));
      }
    } finally {
      setBusy(false);
    }
  }

  if (step === "deleted" || step === "missing") {
    return (
      <Screen>
        <div className={screen.body}>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            {step === "deleted" ? "후기를 지웠어요" : "없어진 후기예요"}
          </h1>
          <div className={screen.bottom}>
            <ButtonLink href="/reviews">다른 후기 보기</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  if (review && step === "edit") {
    return (
      <Screen back={<BackButton label="후기로 돌아가기" onClick={() => goTo("view")} />}>
        <h1 className={screen.title} ref={title} tabIndex={-1}>
          후기 수정
        </h1>
        <p className={screen.lead}>{review.contentTitle}</p>
        <ReviewForm
          initial={{ title: review.title, body: review.body, rating: review.rating }}
          submitLabel="저장"
          busyLabel="저장하는 중"
          onSubmit={async (values) => {
            setReview(await updateReview(review.reviewId, values));
            goTo("view");
            setSaved(true);
          }}
        />
      </Screen>
    );
  }

  if (review && step === "confirm") {
    return (
      <Screen back={<BackButton label="후기로 돌아가기" onClick={() => !busy && goTo("view")} />}>
        <div className={screen.body}>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            후기를 지울까요?
          </h1>
          <p className={screen.lead}>지운 후기는 되돌릴 수 없어요.</p>
          <div className={screen.bottom}>
            <Problem message={problem} />
            <Button onClick={() => !busy && goTo("view")} busy={busy}>
              그대로 두기
            </Button>
            <Button variant="secondary" onClick={remove} busy={busy}>
              {busy ? "지우는 중" : "지우기"}
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      back={
        <BackButton
          label="뒤로 가기"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/reviews"))}
        />
      }
      nav={<Nav me={me} path={`/reviews/${id}`} />}
    >
      {!review && (
        <NotLoaded title="후기를 불러오지 못했어요" problem={problem} onRetry={load} />
      )}
      {review && (
        <>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            {review.title}
          </h1>
          <Link className={styles.textLink} href={`/contents/${review.contentId}`}>
            {review.contentTitle}
          </Link>
          <div className={styles.score}>
            {review.rating !== null && <Bowl small fill={review.rating / 5} />}
            <ReviewByline review={review} edited={review.updatedAt !== review.createdAt} />
          </div>
          <p className={styles.body}>{review.body}</p>
          {review.mine && (
            <div className={styles.actions}>
              <Button compact variant="secondary" onClick={() => goTo("edit")}>
                수정
              </Button>
              <Button compact variant="secondary" onClick={() => goTo("confirm")}>
                지우기
              </Button>
            </div>
          )}
          <p className={styles.saved} role="status">
            {saved && "후기를 수정했어요."}
          </p>
        </>
      )}
    </Screen>
  );
}
