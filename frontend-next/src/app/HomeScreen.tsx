"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ContentList, ContentListPlaceholder } from "@/components/ContentList";
import styles from "@/components/Contents.module.css";
import { Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  getContents,
  getFavorites,
  getMe,
  logout,
  messageOf,
  type Content,
  type Me,
} from "@/lib/api";
import { useFavorites } from "@/lib/useFavorites";

const ALL = "전체";

async function fetchHome() {
  const [me, contents] = await Promise.all([getMe(), getContents()]);
  return { me, contents, favorites: me.authenticated ? await getFavorites() : [] };
}

export function HomeScreen() {
  const [me, setMe] = useState<Me>();
  const [contents, setContents] = useState<Content[]>();
  const [category, setCategory] = useState(ALL);
  const [problem, setProblem] = useState("");
  const favorites = useFavorites(setProblem);

  function load() {
    return fetchHome().then(
      (loaded) => {
        favorites.replace(loaded.favorites);
        setMe(loaded.me);
        setContents(loaded.contents);
        setProblem("");
      },
      (error) => setProblem(messageOf(error)),
    );
  }

  // Runs on every visit. Next.js keeps the list and scroll position in between.
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signOut() {
    try {
      await logout();
      await load();
    } catch (error) {
      setProblem(messageOf(error));
    }
  }

  const categories = [ALL, ...new Set(contents?.map((content) => content.category))];
  const selected = categories.includes(category) ? category : ALL;
  const visible = contents?.filter((content) => selected === ALL || content.category === selected);

  return (
    <Screen
      wide
      top={
        <div className={styles.bar}>
          <span className={styles.brand}>굶지마MZ</span>
          {me && (
            <div className={styles.actions}>
              <Link className={styles.action} href="/favorites">
                내 찜
              </Link>
              {me.authenticated ? (
                <button className={styles.action} type="button" onClick={signOut}>
                  로그아웃
                </button>
              ) : (
                <Link className={styles.action} href="/login">
                  로그인
                </Link>
              )}
            </div>
          )}
        </div>
      }
    >
      <h1 className={screen.title}>
        {me?.authenticated ? (
          <>
            {me.displayName}님,
            <br />
            오늘은 뭘 아껴 볼까요?
          </>
        ) : (
          <>
            놓치기 아까운 혜택,
            <br />
            굶지 말고 챙겨 가세요
          </>
        )}
      </h1>

      {problem && (
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      )}
      {!contents && problem && (
        <div className={screen.fields}>
          <Button onClick={load}>다시 시도</Button>
        </div>
      )}
      {!contents && !problem && <ContentListPlaceholder />}

      {visible && (
        <>
          <div className={styles.chips} role="group" aria-label="분류">
            {categories.map((name) => (
              <button
                className={styles.chip}
                key={name}
                type="button"
                aria-pressed={name === selected}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <p className={screen.lead}>아직 등록된 혜택이 없어요.</p>
          ) : (
            <ContentList
              contents={visible}
              favoriteIds={favorites.ids}
              onToggle={(id) => favorites.toggle(id, me?.authenticated ?? false)}
            />
          )}
          {visible.some(({ sourceCode }) => sourceCode === "LOCAL_DEMO") && (
            <p className={styles.note}>
              [샘플] 글은 화면 확인용 예시예요. 실제 정책이나 금융상품 정보가 아니에요.
            </p>
          )}
        </>
      )}
    </Screen>
  );
}
