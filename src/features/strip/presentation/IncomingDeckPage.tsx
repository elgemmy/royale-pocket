import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { Button, Container } from '@/design-system';
import { readIncomingDeck, usePageClock, useStrip } from '@/features/strip/application/useStrip';
import { gameDeckUrl } from '@/features/strip/domain/strip';
import { invitationLine } from '@/features/strip/domain/invitation';
import { DeckLineup } from '@/features/strip/presentation/DeckLineup';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { ThumbBar } from '@/features/strip/presentation/ThumbBar';
import { CopyLinkButton } from '@/features/sharing';

/** A deck someone sent: the eight cards and one tap to play. No account, nothing to fill in. */
export function IncomingDeckPage() {
  const [params] = useSearchParams();
  const incoming = useMemo(() => readIncomingDeck(params), [params]);
  const strip = useStrip();
  const secondsOpen = usePageClock();
  const [handoffAfter, setHandoffAfter] = useState<number | null>(null);
  const [kept, setKept] = useState<{ name: string; existed: boolean } | null>(null);

  if (!incoming) {
    return (
      <StripMessage title="This deck link doesn’t work">
        It is incomplete or has a card this prototype does not know. Ask for the link again.
      </StripMessage>
    );
  }

  const keptMessage = kept
    ? kept.existed
      ? `Already in your decks as ${kept.name}.`
      : `Kept in Recent.${strip.ready ? ` Your Ready deck is still ${strip.ready.name}.` : ''}`
    : null;

  return (
    <Container className="flex flex-col gap-5 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-60 md:gap-8 md:pb-20">
      <title>{`${incoming.name} · Royale Pocket`}</title>
      <p className="text-label text-ink-muted">A deck sent to you</p>
      {invitationLine(params.get('line') ?? '') && (
        <p className="border-l-2 border-accent pl-3 text-body text-ink-soft">
          “{invitationLine(params.get('line') ?? '')}”
        </p>
      )}
      <DeckLineup name={incoming.name} cards={incoming.cards} level={1} />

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
            }}
            className="flex-1 md:flex-none"
          />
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
        </div>
      </ThumbBar>
    </Container>
  );
}
