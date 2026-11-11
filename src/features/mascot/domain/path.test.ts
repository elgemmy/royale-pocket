import { describe, expect, it } from 'vitest';

import { centreOf, formatPath, parsePath, pathBounds, pointCount } from './path';

describe('parsePath', () => {
  it('reads absolute M, C and Z commands into points', () => {
    const path = parsePath('M1 2C3 4 5 6 7 8ZM9.5 -1C0,0 1 1 2 2Z');
    expect(path.commands).toEqual(['M', 'C', 'Z', 'M', 'C', 'Z']);
    expect(path.points).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9.5, -1, 0, 0, 1, 1, 2, 2]);
    expect(pointCount(path)).toBe(8);
  });

  it('writes a path back out in the same canonical form', () => {
    const d = 'M317.8 964.2C312.4 964.1 303 963.8 294 963.5ZM1 2C3 4 5 6 7 8Z';
    expect(formatPath(parsePath(d))).toBe(d);
  });

  it('moves points by the given shift, rounded to a tenth', () => {
    expect(formatPath(parsePath('M0 0C1 1 2 2 3 3'), (index) => [index * 0.333, 1])).toBe(
      'M0 1C1.3 2 2.7 3 4 4',
    );
  });
});

describe('pathBounds', () => {
  it('includes the extremes of a curve, not only its control points', () => {
    // The curve peaks at y = 7.5 although its controls reach 10.
    const bounds = pathBounds(parsePath('M0 0C0 10 10 10 10 0Z'));
    expect(bounds.x).toBeCloseTo(0);
    expect(bounds.width).toBeCloseTo(10);
    expect(bounds.y).toBeCloseTo(0);
    expect(bounds.height).toBeCloseTo(7.5);
    expect(centreOf(bounds)[0]).toBeCloseTo(5);
    expect(centreOf(bounds)[1]).toBeCloseTo(3.75);
  });

  it('is empty for an empty path', () => {
    expect(pathBounds(parsePath(''))).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });
});
