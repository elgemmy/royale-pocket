import { type LaunchCard } from '@/features/strip/domain/strip';

/*
  A deliberately small card list for the prototype. Game ids match Supercell's own copy-deck links
  (for example the Hog Cycle deck in the Clash Royale blog); a real app needs the full, maintained list.
*/
export const catalogue: readonly LaunchCard[] = [
  { id: 'hog-rider', name: 'Hog Rider', elixir: 4, rarity: 'rare', gameId: 26000021 },
  { id: 'musketeer', name: 'Musketeer', elixir: 4, rarity: 'rare', gameId: 26000014 },
  { id: 'ice-golem', name: 'Ice Golem', elixir: 2, rarity: 'rare', gameId: 26000038 },
  { id: 'ice-spirit', name: 'Ice Spirit', elixir: 1, rarity: 'common', gameId: 26000030 },
  { id: 'skeletons', name: 'Skeletons', elixir: 1, rarity: 'common', gameId: 26000010 },
  { id: 'cannon', name: 'Cannon', elixir: 3, rarity: 'common', gameId: 27000000 },
  { id: 'fireball', name: 'Fireball', elixir: 4, rarity: 'rare', gameId: 28000000 },
  { id: 'the-log', name: 'The Log', elixir: 2, rarity: 'legendary', gameId: 28000011 },
  { id: 'knight', name: 'Knight', elixir: 3, rarity: 'common', gameId: 26000000 },
  { id: 'archers', name: 'Archers', elixir: 3, rarity: 'common', gameId: 26000001 },
  { id: 'goblins', name: 'Goblins', elixir: 2, rarity: 'common', gameId: 26000002 },
  { id: 'zap', name: 'Zap', elixir: 2, rarity: 'common', gameId: 28000008 },
  { id: 'valkyrie', name: 'Valkyrie', elixir: 4, rarity: 'rare', gameId: 26000011 },
  { id: 'tesla', name: 'Tesla', elixir: 4, rarity: 'common', gameId: 27000006 },
];

export function findCard(id: string): LaunchCard | undefined {
  return catalogue.find((card) => card.id === id);
}

export function isCardId(id: string): boolean {
  return findCard(id) !== undefined;
}
