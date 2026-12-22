"use client";

import { useEffect } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";

/** Replaces a screen that crashed while rendering. */
export default function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Screen>
      <div className={screen.body}>
        <Bowl fill={0} />
        <h1 className={screen.title}>화면을 보여 드리지 못했어요</h1>
        <p className={screen.lead}>다시 시도해도 안 되면 첫 화면에서 다시 들어와 주세요.</p>
        <div className={screen.bottom}>
          <Button onClick={retry}>다시 시도</Button>
          <ButtonLink variant="secondary" href="/">
            첫 화면으로
          </ButtonLink>
        </div>
      </div>
    </Screen>
  );
}
