/*
  Kip's artwork uses absolute M, C and Z commands only, which keeps parsing and bending trivial:
  every number pair is a point, and a command's point count is fixed.
*/

export type PathCommand = 'M' | 'C' | 'Z';

export interface ParsedPath {
  commands: readonly PathCommand[];
  /** Flat x, y pairs in drawing order. */
  points: readonly number[];
}

export const POINTS_PER_COMMAND: Readonly<Record<PathCommand, number>> = { M: 1, C: 3, Z: 0 };

const SEGMENT = /([MCZ])([^MCZ]*)/g;

export function parsePath(d: string): ParsedPath {
  const commands: PathCommand[] = [];
  const points: number[] = [];
  for (const [, command, values = ''] of d.matchAll(SEGMENT)) {
    commands.push(command as PathCommand);
    const trimmed = values.trim();
    if (trimmed) points.push(...trimmed.split(/[\s,]+/).map(Number));
  }
  return { commands, points };
}

export const pointCount = (path: ParsedPath) => path.points.length / 2;

const round = (value: number) => Math.round(value * 10) / 10;

/** Writes a parsed path back out, moving each point by `shift(index, x, y)`, rounded to 0.1 units. */
export function formatPath(
  path: ParsedPath,
  shift?: (index: number, x: number, y: number) => readonly [dx: number, dy: number],
): string {
  const { commands, points } = path;
  let data = '';
  let at = 0;
  for (const command of commands) {
    data += command;
    const count = POINTS_PER_COMMAND[command];
    for (let n = 0; n < count; n += 1, at += 2) {
      const x = points[at] ?? 0;
      const y = points[at + 1] ?? 0;
      const [dx, dy] = shift ? shift(at >> 1, x, y) : [0, 0];
      data += `${n ? ' ' : ''}${round(x + dx)} ${round(y + dy)}`;
    }
  }
  return data;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Extremes of one cubic Bezier coordinate on [0, 1], as parameter values. */
function cubicExtrema(p0: number, p1: number, p2: number, p3: number): number[] {
  // Derivative coefficients of the cubic: a t^2 + b t + c.
  const a = -p0 + 3 * p1 - 3 * p2 + p3;
  const b = 2 * (p0 - 2 * p1 + p2);
  const c = p1 - p0;
  const roots: number[] = [];
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) > 1e-12) roots.push(-c / b);
  } else {
    const discriminant = b * b - 4 * a * c;
    if (discriminant >= 0) {
      const root = Math.sqrt(discriminant);
      roots.push((-b + root) / (2 * a), (-b - root) / (2 * a));
    }
  }
  return roots.filter((t) => t > 0 && t < 1);
}

const cubicAt = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
};

/** The exact geometric bounds of a path, the same box SVG's getBBox() returns. */
export function pathBounds(path: ParsedPath): Bounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const include = (x: number, y: number) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  };
  const p = path.points;
  const at = (index: number) => p[index] ?? 0;
  let cursor = 0;
  let x = 0;
  let y = 0;
  for (const command of path.commands) {
    if (command === 'M') {
      x = at(cursor);
      y = at(cursor + 1);
      include(x, y);
      cursor += 2;
    } else if (command === 'C') {
      const [x1, y1, x2, y2, x3, y3] = [0, 1, 2, 3, 4, 5].map((offset) => at(cursor + offset)) as [
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      include(x3, y3);
      for (const t of cubicExtrema(x, x1, x2, x3))
        include(cubicAt(x, x1, x2, x3, t), cubicAt(y, y1, y2, y3, t));
      for (const t of cubicExtrema(y, y1, y2, y3))
        include(cubicAt(x, x1, x2, x3, t), cubicAt(y, y1, y2, y3, t));
      x = x3;
      y = y3;
      cursor += 6;
    }
  }
  if (minX > maxX) return { x: 0, y: 0, width: 0, height: 0 };
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export const centreOf = (bounds: Bounds): readonly [number, number] => [
  bounds.x + bounds.width / 2,
  bounds.y + bounds.height / 2,
];
