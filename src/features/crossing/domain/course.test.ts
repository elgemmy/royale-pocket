import { describe, expect, it } from 'vitest';

import { mileAt, riverView } from './course';

const piers = [
  { top: 0, mile: 0 },
  { top: 720, mile: 0.5 },
  { top: 2110, mile: 1 },
];
describe('the river crossing', () => {
  it('arrives at each landing regardless of the open drawer height', () => {
    for (const mark of piers) expect(mileAt(mark.top, piers)).toBe(mark.mile);
    expect(mileAt(1415, piers)).toBeCloseTo(0.75);
    expect(mileAt(-150, piers)).toBe(0);
    expect(mileAt(2710, piers)).toBe(1);
    expect(mileAt(0, [])).toBe(0);
  });
  it('holds a landmark while the player scrolls through a tall collection', () => {
    const marks = [...piers.slice(0, 2), { top: 1390, mile: 0.5 }, { top: 2110, mile: 1 }];
    for (const y of [720, 721, 1200, 1390]) {
      expect(mileAt(y, marks)).toBe(0.5);
    }
    expect(mileAt(1750, marks)).toBeCloseTo(0.75);
    expect(mileAt(2110, marks)).toBe(1);
  });

  it('retraces a monotonic route and offers still views', () => {
    let last = 0;
    for (let i = 0; i < 2250; i += 4) {
      const mile = mileAt(i, piers);
      expect(mile).toBeGreaterThanOrEqual(last);
      expect([0, 0.5, 1]).toContain(mileAt(i, piers, true));
      last = mile;
    }
  });

  it('comes to rest on both sides of a stop without losing the midpoint', () => {
    const crossing = [
      { top: 0, mile: 0 },
      { top: 1000, mile: 1 },
    ];
    expect(mileAt(1, crossing)).toBeLessThan(0.00001);
    expect(mileAt(999, crossing)).toBeGreaterThan(0.99999);
    expect(mileAt(500, crossing)).toBe(0.5);
    for (const y of [10, 75, 200, 320, 480]) {
      expect(mileAt(y, crossing)).toBeCloseTo(1 - mileAt(1000 - y, crossing), 8);
    }
  });
  it.each([
    [360, 760],
    [390, 844],
    [768, 1024],
    [1024, 680],
    [1440, 900],
    [1920, 1080],
  ] as const)('keeps the boat on the water and arrives below the light (%i by %i)', (w, h) => {
    const start = riverView(w, h, w < 900, 0);
    const end = riverView(w, h, w < 900, 1);
    expect(start.beaconX).toBeGreaterThan(w);
    expect(end.beaconX).toBeLessThan(w);
    expect(end.beaconX).toBeGreaterThan(end.boatX);
    for (const s of [start, end]) {
      expect(s.boatY).toBeGreaterThan(s.quay);
      expect(s.boatY).toBeLessThan(h);
      expect(s.boatX - s.boatW / 2).toBeGreaterThan(0);
      expect(s.boatX + s.boatW / 2).toBeLessThan(w);
    }
  });
});
