import { ease, mix, type Mooring, type RiverView } from '@/features/crossing/domain/course';

interface Trip {
  from: number;
  target: Mooring;
  duration: number;
  keyboard: boolean;
  start?: number;
}

/** Only an explicit press on the courier starts an assisted trip. No wheel,
 * touch or keyboard default is cancelled. Stopping leaves the native page
 * exactly where it is, including when the tab loses visibility. */
export function cruise(control: HTMLElement, main: HTMLElement) {
  let trip: Trip | undefined;
  let next: Mooring | undefined;
  let targetMile = -1;
  let previous = -1;
  let pressedToStop = false;

  function stop() {
    trip = undefined;
    previous = -1;
    delete control.dataset.sailing;
  }
  function click(event: MouseEvent) {
    // A held finger or slow frame can leave a sizeable gap between
    // contact and click. The release completes the stop, never a new trip.
    if (pressedToStop && event.detail > 0) {
      pressedToStop = false;
      return;
    }
    if (trip) {
      stop();
      return;
    }
    if (!next) return;
    const from = window.scrollY;
    const length = Math.abs(next.top - from) / Math.max(1, control.clientHeight);
    trip = { from, target: next, duration: 600 + 2650 * Math.min(1, length), keyboard: event.detail === 0 };
    control.dataset.sailing = 'true';
  }
  function interrupt(event: Event) {
    if (event.type === 'pointerdown') {
      pressedToStop = !!trip && event.target instanceof Node && control.contains(event.target);
      if (trip) stop();
      return;
    }
    if (!trip) return;
    if (
      event.target instanceof Node &&
      control.contains(event.target) &&
      event.type !== 'wheel' &&
      event.type !== 'touchmove'
    ) {
      if (!(event instanceof KeyboardEvent) || event.key === 'Enter' || event.key === ' ') return;
    }
    stop();
  }
  function step(now: number) {
    if (!trip) return;
    const { from, target, duration, keyboard } = trip;
    trip.start ??= now;
    const t = Math.min(1, (now - trip.start) / duration);
    // The camera already decelerates at the wharves. A long central run
    // keeps the clock gate on screen for more than a couple of frames.
    const progress = 0.56 * t + 0.44 * ease(0, 1, t);
    window.scrollTo({ top: mix(from, target.top, progress), behavior: 'instant' });
    if (t === 1) {
      stop();
      if (keyboard) {
        const heading = main.querySelector<HTMLElement>(
          '[data-mooring="' + String(target.mile) + '"] :is(h1,h2)',
        );
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
    }
  }
  function show(v: RiverView, mile: number, marks: readonly Mooring[], still: boolean, resized: boolean) {
    if (still || marks.length < 2) {
      hide();
      return;
    }
    if (resized && trip && !marks.some((m) => m.mile === trip?.target.mile && m.top === trip.target.top))
      stop();
    if (previous === mile && !resized) return;
    previous = mile;
    const target = trip?.target.mile ?? (mile < 0.45 ? 0.5 : mile < 0.967 ? 1 : -1);
    next = marks.find((m) => m.mile === target);
    if (!next) {
      hide();
      return;
    }
    if (target !== targetMile) {
      control.dataset.course = target === 0.5 ? 'bridge' : 'island';
      targetMile = target;
    }
    const sailing = ease(0.046, 0.2, v.edge);
    const style = control.style;
    style.setProperty('--ship-x', v.boatX.toFixed(1) + 'px');
    style.setProperty('--ship-y', v.boatY.toFixed(1) + 'px');
    style.setProperty('--ship-width', (v.boatW * (0.78 - 0.18 * v.turn)).toFixed(1) + 'px');
    style.setProperty('--ship-height', (v.boatH * 0.9).toFixed(1) + 'px');
    style.setProperty('--passage', sailing.toFixed(3));
    style.setProperty('--sailed', v.leg.toFixed(4));
  }
  function hide() {
    stop();
    previous = targetMile = -1;
    next = undefined;
    delete control.dataset.course;
  }
  const interrupts = ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'keydown'];
  for (const name of interrupts) window.addEventListener(name, interrupt, { passive: true, capture: true });
  control.addEventListener('click', click);
  return {
    show,
    step,
    hide,
    stop,
    dispose() {
      hide();
      for (const name of interrupts) window.removeEventListener(name, interrupt, true);
      control.removeEventListener('click', click);
    },
  };
}
