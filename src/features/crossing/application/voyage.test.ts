import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadPlates } from '@/features/crossing/data/plates';

import { createPainter } from './painter';
import { lightBeacon } from './signal';
import { startVoyage } from './voyage';

vi.mock('@/features/crossing/data/plates', () => ({ loadPlates: vi.fn() }));
vi.mock('./painter', () => ({ createPainter: vi.fn() }));

const art = { day: false, compact: true, small: true };
const start = { page: 'harbour', defaultMile: 0, still: false };

function rig() {
  const draw = vi.fn<(mile: number, time: number, signalAge: number) => void>();
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(++id, cb);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
  const disconnect = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  const canvas = document.createElement('canvas');
  const main = document.createElement('main');
  const image = new Image();
  vi.mocked(loadPlates).mockResolvedValue({
    boat: image,
    bank: image,
    sky: image,
    ridge: image,
    water: image,
    reeds: image,
    moon: image,
  });
  vi.mocked(createPainter).mockReturnValue({ draw, resize: vi.fn() });
  const step = (ms: number) => {
    const current = Array.from(frames.values());
    frames.clear();
    for (const frame of current) frame(ms);
  };
  return { canvas, main, image, draw, frames, step, disconnect };
}

describe('the river clock', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('pauses on the same frame and keeps one painter when the route changes', async () => {
    const { canvas, main, image, step, draw, frames, disconnect } = rig();
    const trip = startVoyage(canvas, main, image, art);
    try {
      trip.setView(start);
      await Promise.resolve();
      step(100);
      step(200);
      expect(draw).toHaveBeenLastCalledWith(0, 0.1, 10.1);
      expect(canvas.dataset.ready).toBe('true');
      trip.setView({ ...start, still: true });
      step(240);
      expect(frames.size).toBe(0);
      expect(draw).toHaveBeenCalledTimes(2);
      trip.setView(start);
      step(7400);
      expect(draw.mock.lastCall?.[1]).toBe(0.1);
      trip.setView({ ...start, page: 'lighthouse', defaultMile: 1 });
      step(7500);
      lightBeacon();
      step(7600);
      expect(draw).toHaveBeenLastCalledWith(1, 0.2, 0.1);
      expect(loadPlates).toHaveBeenCalledOnce();
      expect(createPainter).toHaveBeenCalledOnce();
    } finally {
      trip.dispose();
    }
    window.dispatchEvent(new Event('scroll'));
    expect(frames.size).toBe(0);
    expect(disconnect).toHaveBeenCalled();
  });

  it('never draws if the theme changed before the old images finished decoding', async () => {
    const { canvas, main, image, frames } = rig();
    const trip = startVoyage(canvas, main, image, art);
    trip.setView(start);
    trip.dispose();
    await Promise.resolve();
    expect(createPainter).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });

  it('renders still views on demand without scheduling idle motion', async () => {
    const { canvas, main, image, step, draw, frames } = rig();
    const trip = startVoyage(canvas, main, image, art);
    try {
      trip.setView({ ...start, still: true });
      await Promise.resolve();
      step(100);
      lightBeacon();
      step(200);
      expect(draw).toHaveBeenCalledOnce();
      expect(frames.size).toBe(0);
      trip.setView({ ...start, page: 'bridge', defaultMile: 0.5, still: true });
      step(5000);
      expect(draw).toHaveBeenLastCalledWith(0.5, 0, 10);
      expect(frames.size).toBe(0);
    } finally {
      trip.dispose();
    }
  });
});
