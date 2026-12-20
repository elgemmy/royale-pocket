export type Brush = CanvasRenderingContext2D;

export function colours() {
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
    rigging: read('rigging'),
    brass: read('brass'),
    ensign: read('ensign'),
  };
}
export type Paint = ReturnType<typeof colours>;

// Canvas interpolates through transparent black unless the zero-alpha stop
// retains the original token's colour. This matters most around the morning sun.
export function clear(colour: string) {
  return colour + (colour.length === 4 ? '0' : '00');
}

export function spot(ctx: Brush, x: number, y: number, r: number, c: string, alpha: number) {
  if (alpha < 1 / 255) return;
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, c);
  light.addColorStop(1, clear(c));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
