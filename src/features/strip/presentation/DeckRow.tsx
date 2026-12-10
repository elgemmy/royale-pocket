import { useId } from 'react';
import { Link } from 'react-router';

import { Button, buttonStyles, Icon } from '@/design-system';
import { type DeckView } from '@/features/strip/application/useStrip';
import { formatElixir } from '@/features/strip/domain/strip';
import { PlayLink } from '@/features/strip/presentation/PlayLink';
import { sharePath } from '@/shared/config/routes';

interface DeckRowProps {
  deck: DeckView;
  isReady: boolean;
  onPlay: () => void;
  onMakeReady: () => void;
}

/** A compact deck: name, elixir, the card names, and its actions. */
export function DeckRow({ deck, isReady, onPlay, onMakeReady }: DeckRowProps) {
  const titleId = useId();
  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-3 rounded-card border border-line p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={titleId} className="font-heading text-subheading font-medium">
          {deck.name}
        </h3>
        <p className="flex items-center gap-1.5 whitespace-nowrap">
          <Icon name="droplet" className="self-center text-elixir" />
          <span className="font-heading text-subheading font-medium">{formatElixir(deck.cards)}</span>
          <span className="sr-only">average elixir</span>
        </p>
      </div>
      <p className="truncate text-small text-ink-muted">{deck.cards.map((card) => card.name).join(' · ')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <PlayLink
          cards={deck.cards}
          label="Play"
          accessibleName={`Play ${deck.name}`}
          onPlay={onPlay}
          variant="outline"
          size="sm"
        />
        {isReady ? (
          <span className="inline-flex items-center gap-1.5 px-2 text-label font-medium text-accent">
            <Icon name="star" />
            Ready
          </span>
        ) : (
          <Button variant="subtle" size="sm" onClick={onMakeReady} aria-label={`Make ready: ${deck.name}`}>
            Make ready
          </Button>
        )}
        <Link
          to={sharePath(deck.slug)}
          aria-label={`Share ${deck.name}`}
          className={buttonStyles({ variant: 'subtle', size: 'sm' })}
        >
          Share
        </Link>
      </div>
    </article>
  );
}
