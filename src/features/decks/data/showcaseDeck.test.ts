import { describe, expect, it } from 'vitest';

import { formatAverageElixir, isCompleteDeck } from '@/features/decks/domain/deck';

import { getShowcaseDeck } from './showcaseDeck';

describe('getShowcaseDeck', () => {
  it('is a complete 2.6 deck', () => {
    const deck = getShowcaseDeck();
    expect(deck.name).toBe('2.6 Hog Cycle');
    expect(isCompleteDeck(deck)).toBe(true);
    expect(formatAverageElixir(deck)).toBe('2.6 average elixir');
  });
});
