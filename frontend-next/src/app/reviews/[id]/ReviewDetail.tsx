"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { ContentListPlaceholder } from "@/components/ContentList";
import { Nav } from "@/components/Nav";
import { ReviewForm } from "@/components/ReviewForm";
import styles from "@/components/Reviews.module.css";
import { BackButton, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  ApiError,
  deleteReview,
  getMe,
  getReview,
  messageOf,
  updateReview,
  type Me,
  type Review,
} from "@/lib/api";
import { formatDate } from "@/lib/formatDate";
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
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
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
      if (error instanceof ApiError && error.status === 401) {
        router.replace(loginPath(`/reviews/${id}`));
      } else {
        setProblem(messageOf(error));
      }
    } finally {
      setBusy(false);
    }
  }

  const alert = problem && (
    <p className={screen.problem} role="alert">
      {problem}
    </p>
  );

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
      <Screen wide back={<BackButton label="후기로 돌아가기" onClick={() => goTo("view")} />}>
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
            {alert}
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
      wide
      back={
        <BackButton
          label="뒤로 가기"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/reviews"))}
        />
      }
      nav={<Nav me={me} path={`/reviews/${id}`} onSignedOut={load} onProblem={setProblem} />}
    >
      {!review &&
        (problem ? (
          <div className={screen.body}>
            <h1 className={screen.title}>후기를 불러오지 못했어요</h1>
            <div className={screen.bottom}>
              {alert}
              <Button onClick={load}>다시 시도</Button>
            </div>
          </div>
        ) : (
          <ContentListPlaceholder />
        ))}
      {review && (
        <>
          <Link className={styles.about} href={`/contents/${review.contentId}`}>
            {review.contentTitle}
          </Link>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            {review.title}
          </h1>
          <p className={styles.meta}>
            {review.author} · {formatDate(review.createdAt)}
            {review.updatedAt !== review.createdAt && " · 수정됨"}
            {review.rating !== null && ` · 별점 ${review.rating}점`}
          </p>
          <p className={styles.body}>{review.body}</p>
          <div className={screen.bottom}>
            {alert}
            <p className={screen.saved} role="status">
              {saved && "후기를 수정했어요."}
            </p>
            {review.mine && (
              <>
                <Button onClick={() => goTo("edit")}>수정</Button>
                <Button variant="secondary" onClick={() => goTo("confirm")}>
                  지우기
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </Screen>
  );
}
