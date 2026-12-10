import { describe, expect, it } from 'vitest';
import { elixirDelta, experimentFromQuery, experimentQuery, readExperiment, variantOf } from './experiment';

const x = {
  name: 'Test',
  original: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
  removed: 'b',
  added: 'i',
  reason: 'Try defense',
};
const known = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
describe('one-card hypotheses', () => {
  it('keeps exactly seven cards in the same slots without mutating the original', () => {
    expect(variantOf(x)).toEqual(['a', 'i', 'c', 'd', 'e', 'f', 'g', 'h']);
    expect(x.original).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    expect(elixirDelta(x, (id) => (id === 'i' ? 3 : 2))).toBe(0.125);
    expect(elixirDelta({ ...x, added: 'a' }, (id) => (id === 'a' ? 1 : 2))).toBe(-0.125);
  });
  it('round trips both lineups and the reason', () => {
    expect(experimentFromQuery(new URLSearchParams(experimentQuery(x)), known)).toEqual(x);
  });
  it('rejects unchanged cards, duplicate cards, unknown cards and nonexistent removals', () => {
    expect(readExperiment({ ...x, added: 'a' }, known)).toBeNull();
    expect(readExperiment({ ...x, original: ['a', 'a', 'c', 'd', 'e', 'f', 'g', 'h'] }, known)).toBeNull();
    expect(readExperiment({ ...x, added: 'unknown' }, known)).toBeNull();
    expect(readExperiment({ ...x, removed: 'i' }, known)).toBeNull();
  });
});
