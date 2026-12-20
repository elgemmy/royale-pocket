import { useId } from 'react';
import { Icon } from '@/design-system';
import { CardTile } from '@/features/decks';
import { formatElixir, type LaunchCard } from '@/features/strip/domain/strip';

interface DeckLineupProps {
  name: string;
  cards: readonly LaunchCard[];
  level: 1 | 2;
}
export function DeckLineup({ name, cards, level }: DeckLineupProps) {
  const id = useId();
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <article aria-labelledby={id} className="deck-lineup min-w-0">
      <header className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mb-7">
        <Heading id={id} className="min-w-0 text-title text-balance wrap-anywhere">
          {name}
        </Heading>
        <p
          className="flex items-center gap-1.5 text-label font-semibold text-ink-soft tabular-nums"
          title="Average elixir"
        >
          <Icon name="droplet" className="size-4.5 fill-elixir/25 text-elixir" />
          {formatElixir(cards)} <span className="sr-only">average elixir</span>
        </p>
      </header>
      <ul aria-label={'Cards in ' + name} className="grid grid-cols-4 gap-x-2 gap-y-3 sm:gap-x-3 lg:gap-y-4">
        {cards.map((card, index) => (
          <li key={card.id} className="flex min-w-0 flex-col gap-1.5">
            <CardTile card={card} position={index} />
            <p aria-hidden="true" className="text-center text-micro leading-tight text-ink-soft">
              {card.name}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
