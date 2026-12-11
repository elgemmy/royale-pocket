/*
  Only these rarities have tile colors in the design tokens. Add a token pair before adding a rarity.
*/
export type Rarity = 'common' | 'rare' | 'legendary';

export const DECK_SIZE = 8;

/** The mean elixir cost, rounded to one decimal. An empty list averages 0. */
export function averageElixir(cards: readonly { elixir: number }[]): number {
  if (cards.length === 0) return 0;
  const total = cards.reduce((sum, card) => sum + card.elixir, 0);
  return Math.round((total / cards.length) * 10) / 10;
}
