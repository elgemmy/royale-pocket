import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { Button, Container, Icon } from '@/design-system';
import { readIncomingDeck, usePageClock, useStrip } from '@/features/strip/application/useStrip';
import { invitationLine } from '@/features/strip/domain/invitation';
import { gameDeckUrl, sameCards } from '@/features/strip/domain/strip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { ThumbBar } from '@/features/strip/presentation/ThumbBar';
import { CopyLinkButton } from '@/features/sharing';

/** Each received link starts a fresh arrival, including navigation between two /play links. */
export function IncomingDeckPage() {
  const location = useLocation();
  return <IncomingDeckArrival key={location.search} />;
}

function IncomingDeckArrival() {
  const [params] = useSearchParams();
  const incoming = useMemo(() => readIncomingDeck(params), [params]);
  const strip = useStrip();
  const secondsOpen = usePageClock();
  const [handoffAfter, setHandoffAfter] = useState<number | null>(null);
  const [kept, setKept] = useState<{ name: string } | null>(null);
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

  const line = invitationLine(params.get('line') ?? '');
  const savedSlug = ownDeck?.slug;
  const name = ownDeck?.name ?? incoming.name;
  const isReady = savedSlug !== undefined && strip.ready?.slug === savedSlug;
  const keptMessage = kept
    ? `Kept in Recent.${strip.ready ? ` Your Ready deck is still ${strip.ready.name}.` : ''}`
    : null;

  return (
    <Container className="flex flex-col gap-6 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-60 md:gap-8 md:pb-24">
      <title>{`${name} · Royale Pocket`}</title>
      <DeckHero
        label={
          ownDeck ? (
            isReady ? (
              <>
                A deck sent to you ·
                <Icon name="star" className="text-accent" />
                Ready
              </>
            ) : (
              'A deck sent to you · Your deck'
            )
          ) : (
            'A deck sent to you'
          )
        }
        line={line}
        name={name}
        cards={incoming.cards}
      />

      <ThumbBar>
        {handoffAfter !== null && (
          <div role="status" className="flex flex-col gap-2 text-small text-ink-soft">
            <p>
              Sent to Clash Royale {handoffAfter.toFixed(1)} s after this page opened. We can’t see whether
              the game took it. Didn’t open? The game may not be installed here.
            </p>
            <CopyLinkButton url={gameDeckUrl(incoming.cards)} label="Copy game link" className="self-start" />
          </div>
        )}
        {keptMessage && (
          <p role="status" className="text-small text-ink-soft">
            {keptMessage}
          </p>
        )}
        <div className="flex items-center gap-3">
          <PlayLink
            cards={incoming.cards}
            label="Play this deck"
            onPlay={() => {
              setHandoffAfter(secondsOpen());
              if (savedSlug) strip.play(savedSlug);
            }}
            className="flex-1 md:flex-none"
          />
          {savedSlug ? (
            <Button
              variant="subtle"
              size="lg"
              disabled={isReady}
              onClick={() => {
                strip.makeReady(savedSlug);
              }}
            >
              {isReady ? 'Ready' : 'Make ready'}
            </Button>
          ) : (
            <Button
              variant="subtle"
              size="lg"
              disabled={kept !== null}
              onClick={() => {
                setKept(
                  strip.keep(
                    incoming.name,
                    incoming.cards.map((card) => card.id),
                  ),
                );
              }}
            >
              {kept ? 'Kept' : 'Keep'}
            </Button>
          )}
        </div>
      </ThumbBar>
    </Container>
  );
}
