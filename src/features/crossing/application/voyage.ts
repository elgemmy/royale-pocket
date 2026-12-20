import { createPainter } from '@/features/crossing/application/painter';
import { listenForSignal } from '@/features/crossing/application/signal';
import { loadPlates } from '@/features/crossing/data/plates';
import { mileAt, type Mooring } from '@/features/crossing/domain/course';

interface Artwork {
  day: boolean;
  compact: boolean;
  small: boolean;
}

interface View {
  page: string;
  still: boolean;
  defaultMile: number;
  forward?: boolean;
}

/** Observe layout changes rather than dividing by document height. The deck drawer can expand. */
function readStops(main: HTMLElement, sceneHeight: number): Mooring[] {
  const marks: Mooring[] = [];
  for (const element of main.querySelectorAll<HTMLElement>('[data-mooring]')) {
    const rect = element.getBoundingClientRect();
    const top = Math.round(rect.top + window.scrollY);
    const mile = Number(element.dataset.mooring);
    marks.push({ top, mile });
    // Stay beside the bridge while a player reads a long list of decks.
    const extra = Math.round(rect.height - sceneHeight);
    if (extra > 0) marks.push({ top: top + extra, mile });
  }
  return marks;
}

export function startVoyage(
  canvas: HTMLCanvasElement,
  main: HTMLElement,
  courier: HTMLImageElement,
  artwork: Artwork,
) {
  const { day, compact, small } = artwork;
  let view: View = { page: '', still: true, defaultMile: 0 };
  let refresh: ((routeChanged: boolean) => void) | undefined;
  let active = true;
  let dispose: (() => void) | undefined;
  const start = async () => {
    const art = await loadPlates(day, small, courier);
    if (!active) return;
    const brush = createPainter(canvas, art, day, compact);
    if (!brush) {
      canvas.removeAttribute('data-ready');
      return;
    }
    let marks: Mooring[] = [];
    let frame = 0,
      last = 0,
      elapsed = 0,
      signalStart = -10,
      lastMile = -1;
    let layoutPending = true;
    let passage: { from: number; to?: number; start?: number } | undefined;
    // A direct link such as Share can cross the river without a scroll.
    // The form is usable immediately. Back and real scrolls own their position.
    function position(now: number) {
      const { still, defaultMile } = view;
      const destination = marks.length ? mileAt(window.scrollY, marks, still) : defaultMile;
      if (!passage) return destination;
      passage.to ??= destination;
      passage.start ??= now;
      const distance = destination - passage.from;
      const t = (now - passage.start) / (300 + 600 * Math.abs(distance));
      if (still || destination !== passage.to || Math.abs(distance) < 0.01 || t >= 1) {
        passage = undefined;
        return destination;
      }
      return passage.from + distance * t * t * (3 - 2 * t);
    }
    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function paint(now: number) {
      frame = 0;
      // The address bar can move between animation frames. Resizing a canvas
      // erases it immediately, so resize and repaint in the same frame.
      if (layoutPending) {
        marks = readStops(main, canvas.clientHeight);
        brush?.resize();
      }
      const { still } = view;
      const mile = position(now);
      if (layoutPending || mile !== lastMile || (!still && now - last >= 1000 / 24)) {
        if (!still && last) elapsed += Math.min(0.2, (now - last) / 1000);
        brush?.draw(mile, elapsed, elapsed - signalStart);
        lastMile = mile;
        last = now;
        layoutPending = false;
        canvas.dataset.ready ??= 'true';
      }
      if (!still) schedule();
    }
    function layout() {
      layoutPending = true;
      schedule();
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      } else schedule();
    }
    const unsubscribe = listenForSignal(() => {
      if (!view.still) signalStart = elapsed;
    });
    const observer = new ResizeObserver(layout);
    // A route change replaces the observed sections. Pausing only stops the
    // clock, keeping the decoded artwork and the exact phase of the wake.
    refresh = (routeChanged) => {
      last = 0;
      if (routeChanged) {
        signalStart = -10;
        passage = view.forward && !view.still && lastMile >= 0 ? { from: lastMile } : undefined;
        observer.disconnect();
        observer.observe(main);
        observer.observe(canvas);
        for (const section of main.querySelectorAll('[data-mooring]')) observer.observe(section);
        layout();
      } else schedule();
    };
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    refresh(true);
    dispose = () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', visibility);
    };
  };
  void start().catch(() => {
    // A missing layer must never keep the player from opening or sharing a deck.
    if (active) canvas.removeAttribute('data-ready');
  });
  return {
    setView(next: View) {
      const routeChanged = next.page !== view.page || next.defaultMile !== view.defaultMile;
      if (!routeChanged && next.still === view.still) return;
      view = next;
      refresh?.(routeChanged);
    },
    dispose() {
      active = false;
      dispose?.();
    },
  };
}
