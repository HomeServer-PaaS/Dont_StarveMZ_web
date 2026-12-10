"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/**
 * Next.js keeps a page's state after you leave it. Wrap pages that must start over on each visit,
 * so that a typed password or another user's name does not reappear.
 */
export function FreshOnVisit({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);

  useLayoutEffect(() => () => setVisit((current) => current + 1), []);

  return <Fragment key={visit}>{children}</Fragment>;
}
