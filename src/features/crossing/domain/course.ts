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

/** All positions are in CSS pixels. The three landmarks on the painted bank are in drawing units. */
export function riverView(w: number, h: number, compact: boolean, mile: number) {
  const t = clamp(mile);
  const unit = compact ? Math.min(w / 810, h / 1740) : Math.min(w / 1340, h / 890);
  // A portrait screen leaves space above the skyline for the deck, and below the water for Play.
  const quay = Math.round(compact ? h * 0.756 : h * 0.647);
  const anchor = w * (compact ? 0.716 : 0.794);
  const bankX = anchor - (1694 + t * 2756) * unit;
  const sunX = w * (compact ? 0.395 : 0.673) - unit * t * (compact ? 50 : 240);
  const sunY = quay - unit * (314 + 54 * t - 49 * Math.sin(t * Math.PI));
  const boatW = unit * (compact ? 422 : 354);
  const boatX = w * (compact ? 0.414 + 0.065 * t : 0.655 + 0.048 * t) + unit * 26 * Math.sin(Math.PI * t * 2);
  return {
    unit,
    quay,
    bankX,
    peakX: anchor - (1255 + 1160 * t) * unit,
    sunX,
    sunY,
    moon: unit * (compact ? 295 : 320),
    boatX,
    boatY: quay + unit * (compact ? 133 : 147),
    boatW,
    boatH: (boatW * 350) / 470,
    beaconX: bankX + 4450 * unit,
    beaconY: quay - (520 - 88) * unit,
  };
}

export type RiverView = ReturnType<typeof riverView>;
