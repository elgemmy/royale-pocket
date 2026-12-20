import type { Card } from '@/features/decks/domain/deck';
import { CardPainting } from '@/features/decks/presentation/CardPainting';
import { cn } from '@/shared/lib/cn';

/** Keep all eight cards in the same order, even in a compact deck preview. */
export function CardRibbon({ cards, className }: { cards: readonly Card[]; className?: string }) {
  return (
    <span className={cn('grid w-full grid-cols-8 gap-1.5', className)}>
      {cards.map((card) => (
        <span key={card.id} className="relative isolate aspect-[8/9] overflow-hidden rounded-icon bg-page">
          <CardPainting id={card.id} small />
          <span className="sr-only">{card.name}</span>
        </span>
      ))}
    </span>
  );
}
