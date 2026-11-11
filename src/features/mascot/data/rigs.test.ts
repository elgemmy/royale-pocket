import { describe, expect, it } from 'vitest';

import { sampleTrack } from '@/features/mascot/domain/gesture';

import { gestureNames, RIGS } from './rigs';

/** Parts a track may drive besides the bones. */
const EXTRA_PARTS = ['look', 'lids', 'crown'];

describe.each(Object.entries(RIGS))('the %s rig', (_pose, config) => {
  it('has idle gestures, and its tap gesture is one of them', () => {
    expect(gestureNames(config).length).toBeGreaterThan(1);
    if (config.tapGesture) expect(gestureNames(config)).toContain(config.tapGesture);
  });

  for (const name of gestureNames(config)) {
    const gesture = config.gestures[name];

    it(`samples ${name} at its stop values and stays within its duration`, () => {
      expect(gesture).toBeDefined();
      if (!gesture) return;
      for (const [key, stops] of Object.entries(gesture.tracks)) {
        const part = key.split('.')[0] ?? '';
        expect([...Object.keys(config.bones), ...EXTRA_PARTS]).toContain(part);
        for (const [time, value] of stops ?? []) {
          expect(sampleTrack(stops ?? [], time)).toBeCloseTo(value, 10);
          expect(time).toBeLessThanOrEqual(gesture.duration);
        }
        // Every track ends at rest (a whole turn counts), so gestures layer on top of the follow motion.
        const last = stops?.at(-1)?.[1] ?? 0;
        const rest = key === 'lids.open' ? 1 : 0;
        expect(key.endsWith('.r') ? last % 360 : last).toBe(rest);
      }
    });
  }
});
