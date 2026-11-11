import { describe, expect, it } from 'vitest';

import { REST_SHIFT } from './rig';
import { createCrownSpring, crownTarget, dropCrown, kickCrown, stepCrownSpring } from './spring';

describe('crown spring', () => {
  it('settles on its target and then reports that it is still', () => {
    const spring = createCrownSpring();
    dropCrown(spring);
    expect(spring.y).toBe(-180);
    const target = crownTarget(0, 0, REST_SHIFT);
    let moving = true;
    let frames = 0;
    while (moving && frames < 600) {
      moving = stepCrownSpring(spring, target, 1 / 60);
      frames += 1;
    }
    expect(moving).toBe(false);
    expect(frames).toBeLessThan(600);
    expect(Math.abs(spring.y)).toBeLessThan(0.2);
  });

  it('moves after a kick', () => {
    const spring = createCrownSpring();
    kickCrown(spring);
    expect(stepCrownSpring(spring, REST_SHIFT, 1 / 60)).toBe(true);
    expect(spring.y).toBeLessThan(0);
  });

  it('lifts while the page scrolls and leans away from the pointer', () => {
    const target = crownTarget(1, 5000, REST_SHIFT);
    expect(target.x).toBe(-10);
    expect(target.y).toBe(-48);
    expect(target.r).toBe(-7 + 8);
  });
});
