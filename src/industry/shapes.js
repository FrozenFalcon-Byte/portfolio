/* Flat shapes as 64 rays from the middle of a unit box. Because every shape
   has the same points in the same order, any one can turn into any other. */
const N = 64;
const inside = {
  square: (x, y) => Math.abs(x) <= 1 && Math.abs(y) <= 1,
  circle: (x, y) => x * x + y * y <= 1,
  diamond: (x, y) => Math.abs(x) + Math.abs(y) <= 1,
  triangle: (x, y) => y <= 1 && y >= 2 * Math.abs(x) - 1,
  arch: (x, y) => Math.abs(x) <= 1 && y <= 1 && (y >= 0 || x * x + y * y <= 1),
  quarter: (x, y) => x >= -1 && y <= 1 && (x + 1) ** 2 + (y - 1) ** 2 <= 4,
};
const DIR = Array.from({ length: N }, (_, i) => [Math.cos((i / N) * Math.PI * 2), Math.sin((i / N) * Math.PI * 2)]);
export const SHAPES = Object.fromEntries(Object.entries(inside).map(([name, hit]) => [name, DIR.map(([cx, cy]) => {
  let a = 0, b = 1.6;
  for (let i = 0; i < 24; i += 1) { const m = (a + b) / 2; if (hit(cx * m, cy * m)) a = m; else b = m; }
  return [cx * a, cy * a];
})]));

/* Adds shape `a`, turned `k` of the way into `b`, to the current path. */
export function trace(ctx, a, b, k, x, y, w, h) {
  const p = SHAPES[a], q = SHAPES[b], hw = w / 2, hh = h / 2;
  for (let i = 0; i < N; i += 1) {
    const px = x + (p[i][0] + (q[i][0] - p[i][0]) * k) * hw, py = y + (p[i][1] + (q[i][1] - p[i][1]) * k) * hh;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}
export function fill(ctx, color, a, b, k, x, y, w, h) {
  if (w < 0.4 || h < 0.4) return;
  ctx.fillStyle = color; ctx.beginPath(); trace(ctx, a, b, k, x, y, w, h); ctx.fill();
}

export const C = { ink: [0, 0, 0], white: [255, 255, 255], lime: [196, 240, 65], coral: [250, 142, 102], sky: [188, 230, 250], apricot: [243, 189, 119], steel: [158, 195, 213], sage: [170, 194, 170], bg: [240, 240, 240] };
export const mix = (a, b, k) => (k <= 0 ? `rgb(${a})` : k >= 1 ? `rgb(${b})` : `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/* the site's two curves, close enough for canvas work and much cheaper */
export const loop = (k) => (k < 0.5 ? 8 * k ** 4 : 1 - ((-2 * k + 2) ** 4) / 2);
export const land = (k) => 1 - (1 - k) ** 4;
