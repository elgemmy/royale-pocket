import { clamp } from '@/features/mascot/domain/math';
import { type Shift } from '@/features/mascot/domain/rig';

/** The floating crown's spring, in drawing units and degrees. */
export interface CrownSpring {
  x: number;
  vx: number;
  y: number;
  vy: number;
  r: number;
  vr: number;
}

export const createCrownSpring = (): CrownSpring => ({ x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0 });

/**
 * Where the crown wants to be: it trails behind the pointer lean, lifts while the page is scrolling
 * (velocity in px/s) and follows the body's sway (`lean`).
 */
export function crownTarget(nx: number, velocity: number, lean: Shift): Shift {
  return {
    x: nx * -10 + lean.x,
    y: clamp(-Math.abs(velocity) * 0.024, -48, 0) + lean.y,
    r: nx * -7 + clamp(velocity * 0.004, -8, 8) + lean.r,
  };
}

/** Kicks the spring as he hops. */
export function kickCrown(spring: CrownSpring) {
  spring.vy -= 1040;
  spring.vr += 220;
}

/** Puts the crown high above his head, to fall and settle. */
export function dropCrown(spring: CrownSpring) {
  spring.y = -180;
  spring.vy = 0;
}

/**
 * Advances the spring by dt seconds in fixed sub-steps of about 1/120 s, so it stays stable at any frame
 * rate. Returns true while it is still moving noticeably.
 */
export function stepCrownSpring(spring: CrownSpring, target: Shift, dt: number): boolean {
  const steps = Math.max(1, Math.round(dt * 120));
  const h = dt / steps;
  for (let i = 0; i < steps; i += 1) {
    spring.vx += (-110 * (spring.x - target.x) - 9 * spring.vx) * h;
    spring.x += spring.vx * h;
    spring.vy += (-110 * (spring.y - target.y) - 9 * spring.vy) * h;
    spring.y += spring.vy * h;
    spring.vr += (-90 * (spring.r - target.r) - 8 * spring.vr) * h;
    spring.r += spring.vr * h;
  }
  return (
    Math.abs(spring.vx) + Math.abs(spring.vy) + Math.abs(spring.vr) > 0.8 ||
    Math.abs(spring.x - target.x) + Math.abs(spring.y - target.y) + Math.abs(spring.r - target.r) > 0.16
  );
}
