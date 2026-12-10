"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ContentListPlaceholder } from "@/components/ContentList";
import styles from "@/components/Contents.module.css";
import { BackButton, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  ApiError,
  getContent,
  getFavorites,
  getMe,
  messageOf,
  type Content,
  type Me,
} from "@/lib/api";
import { useFavorites } from "@/lib/useFavorites";

async function fetchDetail(id: string) {
  const [me, content] = await Promise.all([getMe(), getContent(id)]);
  return { me, content, favorites: me.authenticated ? await getFavorites() : [] };
}

export function ContentDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [me, setMe] = useState<Me>();
  const [content, setContent] = useState<Content>();
  const [missing, setMissing] = useState(false);
  const [problem, setProblem] = useState("");
  const favorites = useFavorites(setProblem);

  function load() {
    fetchDetail(id).then(
      (loaded) => {
        favorites.replace(loaded.favorites);
        setMe(loaded.me);
        setContent(loaded.content);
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

  const top = (
    <BackButton
      label="뒤로 가기"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
    />
  );

  if (missing) {
    return (
      <Screen top={top}>
        <div className={screen.body}>
          <Bowl fill={0} />
          <h1 className={screen.title}>없어진 글이에요</h1>
          <p className={screen.lead}>주소가 바뀌었거나 더는 볼 수 없는 글이에요.</p>
          <div className={screen.bottom}>
            <ButtonLink href="/">다른 혜택 보기</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  if (!content) {
    return (
      <Screen wide top={top}>
        {problem ? (
          <div className={screen.body}>
            <h1 className={screen.title}>글을 불러오지 못했어요</h1>
            <p className={styles.problem} role="alert">
              {problem}
            </p>
            <div className={screen.bottom}>
              <Button onClick={load}>다시 시도</Button>
            </div>
          </div>
        ) : (
          <ContentListPlaceholder />
        )}
      </Screen>
    );
  }

  const favorite = favorites.ids.has(content.contentId);
  const sourceUrl = /^https?:\/\//.test(content.sourceUrl ?? "") ? content.sourceUrl : null;

  return (
    <Screen wide top={top}>
      <p className={styles.category}>
        <CategoryIcon category={content.category} />
        {content.category}
      </p>
      <h1 className={screen.title}>{content.title}</h1>
      <p className={screen.lead}>{content.summary}</p>
      <p className={styles.article}>{content.body}</p>
      {content.sourceCode === "LOCAL_DEMO" ? (
        <p className={styles.note}>실제 정책이나 금융상품 정보가 아니에요.</p>
      ) : (
        sourceUrl && (
          <a className={styles.source} href={sourceUrl} target="_blank" rel="noreferrer">
            원문 보기 (새 창)
          </a>
        )
      )}

      <div className={styles.sticky}>
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
        <Button
          variant={favorite ? "secondary" : "primary"}
          onClick={() => favorites.toggle(content.contentId, me?.authenticated ?? false)}
        >
          {favorite ? "찜 해제" : "찜하기"}
        </Button>
      </div>
    </Screen>
  );
}
