import { describe, expect, it } from 'vitest';

import { REST_POSE } from './gesture';
import { createRig, decodeWeights, rampWeight, WEIGHT_LEVELS } from './rig';

describe('decodeWeights', () => {
  it('reads one level per point, A as 0 and _ as 1', () => {
    expect(Array.from(decodeWeights('A_', 2) ?? [])).toEqual([0, 1]);
    expect(decodeWeights(WEIGHT_LEVELS.charAt(21), 1)?.[0]).toBeCloseTo(21 / 63);
  });

  it('ignores a list of the wrong length', () => {
    expect(decodeWeights('AAA', 2)).toBeNull();
    expect(decodeWeights(null, 2)).toBeNull();
  });
});

describe('rampWeight', () => {
  it('fades in along the ramp', () => {
    const ramp = [0, 100, 0, 0] as const;
    expect(rampWeight(ramp, 50, 100)).toBe(0);
    expect(rampWeight(ramp, 50, 50)).toBeCloseTo(0.5);
    expect(rampWeight(ramp, 50, 0)).toBe(1);
    expect(rampWeight(ramp, 50, -20)).toBe(1);
  });
});

describe('createRig', () => {
  const bones = {
    sway: { pivot: [0, 100], ramp: [0, 100, 0, 0] },
    arm: { pivot: [10, 10] },
    face: { only: 'k-blush' },
  } as const;
  const paths = [
    { d: 'M0 100C0 50 0 50 0 0Z', classes: [], skins: { arm: 'AAAA' } },
    { d: 'M10 10C20 10 20 10 20 10Z', classes: [], skins: { arm: 'A___' } },
    { d: 'M5 5C6 6 7 7 8 8Z', classes: ['k-blush'], skins: {} },
  ];
  const rig = createRig(paths, bones);

  it('leaves every path at its source at rest', () => {
    expect(rig.bend(REST_POSE)).toEqual([null, null, null]);
    expect(rig.bend({ arm: { r: 0, x: 0, y: 0 } })).toEqual([null, null, null]);
    paths.forEach((path, index) => {
      expect(rig.source(index)).toBe(path.d);
    });
  });

  it('only moves the paths a bone holds, by the weight of each point', () => {
    const [first, second, third] = rig.bend({ arm: { y: -10 } });
    // The first path has no arm weight; the second keeps its first point and moves the rest.
    expect(first).toBeNull();
    expect(second).toBe('M10 10C20 0 20 0 20 0Z');
    expect(third).toBeNull();
  });

  it('rotates about the bone pivot', () => {
    const [, second] = rig.bend({ arm: { r: 90 } });
    expect(second).toBe('M10 10C10 20 10 20 10 20Z');
  });

  it('fades a ramp bone in along its line', () => {
    const [first] = rig.bend({ sway: { x: 10 } });
    expect(first).toBe('M0 100C5 50 5 50 10 0Z');
  });

  it('moves a whole class with an only bone', () => {
    const [, , third] = rig.bend({ face: { x: -2 } });
    expect(third).toBe('M3 5C4 6 5 7 6 8Z');
  });

  it('anchors points to the bones that carry them', () => {
    const eye = rig.anchor(0, 0);
    expect(eye({ sway: { x: 10 }, face: { x: 2 }, arm: { x: 50 } })).toEqual({ x: 12, y: 0, r: 0 });
    const lean = rig.anchor(0, 0, ['sway']);
    const shift = lean({ sway: { r: 90 }, face: { x: 2 } });
    expect(shift.x).toBeCloseTo(100);
    expect(shift.y).toBeCloseTo(100);
    expect(shift.r).toBe(90);
  });
});
