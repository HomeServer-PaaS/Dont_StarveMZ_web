"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { ContentListPlaceholder } from "@/components/ContentList";
import { ReviewForm } from "@/components/ReviewForm";
import { BackLink, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  ApiError,
  createReview,
  getContent,
  getMe,
  messageOf,
  type Content,
  type Review,
} from "@/lib/api";
import { loginPath } from "@/lib/loginPath";

export function NewReview() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [content, setContent] = useState<Content>();
  const [missing, setMissing] = useState(false);
  const [problem, setProblem] = useState("");
  const [created, setCreated] = useState<Review>();
  const doneTitle = useRef<HTMLHeadingElement>(null);

  function load() {
    Promise.all([getMe(), getContent(id)]).then(
      ([me, loaded]) => {
        if (me.authenticated) setContent(loaded);
        else router.replace(loginPath(`/contents/${id}/reviews/new`));
        setProblem("");
      },
      (error) => {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          setMissing(true);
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

  useEffect(() => {
    if (created) doneTitle.current?.focus();
  }, [created]);

  if (created) {
    return (
      <Screen>
        <div className={screen.body}>
          <h1 className={screen.title} ref={doneTitle} tabIndex={-1}>
            후기를 등록했어요
          </h1>
          <p className={screen.lead}>경험을 나눠 주셔서 고마워요.</p>
          <div className={screen.bottom}>
            <Button onClick={() => router.replace(`/reviews/${created.reviewId}`)}>
              내 후기 보기
            </Button>
            <Button variant="secondary" onClick={() => router.replace(`/contents/${id}`)}>
              혜택으로 돌아가기
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  const back = <BackLink href={missing ? "/" : `/contents/${id}`} />;

  if (missing) {
    return (
      <Screen back={back}>
        <div className={screen.body}>
          <h1 className={screen.title}>없어진 혜택이에요</h1>
          <p className={screen.lead}>더는 볼 수 없는 혜택이라 후기를 쓸 수 없어요.</p>
          <div className={screen.bottom}>
            <ButtonLink href="/">다른 혜택 보기</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen wide back={back}>
      <h1 className={screen.title}>후기 쓰기</h1>
      {problem && (
        <div className={screen.bottom}>
          <p className={screen.problem} role="alert">
            {problem}
          </p>
          <Button onClick={load}>다시 시도</Button>
        </div>
      )}
      {!content && !problem && <ContentListPlaceholder />}
      {content && (
        <>
          <p className={screen.lead}>{content.title}</p>
          <ReviewForm
            submitLabel="등록하기"
            busyLabel="등록하는 중"
            onSubmit={async (values) =>
              setCreated(await createReview({ contentId: content.contentId, ...values }))
            }
          />
        </>
      )}
    </Screen>
  );
}
