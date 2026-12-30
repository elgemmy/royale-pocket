import { clear, spot, type Brush, type Paint } from '@/features/crossing/application/pigment';
import type { Cue } from '@/features/crossing/application/signal';
import { ease, mix, type RiverView } from '@/features/crossing/domain/course';

export interface Feedback {
  kind: Cue;
  age: number;
}

/** The keeper sights the mast, tracks it around the headland, then turns the
 * lantern up the bank as the message fields open. At rest it scans the bay. */
export function beacon(ctx: Brush, v: RiverView, time: number, p: Paint, day: boolean, feedback?: Feedback) {
  if (!v.island || v.leg < 0.24) return;
  const { beaconX: x, beaconY: y, bankScale: u, leg, boatX, boatY, boatH } = v;
  const approach = ease(0.24, 0.48, leg);
  const target = feedback?.kind === 'letter' ? Math.sin(Math.PI * ease(0, 2.4, feedback.age)) : 0;
  const tracking = v.follow ? ease(0.31, 0.56, leg) * ease(0.994, 0.698, leg) : 0;
  const glow = (1 + Math.cos(time * 0.67)) / 2;
  const idle = Math.sin(time * 0.67) * 0.154;
  const sight = Math.atan2(boatY - boatH * 0.954 - y, x - boatX);
  const angle = mix(mix(idle, sight, tracking), v.compact ? -0.82 : -0.08, target);
  const run = mix(
    u * (340 + glow * 560),
    Math.hypot(x - boatX, boatY - y) + v.w * 0.29,
    Math.max(target, tracking),
  );
  const strength = Math.max(glow, tracking, target);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-angle);
  const beam = ctx.createLinearGradient(0, 0, -run, 0);
  beam.addColorStop(0, p.fire);
  beam.addColorStop(0.52, p.halo);
  beam.addColorStop(1, clear(p.halo));
  ctx.fillStyle = beam;
  for (let i = 0; i < 3; i++) {
    const width = run * (0.059 + 0.035 * i);
    ctx.globalAlpha = (day ? 0.098 : 0.156) * (0.25 + 0.75 * strength) * approach;
    ctx.beginPath();
    ctx.moveTo(0, -8 * u);
    ctx.lineTo(-run, -width);
    ctx.lineTo(-run, width);
    ctx.lineTo(0, 8 * u);
    ctx.fill();
  }
  ctx.restore();
  spot(ctx, x, y, u * 124, p.fire, (0.32 + 0.38 * strength) * approach);
  spot(ctx, x, y, u * 26, p.halo, 0.8 * approach);
  if (tracking > 0.02) spot(ctx, boatX, boatY - boatH * 0.96, 86 * u, p.fire, 0.66 * tracking);
}

function sparkle(ctx: Brush, x: number, y: number, r: number, p: Paint) {
  if (r < 0.1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.fillStyle = p.fire;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.quadraticCurveTo(0.1, -0.1, 0.8, 0);
  ctx.quadraticCurveTo(0.1, 0.1, 0, 1);
  ctx.quadraticCurveTo(-0.1, 0.1, -0.8, 0);
  ctx.quadraticCurveTo(-0.1, -0.1, 0, -1);
  ctx.fill();
  ctx.restore();
}

/** Use the same light language for an arrival and an action in its UI. */
export function answerLight(ctx: Brush, v: RiverView, p: Paint, feedback?: Feedback) {
  if (!feedback || v.edge > 0.24) return;
  const { kind, age } = feedback;
  const { boatX: x, boatY: y, boatH: h, unit: u } = v;
  const strength = ease(0.24, 0.07, v.edge);
  const gold = Math.sin(Math.PI * ease(0, 2.35, age)) * strength;
  if (gold < 0.005) return;
  if (kind === 'cargo') {
    // Eight points in the chest catch in order and the sail takes their light.
    for (let i = 0; i < 8; i++) {
      const phase = ease(0, 1.05, age - i * 0.065);
      const flash = Math.sin(Math.PI * phase) * strength;
      const xx = x + v.boatW * (0.055 + i * 0.017);
      const yy = y - h * (0.22 + 0.2 * (1 - phase));
      if (flash < 0.01) continue;
      spot(ctx, xx, yy, u * 22, p.fire, flash * 0.78);
      sparkle(ctx, xx, yy, u * 10 * flash, p);
    }
    spot(ctx, x - v.boatW * 0.132, y - h * 0.334, h * 0.52, p.fire, gold * 0.41);
    return;
  }
  if (kind === 'clock') {
    const a = age * 1.52;
    // The clock strikes. Carry the pulse through the lamps, then let it
    // dissolve across the river at the foot of the bridge.
    for (const tx of [2746, 3280]) {
      const cx = v.bankX + tx * v.bankScale;
      const cy = v.quay - 256 * v.bankScale;
      spot(ctx, cx, cy, u * 133, p.fire, gold * 0.57);
      sparkle(ctx, cx, cy, u * 21 * gold, p);
      ctx.save();
      ctx.strokeStyle = p.fire;
      ctx.lineWidth = u * 1.54;
      for (let j = 0; j < 2; j++) {
        const f = ease(0, 1.5, a - j * 0.28);
        ctx.globalAlpha = (1 - f) * gold;
        ctx.beginPath();
        ctx.arc(cx, cy, (13 + f * 62) * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < 13; i++) {
      const f = Math.sin(Math.PI * ease(0, 0.53, age - i * 0.09)) * strength;
      if (f > 0.02)
        sparkle(ctx, v.bankX + (2568 + 89 * i) * v.bankScale, v.quay - 234 * v.bankScale, 14 * u * f, p);
    }
    return;
  }
  // An incoming letter opens at the mast. Sending it is a separate
  // outbound signal and only happens on an actual copy/share confirmation.
  const phase = ease(0, 1.37, age);
  const xx = mix(v.beaconX, x, phase) - u * 110 * Math.sin(phase * Math.PI);
  const yy = mix(v.beaconY, y - h * 0.96, phase) - u * 63 * Math.sin(phase * Math.PI);
  spot(ctx, xx, yy, u * 69, p.fire, 0.79 * gold);
  sparkle(ctx, xx, yy, u * 16 * gold, p);
}
