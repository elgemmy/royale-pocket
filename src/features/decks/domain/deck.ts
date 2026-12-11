import { averageElixir, DECK_SIZE, type Rarity } from '@/shared/lib/cards';

export { averageElixir, DECK_SIZE, type Rarity } from '@/shared/lib/cards';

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

/** For example '2.6 average elixir'. */
export function formatAverageElixir(deck: Pick<Deck, 'cards'>): string {
  return `${averageElixir(deck.cards).toFixed(1)} average elixir`;
}

/** A playable deck has exactly eight cards, none of them twice. */
export function isCompleteDeck(deck: Pick<Deck, 'cards'>): boolean {
  return deck.cards.length === DECK_SIZE && new Set(deck.cards.map((card) => card.id)).size === DECK_SIZE;
}
