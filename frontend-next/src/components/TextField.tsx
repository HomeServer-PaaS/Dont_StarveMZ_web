"use client";

import { useId, useState, type InputHTMLAttributes, type Ref } from "react";
import styles from "./TextField.module.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({ label, error, type, ...input }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.box}>
        <input
          {...input}
          id={id}
          className={isPassword ? `${styles.input} ${styles.withToggle}` : styles.input}
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {isPassword && (
          <button
            className={styles.toggle}
            type="button"
            aria-label={shown ? "비밀번호 숨기기" : "비밀번호 보기"}
            onClick={() => setShown(!shown)}
          >
            {shown ? "숨기기" : "보기"}
          </button>
        )}
      </div>
      {error && (
        <p className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
