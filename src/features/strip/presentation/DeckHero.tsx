import { type ReactNode } from 'react';

import { type LaunchCard } from '@/features/strip/domain/strip';
import { DeckLineup } from '@/features/strip/presentation/DeckLineup';
import { DeckPanel } from '@/features/strip/presentation/DeckPanel';

interface DeckHeroProps {
  label: ReactNode;
  name: string;
  cards: readonly LaunchCard[];
  /** The sender's optional gift or dare line. */
  line?: string;
  level?: 1 | 2;
}

/**
 * The one deck a page is about. Home, a saved deck, a received deck and the share
 * preview all use it, so the sender previews exactly what the friend will see.
 */
export function DeckHero({ label, name, cards, line, level = 1 }: DeckHeroProps) {
  return (
    <DeckPanel label={label}>
      {line && (
        <p className="border-l-2 border-accent pl-4 text-body-lg wrap-anywhere text-ink-soft">“{line}”</p>
      )}
      <DeckLineup name={name} cards={cards} level={level} />
    </DeckPanel>
  );
}
