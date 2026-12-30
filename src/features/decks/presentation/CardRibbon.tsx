import type { Card } from '@/features/decks/domain/deck';
import { CardPainting } from '@/features/decks/presentation/CardPainting';
import { rarityStyles } from '@/features/decks/presentation/cardGlyphs';
import { cn } from '@/shared/lib/cn';

/** Keep all eight cards in the same order, even in a compact deck preview. */
export function CardRibbon({
  cards,
  className,
  descriptionId,
}: {
  cards: readonly Card[];
  className?: string;
  descriptionId?: string;
}) {
  return (
    <span className={cn('card-ribbon grid w-full grid-cols-8 gap-1.5', className)}>
      {cards.map((card) => (
        <span
          key={card.id}
          className={cn(
            'relative isolate aspect-[8/9] overflow-hidden rounded-icon',
            rarityStyles[card.rarity],
          )}
        >
          <CardPainting card={card} small />
        </span>
      ))}
      <span id={descriptionId} hidden={!!descriptionId} className="sr-only">
        {cards.map((card) => card.name).join(', ')}
      </span>
    </span>
  );
}
