import { Link } from 'react-router';

import { Icon } from '@/design-system';
import { type DeckView } from '@/features/strip/application/useStrip';
import { formatElixir } from '@/features/strip/domain/strip';
import { deckPath } from '@/shared/config/routes';

/** One deck as a single tappable row. Its page holds Play and Make ready. */
export function DeckRow({ deck, ready = false }: { deck: DeckView; ready?: boolean }) {
  const elixir = formatElixir(deck.cards);
  return (
    <Link
      to={deckPath(deck.slug)}
      aria-label={`${deck.name}, ${elixir} average elixir${ready ? ', Ready' : ''}`}
      className="flex tap-target min-w-0 flex-col gap-1 rounded-card border border-line bg-panel px-5 py-4 transition-colors duration-200 ease-out hover:border-ink"
    >
      <span className="flex items-center justify-between gap-4">
        <span className="truncate text-body font-medium">{deck.name}</span>
        <span className="flex flex-none items-center gap-1.5 text-label font-medium">
          <Icon name="droplet" className="text-elixir" />
          {elixir}
        </span>
      </span>
      <span className="truncate text-small text-ink-muted">
        {deck.cards.map((card) => card.name).join(' · ')}
      </span>
      {ready && (
        <span className="flex items-center gap-2 text-label text-ink-muted">
          <Icon name="star" className="text-accent" />
          Ready
        </span>
      )}
    </Link>
  );
}
