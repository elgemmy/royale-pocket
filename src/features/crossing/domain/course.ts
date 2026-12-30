export interface Mooring {
  /** Native document offset. A long drawer can hold its position along the river. */
  top: number;
  mile: number;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Accelerate for the first fifth, then follow the finger at constant speed.
// The mirrored approach reaches zero speed before a stop or a long drawer.
function progress(t: number) {
  const ramp = 0.2;
  const edge = Math.min(t, 1 - t);
  const travel = edge < ramp ? (edge * edge) / (2 * ramp) : edge - ramp / 2;
  const fraction = travel / (1 - ramp);
  return t < 0.5 ? fraction : 1 - fraction;
}

/** Each section puts its own stop on the river. Reversing the scroll retraces the identical route. */
export function mileAt(scrollTop: number, marks: readonly Mooring[], still = false): number {
  let prev = marks[0];
  if (!prev) return 0;
  if (scrollTop <= prev.top) return prev.mile;
  for (const next of marks.slice(1)) {
    if (scrollTop <= next.top && next.top > prev.top) {
      const t = clamp((scrollTop - prev.top) / (next.top - prev.top));
      if (still) return t < 0.5 ? prev.mile : next.mile;
      return prev.mile + (next.mile - prev.mile) * progress(t);
    }
    prev = next;
  }
  return prev.mile;
}

// Long enough to turn a wheel notch or a flick into a glide, short enough to feel attached to the finger.
const GLIDE_MS = 140;

/** Closes most of the gap to the scroll position each frame, at the same pace on any refresh rate. */
export function glide(from: number, to: number, elapsedMs: number): number {
  const next = to + (from - to) * Math.exp(-elapsedMs / GLIDE_MS);
  return Math.abs(to - next) < 0.0005 ? to : next;
}

export function mix(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

/** Smooth both ends so the route can be scrubbed in either direction. */
export function ease(start: number, end: number, t: number) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

/** Side elevation at the wharves, over the stern in the channel.
 * All lengths are CSS pixels except the 5260 × 520 chart of the far bank.
 * The far ridge, shore, ship and passing objects have separate focal distances. */
export function riverView(w: number, h: number, compact: boolean, mile: number, follow = true) {
  const t = clamp(mile);
  const island = t >= 0.5;
  const leg = island ? 2 * t - 1 : 2 * t;
  const edge = Math.min(leg, 1 - leg);
  const chase = follow ? ease(0.026, 0.36, leg) * ease(0.974, 0.625, leg) : 0;
  const turn = follow ? ease(0.018, 0.414, leg) * ease(0.982, 0.585, leg) : 0;
  const bend = Math.sin((leg - 0.5) * Math.PI * 2) * turn * (island ? -1 : 1);
  const yaw = turn * (island ? 1.5 : 1.55) - bend * (island ? 0.28 : 0.13);
  const unit = compact ? Math.min(w / 810, h / 1740) : Math.min(w / 1340, h / 890);
  const quay = mix(h * (compact ? 0.756 : 0.647), h * (compact ? 0.478 : 0.514), chase) + bend * h * 0.021;
  const anchor = w * (compact ? 0.716 : 0.794);
  const bankScale = unit * (1 - (island ? 0.26 : 0.385) * chase);
  const bendPoint = 1694 + t * 2756 + (island ? 235 : -55) * chase;
  const vanishingX = w * (0.5 - bend * 0.09);
  const bankX = mix(anchor, vanishingX, chase) - bendPoint * bankScale;
  const sunX = mix(
    w * (compact ? 0.395 : 0.673) - unit * t * (compact ? 50 : 240),
    w * (island ? 0.31 : 0.57) - bend * 0.075 * w,
    chase,
  );
  const sunY =
    quay - mix(unit * (314 + 54 * t - 49 * Math.sin(t * Math.PI)), h * (compact ? 0.206 : 0.285), chase);
  const parkedX =
    w * (compact ? 0.414 + 0.065 * t : 0.655 + 0.048 * t) + unit * 26 * Math.sin(Math.PI * t * 2);
  const boatX = mix(parkedX, w * (0.5 + bend * 0.038), turn);
  const closeUp = Math.min(h * (compact ? 0.478 : 0.54), w * (compact ? 1.02 : 0.59));
  const boatW = mix(unit * (compact ? 422 : 354), closeUp, turn);
  const boatY =
    mix(quay + unit * (compact ? 133 : 147), h * (compact ? 0.815 : 0.835), turn) - bend * h * 0.03;
  return {
    w,
    h,
    unit,
    quay,
    bankX,
    bankScale,
    chase,
    turn,
    bend,
    yaw,
    leg,
    island,
    edge,
    vanishingX,
    follow,
    compact,
    travel: 2 * t,
    peakX: mix(anchor, w * 0.5, chase) - (1255 + 1160 * t) * unit,
    sunX,
    sunY,
    moon: mix(unit * (compact ? 295 : 320), Math.min(w * 0.41, h * 0.28), chase),
    boatX,
    boatY,
    boatW,
    boatH: (boatW * 350) / 470,
    beaconX: bankX + 4450 * bankScale,
    beaconY: quay - (520 - 88) * bankScale,
  };
}

export type RiverView = ReturnType<typeof riverView>;
