import { type ComponentProps, type ReactNode, useId, useRef } from 'react';
import { Link } from 'react-router';

import { Button, Icon } from '@/design-system';
import { Landing } from '@/features/crossing';
import { CardTile } from '@/features/decks';
import { useDeckDraft } from '@/features/strip/application/useDeckDraft';
import { type DeckView } from '@/features/strip/application/useStrip';
import { type LinkProblem } from '@/features/strip/domain/deckLink';
import { formatElixir, type LaunchCard, MAX_NAME_LENGTH, sameCards } from '@/features/strip/domain/strip';
import { CardPicker } from '@/features/strip/presentation/CardPicker';
import { field } from '@/features/strip/presentation/fieldStyles';
import { StorageNotice } from '@/features/strip/presentation/StorageNotice';
import { deckPath } from '@/shared/config/routes';
import { DECK_SIZE } from '@/shared/lib/cards';

const linkMessages: Record<LinkProblem | 'filled', string> = {
  filled: 'All eight cards are in.',
  'not-a-deck': 'That isn’t a deck link. Copy it again from Clash Royale or from a friend.',
  'wrong-count': 'That link doesn’t have eight different cards.',
  'unknown-card': 'That link has a card we don’t know yet.',
};

const idsOf = (cards: readonly LaunchCard[]) => cards.map((card) => card.id);

interface DeckBuilderProps {
  title: string;
  initial: { name: string; cards: readonly LaunchCard[] };
  /** Saved decks this one must not repeat. */
  others: readonly DeckView[];
  onSave: (name: string, cardIds: string[]) => void;
  storage: ComponentProps<typeof StorageNotice>;
  /** Shown above the long card list, so it stays within reach on a phone. */
  children?: ReactNode;
}

/** Fill a deck from a link or card by card. Adding and editing share it. */
export function DeckBuilder({ title, initial, others, onSave, storage, children }: DeckBuilderProps) {
  const draft = useDeckDraft(initial);
  const { cards } = draft;
  const id = useId();
  const slots = useRef<HTMLElement>(null);
  const missing = DECK_SIZE - cards.length;
  const twin = missing === 0 ? others.find((deck) => sameCards(idsOf(deck.cards), idsOf(cards))) : undefined;
  const suggestedName = cards[0] ? `${cards[0].name} deck` : 'My deck';

  let saveLabel = 'Save deck';
  if (missing > 0) saveLabel = `Pick ${String(missing)} more ${missing === 1 ? 'card' : 'cards'}`;
  else if (twin) saveLabel = 'Already saved';

  return (
    <Landing
      dock={
        <Button
          size="lg"
          disabled={missing > 0 || twin !== undefined}
          onClick={() => {
            onSave(draft.name.trim() || suggestedName, idsOf(cards));
          }}
          className="w-full sm:w-auto"
        >
          {saveLabel}
        </Button>
      }
    >
      <title>{`${title} · Royale Pocket`}</title>
      <StorageNotice problem={storage.problem} saveFailed={storage.saveFailed} />
      <h1 className="text-title">{title}</h1>

      <div className="flex flex-col gap-2">
        <label htmlFor={id + '-link'} className="text-label font-medium">
          Deck link
        </label>
        <input
          id={id + '-link'}
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={id + '-link-help'}
          aria-invalid={draft.linkResult !== null && draft.linkResult !== 'filled'}
          placeholder="Paste a link"
          value={draft.link}
          onChange={(event) => {
            draft.readLink(event.currentTarget.value);
          }}
          className={field}
        />
        <p id={id + '-link-help'} aria-live="polite" className="text-small text-ink-soft">
          {draft.linkResult
            ? linkMessages[draft.linkResult]
            : 'From Clash Royale or a friend. Or pick the cards below.'}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={id + '-name'} className="text-label font-medium">
          Name
        </label>
        <input
          id={id + '-name'}
          type="text"
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH}
          placeholder={suggestedName}
          value={draft.name}
          onChange={(event) => {
            draft.setName(event.currentTarget.value);
          }}
          className={field}
        />
      </div>

      <section
        ref={slots}
        tabIndex={-1}
        aria-labelledby={id + '-slots'}
        className="flex flex-col gap-3 outline-none"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={id + '-slots'} className="text-subheading">
            In this deck
          </h2>
          <p className="flex items-center gap-3 text-label text-ink-soft tabular-nums">
            {cards.length > 0 && (
              <span className="flex items-center gap-1">
                <Icon name="droplet" className="size-4 fill-elixir/25 text-elixir" />
                {formatElixir(cards)} <span className="sr-only">average elixir</span>
              </span>
            )}
            <span aria-live="polite">
              {cards.length} of {DECK_SIZE}
            </span>
          </p>
        </div>
        {twin && (
          <p role="status" className="text-small text-ink-soft">
            You already have these cards as{' '}
            <Link to={deckPath(twin.slug)} className="text-accent underline underline-offset-4">
              {twin.name}
            </Link>
            .
          </p>
        )}
        <ol className="grid grid-cols-4 gap-2 sm:gap-3">
          {Array.from({ length: DECK_SIZE }, (_, index) => {
            const card = cards[index];
            return (
              <li key={index}>
                {card ? (
                  <button
                    type="button"
                    aria-label={`Remove ${card.name}`}
                    onClick={() => {
                      draft.toggle(card);
                      // The last filled slot turns into an empty one, which can't hold keyboard focus.
                      if (index === cards.length - 1) slots.current?.focus({ preventScroll: true });
                    }}
                    className="relative block w-full rounded-tile"
                  >
                    <CardTile card={card} position={index} />
                    <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-page text-ink">
                      <Icon name="x" className="size-4" />
                    </span>
                  </button>
                ) : (
                  <div className="aspect-[8/9] rounded-tile border border-dashed border-outline bg-panel/60">
                    <span className="sr-only">Empty</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {children}
      <CardPicker picked={cards} onToggle={draft.toggle} />
    </Landing>
  );
}
