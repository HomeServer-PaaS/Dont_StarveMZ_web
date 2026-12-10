"use client";

import { useEffect, useState } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
import styles from "@/components/Screen.module.css";
import { getMe, logout, messageOf, type Me } from "@/lib/api";

export function HomeScreen() {
  const [me, setMe] = useState<Me>();
  const [problem, setProblem] = useState("");

  function load() {
    getMe().then(
      (loaded) => {
        setMe(loaded);
        setProblem("");
      },
      (error) => setProblem(messageOf(error)),
    );
  }

  useEffect(load, []);

  async function signOut() {
    try {
      await logout();
      load();
    } catch (error) {
      setProblem(messageOf(error));
    }
  }

  return (
    <Screen>
      <div className={styles.body}>
        <Bowl fill={me?.authenticated ? 1 : 0.5} />
        {!me && problem && <h1 className={styles.title}>화면을 불러오지 못했어요</h1>}
        {me && (
          <h1 className={styles.title}>
            {me.authenticated ? (
              <>
                {me.displayName}님,
                <br />
                오늘도 든든하게 아껴 봐요
              </>
            ) : (
              <>
                놓치기 아까운 혜택,
                <br />
                굶지 말고 챙겨 가세요
              </>
            )}
          </h1>
        )}
        {me && !me.authenticated && (
          <p className={styles.lead}>청년을 위한 금융, 생활 혜택을 모아 드려요.</p>
        )}

        <div className={styles.bottom}>
          {problem && (
            <p className={styles.problem} role="alert">
              {problem}
            </p>
          )}
          {!me && problem && <Button onClick={load}>다시 시도</Button>}
          {me?.authenticated && (
            <Button variant="secondary" onClick={signOut}>
              로그아웃
            </Button>
          )}
          {me && !me.authenticated && (
            <>
              <ButtonLink href="/signup">회원가입</ButtonLink>
              <ButtonLink href="/login" variant="secondary">
                로그인
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </Screen>
  );
}
