import { type ComponentProps, type ReactNode, useState } from 'react';
import { Link } from 'react-router';

import { Button, Icon } from '@/design-system';
import { usePageClock } from '@/features/strip/application/useStrip';
import { type LaunchCard } from '@/features/strip/domain/strip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { HandoffStatus } from '@/features/strip/presentation/HandoffStatus';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { cueCourier, Landing, NextStop } from '@/features/crossing';
import { anchors } from '@/shared/config/routes';

type DeckPageAction =
  | { kind: 'make-ready'; isReady: boolean; onMakeReady: () => void; editPath?: string }
  | { kind: 'keep'; kept: boolean; onKeep: () => void };

interface DeckPageProps {
  name: string;
  cards: readonly LaunchCard[];
  /** Whether the deck arrived as a link from someone else. */
  sent: boolean;
  line?: string;
  /** Make ready for a deck saved here, Keep for one that is not. */
  action: DeckPageAction;
  onPlay?: () => void;
  message?: string | null;
  storage: ComponentProps<typeof StorageNotice>;
}

/**
 * One deck and one tap to play, for a saved deck and a received one alike. After Play it says honestly
 * that the deck was handed over, and offers the game link in case the game did not open.
 */
export function DeckPage({ name, cards, sent, line, action, onPlay, message, storage }: DeckPageProps) {
  const secondsOpen = usePageClock();
  const [handoffAfter, setHandoffAfter] = useState<number | null>(null);

  let owned: ReactNode = null;
  if (action.kind === 'make-ready') {
    owned = action.isReady ? (
      <>
        <Icon name="star" className="text-accent" />
        Ready
      </>
    ) : (
      'Your deck'
    );
  }
  const label = sent ? (
    <>
      A deck sent to you
      {owned && <> · {owned}</>}
    </>
  ) : (
    owned
  );

  return (
    <Landing
      id={sent ? undefined : anchors.decks}
      mile={sent ? undefined : 0.5}
      next={sent ? undefined : <NextStop target={anchors.send}>Send this deck</NextStop>}
      dock={
        <div className="flex flex-col gap-2">
          {handoffAfter !== null && <HandoffStatus cards={cards} secondsAfterOpen={handoffAfter} />}
          {message && (
            <p role="status" className="text-small text-ink-soft">
              {message}
            </p>
          )}
          <div className="deck-actions flex flex-wrap items-center gap-3">
            <PlayLink
              cards={cards}
              label="Play this deck"
              onPlay={() => {
                setHandoffAfter(secondsOpen());
                onPlay?.();
              }}
              className="flex-auto px-3 sm:px-7 md:flex-none"
            />
            {action.kind === 'make-ready' ? (
              <Button
                variant="subtle"
                size="lg"
                disabled={action.isReady}
                onClick={() => {
                  action.onMakeReady();
                  cueCourier('cargo');
                }}
                className="flex-auto px-3 sm:px-7 md:flex-none"
              >
                {action.isReady ? 'Ready' : 'Make ready'}
              </Button>
            ) : (
              <Button
                variant="subtle"
                size="lg"
                disabled={action.kept}
                onClick={() => {
                  action.onKeep();
                  cueCourier('cargo');
                }}
                className="flex-auto px-3 sm:px-7 md:flex-none"
              >
                {action.kept ? 'Kept' : 'Keep'}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <title>{`${name} · Royale Pocket`}</title>
      <StorageNotice problem={storage.problem} saveFailed={storage.saveFailed} />
      <DeckHero label={label} line={line} name={name} cards={cards} />
      {action.kind === 'make-ready' && action.editPath && (
        <Link
          to={action.editPath}
          className="inline-flex tap-target items-center gap-2 self-start text-label font-medium text-ink-soft hover:text-accent"
        >
          <Icon name="pencil" className="size-4" /> Edit deck
        </Link>
      )}
    </Landing>
  );
}
