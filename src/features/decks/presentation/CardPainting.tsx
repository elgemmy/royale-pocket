import { Icon } from '@/design-system';
import { cardGlyph, illustration } from '@/features/decks/presentation/cardGlyphs';

/** The glyph remains visible while an illustration loads, or if it can't be fetched. */
export function CardPainting({ id, small = false }: { id: string; small?: boolean }) {
  const src = illustration(id);
  return (
    <>
      <Icon
        name={cardGlyph(id)}
        className={'absolute inset-0 -z-10 m-auto ' + (small ? 'size-4' : 'size-8')}
      />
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
