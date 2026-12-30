import { type Rarity } from '@/shared/lib/cards';

export interface Card {
  id: string;
  name: string;
  elixir: number;
  rarity: Rarity;
}
