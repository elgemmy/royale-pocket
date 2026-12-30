import { useParams } from 'react-router';

import { useStrip } from '@/features/strip/application/useStrip';
import { Delivery } from '@/features/strip/presentation/Delivery';
import { DeckPage } from '@/features/strip/presentation/DeckPage';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { editDeckPath } from '@/shared/config/routes';

/** Opens a saved deck by its identity, not by matching a share link's cards. */
export function SavedDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const deck = strip.all.find((saved) => saved.slug === slug);
  if (!deck) {
    return <StripMessage title="That deck isn’t here">It may be saved on another device.</StripMessage>;
  }
  return (
    <>
      <DeckPage
        key={deck.slug}
        name={deck.name}
        cards={deck.cards}
        sent={false}
        storage={strip}
        onPlay={() => {
          strip.play(deck.slug);
        }}
        action={{
          kind: 'make-ready',
          editPath: editDeckPath(deck.slug),
          isReady: strip.ready?.slug === deck.slug,
          onMakeReady: () => {
            strip.makeReady(deck.slug);
          },
        }}
      />
      <Delivery key={'send-' + deck.slug} decks={strip.all} initial={deck} fromDeck />
    </>
  );
}
