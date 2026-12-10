import { useId } from 'react';

import { Icon } from '@/design-system';
import { CardTile } from '@/features/decks';
import { formatElixir, type LaunchCard } from '@/features/strip/domain/strip';

interface DeckLineupProps {
  name: string;
  cards: readonly LaunchCard[];
  level?: 1 | 2 | 3;
}

/** A deck as the strip shows it: the name, a large elixir numeral and the eight cards. */
export function DeckLineup({ name, cards, level = 2 }: DeckLineupProps) {
  const titleId = useId();
  const Heading = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';

  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-4 md:gap-6">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <Heading id={titleId} className="font-heading text-heading font-medium">
          {name}
        </Heading>
        <p className="flex items-center gap-2">
          <Icon name="droplet" className="size-6 text-elixir" />
          <span className="font-heading text-title font-medium">{formatElixir(cards)}</span>
          <span className="text-small text-ink-muted">average elixir</span>
        </p>
      </header>
      <ul aria-label={`Cards in ${name}`} className="grid grid-cols-4 gap-2 md:grid-cols-8 md:gap-3">
        {cards.map((card, index) => (
          <li key={card.id}>
            <CardTile card={card} position={index} />
            <p className="mt-1 text-center text-micro text-ink-soft">{card.name}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
