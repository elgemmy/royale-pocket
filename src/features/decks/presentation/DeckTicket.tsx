import { type CSSProperties, type ReactNode, useId, useState } from 'react';

import { ActionButton, Icon, Reveal, Tag } from '@/design-system';
import { type Deck, formatAverageElixir } from '@/features/decks/domain/deck';
import { CardTile } from '@/features/decks/presentation/CardTile';
import { cn } from '@/shared/lib/cn';

export interface DeckTicketProps {
  deck: Deck;
  /** Shown before "Copy to game", for example a share button. */
  shareAction?: ReactNode;
  className?: string;
}

/** One deck as a ticket: name, tags, average elixir, the eight cards, the note and the actions. */
export function DeckTicket({ deck, shareAction, className }: DeckTicketProps) {
  const titleId = useId();
  // Bumped on every copy. The tiles are keyed on it, so each click remounts them and restarts the wave.
  const [wave, setWave] = useState(0);

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        'flex w-full max-w-content flex-col gap-6 rounded-card border border-line bg-panel p-6 md:gap-7 md:rounded-panel md:p-9',
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h3 id={titleId} className="font-heading text-heading font-medium">
            {deck.name}
          </h3>
          <ul aria-label="Tags" className="flex flex-wrap gap-2 md:gap-4">
            {deck.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-label font-medium">
          <Icon name="droplet" className="text-elixir" />
          <span>{formatAverageElixir(deck)}</span>
        </p>
      </header>

      <Reveal
        as="ul"
        variant="deal"
        aria-label="Cards in this deck"
        className="grid grid-cols-4 gap-2.5 md:grid-cols-8 md:gap-3"
      >
        {deck.cards.map((card, index) => (
          <li key={card.id} style={{ '--i': index } as CSSProperties}>
            <CardTile key={wave} card={card} position={index} waving={wave > 0} />
          </li>
        ))}
      </Reveal>

      <footer className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <p className="grow basis-75 text-action text-ink-muted italic">“{deck.note}”</p>
        <div className="flex w-full flex-wrap gap-3 *:flex-1 md:w-auto md:*:flex-none">
          {shareAction}
          <ActionButton
            label="Copy to game"
            icon="copy"
            doneLabel="Copied"
            doneMessage="Copied. In the app this opens the deck in Clash Royale."
            // A demo: the real app opens the deck in Clash Royale here.
            onAction={() => true}
            onDone={() => {
              setWave((count) => count + 1);
            }}
            variant="primary"
            size="md"
          />
        </div>
      </footer>
    </article>
  );
}
