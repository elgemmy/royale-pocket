/** The mark on the courier's sail, above two wakes. */
export function Crest({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path fillRule="evenodd" d="M4 13 14 19 22 7 30 19 40 13 35 29H9ZM22 17l-2.8 4 2.8 4 2.8-4Z" />
      <circle cx="4" cy="12" r="2" />
      <circle cx="22" cy="6" r="2.2" />
      <circle cx="40" cy="12" r="2" />
      <path
        d="M9 33Q15 36 22 33T35 33M13 38Q17 40 22 38T31 38"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
