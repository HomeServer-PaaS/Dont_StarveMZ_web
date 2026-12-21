"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { BackButton, BackLink, Screen } from "@/components/Screen";
import styles from "@/components/Screen.module.css";
import { TextField } from "@/components/TextField";
import { ApiError, messageOf, signup } from "@/lib/api";
import { checkEmail, checkNewPassword, checkNickname } from "@/lib/validation";

const STEPS = [
  {
    name: "email",
    title: "이메일을 입력해 주세요",
    lead: "로그인할 때 사용해요.",
    label: "이메일",
    type: "email",
    autoComplete: "username",
    check: checkEmail,
  },
  {
    name: "password",
    title: "비밀번호를 정해 주세요",
    lead: "8자 이상으로 만들어 주세요.",
    label: "비밀번호",
    type: "password",
    autoComplete: "new-password",
    check: checkNewPassword,
  },
  {
    name: "nickname",
    title: "어떻게 불러 드릴까요?",
    lead: "화면에 보이는 이름이에요.",
    label: "닉네임",
    type: "text",
    autoComplete: "nickname",
    check: checkNickname,
  },
] as const;

type FieldName = (typeof STEPS)[number]["name"];

export function SignupForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({ email: "", password: "", nickname: "" });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [joinedName, setJoinedName] = useState<string>();
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const doneTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    inputs.current[STEPS[step].name]?.focus();
  }, [step]);

  useEffect(() => {
    if (joinedName !== undefined) doneTitle.current?.focus();
  }, [joinedName]);

  function showErrors(next: Partial<Record<FieldName, string>>) {
    setErrors(next);
    const first = STEPS.find(({ name }) => next[name]);
    if (first) inputs.current[first.name]?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem("");

    const found: Partial<Record<FieldName, string>> = {};
    for (const { name, check } of STEPS.slice(0, step + 1)) {
      const error = check(values[name]);
      if (error) found[name] = error;
    }
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }

    setBusy(true);
    try {
      const me = await signup({
        email: values.email.trim(),
        password: values.password,
        nickname: values.nickname.trim(),
      });
      setJoinedName(me.displayName);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) showErrors({ email: error.message });
      else setProblem(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  if (joinedName !== undefined) {
    return (
      <Screen>
        <div className={styles.body}>
          <Bowl fill={1} />
          <h1 className={styles.title} ref={doneTitle} tabIndex={-1}>
            {joinedName}님,
            <br />
            가입을 마쳤어요
          </h1>
          <div className={styles.bottom}>
            <ButtonLink href="/">시작하기</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <Screen
      back={
        step === 0 ? (
          <BackLink href="/" />
        ) : (
          <BackButton label="이전 단계로" onClick={() => setStep(step - 1)} />
        )
      }
    >
      <form className={styles.body} onSubmit={submit} noValidate>
        <Bowl fill={step / STEPS.length} />
        <h1 className={styles.title}>{current.title}</h1>
        <p className={styles.lead}>{current.lead}</p>
        <p className={styles.srOnly} role="status">
          {`${STEPS.length}단계 중 ${step + 1}단계`}
        </p>

        <div className={styles.fields}>
          {STEPS.slice(0, step + 1)
            .reverse()
            .map(({ name, label, type, autoComplete }) => (
              <div className={styles.field} key={name}>
                <div className={name === "email" ? undefined : styles.opening}>
                  <TextField
                    ref={(element) => {
                      inputs.current[name] = element;
                    }}
                    label={label}
                    type={type}
                    name={name}
                    autoComplete={autoComplete}
                    autoCapitalize="none"
                    value={values[name]}
                    error={errors[name]}
                    onChange={(event) => {
                      setValues({ ...values, [name]: event.target.value });
                      setErrors({ ...errors, [name]: undefined });
                    }}
                  />
                </div>
              </div>
            ))}
        </div>

        <div className={styles.bottom}>
          {problem && (
            <p className={styles.problem} role="alert">
              {problem}
            </p>
          )}
          <Button type="submit" busy={busy}>
            {!isLast ? "다음" : busy ? "가입하는 중" : "가입하기"}
          </Button>
          {step === 0 && (
            <p className={styles.switch}>
              이미 가입했나요? <Link href="/login">로그인</Link>
            </p>
          )}
        </div>
      </form>
    </Screen>
  );
}
