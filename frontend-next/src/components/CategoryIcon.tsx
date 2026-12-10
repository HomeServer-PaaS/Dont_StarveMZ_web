const ICONS: Record<string, React.ReactNode> = {
  식비: (
    <>
      <path d="M6 11a6 5.5 0 0 1 12 0z" fill="#b4bfcc" />
      <path d="M2.5 11h19c0 4-2.4 6.6-5.5 7.6V20H8v-1.4C4.9 17.6 2.5 15 2.5 11z" fill="#2468f2" />
    </>
  ),
  금융: (
    <>
      <circle cx="12" cy="12" r="9.5" fill="#f5a524" />
      <path d="M7.5 9l2.2 6.5L12 9l2.3 6.5L16.5 9" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  생활: (
    <>
      <path d="M4.5 19.5C3 10 9.5 4.5 20.5 4c0 11-5.5 17-16 15.5z" fill="#16b378" />
      <path d="M5 19l8-8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  주거: <path d="M12 2.5l9.5 8.5H19v8.5a1 1 0 0 1-1 1h-3.5v-6h-5v6H6a1 1 0 0 1-1-1V11H2.5z" fill="#7a5af8" />,
  교통: (
    <>
      <circle cx="8" cy="18.5" r="2.5" fill="#4e5968" />
      <circle cx="16" cy="18.5" r="2.5" fill="#4e5968" />
      <rect x="3.5" y="3.5" width="17" height="14.5" rx="3" fill="#0fa3b1" />
      <rect x="6" y="6.5" width="12" height="5.5" rx="1" fill="#fff" />
    </>
  ),
};

const OTHER = <path d="M4 4h7.5L21 13.5 13.5 21 4 11.5z" fill="#6b7684" />;

export function CategoryIcon({ category }: { category: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[category] ?? OTHER}
    </svg>
  );
}
