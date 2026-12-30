import './cardTile.css';

import { type Card } from '@/features/decks/domain/deck';
import { CardPainting } from '@/features/decks/presentation/CardPainting';
import { type Rarity } from '@/shared/lib/cards';
import { cn } from '@/shared/lib/cn';

const rarityStyles: Record<Rarity, string> = {
  common: 'text-glyph-common',
  rare: 'text-glyph-rare',
  legendary: 'text-glyph-legendary',
};

interface CardTileProps {
  card: Card;
  position: number;
}

export function CardTile({ card, position }: CardTileProps) {
  return (
    <div
      className={cn(
        'game-card relative isolate aspect-[8/9] w-full overflow-hidden rounded-tile bg-panel transition-[translate,rotate] duration-300 ease-spring motion-safe:hover:-translate-y-1',
        position % 2 === 0 ? 'motion-safe:hover:-rotate-[1.5deg]' : 'motion-safe:hover:rotate-[1.5deg]',
        rarityStyles[card.rarity],
      )}
    >
      <CardPainting id={card.id} />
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
