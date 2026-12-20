import { ease, mix, type RiverView } from '@/features/crossing/domain/course';

interface Packet {
  card: HTMLElement;
  x: number;
  y: number;
}

/** Measure the untransformed centres, including the gutter on a wide screen.
 * Position and transforms can then be written together without a layout read. */
function cargo(stage: HTMLElement): Packet[] {
  const cards = stage.querySelectorAll<HTMLElement>(
    '.deck-lineup li, .deck-choice .card-ribbon > :not(.sr-only)',
  );
  const left = stage.getBoundingClientRect().left;
  return Array.from(cards, (card) => {
    let x = left + card.offsetWidth / 2;
    let y = card.offsetHeight / 2;
    for (
      let node: HTMLElement | null = card;
      node && node !== stage;
      node = node.offsetParent as HTMLElement | null
    ) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return { card, x, y };
  });
}

// Carry the real eight local illustrations. No duplicate images, names,
// invitation contents or user state are passed through to the scene.
function fly(packets: Packet[], v: RiverView, distance: number, extra: number) {
  packets.forEach(({ card, x, y }, i) => {
    const order = (i % 4) + (i < 4 ? 1 : 0);
    const f = ease(0.014 + 0.008 * order, 0.164 + order * 0.015, distance);
    const arc = Math.sin(f * Math.PI);
    const targetX = v.boatX + v.boatW * (0.079 + (i - 3.5) * 0.015);
    const targetY = v.boatY - v.boatH * 0.21;
    const dx = (targetX - x) * f + arc * v.boatW * (0.13 - i * 0.025);
    const dy = (targetY - y + extra) * f - arc * v.boatH * 0.34;
    const angle = arc * ((i - 3.5) * 7 - 12) - f * 8;
    const size = mix(1, 0.12, f);
    card.style.setProperty(
      '--flight',
      'translate(' +
        dx.toFixed(2) +
        'px,' +
        dy.toFixed(2) +
        'px) rotate(' +
        angle.toFixed(2) +
        'deg) scale(' +
        size.toFixed(4) +
        ')',
    );
    card.style.setProperty('--face', ease(1, 0.84, f).toFixed(3));
  });
}

function collect(element: HTMLElement, height: number) {
  const stage = element.querySelector<HTMLElement>('.landing-stage');
  const list = element.querySelectorAll<HTMLElement>('.collection .landing-content > section:first-child li');
  const rows = Array.from(list, (row) => ({
    row,
    cards: row.querySelectorAll<HTMLElement>('.card-ribbon > :not(.sr-only)'),
  }));
  const packets = stage ? cargo(stage) : [];
  const mile = Number(element.dataset.mooring);
  const overrun = Math.max(0, Math.round((stage ?? element).getBoundingClientRect().height - height));
  const style = element.style;
  let previous = -1;
  function show(v: RiverView, position: number) {
    const distance = Math.min(0.25, Math.abs(position - mile) * 2);
    if (previous === distance) return;
    previous = distance;
    if (distance <= 0.012) {
      delete element.dataset.away;
      return;
    }
    if (distance >= 0.25) {
      element.dataset.away = 'far';
      return;
    }
    if (element.dataset.away !== 'near') element.dataset.away = 'near';
    style.setProperty('--available', distance < 0.096 ? 'auto' : 'none');
    style.setProperty('--veil', ease(0.204, 0.057, distance).toFixed(3));
    style.setProperty('--copy', ease(0.14, 0.024, distance).toFixed(3));
    style.setProperty('--labels', ease(0.094, 0.015, distance).toFixed(3));
    style.setProperty('--lift', ease(0.047, 0.108, distance).toFixed(3));
    style.setProperty('--actions', ease(0.122, 0.014, distance).toFixed(3));
    // The top of a tall section leaves from a negative inset. Arrival,
    // from either direction, always retraces the same path.
    fly(packets, v, distance, position > mile ? overrun : 0);
    rows.forEach(({ row, cards }, i) => {
      const time = distance + i * 0.028;
      row.style.setProperty('--unfold', ease(0.201, 0.092, time).toFixed(3));
      cards.forEach((card, j) => {
        const start = 0.046 + j * 0.007;
        card.style.setProperty('--deal', ease(start + 0.078, start, time).toFixed(3));
      });
    });
  }
  return { element, show, overrun };
}

/** Never translate a panel in the opposite direction to the user's finger.
 * The browser handles the sticky constraints. We only stage the handoff. */
export function landings(main: HTMLElement, canvas: HTMLCanvasElement) {
  let stops: ReturnType<typeof collect>[] = [];
  const river = canvas.parentElement;
  let docked = -1;
  let focused: HTMLElement | null = null;
  const clear = () => {
    focused = null;
    delete main.dataset.crossing;
    river?.style.removeProperty('--docked');
    docked = -1;
    for (const { element } of stops) {
      delete element.dataset.away;
      element.style.removeProperty('--overrun');
    }
    stops = [];
  };
  function measure(still: boolean, height: number) {
    const sections = main.querySelectorAll<HTMLElement>('[data-mooring]');
    if (still || sections.length < 2) {
      clear();
      return;
    }
    main.dataset.crossing ??= 'true';
    stops = Array.from(sections, (section) => collect(section, height));
    for (const { element, overrun } of stops) element.style.setProperty('--overrun', String(overrun) + 'px');
  }
  function show(v: RiverView, mile: number) {
    if (!stops.length) return;
    const fade = ease(0.225, 0.045, v.edge);
    if (docked !== fade) {
      docked = fade;
      river?.style.setProperty('--docked', fade.toFixed(3));
    }
    for (const stop of stops) stop.show(v, mile);
  }
  // WebKit can deliver focus before scrolling the link at the end of a
  // long drawer. Resolve it in the same frame as the camera, before the
  // extended sticky track can be mistaken for a journey downstream.
  function focus(event: FocusEvent) {
    focused = event.target instanceof HTMLElement ? event.target : null;
  }
  function alignFocus() {
    const input = focused;
    focused = null;
    if (!input || !stops.length || input !== document.activeElement || !input.matches(':focus-visible'))
      return;
    const berth = input.closest<HTMLElement>('[data-mooring]');
    if (!berth) return;
    const rect = berth.getBoundingClientRect();
    const bottom = rect.bottom - canvas.clientHeight;
    // Keep the link on shore even if native focus has not scrolled yet.
    // For ordinary items inside the drawer, preserve the browser's position.
    const shift = input.closest('.landing-next') ? bottom : Math.max(0, rect.top) + Math.min(0, bottom);
    if (Math.abs(shift) > 0.5) {
      window.scrollTo({ top: window.scrollY + shift, behavior: 'instant' });
    }
  }
  main.addEventListener('focusin', focus);
  return {
    measure,
    show,
    alignFocus,
    dispose() {
      clear();
      main.removeEventListener('focusin', focus);
    },
  };
}
