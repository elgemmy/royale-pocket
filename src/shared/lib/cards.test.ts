import { describe, expect, it } from 'vitest';

import { averageElixir } from '@/shared/lib/cards';

const cost = (elixir: number) => ({ elixir });

describe('averageElixir', () => {
  it('rounds the mean cost to one decimal', () => {
    expect(averageElixir([4, 4, 2, 1, 1, 3, 4, 2].map(cost))).toBe(2.6);
    expect(averageElixir([cost(1), cost(2), cost(2)])).toBe(1.7);
  });

  it('is 0 for no cards', () => {
    expect(averageElixir([])).toBe(0);
  });
});
