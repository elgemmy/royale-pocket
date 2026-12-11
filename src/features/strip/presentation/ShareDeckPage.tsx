import { useId, useState } from 'react';
import { Link, useParams } from 'react-router';

import { Button, Container } from '@/design-system';
import { useStrip } from '@/features/strip/application/useStrip';
import { INVITATION_LIMIT, invitationLine, withInvitation } from '@/features/strip/domain/invitation';
import { incomingQuery } from '@/features/strip/domain/strip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { ShareLinkField } from '@/features/sharing';
import { playPath } from '@/shared/config/routes';

/** Send a deck as it is, or with one line: a preview of exactly what the friend gets, and one action. */
export function ShareDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const [line, setLine] = useState('');
  const lineId = useId();
  const deck = strip.all.find((saved) => saved.slug === slug);

  if (!deck) {
    return (
      <StripMessage title="That deck isn’t here">It may have been sent from another device.</StripMessage>
    );
  }

  const recipientPath = playPath(
    withInvitation(
      incomingQuery(
        deck.name,
        deck.cards.map((card) => card.id),
      ),
      line,
    ),
  );
  const url = `${window.location.origin}${recipientPath}`;
  const canShare = 'share' in navigator;

  return (
    <Container className="flex max-w-content flex-col gap-10 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-24 md:gap-14">
      <title>{`Send ${deck.name} · Royale Pocket`}</title>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-heading font-medium">Send this deck</h1>
        <p className="text-body text-ink-soft">This is exactly what your friend sees. No account needed.</p>
      </div>

      <DeckHero
        label="A deck sent to you"
        line={invitationLine(line)}
        name={deck.name}
        cards={deck.cards}
        level={2}
      />

      <div className="flex flex-col gap-3 rounded-card border border-line bg-panel px-5 py-6 md:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor={lineId} className="text-label font-medium">
            Add a line <span className="text-ink-muted">(optional)</span>
          </label>
          <span aria-hidden="true" className="text-micro text-ink-muted">
            {line.length}/{INVITATION_LIMIT}
          </span>
        </div>
        <input
          id={lineId}
          value={line}
          onChange={(event) => {
            setLine(event.target.value);
          }}
          maxLength={INVITATION_LIMIT}
          placeholder="For your first ladder push"
          className="min-h-12 w-full rounded-tile border border-line bg-page px-4 py-3 text-body text-ink placeholder:text-ink-muted"
        />
        <p className="text-small text-ink-muted">A gift or a dare. Only the deck and this line are shared.</p>
      </div>

      <div className="flex flex-col gap-4">
        {canShare ? (
          <Button
            variant="primary"
            size="lg"
            className="w-full md:w-auto md:self-start"
            onClick={() => {
              navigator.share({ title: deck.name, url }).catch(() => undefined);
            }}
          >
            Send…
          </Button>
        ) : (
          <ShareLinkField url={url} />
        )}
        <Link
          to={recipientPath}
          className="tap-target self-start py-2 text-label font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          See what they’ll see
        </Link>
        <p className="text-small text-ink-muted">
          Prototype: the link points at this computer, so it opens only while the prototype runs here.
        </p>
      </div>
    </Container>
  );
}
