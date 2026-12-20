import './cardWave.css';
import './cardTile.css';

import { type Card, type Rarity } from '@/features/decks/domain/deck';
import { CardPainting } from '@/features/decks/presentation/CardPainting';
import { cn } from '@/shared/lib/cn';

const rarityStyles: Record<Rarity, string> = {
  common: 'text-glyph-common',
  rare: 'text-glyph-rare',
  legendary: 'text-glyph-legendary',
};

interface CardTileProps {
  card: Card;
  position: number;
  waving?: boolean;
}

export function CardTile({ card, position, waving = false }: CardTileProps) {
  return (
    <div
      className={cn(
        'game-card relative isolate aspect-[8/9] w-full overflow-hidden rounded-tile bg-panel transition-[translate,rotate] duration-300 ease-spring motion-safe:hover:-translate-y-1',
        position % 2 === 0 ? 'motion-safe:hover:-rotate-[1.5deg]' : 'motion-safe:hover:rotate-[1.5deg]',
        rarityStyles[card.rarity],
        waving &&
          'motion-safe:animate-[card-wave_0.5s_var(--ease-out)_both] motion-safe:[animation-delay:calc(var(--i,0)*40ms)]',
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
