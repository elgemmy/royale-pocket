import { riverView } from '@/features/crossing/domain/course';
import type { Feedback } from '@/features/crossing/application/lights';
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
  const draw = vi.fn<
    (
      mile: number,
      time: number,
      signalAge: number,
      follow?: boolean,
      feedback?: Feedback,
    ) => ReturnType<typeof riverView>
  >((mile, _time, _signalAge, follow) => riverView(360, 740, true, mile, follow));
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(++id, cb);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
  const disconnect = vi.fn();
  let notifyResize: () => void;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        notifyResize = callback;
      }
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
    fittings: image,
    channel: image,
  });
  const resize = vi.fn();
  vi.mocked(createPainter).mockReturnValue({ draw, resize });
  const step = (ms: number) => {
    const current = Array.from(frames.values());
    frames.clear();
    for (const frame of current) frame(ms);
  };
  function reflow() {
    notifyResize();
  }
  return { canvas, main, image, draw, frames, step, disconnect, resize, reflow };
}

describe('the river clock', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it.each([true, false])(
    'keeps the previous picture until the replacement frame (still = %s)',
    async (still) => {
      const { canvas, main, image, step, frames, reflow, resize, draw } = rig();
      const trip = startVoyage(canvas, main, image, art);
      try {
        trip.setView({ ...start, still });
        await Promise.resolve();
        step(100);
        reflow();
        reflow();
        expect(frames.size).toBe(1);
        expect(resize).toHaveBeenCalledOnce();
        expect(draw).toHaveBeenCalledOnce();
        resize.mockClear();
        draw.mockClear();
        step(116);
        expect(resize).toHaveBeenCalledOnce();
        expect(draw).toHaveBeenCalledOnce();
        expect(resize).toHaveBeenCalledBefore(draw);
      } finally {
        trip.dispose();
      }
    },
  );

  it('uses the same river position when the browser toolbar retracts', async () => {
    const { canvas, main, image, step, reflow, draw } = rig();
    Object.defineProperty(canvas, 'clientHeight', { value: 740 });
    vi.stubGlobal('scrollY', 370);
    for (const [top, mile] of [
      [-370, 0],
      [370, 0.5],
    ] as const) {
      const section = document.createElement('section');
      section.dataset.mooring = String(mile);
      section.getBoundingClientRect = () => new DOMRect(0, top, 360, 740);
      main.append(section);
    }
    const trip = startVoyage(canvas, main, image, art);
    try {
      trip.setView(start);
      await Promise.resolve();
      vi.stubGlobal('innerHeight', 690);
      step(100);
      vi.stubGlobal('innerHeight', 800);
      reflow();
      step(116);
      expect(draw.mock.calls.map(([mile]) => mile)).toEqual([0.25, 0.25]);
    } finally {
      trip.dispose();
    }
  });

  it('pauses on the same frame and keeps one painter when the route changes', async () => {
    const { canvas, main, image, step, draw, frames, disconnect } = rig();
    const trip = startVoyage(canvas, main, image, art);
    try {
      trip.setView(start);
      await Promise.resolve();
      step(100);
      step(200);
      expect(draw).toHaveBeenLastCalledWith(0, 0.1, 10.1, true, undefined);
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
      expect(draw).toHaveBeenLastCalledWith(1, 0.2, 0.1, true, undefined);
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

  it('sails to Share on a new visit while Back and reduced motion land directly', async () => {
    const { canvas, main, image, step, draw } = rig();
    const trip = startVoyage(canvas, main, image, art);
    const share = { ...start, page: 'share', defaultMile: 1, forward: true };
    try {
      trip.setView(start);
      await Promise.resolve();
      step(100);
      trip.setView(share);
      step(200);
      step(650);
      step(1100);
      expect(draw.mock.calls.map(([mile]) => mile)).toEqual([0, 0, 0.5, 1]);
      trip.setView({ ...start, forward: false });
      step(1200);
      expect(draw.mock.lastCall?.[0]).toBe(0);
      trip.setView({ ...share, still: true });
      step(1300);
      expect(draw.mock.lastCall?.[0]).toBe(1);
    } finally {
      trip.dispose();
    }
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
      expect(draw).toHaveBeenLastCalledWith(0.5, 0, 10, true, undefined);
      expect(frames.size).toBe(0);
    } finally {
      trip.dispose();
    }
  });
});
