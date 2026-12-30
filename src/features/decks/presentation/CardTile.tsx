import './cardTile.css';

import { type Card } from '@/features/decks/domain/deck';
import { CardPainting } from '@/features/decks/presentation/CardPainting';
import { rarityStyles } from '@/features/decks/presentation/cardGlyphs';
import { cn } from '@/shared/lib/cn';

interface CardTileProps {
  card: Card;
  position: number;
}

export function CardTile({ card, position }: CardTileProps) {
  return (
    <div
      className={cn(
        'game-card relative isolate aspect-[8/9] w-full overflow-hidden rounded-tile transition-[translate,rotate] duration-300 ease-spring motion-safe:hover:-translate-y-1',
        position % 2 === 0 ? 'motion-safe:hover:-rotate-[1.5deg]' : 'motion-safe:hover:rotate-[1.5deg]',
        rarityStyles[card.rarity],
      )}
    >
      <CardPainting card={card} />
      <span
        aria-hidden="true"
        className="card-elixir absolute grid place-items-center rounded-full font-semibold tabular-nums"
      >
        {card.elixir}
      </span>
      <span className="sr-only">
        {card.name}, {card.elixir} elixir
      </span>
    </div>
  );
}
