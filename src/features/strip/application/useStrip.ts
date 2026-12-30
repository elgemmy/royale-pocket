import { useCallback, useEffect, useRef, useState } from 'react';

import { catalogue, findCard } from '@/features/strip/data/catalogue';
import { loadStrip, saveStrip } from '@/features/strip/data/storage';
import {
  chooseDeck,
  keepDeck,
  type LaunchCard,
  makeReady,
  readIncoming,
  readyDeckOf,
  recentDecks,
  removeDeck,
  sameCards,
  type SavedDeck,
  type StripState,
  updateDeck,
} from '@/features/strip/domain/strip';

export interface DeckView {
  slug: string;
  name: string;
  cards: LaunchCard[];
}

function toView(deck: SavedDeck): DeckView {
  return {
    slug: deck.slug,
    name: deck.name,
    cards: deck.cardIds.map((id) => findCard(id)).filter((card): card is LaunchCard => card !== undefined),
  };
}

export function readIncomingDeck(params: URLSearchParams) {
  return readIncoming(params, catalogue);
}

/** The player's strip on this device. Every change is saved straight away. */
export function useStrip() {
  const [initial] = useState(loadStrip);
  const [state, setState] = useState(initial.state);
  const [saveFailed, setSaveFailed] = useState(false);

  const commit = (next: StripState) => {
    if (next === state) return;
    setState(next);
    setSaveFailed(!saveStrip(next));
  };
  /** For the deck form: a change that can't be stored is not applied, so the player can try again. */
  const store = (next: StripState) => {
    const stored = saveStrip(next);
    setSaveFailed(!stored);
    if (stored) setState(next);
    return stored;
  };
  const ready = readyDeckOf(state);

  return {
    problem: initial.problem,
    saveFailed,
    ready: ready ? toView(ready) : undefined,
    recents: recentDecks(state).map(toView),
    all: state.decks.map(toView),
    play: (slug: string) => {
      commit(chooseDeck(state, slug, Date.now()));
    },
    makeReady: (slug: string) => {
      commit(makeReady(state, slug, Date.now()));
    },
    keep: (name: string, cardIds: readonly string[]) => {
      commit(keepDeck(state, { name, cardIds }, Date.now()));
    },
    /** Saves a new deck. Returns its slug, or null when the browser did not store it. */
    add: (name: string, cardIds: readonly string[]) => {
      const next = keepDeck(state, { name, cardIds }, Date.now());
      const added = next.decks.find((deck) => sameCards(deck.cardIds, cardIds));
      return store(next) && added ? added.slug : null;
    },
    /** Both return false when the browser did not store the change. */
    update: (slug: string, name: string, cardIds: readonly string[]) =>
      store(updateDeck(state, slug, { name, cardIds })),
    remove: (slug: string) => store(removeDeck(state, slug)),
  };
}

/** Seconds since the page opened, for measuring how fast a player gets from seeing a deck to playing it. */
export function usePageClock() {
  const opened = useRef(0);
  useEffect(() => {
    opened.current = performance.now();
  }, []);
  return useCallback(() => (performance.now() - opened.current) / 1000, []);
}
