import type { Plates } from '@/features/crossing/data/plates';
import { riverView, type RiverView } from '@/features/crossing/domain/course';

type Brush = CanvasRenderingContext2D;

function colours() {
  const tokens = getComputedStyle(document.documentElement);
  const read = (key: string) => tokens.getPropertyValue('--color-' + key).trim();
  return {
    page: read('page'),
    halo: read('moon-halo'),
    water: read('water'),
    sheen: read('sheen'),
    mist: read('mist'),
    wake: read('wake'),
    fire: read('fire'),
  };
}
type Paint = ReturnType<typeof colours>;

// Canvas interpolates through transparent black unless the zero-alpha stop
// retains the original token's colour. This matters most around the morning sun.
function clear(colour: string) {
  return colour + (colour.length === 4 ? '0' : '00');
}

function spot(ctx: Brush, x: number, y: number, r: number, c: string, alpha: number) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, c);
  light.addColorStop(1, clear(c));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function skyline(
  ctx: Brush,
  w: number,
  y: number,
  mile: number,
  v: RiverView,
  art: Plates,
  p: Paint,
  day: boolean,
) {
  const { unit: u, sunX, sunY, moon } = v;
  ctx.fillStyle = p.page;
  ctx.fillRect(0, 0, w, y);
  const skyWidth = Math.max(w + 440 * u, 2030 * u);
  const skyHeight = Math.max(y, 790 * u);
  ctx.drawImage(art.sky, (w - skyWidth) * 0.32 - 240 * mile * u, y - skyHeight, skyWidth, skyHeight);
  spot(ctx, sunX, sunY, moon * 1.23, p.halo, day ? 0.93 : 0.34);
  spot(ctx, sunX, sunY, moon * 0.66, p.halo, 0.37);
  ctx.save();
  if (!art.moon) {
    ctx.beginPath();
    ctx.arc(sunX, sunY, moon * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = p.page;
    ctx.fill();
  } else ctx.drawImage(art.moon, sunX - moon / 2, sunY - moon / 2, moon, moon);
  ctx.drawImage(art.ridge, v.peakX, y - 380 * u, 3280 * u, 380 * u);
  const air = ctx.createLinearGradient(0, y - 201 * u, 0, y);
  air.addColorStop(0, clear(p.mist));
  air.addColorStop(1, p.mist);
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = air;
  ctx.fillRect(0, y - 201 * u, w, 201 * u);
  ctx.globalAlpha = 1;
  ctx.drawImage(art.bank, v.bankX, y - 520 * u, 5260 * u, 520 * u);
  ctx.restore();
}

// Distort the two long paintings once, at the same scale as the river. Following
// the bank is now just a pair of blits. The ridge still moves less than the town.
// Cap each strip at one megapixel, including on very wide or tall screens.
function mirror(image: HTMLImageElement, width: number, height: number, depth: number, u: number) {
  const strip = document.createElement('canvas');
  strip.width = Math.min(4096, image.naturalWidth, Math.ceil(width * 1.5));
  strip.height = Math.min(256, Math.ceil(depth * 1.5));
  const ctx = strip.getContext('2d');
  if (!ctx) return null;
  const sy = image.naturalHeight / height;
  const sx = strip.width / width;
  for (let row = 0; row < strip.height; row++) {
    const t = row / strip.height;
    const dy = t * depth;
    const wave = Math.sin(dy * 0.457) + Math.cos(dy * 0.915) * 0.76 + Math.sin(dy * 2.303) * 0.53;
    const chop = Math.sin(dy * 3.1) * 0.52 + Math.sin(dy * 0.23) * 0.62 + Math.sin(dy * 0.11) * 0.8;
    const above = Math.max(3, dy * 1.36 + (wave * 8 + chop * 3) * u);
    if (above >= height) continue;
    const dx = (wave * 6 + chop * 5) * (0.21 + t) * u;
    ctx.globalAlpha = (0.73 - 0.51 * t) * (0.93 + chop * 0.081);
    ctx.drawImage(
      image,
      0,
      (height - above) * sy,
      image.naturalWidth,
      sy * 2.35,
      dx * sx,
      row,
      strip.width,
      1,
    );
  }
  return strip;
}

function reflection(
  ctx: Brush,
  ridge: HTMLCanvasElement | null,
  bank: HTMLCanvasElement | null,
  v: RiverView,
  w: number,
  h: number,
  art: Plates,
  p: Paint,
  day: boolean,
) {
  const { quay: q, unit: u } = v;
  const depth = h - q;
  ctx.save();
  ctx.fillStyle = p.water;
  ctx.fillRect(0, q, w, depth);
  const haze = ctx.createLinearGradient(0, q, 0, h);
  haze.addColorStop(0, p.mist);
  haze.addColorStop(1, clear(p.mist));
  ctx.globalAlpha = day ? 0.64 : 0.24;
  ctx.fillStyle = haze;
  ctx.fillRect(0, q, w, depth);
  ctx.globalAlpha = 1;
  if (ridge) ctx.drawImage(ridge, v.peakX, q, 3280 * u, depth);
  if (bank) ctx.drawImage(bank, v.bankX, q, 5260 * u, depth);
  ctx.globalAlpha = day ? 0.41 : 0.62;
  ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(art.water, 0, q, w, depth);
  ctx.globalCompositeOperation = 'source-over';
  const fade = ctx.createLinearGradient(0, q, 0, h);
  fade.addColorStop(0, clear(p.water));
  fade.addColorStop(0.43, clear(p.water));
  fade.addColorStop(1, p.water);
  ctx.globalAlpha = day ? 0.37 : 0.69;
  ctx.fillStyle = fade;
  ctx.fillRect(0, q, w, depth);
  ctx.restore();
}

function beacon(ctx: Brush, v: RiverView, time: number, p: Paint, mile: number, day: boolean) {
  if (mile < 0.74) return;
  const { beaconX: x, beaconY: y, unit: u } = v;
  const approach = Math.min(1, (mile - 0.74) / 0.1);
  const glow = (1 + Math.cos(time * 0.67)) / 2;
  const run = u * (240 + glow * 680);
  const slope = Math.sin(time * 0.67) * 90 * u;
  ctx.save();
  ctx.translate(x, y);
  const beam = ctx.createLinearGradient(0, 0, -run, slope);
  beam.addColorStop(0, p.fire);
  beam.addColorStop(0.6, p.halo);
  beam.addColorStop(1, clear(p.halo));
  ctx.fillStyle = beam;
  ctx.globalAlpha = (day ? 0.16 : 0.36) * (0.25 + 0.75 * glow) * approach;
  ctx.beginPath();
  ctx.moveTo(0, -8 * u);
  ctx.lineTo(-run, slope - 65 * u);
  ctx.lineTo(-run, slope + 65 * u);
  ctx.lineTo(0, 8 * u);
  ctx.fill();
  ctx.restore();
  spot(ctx, x, y, u * 113, p.fire, (0.27 + 0.33 * glow) * approach);
  spot(ctx, x, y, u * 25, p.halo, 0.76 * approach);
}

// The mast sends a light over the water. As it reaches the island the lantern
// brightens, with a second widening pool of gold beneath it.
function signal(ctx: Brush, v: RiverView, age: number, p: Paint, day: boolean) {
  if (age < 0 || age > 3) return;
  const { unit: u, beaconX, beaconY, boatW, boatH } = v;
  const startX = v.boatX + (boatW * 3) / 470;
  const startY = v.boatY - boatH * 0.954;
  const path = (t: number) => ({
    x: startX + (beaconX - startX) * t - u * 94 * Math.sin(t * Math.PI),
    y: startY + (beaconY - startY) * t - u * 132 * Math.sin(t * Math.PI),
  });
  const reply = Math.sin(Math.PI * Math.max(0, (age - 0.85) / 2.15)) ** 1.65;
  ctx.save();
  // Preserve the silhouette of the lamp against a bright morning sky.
  ctx.globalCompositeOperation = day ? 'screen' : 'lighter';
  if (age < 1.5) {
    for (let i = 0; i < 38; i++) {
      const t = age - i * 0.012;
      if (t < 0 || t > 1) continue;
      const { x, y } = path(t);
      const strength = (1 - i / 38) ** 2;
      if (i === 0) spot(ctx, x, y, 56 * u, p.fire, 0.95);
      ctx.fillStyle = i % 4 === 0 ? p.halo : p.fire;
      ctx.globalAlpha = strength;
      ctx.beginPath();
      ctx.arc(
        x + Math.sin(i * 16) * i * u * 0.23,
        y + i * u * 0.25,
        (1.2 + 3 * strength) * u,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  if (reply > 0) {
    spot(ctx, beaconX, beaconY, u * 199, p.fire, 0.66 * reply);
    spot(ctx, beaconX, beaconY, u * 64, p.fire, 0.95 * reply);
    ctx.translate(beaconX, beaconY);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillStyle = p.fire;
      ctx.globalAlpha = reply * 0.3;
      ctx.beginPath();
      ctx.moveTo(-2 * u, 0);
      ctx.lineTo(0, u * (42 + reply * 142));
      ctx.lineTo(2 * u, 0);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(beaconX, v.quay + 20 * u);
    ctx.scale(0.29, 1);
    spot(ctx, 0, 0, u * 98, p.fire, reply * 0.36);
  }
  ctx.restore();
}

function ferry(ctx: Brush, v: RiverView, t: number, art: Plates, p: Paint) {
  const { boatW: b, boatH: a, boatX: x, unit: u } = v;
  const rise = Math.sin(t * 1.61);
  const y = v.boatY + rise * 1.9 * u;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = p.water;
  ctx.globalAlpha = 0.77;
  ctx.beginPath();
  ctx.ellipse(0, 0, b * 0.375, u * 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.rotate(Math.sin(t * 0.83) * 0.011);
  ctx.drawImage(art.boat, -b * 0.5, -a, b, a);
  ctx.restore();
  // Broken reflection of the illuminated hull, distinct from the distant shore.
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const l = i / 42;
    const dx = (Math.sin(i * 9.15 + t * 2) + Math.cos(i * 0.8 + t)) * u * (1 + 4 * l);
    ctx.globalAlpha = (1 - l) * 0.69;
    ctx.drawImage(
      art.boat,
      0,
      art.boat.naturalHeight * (0.984 - l * 0.82),
      art.boat.naturalWidth,
      art.boat.naturalHeight * 0.012,
      -b * 0.5 + x + dx,
      y + (i * a) / 91,
      b,
      a / 91 + 1,
    );
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 120; i++) {
    const life = (i * 0.618034 + t * 0.17) % 1;
    const width = 1 - life;
    const aft = i % 3 !== 0;
    const xx = x + b * ((aft ? -0.255 : 0.292) - life * (aft ? 0.72 : 0.38));
    const yy = y + u * (1.9 + Math.sin(i * 41) * 2 + (i % 2 === 0 ? -1 : 1) * life * (4 + (i % 22)));
    ctx.globalAlpha = Math.sqrt(width) * 0.57;
    ctx.strokeStyle = i % 6 === 0 ? p.fire : p.wake;
    ctx.lineWidth = u * (0.4 + width * 1.38);
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx + u * (3 + (i % 19)), yy + 0.26 * u);
    ctx.stroke();
  }
  ctx.restore();
}

function glints(ctx: Brush, v: RiverView, w: number, h: number, t: number, p: Paint) {
  const { quay, unit: u } = v;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 136; i++) {
    const dx = (Math.sin(i * 8.15) + Math.sin(i * 24)) * 0.5;
    const x = i % 3 === 0 ? v.sunX + dx * 147 * u : ((i * 0.715319) % 1) * w;
    const f = (i * 0.131752) % 1;
    const y = quay + (h - quay) * f * 0.86;
    const pulse = 0.5 + 0.5 * Math.cos(t * 1.3 + i * 8.31);
    ctx.globalAlpha = 0.65 * pulse ** 3 * (1 - f);
    ctx.lineWidth = Math.max(0.56, u * 1.18);
    ctx.strokeStyle = i % 3 === 0 ? p.halo : i % 2 === 0 ? p.sheen : p.fire;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (5 + 4 * dx) * u * (1 + pulse), y - 0.23 * u);
    ctx.stroke();
  }
  ctx.restore();
}

/** Cache the expensive mountain and water pass. Only the ship, light and wakes idle. */
export function createPainter(canvas: HTMLCanvasElement, art: Plates, day: boolean, compact: boolean) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const plate = document.createElement('canvas');
  const land = plate.getContext('2d', { alpha: false });
  if (!ctx || !land) return null;
  const p = colours();
  let width = 0,
    height = 0,
    lastMile = -1;
  let v: RiverView;
  let bank: HTMLCanvasElement | null = null;
  let ridge: HTMLCanvasElement | null = null;
  const resize = () => {
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (!nextWidth || !nextHeight || (width === nextWidth && height === nextHeight)) return;
    width = nextWidth;
    height = nextHeight;
    // Match the sampling of the phone paintings. Keeping both buffers the
    // same size avoids scaling the whole scene on every frame of a swipe.
    const dpr = Math.min(window.devicePixelRatio, compact ? 1.5 : 2, Math.sqrt(1900000 / (width * height)));
    plate.width = Math.max(1, Math.round(width * dpr));
    plate.height = Math.max(1, Math.round(height * dpr));
    const { unit: u, quay } = riverView(width, height, compact, 0);
    bank = mirror(art.bank, 5260 * u, 520 * u, height - quay, u);
    ridge = mirror(art.ridge, 3280 * u, 380 * u, height - quay, u);
    lastMile = -1;
  };
  const draw = (mile: number, time: number, signalAge: number) => {
    if (!width || !height) return;
    if (lastMile !== mile) {
      v = riverView(width, height, compact, mile);
      land.setTransform(plate.width / width, 0, 0, plate.height / height, 0, 0);
      skyline(land, width, v.quay, mile, v, art, p, day);
      reflection(land, ridge, bank, v, width, height, art, p, day);
      lastMile = mile;
    }
    // Only touch the visible buffer once the whole background is ready.
    if (canvas.width !== plate.width) canvas.width = plate.width;
    if (canvas.height !== plate.height) canvas.height = plate.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(plate, 0, 0);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    beacon(ctx, v, time, p, mile, day);
    glints(ctx, v, width, height, time, p);
    ferry(ctx, v, time, art, p);
    if (mile >= 0.78) signal(ctx, v, signalAge, p, day);
    const tw = 1730 * v.unit,
      th = 240 * v.unit;
    const start = -((mile * 4250 + 32) * v.unit) % tw;
    for (let i = start; i < width; i += tw) ctx.drawImage(art.reeds, i, height - th, tw + 0.5, th);
  };
  return { resize, draw };
}
