import { clear, spot, type Brush, type Paint } from '@/features/crossing/application/pigment';
import { ease, mix, type RiverView } from '@/features/crossing/domain/course';

const atlas = {
  gate: [0, 0, 1600, 540],
  inn: [0, 550, 590, 490],
  falls: [602, 550, 602, 490],
  lamp: [1210, 550, 380, 490],
} as const;

type Piece = keyof typeof atlas;

/** Two small, pre-rippled strips, shared by every instance of a landmark.
 * Projecting them later takes one draw per reflection, even under the arch. */
export function silvering(chart: HTMLImageElement | undefined) {
  if (!chart) return;
  const strip = document.createElement('canvas');
  strip.width = 1024;
  strip.height = 384;
  const ctx = strip.getContext('2d');
  if (!ctx) return;
  const source = chart.naturalWidth / 1600;
  for (const [x, y, w, h] of Object.values(atlas)) {
    const row = y === 0 ? 0 : 192;
    for (let i = 0; i < 192; i++) {
      const d = i / 192;
      const wave = Math.sin(i * 2.7) + Math.cos(i * 0.67) + Math.sin(i * 8.95);
      const above = Math.max(2, Math.min(h - 2, h * 0.92 * d + wave * 3.1));
      ctx.globalAlpha = 0.57 * (1 - d) * (0.85 + 0.085 * Math.cos(i * 24));
      ctx.drawImage(
        chart,
        x * source,
        (y + h - above) * source,
        w * source,
        source * 1.89,
        x * 0.64 + wave * (0.62 + d * 2.8),
        row + i,
        w * 0.64,
        1,
      );
    }
  }
  return strip;
}

/** The clock arch, the two headlands and the piles are objects in the water,
 * not part of the distant bank. Project them from the bend to the near plane.
 * As the boat passes a pair of lights the distance between them grows. */
export function channel(
  ctx: Brush,
  v: RiverView,
  chart: HTMLImageElement | undefined,
  p: Paint,
  mirror?: HTMLCanvasElement,
) {
  if (!chart || !v.chase) return;
  const art = chart;
  const { leg, island, w, h, quay, vanishingX, turn } = v;
  const k = art.naturalWidth / 1600;
  const sea = (h - quay) * 0.4;
  const span = Math.min(w * 0.49, h * 0.69);
  const scene = Math.min(h / 890, w / 603);
  const steer = (1 - turn) * w * (leg < 0.5 ? 1 : -1) * 1.24;
  const bank = span * (1 - turn) * 2.65;
  function paint(name: Piece, cx: number, y: number, size: number, opacity: number, flip = false) {
    const [sx, sy, sw, sh] = atlas[name];
    const width = sw * size;
    const height = sh * size;
    if (opacity <= 0 || cx - width / 2 > w || cx + width / 2 < 0 || y - height > h) return;
    // At the instant of passage the gate is over ten phone widths across.
    // Sample only the part still in view, in local (possibly mirrored) units.
    const first = Math.max(-width / 2, flip ? cx - w : -cx);
    const last = Math.min(width / 2, flip ? cx : w - cx);
    const top = Math.max(-height, -y);
    const bottom = Math.min(0, h - y);
    const start = sx + (first + width / 2) / size;
    const span = (last - first) / size;
    if (span <= 0 || bottom <= top) return;
    ctx.save();
    ctx.translate(cx, y);
    if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = opacity;
    ctx.drawImage(
      art,
      start * k,
      (sy + sh + top / size) * k,
      span * k,
      ((bottom - top) / size) * k,
      first,
      top,
      last - first,
      bottom - top,
    );
    if (mirror && y < h) {
      ctx.drawImage(
        mirror,
        start * 0.64,
        sy === 0 ? 0 : 192,
        span * 0.64,
        192,
        first,
        -0.5,
        last - first,
        height * 0.61,
      );
    }
    ctx.restore();
  }

  function rock(pass: number, side: number, name: 'inn' | 'falls', spread: number) {
    const site = headland(v, pass, side, spread);
    if (!site) return;
    paint(name, site.x, site.y, site.size, site.alpha, side > 0);
  }
  function pile(pass: number, side: number) {
    if (leg >= pass) return;
    const z = 0.104 / (pass - leg);
    if (z > 2.65) return;
    const x = vanishingX + side * (bank + span * z * 0.92);
    const y = quay + sea * z;
    const size = scene * z * 0.72;
    const alpha = v.chase * ease(0.15, 0.41, z);
    if (alpha <= 0 || x + 180 * size < 0 || x - 180 * size > w) return;
    paint('lamp', x, y, size, alpha);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.19, 1);
    spot(ctx, 0, 30 * size, 113 * size, p.fire, 0.56 * alpha);
    ctx.restore();
  }
  if (island) {
    rock(0.831, -1, 'inn', 0.98);
    pile(0.833, 1);
    pile(0.814, -1);
    rock(0.748, 1, 'falls', 0.45);
    pile(0.671, -1);
    pile(0.64, 1);
    rock(0.584, -1, 'inn', 0.49);
    rock(0.47, 1, 'inn', 0.77);
  } else {
    rock(0.9, 1, 'falls', 0.84);
    rock(0.844, -1, 'inn', 0.9);
    pile(0.786, -1);
    pile(0.764, 1);
    const distance = 0.678 - leg;
    if (distance > 0.023) {
      const size = (scene * 0.151) / distance;
      const x = vanishingX + steer;
      const y = quay + 116 * size;
      const alpha = v.chase * ease(0.055, 0.215, leg);
      paint('gate', x, y, size, alpha);
      if (y > 286 * size) spot(ctx, x, y - 441 * size, 155 * size, p.fire, alpha * 0.42);
      if (y < h) {
        const shadow = ctx.createLinearGradient(0, y - size * 10, 0, y + size * 130);
        shadow.addColorStop(0, clear(p.rigging));
        shadow.addColorStop(0.4, p.rigging);
        shadow.addColorStop(1, clear(p.rigging));
        ctx.save();
        ctx.globalAlpha = 0.43 * alpha;
        ctx.fillStyle = shadow;
        ctx.fillRect(x - 800 * size, y - size * 10, 1600 * size, size * 140);
        ctx.restore();
      }
    }
    rock(0.597, 1, 'inn', 0.74);
    rock(0.52, -1, 'inn', 0.86);
    pile(0.512, 1);
    pile(0.502, -1);
  }
  pile(0.351, 1);
  pile(0.344, -1);
  // Warm light from the clock follows the keel as the arch passes overhead.
  const under = island ? 0 : ease(0.52, 0.623, leg) * ease(0.728, 0.65, leg);
  if (under) {
    ctx.save();
    const height = h * 0.71;
    const arch = ctx.createLinearGradient(0, 0, 0, height);
    arch.addColorStop(0, p.rigging);
    arch.addColorStop(1, clear(p.rigging));
    ctx.globalAlpha = 0.85 * under;
    ctx.fillStyle = arch;
    ctx.fillRect(0, 0, w, height);
    const spill = mix(0.45, 0.61, under);
    spot(ctx, w / 2, h * 0.075, w * 0.41, p.fire, under * 0.23);
    ctx.translate(v.boatX, v.boatY);
    ctx.scale(1, 0.25);
    spot(ctx, 0, 0, v.boatW * 0.77, p.fire, spill * under);
    ctx.restore();
  }
}

/** Light a line along the aqueduct just before the collection opens. */
export function hour(ctx: Brush, v: RiverView, time: number, p: Paint, day: boolean) {
  if ((!v.island && v.leg < 0.56) || (v.island && v.leg > 0.44)) return;
  const u = v.bankScale;
  const near = 1 - v.edge / 0.44;
  for (let i = 0; i <= 12; i++) {
    const x = v.bankX + (2568 + 89 * i) * u;
    if (x < -40 || x > v.w + 40) continue;
    const pulse = ease(0.37, 0.63, near - i * 0.029);
    if (!pulse) break;
    const flame = 0.88 + 0.12 * Math.sin(time * 1.94 + i * 2);
    spot(ctx, x, v.quay - 234 * u, 32 * u, p.fire, (day ? 0.26 : 0.45) * pulse * flame);
    spot(ctx, x, v.quay - 234 * u, 6 * u, p.fire, pulse);
    ctx.save();
    ctx.translate(x, v.quay + u * 54);
    ctx.scale(0.19, 1);
    spot(ctx, 0, 0, u * 111, p.fire, pulse * flame * 0.18);
    ctx.restore();
  }
  for (const tx of [2746, 3280]) {
    const x = v.bankX + tx * u;
    const y = v.quay - 256 * u;
    const pulse = ease(0.46, 0.78, near);
    spot(ctx, x, y, 76 * u, p.fire, pulse * (day ? 0.23 : 0.38));
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = p.fire;
    ctx.lineWidth = 1.3 * u;
    ctx.beginPath();
    ctx.arc(x, y, 12 * u, -Math.PI / 2, Math.PI * (2 * pulse - 0.5));
    ctx.stroke();
    ctx.restore();
  }
}

function headland(v: RiverView, pass: number, side: number, spread: number) {
  const { leg, turn, vanishingX, h, w, quay } = v;
  if (leg >= pass) return;
  const z = 0.15 / (pass - leg);
  if (z > 3.9) return;
  const size = z * Math.min(h / 890, w / 603);
  const x =
    vanishingX +
    side * (Math.min(w * 0.49, h * 0.69) * ((1 - turn) * 2.65 + spread * z) + size * (w < h ? 185 : 245));
  return { x, y: quay + (h - quay) * 0.4 * z, size, alpha: v.chase * ease(0.13, 0.42, z) };
}

/** Spray at the base of the falls, and a flight of swallows from the inn.
 * Their position is tied to the bend. The clock moves only wings and water. */
export function wildlife(ctx: Brush, v: RiverView, time: number, p: Paint) {
  const { leg, island, chase, w, h } = v;
  const falls = island ? headland(v, 0.748, 1, 0.45) : headland(v, 0.9, 1, 0.84);
  if (falls && falls.x - 180 * falls.size < w) {
    ctx.save();
    ctx.translate(falls.x, falls.y);
    ctx.scale(-falls.size, falls.size);
    ctx.strokeStyle = p.wake;
    ctx.lineWidth = 2.1;
    for (let i = 0; i < 27; i++) {
      const f = (i * 0.618 + time * 0.82) % 1;
      const x = 40 + Math.sin(i * 18.6) * 16 + 42 * Math.sqrt(f);
      const y = -185 * (1 - f);
      ctx.globalAlpha = falls.alpha * 0.48 * Math.sin(f * Math.PI);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 7 + (i % 7));
      ctx.stroke();
    }
    ctx.translate(95, -8);
    ctx.scale(1, 0.29);
    spot(ctx, 0, 0, 100, p.mist, 0.53 * falls.alpha);
    ctx.restore();
  }
  const life = island
    ? ease(0.14, 0.42, leg) * ease(0.85, 0.7, leg)
    : ease(0.09, 0.25, leg) * ease(0.48, 0.36, leg);
  if (!life) return;
  const flock = island ? 7 : 4;
  for (let i = 0; i < flock; i++) {
    const f = i / flock;
    const drift = time * 0.8 + i * 7.9;
    const x =
      (island ? 1.12 - 1.31 * leg : 0.11 + leg) * w +
      Math.cos(i * 13.7) * w * 0.095 +
      Math.sin(drift) * w * 0.027;
    const y = h * (0.146 + 0.12 * f - 0.037 * Math.sin(drift * 0.63 + leg * 6));
    const u = Math.min(w / 680, h / 700) * (1.36 - 0.83 * f);
    const down = Math.sin(time * (4.6 + i * 0.28) + i * 13.34);
    const wing = 0.5 + 0.5 * Math.sin(drift * 0.57);
    const lift = 2.8 + down * (2.5 + wing * 3.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(u, u);
    ctx.rotate(Math.sin(drift) * 0.21);
    ctx.globalAlpha = chase * life * 0.87;
    ctx.fillStyle = p.rigging;
    ctx.strokeStyle = p.sheen;
    ctx.lineWidth = 0.37;
    ctx.beginPath();
    ctx.moveTo(-11, -lift * 0.77);
    ctx.quadraticCurveTo(-4, -lift - 2, 0, -0.5);
    ctx.quadraticCurveTo(5, -lift - 2, 11, -lift * 0.7);
    ctx.quadraticCurveTo(5, -lift + 0.8, 0, 2.4);
    ctx.quadraticCurveTo(-4, -lift + 0.8, -11, -lift * 0.77);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
