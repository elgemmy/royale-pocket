import { describe, expect, it } from 'vitest';

import { compileGesture, gesturePoseAt, nextGesture, sampleTrack, type Stop } from './gesture';

const stops: Stop[] = [
  [0.1, 0],
  [0.5, -10, 'out'],
  [0.9, 4, 'in'],
  [1.2, 0],
];

describe('sampleTrack', () => {
  it('hits every stop value at its time', () => {
    for (const [time, value] of stops) expect(sampleTrack(stops, time)).toBeCloseTo(value, 10);
  });

  it('holds the first value before the track starts and the last after it ends', () => {
    expect(
      sampleTrack(
        [
          [0.2, 1],
          [0.4, 0.1],
        ],
        0,
      ),
    ).toBe(1);
    expect(sampleTrack(stops, 5)).toBe(0);
  });

  it('smoothsteps by default and uses the named ease otherwise', () => {
    const plain: Stop[] = [
      [0, 0],
      [1, 10],
    ];
    expect(sampleTrack(plain, 0.5)).toBeCloseTo(5);
    expect(sampleTrack(plain, 0.25)).toBeCloseTo(10 * 0.15625);
    expect(
      sampleTrack(
        [
          [0, 0],
          [1, 10, 'out'],
        ],
        0.5,
      ),
    ).toBeCloseTo(10 * (1 - 0.125));
    expect(
      sampleTrack(
        [
          [0, 0],
          [1, 10, 'in'],
        ],
        0.5,
      ),
    ).toBeCloseTo(10 * 0.125);
  });
});

describe('gesturePoseAt', () => {
  const gesture = compileGesture({
    duration: 1.5,
    tracks: {
      'arm.y': [
        [0, 0],
        [0.5, -15],
        [1.5, 0],
      ],
      'lids.open': [
        [0, 1],
        [0.5, 0.1],
        [1, 1],
      ],
    },
  });

  it('groups the tracks by part', () => {
    expect(gesturePoseAt(gesture, 0.5)).toEqual({
      arm: { y: -15 },
      lids: { open: expect.closeTo(0.1, 10) as number },
    });
  });

  it('ends at the gesture duration', () => {
    expect(gesturePoseAt(gesture, 1.49)).not.toBeNull();
    expect(gesturePoseAt(gesture, 1.5)).toBeNull();
  });
});

describe('nextGesture', () => {
  const names = ['tip', 'glance', 'wiggle'] as const;

  const seeded = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  it('plays every gesture once per round and never the same one twice in a row', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const random = seeded(seed);
      let queue: (typeof names)[number][] = [];
      let last: (typeof names)[number] | undefined;
      const played: string[] = [];
      for (let i = 0; i < 30; i += 1) {
        const next = nextGesture(queue, last, names, random);
        expect(next.gesture).toBeDefined();
        expect(next.gesture).not.toBe(last);
        queue = next.queue;
        last = next.gesture;
        played.push(String(next.gesture));
      }
      for (let round = 0; round < 10; round += 1) {
        expect(new Set(played.slice(round * 3, round * 3 + 3)).size).toBe(3);
      }
    }
  });

  it('copes with a single gesture', () => {
    expect(nextGesture([], 'tip', ['tip']).gesture).toBe('tip');
  });
});
