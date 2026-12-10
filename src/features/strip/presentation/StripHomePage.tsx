import { useId, useState } from 'react';
import { Link } from 'react-router';

import { buttonStyles, Container, Icon } from '@/design-system';
import { useStrip } from '@/features/strip/application/useStrip';
import { DeckLineup } from '@/features/strip/presentation/DeckLineup';
import { DeckRow } from '@/features/strip/presentation/DeckRow';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { sharePath } from '@/shared/config/routes';
import { cn } from '@/shared/lib/cn';

/** Home: the Ready deck first, two recent choices under it, every other deck in a drawer. */
export function StripHomePage() {
  const strip = useStrip();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const { ready } = strip;

  return (
    <Container className="flex flex-col gap-10 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-20 md:gap-14">
      <title>Ready · Royale Pocket</title>
      <StorageNotice problem={strip.problem} saveFailed={strip.saveFailed} />

      <section
        aria-labelledby="ready-title"
        className="flex flex-col gap-5 rounded-card border border-line bg-panel p-5 md:gap-7 md:rounded-panel md:p-9"
      >
        <h1 id="ready-title" className="flex items-center gap-2 text-label font-medium text-accent">
          <Icon name="star" />
          Ready
        </h1>
        {ready ? (
          <>
            <DeckLineup name={ready.name} cards={ready.cards} level={2} />
            <div className="flex flex-wrap items-center gap-3">
              <PlayLink
                cards={ready.cards}
                label="Play this deck"
                onPlay={() => {
                  strip.play(ready.slug);
                }}
                className="flex-1 md:flex-none"
              />
              <Link to={sharePath(ready.slug)} className={buttonStyles({ variant: 'subtle', size: 'lg' })}>
                Share
              </Link>
            </div>
          </>
        ) : (
          <p className="text-body-lg text-ink-soft">No Ready deck yet. Pick one from All decks below.</p>
        )}
      </section>

      <section aria-labelledby="recent-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="recent-title" className="text-subheading">
            Recent
          </h2>
          <p className="text-small text-ink-muted">Decks you chose here, newest first. Not match history.</p>
        </div>
        {strip.recents.length > 0 ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {strip.recents.map((deck) => (
              <li key={deck.slug}>
                <DeckRow
                  deck={deck}
                  isReady={false}
                  onPlay={() => {
                    strip.play(deck.slug);
                  }}
                  onMakeReady={() => {
                    strip.makeReady(deck.slug);
                  }}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-muted">Nothing else yet. Decks sent to you can be kept here.</p>
        )}
      </section>

      <section aria-labelledby="all-title" className="flex flex-col gap-4 border-t border-line pt-2">
        <h2 id="all-title">
          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => {
              setDrawerOpen((open) => !open);
            }}
            className="flex tap-target w-full items-center justify-between gap-3 py-3 font-heading text-subheading font-medium"
          >
            <span>
              All decks <span className="text-label text-ink-muted">({strip.all.length})</span>
            </span>
            <Icon
              name="chevron-down"
              className={cn('transition-transform duration-200 ease-out', drawerOpen && 'rotate-180')}
            />
          </button>
        </h2>
        <ul id={drawerId} hidden={!drawerOpen} className="grid gap-3 md:grid-cols-2">
          {strip.all.map((deck) => (
            <li key={deck.slug}>
              <DeckRow
                deck={deck}
                isReady={deck.slug === ready?.slug}
                onPlay={() => {
                  strip.play(deck.slug);
                }}
                onMakeReady={() => {
                  strip.makeReady(deck.slug);
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
