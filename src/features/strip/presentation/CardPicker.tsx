import { useId, useMemo, useRef, useState } from 'react';

import { Icon, useBreakpointUp } from '@/design-system';
import { CardTile } from '@/features/decks';
import { catalogue } from '@/features/strip/data/catalogue';
import { searchCards } from '@/features/strip/domain/deckLink';
import { type LaunchCard } from '@/features/strip/domain/strip';
import { field } from '@/features/strip/presentation/fieldStyles';
import { DECK_SIZE } from '@/shared/lib/cards';
import { cn } from '@/shared/lib/cn';

interface CardPickerProps {
  picked: readonly LaunchCard[];
  onToggle: (card: LaunchCard) => void;
}

export function CardPicker({ picked, onToggle }: CardPickerProps) {
  const [query, setQuery] = useState('');
  const id = useId();
  const found = useMemo(() => searchCards(catalogue, query), [query]);
  const section = useRef<HTMLElement>(null);
  const wide = useBreakpointUp('lg');
  const full = picked.length === DECK_SIZE;

  return (
    <section
      ref={section}
      aria-labelledby={id + '-title'}
      className="flex min-h-svh scroll-mt-4 flex-col gap-3 lg:min-h-0"
    >
      <h2 id={id + '-title'} className="text-subheading">
        All cards
      </h2>
      <input
        type="search"
        aria-label="Search cards"
        placeholder="Search cards"
        autoComplete="off"
        value={query}
        onFocus={() => {
          // On a phone the Save bar and keyboard would otherwise cover the results.
          if (!wide) section.current?.scrollIntoView({ block: 'start' });
        }}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
        }}
        className={field}
      />
      {found.length === 0 ? (
        <p role="status" className="text-ink-soft">
          No card matches “{query.trim()}”.
        </p>
      ) : (
        <ul className="card-picker grid grid-cols-4 gap-x-2 gap-y-3 sm:gap-x-3">
          {found.map((card, index) => {
            const chosen = picked.some((item) => item.id === card.id);
            return (
              <li key={card.id}>
                <button
                  type="button"
                  aria-label={`${card.name}, ${String(card.elixir)} elixir`}
                  aria-pressed={chosen}
                  disabled={full && !chosen}
                  onClick={() => {
                    onToggle(card);
                  }}
                  className="relative flex w-full flex-col gap-1.5 rounded-tile transition-opacity disabled:opacity-40"
                >
                  <CardTile card={card} position={index} />
                  {chosen && (
                    <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-cta text-on-cta">
                      <Icon name="check" className="size-4" />
                    </span>
                  )}
                  <span
                    className={cn(
                      'text-center text-micro leading-tight wrap-anywhere',
                      chosen ? 'text-accent' : 'text-ink-soft',
                    )}
                  >
                    {card.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
