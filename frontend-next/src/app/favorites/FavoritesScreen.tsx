"use client";

import { useEffect, useState } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { ContentList, ContentListPlaceholder } from "@/components/ContentList";
import styles from "@/components/Contents.module.css";
import { Nav } from "@/components/Nav";
import { BackLink, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import { getFavorites, getMe, messageOf, type Content, type Me } from "@/lib/api";
import { useFavorites } from "@/lib/useFavorites";

/** The bowl is heaped once this many contents are favorited. */
const FULL_BOWL = 5;

async function fetchFavorites() {
  const me = await getMe();
  return { me, contents: me.authenticated ? await getFavorites() : [] };
}

export function FavoritesScreen() {
  const [me, setMe] = useState<Me>();
  const [contents, setContents] = useState<Content[]>([]);
  const [problem, setProblem] = useState("");
  const favorites = useFavorites(setProblem);

  function load() {
    fetchFavorites().then(
      (loaded) => {
        favorites.replace(loaded.contents);
        setContents(loaded.contents);
        setMe(loaded.me);
        setProblem("");
      },
      (error) => setProblem(messageOf(error)),
    );
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const back = <BackLink href="/" />;
  const nav = <Nav me={me} path="/favorites" onSignedOut={load} onProblem={setProblem} />;

  if (!me) {
    return (
      <Screen wide back={back} nav={nav}>
        {problem ? (
          <div className={screen.body}>
            <h1 className={screen.title}>찜 목록을 불러오지 못했어요</h1>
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

  const count = favorites.ids.size;

  if (count === 0) {
    return (
      <Screen back={back} nav={nav}>
        <div className={screen.body}>
          <Bowl fill={0} />
          <h1 className={screen.title}>
            {me.authenticated ? "아직 찜한 혜택이 없어요" : "로그인하면 찜한 혜택을 모아 볼 수 있어요"}
          </h1>
          {me.authenticated && <p className={screen.lead}>마음에 드는 혜택으로 밥그릇을 채워 보세요.</p>}
          {problem && (
            <p className={styles.problem} role="alert">
              {problem}
            </p>
          )}
          <div className={screen.bottom}>
            {me.authenticated ? (
              <ButtonLink href="/">혜택 둘러보기</ButtonLink>
            ) : (
              <ButtonLink href="/login?next=%2Ffavorites">로그인</ButtonLink>
            )}
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen wide back={back} nav={nav}>
      <div className={screen.body}>
        <Bowl fill={Math.min(count / FULL_BOWL, 1)} />
        <h1 className={screen.title}>찜한 혜택 {count}개</h1>
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
        <ContentList
          contents={contents.filter(({ contentId }) => favorites.ids.has(contentId))}
          favoriteIds={favorites.ids}
          onToggle={(id) => favorites.toggle(id, true)}
        />
      </div>
    </Screen>
  );
}
