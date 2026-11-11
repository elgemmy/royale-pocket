import { clamp } from '@/features/mascot/domain/math';
import { type KipPose } from '@/features/mascot/domain/types';

export const px = (value: number) => `${value.toFixed(2)}px`;
export const deg = (value: number) => `${value.toFixed(3)}deg`;

/** Layout, in page pixels, that the scroll progress is worked out from. */
export interface SceneGeometry {
  scrollY: number;
  viewHeight: number;
  /** Height of the section the stage sits in. */
  sectionHeight: number;
  /** Vertical centre of Kip in document coordinates. */
  cy: number;
}

export interface SceneFollow {
  nx: number;
  ny: number;
  p: number;
}

export interface SceneMotion {
  progress(geometry: SceneGeometry): number;
  /** CSS transforms for the move wrapper and the glow. */
  transforms(follow: SceneFollow): { move: string; glow: string };
}

export const SCENE_MOTION: Readonly<Record<KipPose, SceneMotion>> = {
  greeting: {
    progress: ({ scrollY, sectionHeight }) => clamp(scrollY / sectionHeight, 0, 1),
    // He bows a little deeper as the page scrolls away.
    transforms: ({ nx, ny, p }) => ({
      move: `translate3d(${px(nx * 10)}, ${px(ny * 6 + p * 30)}, 0) rotate(${deg(nx * 1.6 - p * 5)})`,
      glow: `translate3d(${px(nx * 16)}, ${px(ny * 10 + p * 50)}, 0) scale(${(1 + p * 0.12).toFixed(4)})`,
    }),
  },
  champion: {
    // 1 when he is a full screen below the middle, 0 at the middle, -1 a full screen above.
    progress: ({ scrollY, viewHeight, cy }) => clamp((cy - scrollY - viewHeight / 2) / viewHeight, -1, 1),
    transforms: ({ nx, ny, p }) => ({
      move: `translate3d(${px(nx * 12)}, ${px(ny * 7 + p * 36)}, 0) rotate(${deg(nx * 2.2 + p * 4)})`,
      glow: `translate3d(${px(nx * -14)}, ${px(ny * -9)}, 0) scale(${(1 - Math.abs(p) * 0.18).toFixed(4)})`,
    }),
  },
};

export interface AimInput {
  /** Pointer and Kip positions in document coordinates. */
  pointerX: number;
  pointerY: number;
  /** Centre of Kip. */
  cx: number;
  cy: number;
  /** The point between his eyes. */
  ex: number;
  ey: number;
  viewWidth: number;
  viewHeight: number;
  /** How far his eyes can travel, in drawing units. */
  look: number;
}

/** Lean (nx, ny in [-1, 1]) and eye offset (lx, ly) towards the pointer. */
export function aim(input: AimInput) {
  const { pointerX, pointerY, cx, cy, ex, ey, viewWidth, viewHeight, look } = input;
  const nx = clamp((pointerX - cx) / (viewWidth / 2), -1, 1);
  const ny = clamp((pointerY - cy) / (viewHeight / 2), -1, 1);
  const dx = pointerX - ex;
  const dy = pointerY - ey;
  const distance = Math.hypot(dx, dy) || 1;
  const reach = look * (1 - Math.exp(-distance / 260));
  return { nx, ny, lx: (dx / distance) * reach, ly: (dy / distance) * reach };
}

/** Keeps the eyes inside the face: their offset never goes past 1.3 times the look reach. */
export function limitLook(x: number, y: number, look: number): readonly [number, number] {
  const stretch = Math.hypot(x, y) / (look * 1.3);
  return stretch > 1 ? [x / stretch, y / stretch] : [x, y];
}
