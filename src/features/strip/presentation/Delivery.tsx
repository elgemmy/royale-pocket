import { useContext, useId, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { Button, Icon } from '@/design-system';
import { cueCourier, Landing, lightBeacon } from '@/features/crossing';
import { CardRibbon } from '@/features/decks';
import { CopyLinkButton } from '@/features/sharing';
import { DraftContext } from '@/features/strip/application/deliveryDraft';
import type { DeckView } from '@/features/strip/application/useStrip';
import { INVITATION_LIMIT, invitationLine, withInvitation } from '@/features/strip/domain/invitation';
import { incomingQuery } from '@/features/strip/domain/strip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { anchors, playPath } from '@/shared/config/routes';

interface DeliveryProps {
  decks: readonly DeckView[];
  initial: DeckView;
  showPreview?: boolean;
  fromDeck?: boolean;
}

/** The final stop and a direct Share link use the same self-contained arrival URL. */
export function Delivery({ decks, initial, showPreview = false, fromDeck = false }: DeliveryProps) {
  const session = useContext(DraftContext);
  const { key, pathname } = useLocation();
  const entry = pathname + '/' + key;
  const saved = session?.draft;
  const draft = saved?.entry === entry && decks.some((d) => d.slug === saved.slug) ? saved : null;
  const [slug, setSlug] = useState(draft?.slug ?? initial.slug);
  const [line, setLine] = useState(draft?.line ?? '');
  const [shareError, setShareError] = useState(false);
  const lineId = useId();
  const deck = decks.find((d) => d.slug === slug) ?? initial;
  const recipientPath = playPath(
    withInvitation(
      incomingQuery(
        deck.name,
        deck.cards.map((c) => c.id),
      ),
      line,
    ),
  );
  const url = window.location.origin + recipientPath;
  const canShare = typeof navigator.share === 'function';
  const send = async () => {
    setShareError(false);
    try {
      await navigator.share({ title: deck.name, url });
      lightBeacon();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareError(true);
    }
  };

  return (
    <Landing
      mile={1}
      id={anchors.send}
      label="send-title"
      className="delivery"
      dock={
        <div className="flex flex-col gap-2">
          {shareError && (
            <p role="status" className="text-small">
              Sharing is unavailable. Try copying the link.
            </p>
          )}
          <div className="delivery-actions flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-5">
            {canShare && (
              <Button size="lg" className="grow px-4 sm:grow-0 sm:px-7" onClick={() => void send()}>
                <Icon name="send" />
                Send…
              </Button>
            )}
            <CopyLinkButton
              key={url}
              url={url}
              variant={canShare ? 'outline' : 'primary'}
              size="lg"
              className="grow px-4 sm:grow-0 sm:px-7"
              onCopied={lightBeacon}
            />
            <Link
              to={recipientPath}
              state={entry}
              onClick={(event) => {
                if (
                  event.button === 0 &&
                  !event.ctrlKey &&
                  !event.metaKey &&
                  !event.altKey &&
                  !event.shiftKey
                ) {
                  session?.remember({ entry, slug: deck.slug, line });
                }
              }}
              className="inline-flex tap-target grow items-center justify-center gap-1.5 rounded-full text-label font-medium text-ink-soft hover:text-accent sm:grow-0"
            >
              {canShare ? 'Preview' : 'See what they’ll see'} <Icon name="arrow-right" />
            </Link>
          </div>
        </div>
      }
    >
      {showPreview ? (
        <>
          <title>{'Send ' + deck.name + ' · Royale Pocket'}</title>
          <h1 id="send-title" className="text-heading">
            Send this deck
          </h1>
          <div className="delivery-preview">
            <DeckHero
              label="A deck sent to you"
              line={invitationLine(line)}
              name={deck.name}
              cards={deck.cards}
              level={2}
            />
          </div>
          <div className="delivery-summary flex flex-col gap-3">
            <h2 className="text-subheading wrap-anywhere">{deck.name}</h2>
            <CardRibbon cards={deck.cards} />
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <h2 id="send-title" className="text-title">
                Send a deck
              </h2>
              <a
                href={'#' + (fromDeck ? anchors.decks : anchors.ready)}
                aria-label={fromDeck ? 'Back to deck' : 'Back to Ready'}
                className="inline-flex tap-target items-center gap-1.5 text-label font-medium text-ink-muted hover:text-ink"
              >
                <Icon name="arrow-up" className="size-4" /> {fromDeck ? 'Deck' : 'Ready'}
              </a>
            </div>
            <p className="delivery-lead text-ink-soft max-lg:hidden">
              Your friend can play all eight cards from one link.
            </p>
          </div>
          <label className="flex flex-col gap-2 text-label font-medium">
            Deck
            <span className="deck-choice relative">
              <select
                className="h-22 w-full appearance-none truncate rounded-tile border border-outline bg-panel px-4 pt-2 pr-12 pb-13 text-body transition-colors hover:border-accent focus-visible:border-accent"
                value={deck.slug}
                onChange={(event) => {
                  setSlug(event.currentTarget.value);
                  cueCourier('cargo');
                  setShareError(false);
                }}
              >
                {decks.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-3">
                <CardRibbon cards={deck.cards} className="max-w-[15rem] gap-1" />
              </span>
              <Icon
                name="chevron-down"
                className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-ink-soft"
              />
            </span>
          </label>
        </>
      )}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={lineId} className="text-label font-medium">
            Message <span className="text-ink-muted">(optional)</span>
          </label>
          <span aria-hidden="true" className="text-small text-ink-muted tabular-nums">
            {line.length}/{INVITATION_LIMIT}
          </span>
        </div>
        <input
          id={lineId}
          aria-describedby={lineId + '-notice'}
          value={line}
          onChange={(event) => {
            if (!line.trim() && event.currentTarget.value.trim()) cueCourier('letter');
            setLine(event.currentTarget.value);
            setShareError(false);
          }}
          maxLength={INVITATION_LIMIT}
          placeholder="Can you win in overtime?"
          className="min-h-13 w-full rounded-tile border border-outline bg-panel px-4 py-3 text-body transition-colors placeholder:text-ink-muted hover:border-accent focus-visible:border-accent"
        />
        <p id={lineId + '-notice'} className="text-small text-ink-muted">
          Anyone with the link can read this.
        </p>
      </div>
    </Landing>
  );
}
