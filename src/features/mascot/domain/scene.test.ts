import { describe, expect, it } from 'vitest';

import { aim, limitLook, SCENE_MOTION } from './scene';

describe('scene progress', () => {
  it('runs the greeting from 0 to 1 over the section height', () => {
    const at = (scrollY: number) =>
      SCENE_MOTION.greeting.progress({ scrollY, viewHeight: 800, sectionHeight: 1000, cy: 0 });
    expect(at(0)).toBe(0);
    expect(at(500)).toBe(0.5);
    expect(at(5000)).toBe(1);
  });

  it('centres the champion progress on the middle of the screen', () => {
    const at = (scrollY: number) =>
      SCENE_MOTION.champion.progress({ scrollY, viewHeight: 800, sectionHeight: 1000, cy: 2000 });
    expect(at(1600)).toBe(0);
    expect(at(800)).toBe(1);
    expect(at(2400)).toBe(-1);
    expect(at(9000)).toBe(-1);
  });

  it('writes plain transforms at rest', () => {
    expect(SCENE_MOTION.greeting.transforms({ nx: 0, ny: 0, p: 0 })).toEqual({
      move: 'translate3d(0.00px, 0.00px, 0) rotate(0.000deg)',
      glow: 'translate3d(0.00px, 0.00px, 0) scale(1.0000)',
    });
  });
});

describe('aim', () => {
  const base = { cx: 500, cy: 500, ex: 500, ey: 400, viewWidth: 1000, viewHeight: 1000, look: 13 };

  it('leans towards the pointer, up to a half screen away', () => {
    expect(aim({ ...base, pointerX: 1000, pointerY: 500 }).nx).toBe(1);
    expect(aim({ ...base, pointerX: 5000, pointerY: 500 }).nx).toBe(1);
    expect(aim({ ...base, pointerX: 250, pointerY: 0 }).nx).toBe(-0.5);
    expect(aim({ ...base, pointerX: 250, pointerY: 0 }).ny).toBe(-1);
  });

  it('looks towards the pointer, further the further away it is', () => {
    const near = aim({ ...base, pointerX: 510, pointerY: 400 });
    const far = aim({ ...base, pointerX: 2000, pointerY: 400 });
    expect(near.lx).toBeGreaterThan(0);
    expect(near.ly).toBeCloseTo(0);
    expect(far.lx).toBeGreaterThan(near.lx);
    expect(far.lx).toBeLessThanOrEqual(13);
  });
});

describe('limitLook', () => {
  it('keeps the eyes inside the face', () => {
    expect(limitLook(3, 4, 13)).toEqual([3, 4]);
    const [x, y] = limitLook(30, 40, 10);
    expect(Math.hypot(x, y)).toBeCloseTo(13);
  });
});
