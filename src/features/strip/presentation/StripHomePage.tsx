import { useId, useState } from 'react';
import { Link } from 'react-router';

import { Button, buttonStyles, Icon } from '@/design-system';
import { cueCourier, Landing, NextStop } from '@/features/crossing';
import { useStrip } from '@/features/strip/application/useStrip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { DeckPanel } from '@/features/strip/presentation/DeckPanel';
import { DeckRow } from '@/features/strip/presentation/DeckRow';
import { Delivery } from '@/features/strip/presentation/Delivery';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { anchors, routes, sharePath } from '@/shared/config/routes';
import { cn } from '@/shared/lib/cn';

export function StripHomePage() {
  const strip = useStrip();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const { ready } = strip;
  const sending = ready ?? strip.all[0];

  return (
    <>
      <title>Ready · Royale Pocket</title>
      <Landing
        id={anchors.ready}
        next={<NextStop target={anchors.decks}>My decks</NextStop>}
        mile={0}
        dock={
          ready ? (
            <div className="flex items-center gap-3 sm:gap-4">
              <PlayLink
                cards={ready.cards}
                label="Play this deck"
                onPlay={() => {
                  strip.play(ready.slug);
                }}
                className="grow px-4 sm:grow-0 sm:px-7"
              />
              <Link
                to={sharePath(ready.slug)}
                className={buttonStyles({ variant: 'outline', size: 'lg', className: 'px-4 sm:px-6' })}
                aria-label="Share this deck"
              >
                <Icon name="send" /> <span className="share-action-label">Share</span>
              </Link>
            </div>
          ) : undefined
        }
      >
        <StorageNotice problem={strip.problem} saveFailed={strip.saveFailed} />
        {ready ? (
          <DeckHero
            label={
              <>
                <Icon name="star" className="fill-accent" /> Ready
              </>
            }
            name={ready.name}
            cards={ready.cards}
          />
        ) : (
          <DeckPanel label="Ready">
            <h1 className="text-title">No Ready deck yet</h1>
            <a href={'#' + anchors.decks} className="inline-flex tap-target items-center gap-2 text-ink-soft">
              Choose a saved deck <Icon name="arrow-down" />
            </a>
          </DeckPanel>
        )}
      </Landing>
      <Landing
        id={anchors.decks}
        className="collection"
        mile={0.5}
        next={<NextStop target={anchors.send}>Send a deck</NextStop>}
      >
        <section aria-labelledby="recent-title" className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <h2 id="recent-title" className="text-title">
              Recent
            </h2>
            <p className="text-ink-soft">Pick one to play or make it Ready.</p>
          </div>
          {strip.recents.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {strip.recents.map((deck) => (
                <li key={deck.slug}>
                  <DeckRow deck={deck} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-muted">Decks you add or keep show up here.</p>
          )}
        </section>
        <section aria-labelledby="all-title" className="flex flex-col gap-4 border-t border-line pt-2">
          <h2 id="all-title">
            <Button
              variant="subtle"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              onClick={() => {
                if (!drawerOpen) cueCourier('clock');
                setDrawerOpen(!drawerOpen);
              }}
              className="flex w-full justify-between gap-3 rounded-tile border-0 px-0 py-3 font-heading text-subheading font-medium hover:translate-y-0 hover:bg-transparent hover:text-accent"
            >
              <span>
                All decks <span className="text-label text-ink-muted">({strip.all.length})</span>
              </span>
              <Icon
                name="chevron-down"
                className={cn('transition-transform duration-200 ease-out', drawerOpen && 'rotate-180')}
              />
            </Button>
          </h2>
          <ul
            id={drawerId}
            hidden={!drawerOpen}
            inert={!drawerOpen}
            className="deck-drawer flex flex-col gap-3"
          >
            {strip.all.map((deck) => (
              <li key={deck.slug}>
                <DeckRow deck={deck} ready={deck.slug === ready?.slug} />
              </li>
            ))}
          </ul>
        </section>
        <Link to={routes.newDeck} className={buttonStyles({ variant: 'outline', className: 'self-start' })}>
          <Icon name="plus" /> Add a deck
        </Link>
      </Landing>
      {sending ? (
        <Delivery decks={strip.all} initial={sending} />
      ) : (
        <Landing id={anchors.send} label="send-title" mile={1}>
          <h2 id="send-title" className="text-title">
            Send a deck
          </h2>
          <p>Add a deck first, then send it from here.</p>
          <a
            href={'#' + anchors.ready}
            className={buttonStyles({ variant: 'outline', className: 'self-start' })}
          >
            <Icon name="arrow-up" /> Back to Ready
          </a>
        </Landing>
      )}
    </>
  );
}
