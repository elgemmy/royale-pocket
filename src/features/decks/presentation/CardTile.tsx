import './cardWave.css';

import { Icon } from '@/design-system';
import { type Card, type Rarity } from '@/features/decks/domain/deck';
import { cardGlyph } from '@/features/decks/presentation/cardGlyphs';
import { cn } from '@/shared/lib/cn';

const rarityStyles: Record<Rarity, string> = {
  common: 'bg-tile-common text-glyph-common',
  rare: 'bg-tile-rare text-glyph-rare',
  legendary: 'bg-tile-legendary text-glyph-legendary',
};

interface CardTileProps {
  card: Card;
  /** Place in the deck. Neighbouring tiles tilt in opposite directions on hover. */
  position: number;
  /** Plays the wave once when the tile mounts. Remount the tile to play it again. */
  waving?: boolean;
}

export function CardTile({ card, position, waving = false }: CardTileProps) {
  return (
    <div
      className={cn(
        'group relative grid h-28 place-items-center rounded-tile transition-[translate,rotate] duration-300 ease-spring hover:-translate-y-1.5 md:h-36',
        position % 2 === 0 ? 'hover:-rotate-[1.5deg]' : 'hover:rotate-[1.5deg]',
        rarityStyles[card.rarity],
        waving &&
          'motion-safe:animate-[card-wave_0.5s_var(--ease-out)_both] motion-safe:[animation-delay:calc(var(--i,0)*40ms)]',
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-page text-micro font-bold text-elixir"
      >
        {card.elixir}
      </span>
      <Icon
        name={cardGlyph(card.id)}
        className="size-8 transition-[scale] duration-300 ease-spring group-hover:scale-112"
      />
      <span className="sr-only">
        {card.name}, {card.elixir} elixir
      </span>
    </div>
  );
}
