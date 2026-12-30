import { cruise } from '@/features/crossing/application/cruise';
import { landings } from '@/features/crossing/application/landings';
import { createPainter } from '@/features/crossing/application/painter';
import { listenForSignal, type Cue } from '@/features/crossing/application/signal';
import { loadPlates } from '@/features/crossing/data/plates';
import { glide, mileAt, type Mooring } from '@/features/crossing/domain/course';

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
  control?: HTMLElement,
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
    const stages = landings(main, canvas);
    const pilot = control && cruise(control, main);
    let marks: Mooring[] = [];
    let height = 0;
    let frame = 0,
      last = 0,
      lastFrame = 0,
      elapsed = 0,
      signalStart = -10,
      lastMile = -1;
    let layoutPending = true;
    // A new page, or a return from a hidden tab, starts at its position instead of gliding there.
    let settle = true;
    let cue: { kind: Cue; start: number } | undefined;
    let crossing = false;
    const respond = (kind: Cue) => {
      if (!view.still) cue = { kind, start: elapsed };
    };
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
      const interrupted = destination !== passage.to;
      if (still || interrupted || Math.abs(distance) < 0.01 || t >= 1) {
        // A finished pan is already where it was going. A scroll takes over with a glide.
        settle = !interrupted;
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
        height = canvas.clientHeight;
        marks = readStops(main, height);
        if (marks[0]?.mile !== marks.at(-1)?.mile) passage = undefined;
        brush?.resize();
        stages.measure(view.still, height);
      }
      const { still } = view;
      stages.alignFocus();
      pilot?.step(now);
      const target = position(now);
      const mile = still || settle || passage ? target : glide(lastMile, target, now - lastFrame);
      settle = false;
      lastFrame = now;
      if (layoutPending || mile !== lastMile || (!still && now - last >= 1000 / 24)) {
        if (!still && last) elapsed += Math.min(0.2, (now - last) / 1000);
        const multiple = marks.length > 1;
        if (multiple && !still && !passage) {
          const distance = Math.abs(mile * 2 - Math.round(mile * 2));
          if (distance > 0.28) crossing = true;
          if (distance < 0.124 && crossing) {
            respond(mile < 0.25 ? 'cargo' : mile < 0.75 ? 'clock' : 'letter');
            crossing = false;
          }
        }
        if (cue && elapsed - cue.start > 2.65) cue = undefined;
        const feedback = cue && { kind: cue.kind, age: elapsed - cue.start };
        // Direct Share is a quick pan. Only the full journey turns the camera.
        const scene = brush?.draw(mile, elapsed, elapsed - signalStart, !passage, feedback);
        if (scene && (multiple || layoutPending)) {
          if (layoutPending || mile !== lastMile) stages.show(scene, mile);
          pilot?.show(scene, mile, marks, still, layoutPending);
        }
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
        pilot?.stop();
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        settle = true;
      } else schedule();
    }
    const unsubscribe = listenForSignal(() => {
      if (!view.still) signalStart = elapsed;
    }, respond);
    const observer = new ResizeObserver(layout);
    // A new selection can replace one or more keyed card nodes without
    // changing the dimensions of the eight-card ribbon.
    const cards = new MutationObserver((records) => {
      if (
        records.some(
          (record) => record.target instanceof Element && record.target.closest('.card-ribbon, .deck-lineup'),
        )
      )
        layout();
    });
    cards.observe(main, { subtree: true, childList: true });
    // A route change replaces the observed sections. Pausing only stops the
    // clock, keeping the decoded artwork and the exact phase of the wake.
    refresh = (routeChanged) => {
      last = 0;
      pilot?.hide();
      if (routeChanged) {
        cue = undefined;
        settle = true;
        crossing = false;
        signalStart = -10;
        passage = view.forward && !view.still && lastMile >= 0 ? { from: lastMile } : undefined;
        observer.disconnect();
        observer.observe(main);
        observer.observe(canvas);
        for (const section of main.querySelectorAll('[data-mooring], .landing-stage'))
          observer.observe(section);
        layout();
      } else {
        stages.measure(view.still, height);
        if (!view.still) layout();
        else schedule();
      }
    };
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    refresh(true);
    dispose = () => {
      cancelAnimationFrame(frame);
      pilot?.dispose();
      cards.disconnect();
      stages.dispose();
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
