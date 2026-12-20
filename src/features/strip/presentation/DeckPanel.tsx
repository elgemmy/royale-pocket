import { type ReactNode, useId } from 'react';

export function DeckPanel({ label, children }: { label: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="deck-panel flex min-w-0 flex-col gap-3 lg:gap-4">
      <p id={id} className="flex flex-wrap items-center gap-2 text-label font-medium text-accent">
        {label}
      </p>
      {children}
    </section>
  );
}
