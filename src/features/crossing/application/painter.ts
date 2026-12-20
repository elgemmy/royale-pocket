import { beacon, answerLight, type Feedback } from '@/features/crossing/application/lights';
import { channel, hour, silvering, wildlife } from '@/features/crossing/application/channel';
import { createRig } from '@/features/crossing/application/rig';
import { ferry } from '@/features/crossing/application/wake';
import type { Plates } from '@/features/crossing/data/plates';
import { riverView, type RiverView } from '@/features/crossing/domain/course';

import { clear, colours, spot, type Brush, type Paint } from '@/features/crossing/application/pigment';

/** Crop panoramic plates before scaling. A phone sees a small fraction
 * of the bank and some canvas backends rasterise the entire source. */
function band(
  ctx: Brush,
  image: HTMLImageElement | HTMLCanvasElement,
  x: number,
  y: number,
  width: number,
  height: number,
  view: number,
) {
  const first = Math.max(0, x);
  const last = Math.min(view, x + width);
  const k = image.width / width;
  if (last <= first) return;
  ctx.drawImage(image, (first - x) * k, 0, (last - first) * k, image.height, first, y, last - first, height);
  // A rotated or ultrawide viewport can see just past the painted ridge.
  if (x > 0 || last < view) {
    ctx.save();
    const edge = x > 0 ? x : last;
    ctx.translate(2 * edge, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(image, x, y, width, height);
    ctx.restore();
  }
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
  // Both skies are opaque and include overscan for the last bend.
  const skyWidth = Math.max(w + 440 * u, 2030 * u);
  const skyHeight = Math.max(y, 790 * u);
  band(ctx, art.sky, (w - skyWidth) * 0.32 - 240 * mile * u, y - skyHeight, skyWidth, skyHeight, w);
  spot(ctx, sunX, sunY, moon * 1.23, p.halo, day ? 0.93 : 0.34);
  spot(ctx, sunX, sunY, moon * 0.66, p.halo, 0.37);
  ctx.save();
  if (!art.moon) {
    ctx.beginPath();
    ctx.arc(sunX, sunY, moon * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = p.page;
    ctx.fill();
  } else ctx.drawImage(art.moon, sunX - moon / 2, sunY - moon / 2, moon, moon);
  band(ctx, art.ridge, v.peakX, y - 380 * u, 3280 * u, 380 * u, w);
  const air = ctx.createLinearGradient(0, y - 201 * u, 0, y);
  air.addColorStop(0, clear(p.mist));
  air.addColorStop(1, p.mist);
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = air;
  ctx.fillRect(0, y - 201 * u, w, 201 * u);
  ctx.globalAlpha = 1;
  const b = v.bankScale;
  band(ctx, art.bank, v.bankX, y - 520 * b, 5260 * b, 520 * b, w);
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

/** Colour the paper once. Zoom it from the vanishing point so ripples
 * travel with the camera while the water at the far bank moves very little. */
function current(art: Plates, p: Paint, day: boolean) {
  const tile = document.createElement('canvas');
  tile.width = art.water.naturalWidth;
  tile.height = art.water.naturalHeight;
  const ctx = tile.getContext('2d', { alpha: false });
  if (!ctx) return;
  ctx.fillStyle = p.water;
  ctx.fillRect(0, 0, tile.width, tile.height);
  const haze = ctx.createLinearGradient(0, 0, 0, tile.height);
  haze.addColorStop(0, p.mist);
  haze.addColorStop(1, clear(p.mist));
  ctx.globalAlpha = day ? 0.68 : 0.31;
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, tile.width, tile.height);
  ctx.globalAlpha = day ? 0.52 : 0.71;
  ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(art.water, 0, 0);
  return tile;
}

function reflection(
  ctx: Brush,
  ridge: HTMLCanvasElement | null,
  bank: HTMLCanvasElement | null,
  v: RiverView,
  w: number,
  h: number,
  tide: HTMLCanvasElement | undefined,
  p: Paint,
  day: boolean,
  mile: number,
) {
  const { quay: q, unit: u } = v;
  const depth = h - q;
  ctx.save();
  if (tide) {
    const stretch = 1.03 + 0.65 * mile + 0.34 * v.turn;
    const dx = Math.min(0, -v.vanishingX * (stretch - 1) + w * v.bend * 0.115);
    ctx.drawImage(tide, dx, q, w * stretch, depth * stretch);
  } else {
    ctx.fillStyle = p.water;
    ctx.fillRect(0, q, w, depth);
  }
  ctx.globalAlpha = day ? 0.76 : 0.9;
  if (ridge) band(ctx, ridge, v.peakX, q, 3280 * u, depth, w);
  if (bank) band(ctx, bank, v.bankX, q, 5260 * v.bankScale, (depth * v.bankScale) / u, w);
  const fade = ctx.createLinearGradient(0, q, 0, h);
  fade.addColorStop(0.43, clear(p.water));
  fade.addColorStop(1, p.water);
  ctx.globalAlpha = day ? 0.37 : 0.69;
  ctx.fillStyle = fade;
  ctx.fillRect(0, q + 0.43 * depth, w, 0.57 * depth);
  ctx.restore();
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

/** Successive ripples expand from the same bend as the channel markers.
 * At the wharves the light falls in a quiet column below the moon. */
function glints(ctx: Brush, v: RiverView, t: number, p: Paint) {
  const { quay, unit: u, chase, w, h, travel, vanishingX } = v;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 126; i++) {
    const dx = (Math.sin(i * 8.15) + Math.sin(i * 24)) * 0.5;
    const track = i % 3 === 0;
    const distance = (i * 0.131752 + travel * 1.15) % 1;
    const depth = distance * (0.39 + 0.61 * distance);
    const left = track ? v.sunX + dx * 147 * u : ((i * 0.715319) % 1) * w;
    const x = left + (left - vanishingX) * depth * chase * 0.6;
    if (x < -30 || x > w) continue;
    const y = quay + (h - quay) * depth;
    const pulse = 0.5 + 0.5 * Math.cos(t * 1.3 + i * 8.31 + travel * 5);
    ctx.globalAlpha = 0.63 * pulse ** 2.5 * (1 - depth) * Math.min(1, distance * 6);
    if (ctx.globalAlpha < 1 / 255) continue;
    ctx.lineWidth = Math.max(0.55, u * (0.95 + depth * 1.8));
    ctx.strokeStyle = track ? p.halo : i % 2 === 0 ? p.sheen : p.fire;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (5 + 4 * dx) * u * (1 + pulse + depth * 2), y - 0.23 * u);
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
  const hull = createRig(art.fittings, art.boat, p);
  const silver = silvering(art.channel);
  const tide = current(art, p, day);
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
  const draw = (mile: number, time: number, signalAge: number, follow = true, feedback?: Feedback) => {
    if (!width || !height) return;
    if (lastMile !== mile || follow !== v.follow) {
      v = riverView(width, height, compact, mile, follow);
      land.setTransform(plate.width / width, 0, 0, plate.height / height, 0, 0);
      skyline(land, width, v.quay, mile, v, art, p, day);
      reflection(land, ridge, bank, v, width, height, tide, p, day, mile);
      channel(land, v, art.channel, p, silver);
      lastMile = mile;
    }
    // Only touch the visible buffer once the whole background is ready.
    if (canvas.width !== plate.width) canvas.width = plate.width;
    if (canvas.height !== plate.height) canvas.height = plate.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(plate, 0, 0);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    beacon(ctx, v, time, p, day, feedback);
    glints(ctx, v, time, p);
    if (v.chase) wildlife(ctx, v, time, p);
    hour(ctx, v, time, p, day);
    ferry(ctx, v, time, hull, p, art.fittings);
    answerLight(ctx, v, p, feedback);
    if (mile >= 0.78) signal(ctx, v, signalAge, p, day);
    if (v.chase < 1) {
      ctx.globalAlpha = 1 - v.chase;
      const tw = 1730 * v.unit,
        th = 240 * v.unit;
      const start = -((mile * 4250 + 32) * v.unit) % tw;
      for (let i = start; i < width; i += tw) ctx.drawImage(art.reeds, i, height - th, tw + 0.5, th);
      ctx.globalAlpha = 1;
    }
    return v;
  };
  return { resize, draw };
}
