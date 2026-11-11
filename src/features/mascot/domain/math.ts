export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Hermite smoothstep on [0, 1]; values outside are clamped. */
export const smoothstep = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

export type EaseName = 'in' | 'out';

export const EASINGS: Readonly<Record<EaseName, (t: number) => number>> = {
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
};

/** Share of the remaining distance to cover this frame, for a frame-rate independent exponential follow. */
export const followFactor = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
