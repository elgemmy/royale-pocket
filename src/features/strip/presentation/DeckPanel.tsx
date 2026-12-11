import { type ReactNode, useId } from 'react';

/** The shared panel for a deck hero or the empty Ready state. */
export function DeckPanel({ label, children }: { label: ReactNode; children: ReactNode }) {
  const labelId = useId();
  return (
    <section
      aria-labelledby={labelId}
      className="flex flex-col gap-6 rounded-card border border-line bg-panel px-4 py-7 md:gap-8 md:rounded-panel md:p-10"
    >
      <p id={labelId} className="flex items-center gap-2 text-label font-medium text-ink-muted">
        {label}
      </p>
      {children}
    </section>
  );
}
