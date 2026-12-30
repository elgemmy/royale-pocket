/** The shoreline in miniature. The wakes and birds stay on the page
 * while each landmark responds to the link beneath it. */
export function Passage() {
  return (
    <svg
      viewBox="0 0 360 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-x-0 top-0 w-full text-ink-muted"
    >
      {/* Both wakes line up with the three drawings below. */}
      <g className="text-accent" opacity=".7">
        <path
          strokeDasharray="1 4"
          d="M92 42Q106 35 118 39M128 42Q137 45 147 40M213 40Q224 35 235 39M245 42Q257 46 267 41"
        />
        <path d="m122 40 1.6-2 1.5 2-1.5 2Zm117 0 1.5-2 1.5 2-1.5 2Z" />
      </g>
      <path
        opacity=".46"
        d="M8 41h17m-8 4h13m7 4h17m11 1h7m4-4h11m55-1h18m5 4h10m3-4h8m10 3h7m4-3h10m54 2h13m8 3h13m7-3h15m4-5h19"
      />

      <path opacity=".7" d="m105 22 3-2 4 2m4-6 3-2 4 2m103 3 4-2 4 2m9 8 3-2 3 2" />
    </svg>
  );
}

const sketches = {
  castle: {
    x: 0,
    drawing: (
      <g>
        <path d="m24 42 8-2 4-4 7 1m32-1 6 1 4 3 8 2M42 37V26h8v13m-10-13 6-12 6 12ZM68 39V24h8v13m-10-13 6-11 6 11ZM53 26V17h12v9m-14-9 8-12 8 12Z" />
        <path d="M50 30h18m-18-5h4v2h3v-2h4v2h3v-2h4M55 39v-3q4-7 8 0v3M38 40h42m-35 5h8m5-1h14M59 6V2" />
        <path className="text-accent" fill="currentColor" d="m60 2 7 1.5L60 5Z" />
        <path className="text-accent" strokeWidth="1.9" d="M46 30v2m26-4v3M59 20v1.7" />
        <path opacity=".7" d="M31 36v-9m-3 6 3-10 3 10m49 2v-7m-2 4 2-6 2 6" />
      </g>
    ),
  },
  bridge: {
    x: 120,
    drawing: (
      <g>
        <path d="M148 39h6V21h9v18h3a14 14 0 0 1 28 0h3V21h9v18h6M152 21l6-11 7 11Zm43 0 7-11 6 11ZM163 27h34m-34 3h34m-52 0h9m52 0h10m-63 10h10m33 0h11m-39 3h5m8-3h9" />
        <path d="M170 27v-3m7 3v-3m6 3v-3m7 3v-3m-32-14V7m44 3V7" />
        <g className="text-accent">
          <circle cx="158.5" cy="26.2" r="2.1" />
          <circle cx="201.5" cy="26.2" r="2.1" />
        </g>
      </g>
    ),
  },
  light: {
    x: 240,
    drawing: (
      <g>
        <path
          className="fill-accent"
          stroke="none"
          opacity=".17"
          d="m295 16-32-8v13l32-2Zm12 0 28-8v13l-28-2Z"
        />
        <path d="m271 41 10-2 6-4 7 1 3-16h8l3 15 7-1 3 4 11 3M294 20h14m-12-5h10v5h-10zm-2 0 7-6 7 6Zm7-6V6M296 26l10 3m-11 0 12 3m-24 10h35m-30 3h8m7-1h8M285 36v-8m-3 4 3-10 3 10m26 2v-7m-3 4 3-10 3 10" />
        <path className="text-accent" strokeWidth="2.5" d="M301 17.5h.2" />
        <path className="text-accent" d="M301 36v2m0-31 6 .8" />
      </g>
    ),
  },
};

export function Landmark({ place }: { place: keyof typeof sketches }) {
  const { x, drawing } = sketches[place];
  return (
    <svg
      viewBox={String(x) + ' 0 120 56'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="w-full overflow-visible text-ink-muted transition-[color,translate] duration-200 ease-out group-hover:text-accent group-focus-visible:text-accent group-active:text-accent group-hover:motion-safe:-translate-y-0.5 group-active:motion-safe:translate-y-0.5"
    >
      {drawing}
    </svg>
  );
}
