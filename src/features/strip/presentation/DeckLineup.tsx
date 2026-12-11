import { useId } from 'react';

import { Icon } from '@/design-system';
import { CardTile } from '@/features/decks';
import { formatElixir, type LaunchCard } from '@/features/strip/domain/strip';

interface DeckLineupProps {
  name: string;
  cards: readonly LaunchCard[];
  level?: 1 | 2 | 3;
}

/** A deck as the strip shows it: the name, its average elixir and the eight cards, each named. */
export function DeckLineup({ name, cards, level = 2 }: DeckLineupProps) {
  const titleId = useId();
  const Heading = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';

  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-6 md:gap-8">
      <header className="flex flex-col gap-2">
        <Heading id={titleId} className="font-heading text-title font-medium text-balance">
          {name}
        </Heading>
        <p className="flex items-center gap-2">
          <Icon name="droplet" className="text-elixir" />
          <span className="font-heading text-subheading font-medium">{formatElixir(cards)}</span>
          <span className="text-small text-ink-muted">average elixir</span>
        </p>
      </header>
      <ul
        aria-label={`Cards in ${name}`}
        className="grid grid-cols-4 gap-x-2.5 gap-y-5 md:grid-cols-8 md:gap-4"
      >
        {cards.map((card, index) => (
          <li key={card.id} className="flex min-w-0 flex-col gap-2">
            <CardTile card={card} position={index} />
            <p
              aria-hidden="true"
              className="text-center text-micro tracking-tight hyphens-auto text-ink-soft"
            >
              {card.name}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
