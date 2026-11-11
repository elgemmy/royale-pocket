import { type Deck } from '@/features/decks/domain/deck';

/** The deck the landing page shows off. Static for now; real decks will come from the user's library. */
export function getShowcaseDeck(): Deck {
  return {
    slug: '2-6-hog-cycle',
    name: '2.6 Hog Cycle',
    tags: ['Ladder', 'Cycle'],
    note: 'Hold the Log for their barrel. Cannon in the middle, always.',
    cards: [
      { id: 'hog-rider', name: 'Hog Rider', elixir: 4, rarity: 'rare' },
      { id: 'musketeer', name: 'Musketeer', elixir: 4, rarity: 'rare' },
      { id: 'ice-golem', name: 'Ice Golem', elixir: 2, rarity: 'rare' },
      { id: 'ice-spirit', name: 'Ice Spirit', elixir: 1, rarity: 'common' },
      { id: 'skeletons', name: 'Skeletons', elixir: 1, rarity: 'common' },
      { id: 'cannon', name: 'Cannon', elixir: 3, rarity: 'common' },
      { id: 'fireball', name: 'Fireball', elixir: 4, rarity: 'rare' },
      { id: 'the-log', name: 'The Log', elixir: 2, rarity: 'legendary' },
    ],
  };
}
