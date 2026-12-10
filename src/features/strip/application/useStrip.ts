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
  type SavedDeck,
  type StripState,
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
  const ready = readyDeckOf(state);

  return {
    problem: initial.problem,
    saveFailed,
    ready: ready ? toView(ready) : undefined,
    recents: recentDecks(state).map(toView),
    all: state.decks.map(toView),
    keepMany: (decks: { name: string; cardIds: string[] }[]) => {
      let next = state;
      for (const deck of decks) next = keepDeck(next, deck, Date.now()).state;
      commit(next);
    },
    play: (slug: string) => {
      commit(chooseDeck(state, slug, Date.now()));
    },
    makeReady: (slug: string) => {
      commit(makeReady(state, slug, Date.now()));
    },
    keep: (name: string, cardIds: readonly string[]) => {
      const result = keepDeck(state, { name, cardIds }, Date.now());
      commit(result.state);
      return { name: result.deck.name, existed: result.existed };
    },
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
