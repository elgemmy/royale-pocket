import { describe, expect, it } from 'vitest';

import { averageElixir, type Card, DECK_SIZE, formatAverageElixir, isCompleteDeck } from './deck';

const card = (id: string, elixir: number): Card => ({ id, name: id, elixir, rarity: 'common' });
const costs = [4, 4, 2, 1, 1, 3, 4, 2];
const cards = costs.map((elixir, index) => card(`card-${index}`, elixir));

describe('averageElixir', () => {
  it('rounds the mean cost to one decimal', () => {
    expect(averageElixir(cards)).toBe(2.6);
    expect(averageElixir([card('a', 1), card('b', 2), card('c', 2)])).toBe(1.7);
  });

  it('is 0 for no cards', () => {
    expect(averageElixir([])).toBe(0);
  });
});

describe('formatAverageElixir', () => {
  it('reads as a short label', () => {
    expect(formatAverageElixir({ cards })).toBe('2.6 average elixir');
  });

  it('always shows one decimal', () => {
    expect(formatAverageElixir({ cards: [card('a', 3), card('b', 3)] })).toBe('3.0 average elixir');
  });
});

describe('isCompleteDeck', () => {
  it('accepts eight different cards', () => {
    expect(cards).toHaveLength(DECK_SIZE);
    expect(isCompleteDeck({ cards })).toBe(true);
  });

  it('rejects too few or too many cards', () => {
    expect(isCompleteDeck({ cards: cards.slice(0, 7) })).toBe(false);
    expect(isCompleteDeck({ cards: [...cards, card('extra', 1)] })).toBe(false);
  });

  it('rejects a card used twice', () => {
    expect(isCompleteDeck({ cards: [...cards.slice(0, 7), card('card-0', 4)] })).toBe(false);
  });
});
