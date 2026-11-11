import { type Pose } from '@/features/mascot/domain/gesture';
import { smoothstep } from '@/features/mascot/domain/math';
import { formatPath, type ParsedPath, parsePath, pointCount } from '@/features/mascot/domain/path';

/*
  A rig is a few bones. Each bone has a pivot and carries part of the drawing. `ramp` fades its hold in
  along a line (from x, y to x, y) and `only` gives it whole paths with that class. A bone with neither
  reads its hold from the path's `data-w-<bone>` attribute, one character of WEIGHT_LEVELS per point.
  All positions are in the drawing's own units.
*/
export interface BoneConfig {
  pivot?: readonly [x: number, y: number];
  ramp?: readonly [ax: number, ay: number, bx: number, by: number];
  only?: string;
}

export type Bones = Readonly<Record<string, BoneConfig>>;

/** 64 levels, 'A' is 0 and '_' is 1. */
export const WEIGHT_LEVELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** Decodes a `data-w-*` string, or returns null when it does not have one character per point. */
export function decodeWeights(skin: string | null | undefined, count: number): Float32Array | null {
  const levels = skin ?? '';
  if (!count || levels.length !== count) return null;
  const list = new Float32Array(count);
  for (let i = 0; i < count; i += 1) list[i] = WEIGHT_LEVELS.indexOf(levels.charAt(i)) / 63;
  return list;
}

/** How much of a ramp bone a point gets: 0 at the ramp's start, 1 at its end, smoothstepped. */
export function rampWeight(ramp: NonNullable<BoneConfig['ramp']>, x: number, y: number): number {
  const [ax, ay, bx, by] = ramp;
  const dx = bx - ax;
  const dy = by - ay;
  return smoothstep(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
}

/** One skin path as the rig reads it from the artwork. */
export interface RigPathInput {
  d: string;
  classes: readonly string[];
  /** The `data-w-<bone>` attributes by bone name. */
  skins: Readonly<Partial<Record<string, string | null>>>;
}

/** Per bone: null when it does not touch the path, 1 when it carries all of it, else one weight per point. */
type PathWeights = (Float32Array | 1 | null)[];

interface RigPath {
  source: string;
  parsed: ParsedPath;
  weights: PathWeights;
}

interface Move {
  index: number;
  px: number;
  py: number;
  /** cos(angle) - 1, so a weighted sum of moves adds offsets rather than whole positions. */
  cos: number;
  sin: number;
  x: number;
  y: number;
  r: number;
}

export interface Shift {
  x: number;
  y: number;
  r: number;
}

export const REST_SHIFT: Readonly<Shift> = Object.freeze({ x: 0, y: 0, r: 0 });

export interface Rig {
  readonly pathCount: number;
  /** The `d` of every path for a pose, or null for a path no moving bone touches (it is at its source). */
  bend(pose: Pose): (string | null)[];
  /** The source `d` of a path. */
  source(index: number): string;
  /**
   * For things that ride on the drawing without being part of a path (his eyes, the floating crown).
   * They follow the bones that carry that point, or only the bones named.
   */
  anchor(x: number, y: number, only?: readonly string[]): (pose: Pose) => Shift;
}

export function createRig(inputs: readonly RigPathInput[], bones: Bones): Rig {
  const names = Object.keys(bones);

  const paths: RigPath[] = inputs.map(({ d, classes, skins }) => {
    const parsed = parsePath(d);
    const count = pointCount(parsed);
    const weights = names.map((name): Float32Array | 1 | null => {
      const bone = bones[name] ?? {};
      if (bone.only) return classes.includes(bone.only) ? 1 : null;
      let list: Float32Array | null;
      if (bone.ramp) {
        const ramp = bone.ramp;
        list = new Float32Array(count);
        for (let i = 0; i < count; i += 1) {
          list[i] = rampWeight(ramp, parsed.points[2 * i] ?? 0, parsed.points[2 * i + 1] ?? 0);
        }
      } else {
        list = decodeWeights(skins[name], count);
      }
      return list?.some((weight) => weight > 0) ? list : null;
    });
    return { source: d, parsed, weights };
  });

  const moves = (pose: Pose): Move[] => {
    const active: Move[] = [];
    names.forEach((name, index) => {
      const move = pose[name];
      if (!move) return;
      const r = move.r ?? 0;
      const x = move.x ?? 0;
      const y = move.y ?? 0;
      if (!(r || x || y)) return;
      const angle = (r * Math.PI) / 180;
      const [px, py] = bones[name]?.pivot ?? [0, 0];
      active.push({ index, px, py, cos: Math.cos(angle) - 1, sin: Math.sin(angle), x, y, r });
    });
    return active;
  };

  const bend = (pose: Pose) => {
    const active = moves(pose);
    return paths.map(({ parsed, weights }) => {
      const pulling = active.filter((move) => weights[move.index] != null);
      if (!pulling.length) return null;
      return formatPath(parsed, (point, x, y) => {
        let dx = 0;
        let dy = 0;
        for (const move of pulling) {
          const hold = weights[move.index];
          const weight = hold === 1 ? 1 : (hold?.[point] ?? 0);
          if (!weight) continue;
          const rx = x - move.px;
          const ry = y - move.py;
          dx += weight * (rx * move.cos - ry * move.sin + move.x);
          dy += weight * (rx * move.sin + ry * move.cos + move.y);
        }
        return [dx, dy];
      });
    });
  };

  const anchor = (x: number, y: number, only?: readonly string[]) => {
    const weights = names.map((name) => {
      const bone = bones[name] ?? {};
      if (only && !only.includes(name)) return 0;
      if (bone.only) return 1;
      return bone.ramp ? rampWeight(bone.ramp, x, y) : 0;
    });
    return (pose: Pose): Shift => {
      const shift = { x: 0, y: 0, r: 0 };
      for (const move of moves(pose)) {
        const weight = weights[move.index] ?? 0;
        const rx = x - move.px;
        const ry = y - move.py;
        shift.x += weight * (rx * move.cos - ry * move.sin + move.x);
        shift.y += weight * (rx * move.sin + ry * move.cos + move.y);
        shift.r += weight * move.r;
      }
      return shift;
    };
  };

  return {
    pathCount: paths.length,
    bend,
    source: (index) => paths[index]?.source ?? '',
    anchor,
  };
}
