"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { ChoiceField } from "@/components/ChoiceField";
import { Nav } from "@/components/Nav";
import { NotLoaded, Problem } from "@/components/Problem";
import { BackButton, BackLink, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import { TextField } from "@/components/TextField";
import {
  getMe,
  getProfile,
  isSignedOut,
  logout,
  messageOf,
  updateProfile,
  withdraw,
  type Me,
  type Profile,
} from "@/lib/api";
import { formatDate } from "@/lib/formatDate";
import { INTERESTS } from "@/lib/interests";
import { loginPath } from "@/lib/loginPath";
import { checkNickname } from "@/lib/validation";
import styles from "./MyPage.module.css";

const PATH = "/mypage";

export function MyPageScreen() {
  const router = useRouter();
  const [me, setMe] = useState<Me>();
  const [profile, setProfile] = useState<Profile>();
  const [step, setStep] = useState<"profile" | "confirm" | "withdrawn">("profile");
  const [nickname, setNickname] = useState("");
  const [interest, setInterest] = useState<string | null>(null);
  const [nicknameError, setNicknameError] = useState<string>();
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const nicknameInput = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  function fail(error: unknown) {
    if (isSignedOut(error)) router.replace(loginPath(PATH));
    else setProblem(messageOf(error));
  }

  function load() {
    Promise.all([getMe(), getProfile()]).then(([loadedMe, loadedProfile]) => {
      setMe(loadedMe);
      setProfile(loadedProfile);
      setNickname(loadedProfile.nickname);
      setInterest(loadedProfile.interest);
      setProblem("");
    }, fail);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem("");
    setSaved(false);

    const error = checkNickname(nickname);
    setNicknameError(error);
    if (error) return nicknameInput.current?.focus();

    setBusy(true);
    try {
      const updated = await updateProfile({ nickname: nickname.trim(), interest });
      setProfile(updated);
      setNickname(updated.nickname);
      setInterest(updated.interest);
      setSaved(true);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (busy) return;
    setProblem("");
    setBusy(true);
    try {
      await logout();
      router.replace("/");
    } catch (error) {
      fail(error);
      setBusy(false);
    }
  }

  async function closeAccount() {
    if (busy) return;
    setProblem("");
    setBusy(true);
    try {
      await withdraw();
      goTo("withdrawn");
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  if (step === "withdrawn") {
    return (
      <Screen>
        <div className={screen.body}>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            탈퇴를 마쳤어요
          </h1>
          <p className={screen.lead}>그동안 이용해 주셔서 고마워요.</p>
          <div className={screen.bottom}>
            <ButtonLink href="/">첫 화면으로</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  if (step === "confirm") {
    return (
      <Screen back={<BackButton label="내 정보로 돌아가기" onClick={() => !busy && goTo("profile")} />}>
        <div className={screen.body}>
          <h1 className={screen.title} ref={title} tabIndex={-1}>
            정말 탈퇴할까요?
          </h1>
          <p className={screen.lead}>
            회원 정보와 찜한 혜택이 모두 지워지고 되돌릴 수 없어요. 내가 쓴 후기는 “탈퇴한 사용자”
            이름으로 남으니, 원하지 않으면 먼저 지워 주세요. 같은 이메일로 다시 가입할 수는 있어요.
          </p>
          <div className={screen.bottom}>
            <Problem message={problem} />
            <Button onClick={() => !busy && goTo("profile")} busy={busy}>
              계속 이용하기
            </Button>
            <Button variant="secondary" onClick={closeAccount} busy={busy}>
              {busy ? "탈퇴하는 중" : "탈퇴하기"}
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  const back = <BackLink href="/" />;
  const nav = <Nav me={me} path={PATH} />;

  if (!profile) {
    return (
      <Screen back={back} nav={nav}>
        <NotLoaded title="내 정보를 불러오지 못했어요" problem={problem} onRetry={load} />
      </Screen>
    );
  }

  return (
    <Screen back={back} nav={nav}>
      <form className={screen.body} onSubmit={save} noValidate>
        <h1 className={screen.title} ref={title} tabIndex={-1}>
          내 정보
        </h1>

        {profile.editable && (
          <div className={screen.fields}>
            <div className={screen.field}>
              <TextField
                ref={nicknameInput}
                label="닉네임 (필수)"
                type="text"
                name="nickname"
                autoComplete="nickname"
                autoCapitalize="none"
                value={nickname}
                error={nicknameError}
                onChange={(event) => {
                  setNickname(event.target.value);
                  setNicknameError(undefined);
                  setSaved(false);
                }}
              />
            </div>
            <div className={screen.field}>
              <ChoiceField
                label="관심 분야 (선택)"
                name="interest"
                options={INTERESTS}
                noneLabel="없음"
                value={interest}
                onChange={(next) => {
                  setInterest(next);
                  setSaved(false);
                }}
              />
            </div>
          </div>
        )}

        <section className={styles.readOnly} aria-labelledby="read-only-title">
          <h2 className={styles.readOnlyTitle} id="read-only-title">
            바꿀 수 없는 정보
          </h2>
          <dl className={styles.list}>
            {!profile.editable && (
              <div>
                <dt>닉네임</dt>
                <dd>{profile.nickname}</dd>
              </div>
            )}
            {profile.email && (
              <div>
                <dt>이메일</dt>
                <dd>{profile.email}</dd>
              </div>
            )}
            <div>
              <dt>가입일</dt>
              <dd>{formatDate(profile.joinedAt)}</dd>
            </div>
          </dl>
        </section>

        <div className={screen.bottom}>
          <Problem message={problem} />
          <p className={screen.saved} role="status">
            {saved && "내 정보를 저장했어요."}
          </p>
          {profile.editable ? (
            <Button type="submit" busy={busy}>
              저장
            </Button>
          ) : (
            <p className={screen.switch}>데모 계정은 수정하거나 탈퇴할 수 없어요.</p>
          )}
          <Button variant="secondary" onClick={signOut} busy={busy}>
            로그아웃
          </Button>
          {profile.editable && (
            <button className={styles.withdraw} type="button" onClick={() => !busy && goTo("confirm")}>
              회원 탈퇴
            </button>
          )}
        </div>
      </form>
    </Screen>
  );
}
