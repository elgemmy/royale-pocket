import { type ReactNode, useId } from 'react';

import { type LaunchCard } from '@/features/strip/domain/strip';
import { DeckLineup } from '@/features/strip/presentation/DeckLineup';

interface DeckHeroProps {
  label: ReactNode;
  name: string;
  cards: readonly LaunchCard[];
  /** The sender's optional gift or dare line. */
  line?: string;
  level?: 1 | 2;
}

/**
 * The one deck a page is about, in a padded panel. Home, a received deck and the share preview all use
 * it, so the sender previews exactly what the friend will see.
 */
export function DeckHero({ label, name, cards, line, level = 1 }: DeckHeroProps) {
  const labelId = useId();
  return (
    <section
      aria-labelledby={labelId}
      className="flex flex-col gap-6 rounded-card border border-line bg-panel px-4 py-7 md:gap-8 md:rounded-panel md:p-10"
    >
      <p id={labelId} className="flex items-center gap-2 text-label font-medium text-ink-muted">
        {label}
      </p>
      {line && <p className="border-l-2 border-accent pl-4 text-body-lg text-ink-soft">“{line}”</p>}
      <DeckLineup name={name} cards={cards} level={level} />
    </section>
  );
}
