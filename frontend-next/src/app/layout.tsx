import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "굶지마MZ", template: "%s | 굶지마MZ" },
  description: "청년을 위한 금융, 생활 혜택을 모아 보는 곳",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // Keeps the bottom button above the on-screen keyboard.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
