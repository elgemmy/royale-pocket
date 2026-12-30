import { useNavigate, useParams } from 'react-router';

import { useStrip } from '@/features/strip/application/useStrip';
import { DeckBuilder } from '@/features/strip/presentation/DeckBuilder';
import { DeleteDeck } from '@/features/strip/presentation/DeleteDeck';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { anchors, deckPath, routes } from '@/shared/config/routes';

export function EditDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const navigate = useNavigate();
  const deck = strip.all.find((saved) => saved.slug === slug);
  if (!deck) {
    return <StripMessage title="That deck isn’t here">It may be saved on another device.</StripMessage>;
  }
  return (
    <DeckBuilder
      key={deck.slug}
      title="Edit deck"
      initial={deck}
      others={strip.all.filter((saved) => saved.slug !== deck.slug)}
      storage={strip}
      onSave={(name, cardIds) => {
        if (strip.update(deck.slug, name, cardIds)) void navigate(deckPath(deck.slug), { replace: true });
      }}
    >
      <DeleteDeck
        name={deck.name}
        onDelete={() => {
          if (strip.remove(deck.slug)) void navigate(`${routes.home}#${anchors.decks}`, { replace: true });
        }}
      />
    </DeckBuilder>
  );
}
