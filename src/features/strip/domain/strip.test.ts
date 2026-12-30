import { describe, expect, it } from 'vitest';

import {
  gameDeckUrl,
  incomingQuery,
  keepDeck,
  type LaunchCard,
  makeReady,
  parseState,
  readIncoming,
  recentDecks,
  removeDeck,
  slugFor,
  type StripState,
  updateDeck,
} from './strip';

const card = (id: string, gameId: number, elixir = 3): LaunchCard => ({
  id,
  name: id.toUpperCase(),
  elixir,
  rarity: 'common',
  gameId,
});
const catalogue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((id, index) =>
  card(id, 26000000 + index),
);
const eight = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const deck = (slug: string, cardIds = eight) => ({ slug, name: slug, cardIds });

const state: StripState = {
  decks: [deck('ready'), deck('one', ['i', ...eight.slice(1)]), deck('two'), deck('three')],
  readySlug: 'ready',
  chosenAt: { one: 3, two: 2, three: 1 },
};

describe('the launch strip domain', () => {
  it('renames a deck and changes its cards without moving its address', () => {
    const cardIds = ['i', ...eight.slice(0, 7)];
    const next = updateDeck(state, 'one', { name: '  New   name ', cardIds });
    expect(next.decks[1]).toEqual({ slug: 'one', name: 'New name', cardIds });
    expect(next.readySlug).toBe('ready');
    expect(updateDeck(state, 'one', { name: ' ', cardIds }).decks[1]?.name).toBe('one');
  });

  it('deletes a deck, and leaves nothing Ready when it was the Ready one', () => {
    const next = removeDeck(state, 'one');
    expect(next.decks.map((saved) => saved.slug)).toEqual(['ready', 'two', 'three']);
    expect(next.chosenAt).toEqual({ two: 2, three: 1 });
    expect(next.readySlug).toBe('ready');
    expect(removeDeck(state, 'ready').readySlug).toBeNull();
  });

  it('builds the game copy-deck link from the game ids, in order', () => {
    expect(gameDeckUrl(catalogue.slice(0, 2))).toBe(
      'https://link.clashroyale.com/deck/en?deck=26000000;26000001',
    );
  });

  it('round-trips a shared deck link', () => {
    const params = new URLSearchParams(incomingQuery('  Friend   Hog ', eight));
    const incoming = readIncoming(params, catalogue);
    expect(incoming?.name).toBe('Friend Hog');
    expect(incoming?.cards.map((c) => c.id)).toEqual(eight);
  });

  it.each([
    ['seven cards', eight.slice(0, 7).join(',')],
    ['a repeated card', [...eight.slice(0, 7), 'a'].join(',')],
    ['an unknown card', [...eight.slice(0, 7), 'zzz'].join(',')],
    ['nothing', ''],
  ])('rejects a link with %s', (_label, cards) => {
    expect(readIncoming(new URLSearchParams({ name: 'x', cards }), catalogue)).toBeNull();
  });

  it('lists the two most recently chosen decks other than Ready', () => {
    expect(recentDecks(state).map((d) => d.slug)).toEqual(['one', 'two']);
  });

  it('keeps the replaced Ready deck as the newest recent', () => {
    const next = makeReady(state, 'three', 10);
    expect(next.readySlug).toBe('three');
    expect(recentDecks(next).map((d) => d.slug)).toEqual(['ready', 'one']);
  });

  it('keeps a received deck without replacing Ready', () => {
    const lineup = ['i', 'h', 'g', 'f', 'e', 'd', 'c', 'a'];
    const next = keepDeck({ ...state, decks: state.decks.slice(0, 1) }, { name: 'New', cardIds: lineup }, 5);
    expect(next.decks).toHaveLength(2);
    expect(next.readySlug).toBe('ready');
    expect(recentDecks(next)[0]?.name).toBe('New');
  });

  it('reuses a deck already saved with the same cards in another order', () => {
    const next = keepDeck(state, { name: 'Copy', cardIds: [...eight].reverse() }, 5);
    expect(next.decks).toEqual(state.decks);
    expect(next.chosenAt.ready).toBe(5);
  });

  it('makes unique slugs', () => {
    expect(slugFor('2.6 Hog Cycle!', ['2-6-hog-cycle'])).toBe('2-6-hog-cycle-2');
  });

  it('rejects stored state it cannot trust and drops a dangling Ready deck', () => {
    const isCardId = (id: string) => catalogue.some((c) => c.id === id);
    expect(parseState({ decks: [{ slug: 'x', name: 'x', cardIds: ['a'] }] }, isCardId)).toBeNull();
    expect(parseState('nope', isCardId)).toBeNull();
    expect(
      parseState({ decks: [deck('x')], readySlug: 'gone', chosenAt: { x: 1, gone: 2 } }, isCardId),
    ).toEqual({
      decks: [deck('x')],
      readySlug: null,
      chosenAt: { x: 1 },
    });
  });
});
