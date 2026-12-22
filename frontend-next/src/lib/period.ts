import type { ContentDetails } from "./api";

type Period = ContentDetails["period"];

export type Deadline = {
  status: "closed" | "soon" | "open";
  label: string;
};

const DAY = 24 * 60 * 60 * 1000;
/** Korea is UTC+9 all year. */
const KOREA_OFFSET = 9 * 60 * 60 * 1000;
/** Count down the days once this many or fewer are left. */
const SOON_DAYS = 7;

/** Midnight UTC of a `YYYY-MM-DD` date, or null if it is missing or not a real date. */
function parseDate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects dates such as 2026-02-30, which would roll over into the next month.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? date : null;
}

/** Leaves out the year when it is `knownYear`. */
function formatDate(date: Date, knownYear?: number): string {
  const year = date.getUTCFullYear();
  const day = `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
  return year === knownYear ? day : `${year}년 ${day}`;
}

/** The period in words, or null if there is nothing to show. */
export function periodText({ startDate, endDate, displayText }: Period): string | null {
  if (displayText) return displayText;

  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (start && end) {
    return `${formatDate(start)}부터 ${formatDate(end, start.getUTCFullYear())}까지`;
  }
  if (end) return `${formatDate(end)}까지`;
  if (start) return `${formatDate(start)}부터`;
  return null;
}

/** How close the end date is, counted in Korean dates wherever the device is. */
export function deadlineOf(period: Period, now = new Date()): Deadline | null {
  const end = parseDate(period.endDate);
  if (!end) return null;

  const koreanNow = new Date(now.getTime() + KOREA_OFFSET);
  const daysLeft = end.getTime() / DAY - Math.floor(koreanNow.getTime() / DAY);

  if (daysLeft < 0) return { status: "closed", label: "마감" };
  if (daysLeft === 0) return { status: "soon", label: "오늘 마감" };
  if (daysLeft <= SOON_DAYS) return { status: "soon", label: `D-${daysLeft}` };
  return { status: "open", label: `${formatDate(end, koreanNow.getUTCFullYear())}까지` };
}
