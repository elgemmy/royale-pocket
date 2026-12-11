import { useId, useState } from 'react';
import { Link } from 'react-router';

import { Container, Icon } from '@/design-system';
import { useStrip } from '@/features/strip/application/useStrip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { DeckPanel } from '@/features/strip/presentation/DeckPanel';
import { DeckRow } from '@/features/strip/presentation/DeckRow';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { mutedTextLink } from '@/features/strip/presentation/styles';
import { ThumbBar } from '@/features/strip/presentation/ThumbBar';
import { sharePath } from '@/shared/config/routes';
import { cn } from '@/shared/lib/cn';

/** Home: the Ready deck and nothing competing with it, two recent choices under it, the rest in a drawer. */
export function StripHomePage() {
  const strip = useStrip();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const { ready } = strip;

  return (
    <Container className="flex flex-col gap-14 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-40 md:gap-20 md:pb-24">
      <title>Ready · Royale Pocket</title>
      <StorageNotice problem={strip.problem} saveFailed={strip.saveFailed} />

      {ready ? (
        <div className="flex flex-col gap-4 md:gap-6">
          <DeckHero
            label={
              <>
                <Icon name="star" className="text-accent" />
                Ready
              </>
            }
            name={ready.name}
            cards={ready.cards}
          />
          <ThumbBar>
            <PlayLink
              cards={ready.cards}
              label="Play this deck"
              onPlay={() => {
                strip.play(ready.slug);
              }}
              className="w-full md:w-auto md:self-start"
            />
          </ThumbBar>
          <Link to={sharePath(ready.slug)} className={mutedTextLink}>
            Share this deck
          </Link>
        </div>
      ) : (
        <DeckPanel label="Ready">
          <h1 className="font-heading text-title font-medium">No Ready deck yet</h1>
          <p className="text-body-lg text-ink-soft">Pick one from All decks below.</p>
        </DeckPanel>
      )}

      <section aria-labelledby="recent-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="recent-title" className="font-heading text-subheading font-medium">
            Recent
          </h2>
          <p className="text-small text-ink-muted">Decks you chose here. Not match history.</p>
        </div>
        {strip.recents.length > 0 ? (
          <ul className="flex flex-col gap-3 md:grid md:grid-cols-2">
            {strip.recents.map((deck) => (
              <li key={deck.slug}>
                <DeckRow deck={deck} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-muted">Nothing else yet. Decks sent to you can be kept here.</p>
        )}
      </section>

      <section aria-labelledby="all-title" className="flex flex-col gap-5 border-t border-line pt-4">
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
        <ul id={drawerId} hidden={!drawerOpen} className="flex flex-col gap-3 md:grid md:grid-cols-2">
          {strip.all.map((deck) => (
            <li key={deck.slug}>
              <DeckRow deck={deck} ready={deck.slug === ready?.slug} />
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
