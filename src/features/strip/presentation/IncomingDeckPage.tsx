import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { readIncomingDeck, useStrip } from '@/features/strip/application/useStrip';
import { invitationLine } from '@/features/strip/domain/invitation';
import { sameCards } from '@/features/strip/domain/strip';
import { DeckPage } from '@/features/strip/presentation/DeckPage';
import { StripMessage } from '@/features/strip/presentation/StripMessage';

/** Every visit to a received link starts a fresh arrival, even when the same link is opened again. */
export function IncomingDeckPage() {
  const location = useLocation();
  return <IncomingDeckArrival key={location.key} />;
}

function IncomingDeckArrival() {
  const [params] = useSearchParams();
  const incoming = useMemo(() => readIncomingDeck(params), [params]);
  const strip = useStrip();
  const [kept, setKept] = useState(false);
  // Decided once on arrival, so keeping a received deck does not turn the page into "your deck".
  const [ownDeck] = useState(() => {
    if (!incoming) return undefined;
    const ids = incoming.cards.map((card) => card.id);
    return strip.all.find((deck) =>
      sameCards(
        deck.cards.map((card) => card.id),
        ids,
      ),
    );
  });

  if (!incoming) {
    return (
      <StripMessage title="This deck link doesn’t work">
        It is incomplete or has a card this prototype does not know. Ask for the link again.
      </StripMessage>
    );
  }

  return (
    <DeckPage
      name={ownDeck?.name ?? incoming.name}
      cards={incoming.cards}
      sent
      line={invitationLine(params.get('line') ?? '')}
      storage={strip}
      message={
        kept ? `Kept in Recent.${strip.ready ? ` Your Ready deck is still ${strip.ready.name}.` : ''}` : null
      }
      onPlay={() => {
        if (ownDeck) strip.play(ownDeck.slug);
      }}
      action={
        ownDeck
          ? {
              kind: 'make-ready',
              isReady: strip.ready?.slug === ownDeck.slug,
              onMakeReady: () => {
                strip.makeReady(ownDeck.slug);
              },
            }
          : {
              kind: 'keep',
              kept,
              onKeep: () => {
                strip.keep(
                  incoming.name,
                  incoming.cards.map((card) => card.id),
                );
                setKept(true);
              },
            }
      }
    />
  );
}
