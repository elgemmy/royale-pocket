import { Icon } from '@/design-system';
import { type Card } from '@/features/decks/domain/deck';
import { cardGlyph, cardInitials, illustration } from '@/features/decks/presentation/cardGlyphs';

interface CardPaintingProps {
  card: Pick<Card, 'id' | 'name'>;
  small?: boolean;
}

/** The glyph stays visible while a painting loads or if it can't be fetched. Other cards show initials. */
export function CardPainting({ card, small = false }: CardPaintingProps) {
  const src = illustration(card.id);
  const glyph = cardGlyph(card.id);
  return (
    <>
      {glyph ? (
        <Icon name={glyph} className={'absolute inset-0 -z-10 m-auto ' + (small ? 'size-4' : 'size-8')} />
      ) : (
        <span
          aria-hidden="true"
          className={
            'absolute inset-0 -z-10 grid place-items-center font-heading font-medium ' +
            (small ? 'text-micro' : 'text-heading')
          }
        >
          {cardInitials(card.name)}
        </span>
      )}
      {src && (
        <img
          key={src}
          src={src}
          width={272}
          height={306}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full"
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
      )}
    </>
  );
}
