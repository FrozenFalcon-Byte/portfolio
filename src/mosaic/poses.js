import { gsap } from '../lib/motion';

/* The five rule machines, all built from the same nine blocks, seven lines and
   one colour tile on a 720 square. A pose is where every part is at time t, so
   any machine can turn into any other by moving the same parts.
   Block: x y w h, four corner radii, r g b, z. Line: x1 y1 x2 y2 width z. */
export const SIZE = 720;
const C = Object.fromEntries(Object.entries({ k: '000000', w: 'ffffff', lime: 'c4f041', sky: 'bce6fa', coral: 'fa8e66', apricot: 'f3bd77', sage: 'aac2aa' })
  .map(([n, h]) => [n, [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))]));
const loop = gsap.parseEase('loop'), out2 = gsap.parseEase('power2.out'), io2 = gsap.parseEase('power2.inOut'), in3 = gsap.parseEase('power3.in');
const same = (v) => v;
const seg = (t, at, d, e = loop) => e(Math.max(0, Math.min(1, (t - at) / d)));
const mix = (a, b, m) => a + (b - a) * m;
const box = (x, y, w, h, r, c, z = 2) => [x, y, w, h, ...r, ...C[c], z];
const flat = [0, 0, 0, 0];
const disc = (x, y, r, c, z) => box(x - r, y - r, r * 2, r * 2, [r, r, r, r], c, z);
/* a square with one round corner: 0 top left, then clockwise */
const quarter = (x, y, s, k, c, z) => box(x, y, s, s, flat.map((_, i) => (i === k ? s : 0)), c, z);
const line = (x1, y1, x2, y2, w = 3, z = 1) => [x1, y1, x2, y2, w, z];
const tile = (x, y, w, h, c) => box(x, y, w, h, flat, c, 0);
/* a part with nothing to do hides exactly behind one that has: a number names it */
const crew = (b, l, bg) => ({
  boxes: b.map((x) => (typeof x === 'number' ? [...b[x].slice(0, 11), b[x][11] - 0.5] : x)).concat([bg]),
  lines: Array.from({ length: 7 }, (_, i) => l[i] || l[0]),
});

/* 1. A plain line of three steps: a dot goes in, a whole disc comes out. */
function pipeline(t) {
  const n = t % 2, u = n / 2, y = 360;
  const wall = [160, 340, 520].map((x, i) => {
    const s = n - i * 0.12, k = 1 - 0.14 * (s < 0.22 ? seg(s, 0, 0.22, out2) : 1 - seg(s, 0.22, 0.4, io2)), h = 320 * k;
    return box(x - 46, 520 - h, 92, h, flat, 'w', 3);
  });
  const dot = 16 * seg(u, 0, 0.2, out2), end = 44 * (1 - seg(u, 0.82, 0.16, io2));
  const q = mix(160, 340, u), h = mix(340, 520, u);
  return crew([
    quarter(q - 42, y - 42, 84, 0, 'coral', 2), 8, wall[0], box(h - 42, y - 21, 84, 42, [42, 42, 0, 0], 'coral', 2), 6,
    disc(mix(48, 160, seg(u, 0.18, 0.82, same)), y, dot, 'k', 2), wall[1], wall[2], disc(mix(520, 640, seg(u, 0, 0.7, same)), y, end, 'coral', 2),
  ], [line(28, y, 692, y)], tile(0, 120, 480, 480, 'lime'));
}

/* 2. The answer opens and shows the four parts it was made of. */
function working(t) {
  const T = 3.21, p = t % (2 * T + 1.4), f = p < T ? p : p < T + 0.7 ? T : Math.max(0, 2 * T + 0.7 - p);
  const go = [0, 1, 2, 3].map((i) => seg(f, 0.4 + i * 0.07, 1)), S = 140, dir = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const q = dir.map(([sx, sy], i) => quarter(360 + (sx < 0 ? -S : 0) + sx * 150 * go[i], 360 + (sy < 0 ? -S : 0) + sy * 130 * go[i], S, i, ['coral', 'lime', 'apricot', 'w'][i], 2));
  return crew([q[0], q[2], q[3], 5, q[1], disc(360, 360, mix(141, 21, seg(f, 0.2, 1)), 'k', 3), 4, 2, 1],
    dir.map(([sx, sy], i) => line(360, 360, 360 + sx * 150 * go[i], 360 + sy * 130 * go[i], 4)), tile(120, 120, 480, 480, 'sky'));
}

/* 3. Work waits at the gate until a person approves it. */
const LINE = [328, 228, 128, 28], P = 92, G = 490;
const FULL = 2.1;     // seconds a finished disc stays before the next four arrive
export const newGate = () => ({ n: 0, at: -9 });      // approvals so far, time of the last one
export function approve(gate, now) {
  if (now - gate.at < (gate.n === 4 ? FULL + 1.2 : 1.1)) return;
  if (gate.n === 4) gate.n = 0;
  gate.n += 1; gate.at = now;
}
function review(t, now, gate) {
  const dt = now - gate.at, reset = gate.n === 4 && dt > FULL, fresh = reset ? dt - FULL - 0.45 : 0;
  const n = reset && fresh > 0 ? 0 : gate.n, shrink = reset && fresh <= 0 ? 1 - seg(dt, FULL, 0.45) : 1;
  const live = dt > (gate.n === 4 ? FULL + 1.2 : 1.3), k = (t % 2.18) - 0.1;
  const knock = (s) => (k < s || k > s + 0.6 ? 0 : k < s + 0.16 ? seg(k, s, 0.16, out2) : 1 - seg(k, s + 0.18, 0.4, out2));
  const tap = live ? knock(0) + knock(0.64) : 0;
  const slot = [[492, G - 184], [584, G - 184], [492, G - 92], [584, G - 92]], turn = [0, 1, 3, 2], col = ['lime', 'w', 'sky', 'apricot'];
  const piece = (i) => {
    let x, y, s = shrink;
    if (i < n) {
      const m = i === n - 1 && !reset ? seg(dt, 0.2, 0.8) : 1;
      x = mix(LINE[0], slot[i][0], m); y = mix(G - P, slot[i][1], m);
    } else {
      const step = i - n, m = n > 0 ? seg(dt, 0.55 + step * 0.05, 0.6) : 1;
      x = mix(LINE[Math.min(3, step + 1)], LINE[step], m); y = G - P;
      if (reset) s = seg(fresh, i * 0.09, 0.45, out2);
    }
    if (i === n) x += tap * 14;
    return quarter(x + (P * (1 - s)) / 2, y + (P * (1 - s)) / 2, P * s, turn[i], col[i], 2);
  };
  const open = gate.n > 0 && dt < 1.3 ? seg(dt, 0, 0.4) - seg(dt, 0.8, 0.45) : 0;
  return crew([4, piece(3), piece(1), piece(2), piece(0), box(438 + Math.max(0, tap - 0.6) * 15, 190, 24, mix(300, 40, open), flat, 'k', 4), 4, 2, 1],
    [line(28, G, 692, G), line(492, G - 184, 676, G - 184, 1.5), line(492, G - 184, 492, G, 1.5), line(676, G - 184, 676, G, 1.5), line(492, G - 92, 676, G - 92, 1.5), line(584, G - 184, 584, G, 1.5)],
    tile(240, 240, 480, 360, 'coral'));
}

/* 4. Each try is held against the best so far. Better ones move the line. */
const TRY = [180, 126, 294, 224, 448];
function measure(t) {
  const p = t % 8.05, clear = seg(p, 7.15, 0.7);
  let best = 0, mark = 0;
  const bars = TRY.map((h, i) => {
    const s = 0.2 + i * 1.15, up = seg(p, s, 0.7), won = h > best;
    if (won) { mark = mix(mark, h, up); best = h; }
    const tall = (won || up < 1 ? h * up : mix(h, 14, seg(p, s + 0.75, 0.45, in3))) * (1 - clear), c = won ? seg(p, s + 0.7, 0.15, same) * (1 - clear) : 0;
    const b = box(76 + i * 118, 600 - tall, 92, tall, flat, 'w', 2);
    for (let j = 0; j < 3; j += 1) b[8 + j] = mix(C.w[j], C.lime[j], c);
    return b;
  });
  const y = 600 - mark * (1 - clear);
  return crew([1, bars[4], bars[1], 4, bars[0], box(24, y - 13, 26, 26, flat, 'k', 4), bars[2], bars[3], 6],
    [line(36, 600, 684, 600), line(36, y, 684, y, 5, 4)], tile(240, 0, 480, 600, 'apricot'));
}

/* 5. A mess, put away one row at a time. */
const S5 = 130, X5 = 165, Y5 = 285;
const MESS = [[30, 190], [330, 470], [560, 90], [470, 380], [90, 340], [380, 60], [40, 560], [200, 90], [560, 530]];
const ROUND = [[1, 0, 0, 0], [0, 1, 0, 0], flat, [0, 0, 0, 1], [0, 0, 1, 0], [0, 0, 0.5, 0.5], flat, [0.5, 0.5, 0.5, 0.5], [0, 1, 0, 0]];
const HUE = ['coral', 'apricot', 'w', 'sky', 'lime', 'coral', 'lime', 'w', 'apricot'];
function tidy(t) {
  const p = t % 6.1;
  return crew(MESS.map(([x, y], i) => {
    const m = seg(p, 0.3 + Math.floor(i / 3) * 0.75 + (i % 3) * 0.08, 0.9) - seg(p, 4.95 + i * 0.03, 0.85);
    return box(mix(x, X5 + (i % 3) * S5, m), mix(y, Y5 + Math.floor(i / 3) * S5, m), S5, S5, ROUND[i].map((r) => r * S5), HUE[i], 2);
  }), [line(360, 480, 360, 480, 0)], tile(120, 240, 480, 480, 'sage'));
}

/* `from` is where a machine picks up when it takes over; `done` is its still. */
export const POSES = [
  { at: pipeline, from: 0.9, done: 1 },
  { at: working, from: 1.5, done: 2 },
  { at: review, from: 0, done: 0 },
  { at: measure, from: 5.7, done: 6 },
  { at: tidy, from: 0, done: 3.4 },
];

/* Part way from a frozen picture to a running one. The tile leads, the parts
   follow one by one. A new colour sweeps across a part, so colours never turn
   to mud, and lines draw in and out again instead of swinging about. */
export function blend(a, b, p) {
  return {
    boxes: a.boxes.map((x, i) => {
      const y = b.boxes[i], m = i === 9 ? seg(p, 0, 0.87) : seg(p, i * 0.022, 0.82), o = x.map((v, k) => mix(v, y[k], m));
      const old = x.length > 12 && x[15] > 0.5 ? x.slice(12, 15) : x.slice(8, 11);
      return [...o.slice(0, 8), ...old, mix(x[11], y[11], m), ...y.slice(8, 11), m];
    }),
    lines: a.lines.map((x, i) => {
      const y = b.lines[i], m = seg(p, 0.04, 0.84), o = x.map((v, k) => mix(v, y[k], m)), len = (2 * m - 1) ** 2;
      return [o[0], o[1], mix(o[0], o[2], len), mix(o[1], o[3], len), o[4], o[5]];
    }),
  };
}

const rgb = (s, k) => `rgb(${Math.round(s[k])},${Math.round(s[k + 1])},${Math.round(s[k + 2])})`;
export function paint(ctx, { boxes, lines }) {
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = '#000';
  [...boxes.map((b) => [b[11], b]), ...lines.map((l) => [l[5], l])].sort((a, b) => a[0] - b[0]).forEach(([, s]) => {
    ctx.beginPath();
    if (s.length === 6) {
      if (s[4] < 0.05) return;
      ctx.lineWidth = s[4]; ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
      return;
    }
    if (s[2] < 0.3 || s[3] < 0.3) return;
    ctx.fillStyle = rgb(s, 8);
    ctx.roundRect(s[0], s[1], s[2], s[3], s.slice(4, 8).map((r) => Math.max(0, r)));
    ctx.fill();
    if (s.length > 12 && s[15] > 0) {
      ctx.save(); ctx.clip();
      ctx.fillStyle = rgb(s, 12); ctx.fillRect(s[0] - 1, s[1] - 1, (s[2] + 2) * s[15], s[3] + 2);
      ctx.restore();
    }
  });
}
