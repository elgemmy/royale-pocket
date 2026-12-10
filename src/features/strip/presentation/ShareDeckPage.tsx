import { Link, useParams } from 'react-router';

import { Button, Container } from '@/design-system';
import { useStrip } from '@/features/strip/application/useStrip';
import { incomingQuery } from '@/features/strip/domain/strip';
import { DeckLineup } from '@/features/strip/presentation/DeckLineup';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { ShareLinkField } from '@/features/sharing';
import { playPath } from '@/shared/config/routes';

/** Send a deck as it is: a preview of exactly what the friend gets, and one action to send it. */
export function ShareDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const deck = strip.all.find((saved) => saved.slug === slug);

  if (!deck) {
    return (
      <StripMessage title="That deck isn’t here">It may have been sent from another device.</StripMessage>
    );
  }

  const recipientPath = playPath(
    incomingQuery(
      deck.name,
      deck.cards.map((card) => card.id),
    ),
  );
  const url = `${window.location.origin}${recipientPath}`;
  const canShare = 'share' in navigator;

  return (
    <Container className="flex max-w-content flex-col gap-6 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-20 md:gap-8">
      <title>{`Send ${deck.name} · Royale Pocket`}</title>
      <div className="flex flex-col gap-2">
        <h1 className="text-title">Send this deck</h1>
        <p className="text-body-lg text-ink-soft">
          Your friend sees these eight cards and can play them in one tap. No account needed.
        </p>
      </div>
      <div className="rounded-card border border-line bg-panel p-5 md:rounded-panel md:p-9">
        <DeckLineup name={deck.name} cards={deck.cards} level={2} />
      </div>
      <ShareLinkField url={url} />
      {canShare && (
        <Button
          variant="primary"
          size="lg"
          className="self-start"
          onClick={() => {
            navigator.share({ title: deck.name, url }).catch(() => undefined);
          }}
        >
          Send…
        </Button>
      )}
      <div className="flex flex-col gap-2 text-small text-ink-muted">
        <Link
          to={recipientPath}
          className="tap-target self-start py-2 text-label font-medium text-ink underline"
        >
          See what they’ll see
        </Link>
        <p>Prototype: the link points at this computer, so it opens only while the prototype runs here.</p>
      </div>
    </Container>
  );
}
