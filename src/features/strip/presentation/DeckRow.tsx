import { useId } from 'react';
import { Link } from 'react-router';

import { Icon } from '@/design-system';
import { CardRibbon } from '@/features/decks';
import { type DeckView } from '@/features/strip/application/useStrip';
import { formatElixir } from '@/features/strip/domain/strip';
import { deckPath } from '@/shared/config/routes';

/** One deck as a single tappable row. Its page holds Play and Make ready. */
export function DeckRow({ deck, ready = false }: { deck: DeckView; ready?: boolean }) {
  const elixir = formatElixir(deck.cards);
  const ribbon = useId();
  return (
    <Link
      to={deckPath(deck.slug)}
      aria-label={`${deck.name}, ${ready ? 'Ready, ' : ''}${elixir} average elixir`}
      aria-describedby={ribbon}
      className="group flex tap-target min-w-0 flex-col gap-2.5 rounded-card border border-line bg-panel/90 px-4 py-3 transition-[border-color,scale] duration-200 ease-out hover:border-accent active:border-accent active:duration-75 active:motion-safe:scale-99 sm:px-5 sm:py-4"
    >
      <span className="flex items-center gap-2">
        {/* Keep the words separate when voice control reads the flex row as plain text. */}
        <span className="truncate font-heading text-body font-medium">{deck.name}</span>{' '}
        {ready && (
          <span className="flex items-center gap-1 text-small text-accent">
            <Icon name="star" className="size-3.5 fill-accent" />
            Ready
          </span>
        )}{' '}
        <span className="ml-auto flex flex-none items-center gap-1 text-label font-medium tabular-nums">
          <Icon name="droplet" className="size-4 fill-elixir/25 text-elixir" />
          {elixir}
        </span>
        <Icon
          name="arrow-right"
          className="ml-1 size-4 text-ink-muted transition-transform group-hover:motion-safe:translate-x-1"
        />
      </span>
      <CardRibbon descriptionId={ribbon} cards={deck.cards} />
    </Link>
  );
}
