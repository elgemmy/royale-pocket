/*
  Only these three rarities have tile colors in the design tokens (tile-* and glyph-*). Add a token pair
  before adding a rarity here.
*/
export type Rarity = 'common' | 'rare' | 'legendary';

export interface Card {
  id: string;
  name: string;
  elixir: number;
  rarity: Rarity;
}

export interface Deck {
  slug: string;
  name: string;
  tags: string[];
  note: string;
  cards: Card[];
}

export const DECK_SIZE = 8;

/** The mean elixir cost, rounded to one decimal. An empty list averages 0. */
export function averageElixir(cards: readonly Card[]): number {
  if (cards.length === 0) return 0;
  const total = cards.reduce((sum, card) => sum + card.elixir, 0);
  return Math.round((total / cards.length) * 10) / 10;
}

/** For example '2.6 average elixir'. */
export function formatAverageElixir(deck: Pick<Deck, 'cards'>): string {
  return `${averageElixir(deck.cards).toFixed(1)} average elixir`;
}

/** A playable deck has exactly eight cards, none of them twice. */
export function isCompleteDeck(deck: Pick<Deck, 'cards'>): boolean {
  return deck.cards.length === DECK_SIZE && new Set(deck.cards.map((card) => card.id)).size === DECK_SIZE;
}
