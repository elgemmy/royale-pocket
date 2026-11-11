import { describe, expect, it } from 'vitest';

import { clamp, EASINGS, followFactor, smoothstep } from './math';

describe('math', () => {
  it('clamps', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.4, 0, 1)).toBe(0.4);
  });

  it('smoothsteps between 0 and 1 and clamps outside', () => {
    expect(smoothstep(0)).toBe(0);
    expect(smoothstep(0.5)).toBe(0.5);
    expect(smoothstep(1)).toBe(1);
    expect(smoothstep(-1)).toBe(0);
    expect(smoothstep(2)).toBe(1);
  });

  it('eases in and out from 0 to 1', () => {
    for (const ease of Object.values(EASINGS)) {
      expect(ease(0)).toBe(0);
      expect(ease(1)).toBe(1);
    }
    expect(EASINGS.in(0.5)).toBeLessThan(0.5);
    expect(EASINGS.out(0.5)).toBeGreaterThan(0.5);
  });

  it('follows the same distance whatever the frame rate', () => {
    const oneStep = followFactor(7, 0.1);
    const twoSteps = 1 - (1 - followFactor(7, 0.05)) ** 2;
    expect(twoSteps).toBeCloseTo(oneStep, 10);
  });
});
