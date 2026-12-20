import type { Brush, Paint } from '@/features/crossing/application/pigment';
import type { Rig } from '@/features/crossing/application/rig';
import { mix, type RiverView } from '@/features/crossing/domain/course';

/** Travelling foam has two origins on the hull. The tracks start parallel to
 * the planks then diverge and widen as the disturbed water reaches the camera.
 * The route drives their phase, so the movement follows a drag in either direction. */
function foam(ctx: Brush, v: RiverView, t: number, p: Paint, texture?: HTMLImageElement) {
  const { turn, travel, bend, boatW } = v;
  ctx.lineCap = 'round';
  ctx.scale(boatW, boatW);
  const drift = t * 0.23 + travel * 4.2;
  for (const side of [-1, 1]) {
    const point = (d: number, spread: number): [number, number] => {
      const aft = 0.105 + d * 0.62;
      return [
        mix(-0.25 - d * 0.82, side * aft + bend * d * d * 0.43, turn) + spread * turn,
        mix(0.001 + side * d * 0.082 + spread * 0.36, -0.01 + d * 0.544 - spread * side * 0.51, turn),
      ];
    };
    if (texture) {
      // The spray sheets overlap. Their angles follow the tangent of the wake.
      const k = texture.naturalWidth / 512;
      const sheets = turn > 0 ? 13 : 5;
      for (let j = 0; j < sheets; j++) {
        const d = (j / sheets + drift * 0.5) % 1;
        const alpha = Math.min(1, d * 22) * (1 - d) ** 1.5;
        const [x, y] = point(d, Math.cos(j * 11 + d * 19) * (0.003 + d * 0.035));
        const [x2, y2] = point(d + 0.07, 0);
        const size = 0.07 + d * 0.19;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(y2 - y, x2 - x));
        ctx.globalAlpha = alpha * (turn * 0.47 + 0.31);
        ctx.drawImage(
          texture,
          k * 282,
          k * 392,
          k * 216,
          k * 103,
          -0.55 * size,
          -size * 0.3,
          size * 1.17,
          size * 0.57,
        );
        ctx.restore();
      }
    }
    for (let i = 0; i < (turn > 0 ? 78 : 39); i++) {
      const d = (i * 0.618034 + drift + side * 0.13 + 1) % 1;
      const spread = Math.sin(i * 9.1 + t * 1.45) * (0.014 + d * 0.068);
      const [x, y] = point(d, spread);
      const length = (1 - d) * (0.004 + (i % 11) * 0.0024);
      ctx.globalAlpha = Math.sqrt(1 - d) * 0.64;
      ctx.strokeStyle = i % 8 === 0 ? p.fire : i % 4 === 0 ? p.sheen : p.wake;
      ctx.lineWidth = Math.max(0.46 / boatW, 0.001 + (i % 7) * 0.00029);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length * mix(-1, side, turn), y + length * turn * 0.31);
      ctx.stroke();
    }
  }
  // Light through the ripples at the waterline ties the reflection to the hull.
  for (let i = 0; i < 41; i++) {
    const f = i / 41;
    const edge = mix(0.34, 0.174, turn);
    const x = edge * (f * 2 - 1);
    const y = 0.004 + Math.sin(237 * f + t * 1.97) * 0.006 - 0.017 * (f * 2 - 1) ** 6;
    ctx.globalAlpha = 0.31 + Math.sin(57 * f + t * 2) * 0.24;
    ctx.strokeStyle = i % 3 === 0 ? p.fire : p.wake;
    ctx.lineWidth = 0.0018 + Math.cos(i) * 0.00077;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.019, y + 0.001);
    ctx.stroke();
  }
}

export function ferry(ctx: Brush, v: RiverView, t: number, hull: Rig, p: Paint, texture?: HTMLImageElement) {
  const { boatW: b, boatX: x, turn, bend, travel } = v;
  const u = b / 470;
  const y =
    v.boatY + (Math.sin(t * 1.61 + travel * 18) * 1.9 + turn * 1.25 * Math.cos(travel * 46 + t * 1.97)) * u;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = p.water;
  ctx.globalAlpha = 0.77;
  ctx.beginPath();
  ctx.ellipse(0, 0, b * (0.37 - turn * 0.21), u * (5 + 10 * turn), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.scale(u, u);
  ctx.rotate(Math.sin(t * 0.83) * 0.011 + 0.043 * bend + turn * 0.015 * Math.sin(t * 1.1 + travel * 24));
  const image = hull(ctx, v, t);
  ctx.restore();
  // Broken reflection of the illuminated hull, distinct from the distant shore.
  const length = 42;
  for (let i = 0; i < length; i++) {
    const l = i / length;
    const dx = (Math.sin(i * 9.15 + t * 2) + Math.cos(i * 0.8 + t)) * u * (1 + 4 * l);
    ctx.globalAlpha = (1 - l) ** 1.55 * 0.72;
    ctx.drawImage(
      image,
      0,
      image.height * (0.984 - l * 0.74),
      image.width,
      image.height * 0.012,
      -b / 2 + dx,
      i * 3.86 * u,
      b,
      3.86 * u + 1,
    );
  }
  ctx.globalAlpha = 1;
  foam(ctx, v, t, p, texture);
  ctx.restore();
}
