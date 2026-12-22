"use client";

import { useId, type Ref, type TextareaHTMLAttributes } from "react";
import styles from "./TextField.module.css";

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className"> & {
  label: string;
  error?: string;
  ref?: Ref<HTMLTextAreaElement>;
};

/** A TextField for several lines. */
export function TextArea({ label, error, ...textarea }: Props) {
  const id = useId();

  return (
    <div>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <textarea
        {...textarea}
        id={id}
        className={`${styles.input} ${styles.multiline}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
