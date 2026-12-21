"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Bowl } from "@/components/Bowl";
import { Button } from "@/components/Button";
import { BackLink, Screen } from "@/components/Screen";
import styles from "@/components/Screen.module.css";
import { TextField } from "@/components/TextField";
import { login, messageOf } from "@/lib/api";
import { pathAfterLogin } from "@/lib/loginPath";
import { checkEmail } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem("");

    const found = {
      email: checkEmail(email),
      password: password ? undefined : "비밀번호를 입력해 주세요.",
    };
    setErrors(found);
    if (found.email) return emailInput.current?.focus();
    if (found.password) return passwordInput.current?.focus();

    setBusy(true);
    try {
      await login({ email: email.trim(), password });
      router.replace(pathAfterLogin());
    } catch (error) {
      setProblem(messageOf(error));
      setBusy(false);
      passwordInput.current?.select();
    }
  }

  return (
    <Screen back={<BackLink href="/" />}>
      <form className={styles.body} onSubmit={submit} noValidate>
        <Bowl fill={0.5} />
        <h1 className={styles.title}>
          굶지마MZ에
          <br />
          로그인해 주세요
        </h1>

        <div className={styles.fields}>
          <div className={styles.field}>
            <TextField
              ref={emailInput}
              label="이메일"
              type="email"
              name="email"
              autoComplete="username"
              autoCapitalize="none"
              value={email}
              error={errors.email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors({ ...errors, email: undefined });
              }}
            />
          </div>
          <div className={styles.field}>
            <TextField
              ref={passwordInput}
              label="비밀번호"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              error={errors.password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors({ ...errors, password: undefined });
              }}
            />
          </div>
        </div>

        <div className={styles.bottom}>
          {problem && (
            <p className={styles.problem} role="alert">
              {problem}
            </p>
          )}
          <Button type="submit" busy={busy}>
            {busy ? "로그인하는 중" : "로그인"}
          </Button>
          <p className={styles.switch}>
            처음이신가요? <Link href="/signup">회원가입</Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}
