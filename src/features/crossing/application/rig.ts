import { clear, type Brush, type Paint } from '@/features/crossing/application/pigment';
import { ease, type RiverView } from '@/features/crossing/domain/course';

type Point = [number, number];
type Plane = [number, number, number, number];

/** The atlas is the unrolled hull, cabin, stern, staysails and hardware. Project
 * the timber frames in three dimensions. The mast stays at (0,0) in plan.
 * The changing heading exposes the transom and the return side of the cabin. */
function rig(ctx: Brush, skin: HTMLImageElement, yaw: number, p: Paint) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const pitch = 0.045 + 0.115 * s;
  const density = skin.naturalWidth / 512;
  const project = (x: number, z: number, y: number): Point => [
    x * c + z * s,
    -y - (x * s - z * c + 159 * s + 60 * c) * pitch,
  ];
  const stroke = (a: Point, b: Point, ink: string, width: number) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  };
  const paint = (texture: Plane, a: Point, b: Point, height: number, overlap = 0) => {
    const [x, y, w, h] = texture;
    const dx = (b[0] - a[0]) / w;
    const dy = (b[1] - a[1]) / w;
    if (Math.abs(dx) < 0.005) return;
    ctx.save();
    ctx.transform(dx, dy, 0, height / h, a[0], a[1]);
    ctx.drawImage(skin, x * density, y * density, w * density, h * density, -overlap, 0, w + overlap * 2, h);
    ctx.restore();
  };
  const lamp = (x: number, z: number, y: number, size: number) => {
    const [xx, yy] = project(x, z, y);
    const r = 52 * size;
    stroke([xx + 8, yy - 19], [xx + 8, yy + 28], p.rigging, 3.2);
    stroke([xx - 2, yy - 18], [xx + 9, yy - 18], p.fire, 1.4);
    paint([396, 255, 104, 104], [xx - r, yy - r], [xx + r, yy - r], 2 * r);
  };
  // Project gunwales from actual half-breadths. Only the faces towards the
  // camera are visible. A small overlap prevents hairlines on high-DPI phones.
  const stations: Point[] = [
    [-162, 58],
    [-127, 69],
    [-60, 76],
    [16, 75],
    [88, 59],
    [141, 32],
    [185, 0],
  ];
  const planking = (side: number) => {
    let a = stations[0];
    if (!a) return;
    for (const b of stations.slice(1)) {
      const start = project(a[0], a[1] * side, 107);
      const end = project(b[0], b[1] * side, 107);
      if ((end[0] - start[0]) * side > 0) {
        const tex = 364 / 347;
        paint([8 + (a[0] + 162) * tex, 264, (b[0] - a[0]) * tex, 110], start, end, 110, 0.78);
      }
      a = b;
    }
  };
  ctx.lineCap = 'round';
  // Deck, bowsprit and starboard lights behind the sails.
  ctx.fillStyle = p.rigging;
  ctx.beginPath();
  for (const [x, z] of stations) ctx.lineTo(...project(x, z, 53));
  for (const [x, z] of [...stations].reverse()) ctx.lineTo(...project(x, -z, 53));
  ctx.fill();
  // Behind the planks the full-bellied hull narrows to a shallow keel.
  const sides = stations.flatMap(([x, z]) => [project(x, z, 42)[0], project(x, -z, 42)[0]]);
  const left = Math.min(...sides);
  const right = Math.max(...sides);
  const radius = (right - left) / 2;
  const centre = (left + right) / 2;
  ctx.beginPath();
  ctx.moveTo(left, -56);
  ctx.lineTo(right, -56);
  ctx.bezierCurveTo(right - 1, -12, centre + radius * 0.75, 0, centre + radius * 0.55, 0);
  ctx.lineTo(centre - radius * 0.55, 0);
  ctx.bezierCurveTo(centre - radius * 0.79, 0, left + 1, -18, left, -56);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-235, -390, 470, 390);
  ctx.clip();
  planking(-1);
  stroke(project(119, 0, 60), project(209, 0, 103), p.rigging, 5);
  stroke(project(119, 0, 63), project(209, 0, 106), p.fire, 1.5);
  const head = project(0, 0, 329);
  for (const [x, z, y] of [
    [-156, -57, 75],
    [208, 0, 105],
    [181, 9, 92],
    [-83, 35, 67],
    [76, -12, 56],
  ] as const) {
    stroke(head, project(x, z, y), p.rigging, 1.5);
  }
  stroke(project(0, 0, 45), project(0, 0, 334), p.rigging, 8.3);
  stroke(project(-1, -1, 48), project(-1, -1, 334), p.brass, 4);
  stroke(project(-2, -2, 49), project(-2, -2, 334), p.fire, 1.22);
  for (let i = 0; i < 12; i++) {
    stroke(project(0, 0, 121 + 11 * i), project(17, 11, 121 + 11 * i), p.brass, 1.25);
  }
  // With the wind astern the boom swings out and the jib fills on the opposite tack.
  const boom = yaw * 0.84;
  const jib = yaw * 0.56;
  const canvas = (distance: number, angle: number, y: number) =>
    project(distance * Math.cos(angle), distance * Math.sin(angle), y);
  stroke(project(0, 0, 322), canvas(160, jib, 104), p.rigging, 1.52);
  stroke(canvas(159, jib, 104), project(183, 0, 76), p.rigging, 1.84);
  stroke(canvas(131, jib, 104), project(98, 44, 55), p.rigging, 1.44);
  stroke(canvas(51, jib, 227), canvas(144, jib, 105), p.brass, 1.33);
  paint([212, 70, 165, 190], canvas(5, jib, 280), canvas(170, jib, 280), 190);
  paint([18, 48, 197, 210], canvas(-190, boom, 302), canvas(7, boom, 302), 210);
  stroke(canvas(-175, boom, 98), project(-121, 51, 61), p.rigging, 1.45);
  // The aft corner of the coach roof has two perpendicular, lit faces.
  paint([384, 62, 120, 83], project(-132, 53, 105), project(-22, 53, 105), 83);
  paint([382, 147, 124, 83], project(-129, -57, 105), project(-129, 57, 105), 83);
  paint([179, 389, 93, 59], project(5, 52, 84), project(98, 52, 84), 59);
  stroke(project(0, 0, 305), project(-147, 63, 78), p.rigging, 1.1);
  stroke(project(6, 2, 300), project(149, 29, 68), p.rigging, 1.4);
  for (let i = 0; i <= 14; i++) {
    const f = i / 14;
    const a = project(-136 + 295 * f, 55, 94 - 18 * Math.sin(f * Math.PI));
    const b = project(-136 + 295 * (f + 1 / 14), 55, 94 - 18 * Math.sin((f + 1 / 14) * Math.PI));
    stroke(a, b, p.rigging, 1.3);
    if (i % 2 === 1) {
      ctx.fillStyle = p.fire;
      ctx.beginPath();
      ctx.arc(...a, 1.57, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  lamp(153, 28, 102, 1.04);
  lamp(-9, 55, 87, 0.82);
  planking(1);
  stroke(project(-161, 0, 64), project(-172, 0, 1), p.rigging, 6);
  stroke(project(-161, 0, 64), project(-172, 0, 1), p.brass, 1.82);
  paint([4, 378, 160, 113], project(-162, -61, 95), project(-162, 61, 95), 98);
  if (s > 0.015) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, s * 2.7);
    lamp(-153, -60, 102, 0.92);
    ctx.restore();
  }
  lamp(-153, 60, 102, 1);
  ctx.restore();
}

/** The expensive projection is reused while at anchor. The light, flag, and
 * the broken reflection keep their own clocks. The broadside is a fallback. */
export function createRig(skin: HTMLImageElement | undefined, fallback: HTMLImageElement, p: Paint) {
  const ship = document.createElement('canvas');
  const layer = skin && ship.getContext('2d');
  // A little space above the mast for the elevated following camera.
  const density = skin ? Math.min(1.75, skin.naturalWidth / 512) : 1;
  ship.width = Math.round(470 * density);
  ship.height = Math.round(390 * density);
  let bearing = -1;
  return (ctx: Brush, v: RiverView, time: number) => {
    if (!layer) {
      ctx.drawImage(fallback, -235, -350, 470, 350);
      return fallback;
    }
    if (bearing !== v.yaw) {
      bearing = v.yaw;
      layer.setTransform(ship.width / 470, 0, 0, ship.height / 390, ship.width / 2, ship.height);
      layer.clearRect(-235, -390, 470, 390);
      rig(layer, skin, bearing, p);
      // The gate's shadow travels down the fabric, leaving a warm edge
      // on the side that catches the lamps under the arch.
      if (!v.island && v.leg > 0.46 && v.leg < 0.7) {
        const pass = ease(0.46, 0.7, v.leg);
        const y = -538 + 744 * pass;
        const shade = layer.createLinearGradient(0, y - 180, 0, y + 178);
        shade.addColorStop(0, clear(p.fire));
        shade.addColorStop(0.29, p.fire);
        shade.addColorStop(0.48, p.rigging);
        shade.addColorStop(0.82, p.rigging);
        shade.addColorStop(1, clear(p.rigging));
        layer.save();
        layer.globalCompositeOperation = 'source-atop';
        layer.globalAlpha = 0.34;
        layer.fillStyle = shade;
        layer.fillRect(-235, -390, 470, 390);
        layer.restore();
      }
    }
    ctx.drawImage(ship, -235, -390, 470, 390);
    ctx.save();
    ctx.translate(
      0,
      -334 - (159 * Math.sin(v.yaw) + 60 * Math.cos(v.yaw)) * (0.045 + 0.115 * Math.sin(v.yaw)),
    );
    ctx.fillStyle = p.fire;
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
    // Two travelling waves share the same fixed luff.
    const flag = (i: number, bottom = false): Point => {
      const f = i / 19;
      const wind = Math.sin(9 * f - 4.9 * time) + 0.4 * Math.cos(14 * f - 3 * time);
      return [-f * (99 - 28 * v.turn), 4 + f * (13 + 10 * wind) + (bottom ? 21 * (1 - f ** 1.7) : 0)];
    };
    ctx.fillStyle = p.ensign;
    ctx.beginPath();
    for (let i = 0; i < 20; i++) ctx.lineTo(...flag(i));
    for (let i = 19; i >= 0; i--) ctx.lineTo(...flag(i, true));
    ctx.fill();
    ctx.strokeStyle = p.fire;
    ctx.lineWidth = 1.48;
    ctx.beginPath();
    for (let i = 0; i < 20; i++) ctx.lineTo(...flag(i));
    ctx.stroke();
    ctx.fillStyle = p.fire;
    ctx.beginPath();
    const [fx, fy] = flag(4);
    ctx.arc(fx, fy + 9, 2.4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
    return ship;
  };
}

export type Rig = ReturnType<typeof createRig>;
