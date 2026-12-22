"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import screen from "@/components/Screen.module.css";
import { TextArea } from "@/components/TextArea";
import { TextField } from "@/components/TextField";
import { ApiError, messageOf, type ReviewValues } from "@/lib/api";
import { checkReviewBody, checkReviewTitle } from "@/lib/validation";
import styles from "./Reviews.module.css";

const RATINGS = [null, 1, 2, 3, 4, 5];

/** The fields for writing or editing a review. Fill in `initial` to edit. */
export function ReviewForm({
  initial = { title: "", body: "", rating: null },
  submitLabel,
  busyLabel,
  onSubmit,
}: {
  initial?: ReviewValues;
  submitLabel: string;
  busyLabel: string;
  /** Saves the review and moves on to another screen. If it throws, the form shows the error. */
  onSubmit: (values: ReviewValues) => Promise<void>;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const bodyInput = useRef<HTMLTextAreaElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setProblem("");

    const found = { title: checkReviewTitle(values.title), body: checkReviewBody(values.body) };
    setErrors(found);
    if (found.title) return titleInput.current?.focus();
    if (found.body) return bodyInput.current?.focus();

    setBusy(true);
    try {
      await onSubmit({ ...values, title: values.title.trim(), body: values.body.trim() });
    } catch (error) {
      // Going to log in at once would throw away what they wrote.
      const signedOut = error instanceof ApiError && error.status === 401;
      setProblem(
        signedOut
          ? "로그인이 끝났어요. 쓴 내용을 복사해 두고 다시 로그인해 주세요."
          : messageOf(error),
      );
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className={screen.fields}>
        <div className={screen.field}>
          <TextField
            ref={titleInput}
            label="제목 (필수)"
            type="text"
            name="title"
            required
            value={values.title}
            error={errors.title}
            onChange={(event) => {
              setValues({ ...values, title: event.target.value });
              setErrors({ ...errors, title: undefined });
            }}
          />
        </div>
        <div className={screen.field}>
          <TextArea
            ref={bodyInput}
            label="내용 (필수)"
            name="body"
            rows={7}
            required
            value={values.body}
            error={errors.body}
            onChange={(event) => {
              setValues({ ...values, body: event.target.value });
              setErrors({ ...errors, body: undefined });
            }}
          />
        </div>
        <div className={screen.field}>
          <fieldset className={styles.rating}>
            <legend>별점 (선택)</legend>
            <div className={styles.choices}>
              {RATINGS.map((rating) => (
                <label className={styles.choice} key={rating ?? "none"}>
                  <input
                    type="radio"
                    name="rating"
                    checked={values.rating === rating}
                    onChange={() => setValues({ ...values, rating })}
                  />
                  <span>{rating === null ? "안 줄래요" : `${rating}점`}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
      <div className={screen.bottom}>
        {problem && (
          <p className={screen.problem} role="alert">
            {problem}
          </p>
        )}
        <Button type="submit" busy={busy}>
          {busy ? busyLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
