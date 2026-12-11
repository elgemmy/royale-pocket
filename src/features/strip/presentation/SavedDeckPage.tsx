import { useParams } from 'react-router';

import { Button, Container, Icon } from '@/design-system';
import { useStrip } from '@/features/strip/application/useStrip';
import { DeckHero } from '@/features/strip/presentation/DeckHero';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { StripMessage } from '@/features/strip/presentation/StripMessage';
import { ThumbBar } from '@/features/strip/presentation/ThumbBar';

/** Opens a saved deck by its identity, not by matching a share link's cards. */
export function SavedDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const deck = strip.all.find((saved) => saved.slug === slug);
  if (!deck) {
    return <StripMessage title="That deck isn’t here">It may be saved on another device.</StripMessage>;
  }
  const isReady = strip.ready?.slug === deck.slug;
  return (
    <Container className="flex flex-col gap-6 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-60 md:gap-8 md:pb-24">
      <title>{`${deck.name} · Royale Pocket`}</title>
      <StorageNotice problem={strip.problem} saveFailed={strip.saveFailed} />
      <DeckHero
        label={
          isReady ? (
            <>
              <Icon name="star" className="text-accent" />
              Ready
            </>
          ) : (
            'Your deck'
          )
        }
        name={deck.name}
        cards={deck.cards}
      />
      <ThumbBar>
        <div className="flex items-center gap-3">
          <PlayLink
            cards={deck.cards}
            label="Play this deck"
            onPlay={() => {
              strip.play(deck.slug);
            }}
            className="flex-1 md:flex-none"
          />
          <Button
            variant="subtle"
            size="lg"
            disabled={isReady}
            onClick={() => {
              strip.makeReady(deck.slug);
            }}
          >
            {isReady ? 'Ready' : 'Make ready'}
          </Button>
        </div>
      </ThumbBar>
    </Container>
  );
}
