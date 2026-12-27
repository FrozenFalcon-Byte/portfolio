/* The story as one long ground line. The little black square from the site's
   grid tumbles along it, and every obstacle is something the text says.
   Units are squares: 1 = one side. Everything is a pure function of the
   scroll, so it runs backwards just as well. */
import { PROJECTS, RECORDS, STACK } from '../content/site';

const INK = '#000', LIME = '#c4f041', CORAL = '#fa8e66', SKY = '#bce6fa', SAGE = '#aac2aa', STEEL = '#9ec3d5', PAPER = '#f0f0f0', WHITE = '#fff';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const io = (t) => { const u = clamp(t); return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };
const out = (t) => 1 - (1 - clamp(t)) ** 3;
const back = (t) => { const u = clamp(t) - 1; return 1 + 2.4 * u ** 3 + 1.4 * u ** 2; };
const named = (id) => PROJECTS.find((p) => p.id === id).title;
const layer = (i) => STACK[i].title;

export const CHAPTERS = [0, 27, 53];
const SLABS = [[layer(2), LIME], [layer(3), SKY], [layer(4), SAGE]], RISE = 1.1;

/* [name, scroll it takes, move, where the camera looks at the end] */
const BEATS = [
  ['run1', 11, { x: 15.5 }, 15.5],
  ['bump1', 1.3, { x: 14.5 }, 15.8],
  ['again', 1.1, { x: 15.5 }, 16],
  ['bump2', 1.3, { x: 14.5 }, 16.2],
  ['slab0', 2.4, { y: RISE }, 16.5],
  ['slab1', 2.4, { y: RISE * 2 }, 16.8],
  ['slab2', 2.4, { y: RISE * 3 }, 17.2],
  ['top', 1.8, { x: 16.5 }, 18.2],
  ['over', 2.4, { x: 19.5, y: 0, hop: 1.1, turns: 2 }, 20.6],
  ['demo', 3.4, {}, 22.6],
  ['run2', 8.4, { x: 30.5 }, 31.5],
  ['cut', 2.2, {}, 32.4],
  ['run3', 4.4, { x: 35.5 }, 36],
  ['sql', 2.2, {}, 36.8],
  ['run4', 3.4, { x: 39.5 }, 38.6],
  ['no', 2, {}, 38.6],
  ['retry', 3, { x: 33.5, hop: 4.3, turns: -3 }, 37],
  ['run5', 1.9, { x: 35.5 }, 37],
  ['sql2', 2.2, {}, 37.4],
  ['run6', 3.4, { x: 39.5 }, 40],
  ['yes', 1.8, {}, 41],
  ['run7', 13, { x: 56.5 }, 57],
  ['read', 5, {}, 58],
  ['run8', 7, { x: 65.5 }, 66],
  ['hop1', 2, { x: 69.5, hop: 1.6, turns: 1 }, 69.6],
  ['hop2', 2, { x: 73.5, hop: 1.6, turns: 1 }, 73.4],
  ['crack', 1.8, { y: -0.55 }, 74.4],
  ['out', 2.2, { x: 77.5, y: 0, hop: 2, turns: 1 }, 76.8],
  ['run9', 3.4, { x: 80.5 }, 79.5],
  ['end', 5, {}, 83.6],
];

const AT = {}, KEYS = [[0, 4]];
let u0 = 0;
{
  let x = 1.5, y = 0, r = 0;
  for (const b of BEATS) {
    const m = b[2], nx = m.x ?? x, ny = m.y ?? y;
    const turn = m.turns ?? (m.x !== undefined ? nx - x : 0);
    AT[b[0]] = { a: u0, b: u0 + b[1], x, y, r, nx, ny, turn, hop: m.hop };
    x = nx; y = ny; r += turn; u0 += b[1];
    KEYS.push([u0, b[3]]);
  }
}
export const LENGTH = u0;
/* one finished moment for each chapter, for people who ask for less motion */
export const STILLS = [AT.demo.b, AT.yes.b, AT.read.b];
const LIST = BEATS.map((b) => AT[b[0]]);
const at = (name, u) => clamp((u - AT[name].a) / (AT[name].b - AT[name].a));

/* camera: a smooth curve through the keys that never overshoots */
const SLOPE = KEYS.map((k, i) => {
  if (!i || i === KEYS.length - 1) return 0;
  const p = (k[1] - KEYS[i - 1][1]) / (k[0] - KEYS[i - 1][0]), n = (KEYS[i + 1][1] - k[1]) / (KEYS[i + 1][0] - k[0]);
  return p * n <= 0 ? 0 : (2 * p * n) / (p + n);
});
export function look(u) {
  let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++;
  const [a, va] = KEYS[i], [b, vb] = KEYS[i + 1], h = b - a, t = clamp((u - a) / h), t2 = t * t, t3 = t2 * t;
  return va * (2 * t3 - 3 * t2 + 1) + SLOPE[i] * h * (t3 - 2 * t2 + t) + vb * (3 * t2 - 2 * t3) + SLOPE[i + 1] * h * (t3 - t2);
}

/* centre and turn of the square */
function pose(u) {
  let s = LIST[LIST.length - 1];
  for (const q of LIST) if (u < q.b) { s = q; break; }
  const t = clamp((u - s.a) / (s.b - s.a));
  if (s.hop) {
    const e = t, up = 4 * s.hop * e * (1 - e), base = s.y + (s.ny - s.y) * e;
    return { x: s.x + (s.nx - s.x) * e, y: base + up + 0.5, r: s.r + s.turn * io(t) };
  }
  if (s.nx === s.x) return { x: s.x, y: s.y + (s.ny - s.y) * io(t) + 0.5, r: s.r };
  const dir = Math.sign(s.nx - s.x), d = Math.abs(s.nx - s.x) * t, k = Math.min(Math.floor(d), Math.abs(s.nx - s.x) - 1), f = (d - k) ** 1.35;
  const th = (f * Math.PI) / 2, px = s.x + dir * (k + 0.5), q = (3 * Math.PI) / 4 - th;
  return { x: px + dir * Math.SQRT1_2 * Math.cos(q), y: s.y + Math.SQRT1_2 * Math.sin(q), r: s.r + dir * (k + f) };
}

export function createRun(canvas) {
  const c = canvas.getContext('2d');
  let W = 0, H = 0, A = 60, G = 0, dpr = 1, cam = 0;
  const X = (x) => x * A - cam, Y = (y) => G - y * A;
  const seen = (a, b) => X(b) > -A && X(a) < W + A;
  const line = 1.5;

  const box = (x, y, w, h, fill, r = 0) => {
    c.beginPath();
    if (r) c.roundRect(X(x), Y(y + h), w * A, h * A, r * A); else c.rect(X(x), Y(y + h), w * A, h * A);
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.stroke();
  };
  const fillBox = (x, y, w, h, fill) => { if (w > 0 && h > 0) { c.fillStyle = fill; c.fillRect(X(x), Y(y + h), w * A, h * A); } };
  const path = (pts, fill, close = true) => {
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
    if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } c.stroke();
  };
  const disc = (x, y, r, fill, stroke = true) => { c.beginPath(); c.arc(X(x), Y(y), r * A, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) c.stroke(); };
  const text = (s, x, y, size = 0.4, align = 'center') => {
    c.font = `600 ${Math.max(15, size * A)}px "Instrument Sans Variable", Arial, sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
    c.fillStyle = INK; c.fillText(s, X(x), Y(y) + 1);
  };
  const rule = (x, y, w, h = 0.09) => fillBox(x, y, w, h, INK);

  /* ---- chapter one ---- */
  function notebook(u, p) {
    if (!seen(2.6, 12.6)) return;
    box(2.6, 0, 9.6, 4.3, WHITE);
    c.beginPath(); c.moveTo(X(3.5), Y(0)); c.lineTo(X(3.5), Y(4.3)); c.stroke();
    for (let i = 0; i < 6; i++) disc(3.05, 0.55 + i * 0.64, 0.1, PAPER);
    // three cells; each runs as the square goes by
    [[4, 2.45], [6.75, 2.45], [9.5, 2.25]].forEach(([x, w], i) => {
      const go = clamp((p.x - x) / w);
      box(x, 2.75, w, 1.1, PAPER);
      rule(x + 0.25, 3.45, w * 0.55); rule(x + 0.25, 3.2, w * 0.72); rule(x + 0.25, 2.95, w * 0.35);
      fillBox(x, 2.52, w * go, 0.12, LIME);
      c.strokeRect(X(x), Y(2.64), w * A, 0.12 * A);
      const h = [0.35, 0.8, 0.55, 1.05];
      if (i === 0) h.forEach((v, k) => { const hh = v * out(go * 2 - k * 0.25); if (hh > 0.02) box(x + 0.15 + k * 0.56, 1.25, 0.44, hh, SKY); });
      if (i === 1) for (let k = 0; k < 9; k++) disc(x + 0.25 + k * 0.24, 1.4 + ((k * 37) % 10) * 0.045 + k * 0.05, 0.09 * back(go * 3 - k * 0.2), CORAL);
      if (i === 2) { c.beginPath(); for (let k = 0; k <= 24 * go; k++) { const xx = x + 0.1 + (k / 24) * (w - 0.2), yy = 2.2 - 0.85 * (1 - Math.exp(-k / 7)) + 0.05 * Math.sin(k * 1.9); if (k) c.lineTo(X(xx), Y(yy)); else c.moveTo(X(xx), Y(yy)); } c.lineWidth = 2.5; c.stroke(); c.lineWidth = line; }
    });
  }
  function wall(u) {
    if (!seen(13, 17)) return;
    const hit = (1 - at('bump1', u)) * (u > AT.bump1.a ? 1 : 0) + (1 - at('bump2', u)) * (u > AT.bump2.a ? 1 : 0);
    const n = Math.sin(hit * 14) * 0.05 * hit;
    box(16 + n, 0, 1, RISE * 3, CORAL);
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(X(16 + n), Y(i * 0.55)); c.lineTo(X(17 + n), Y(i * 0.55)); const m = i % 2 ? 16.35 : 16.68; c.moveTo(X(m + n), Y(i * 0.55)); c.lineTo(X(m + n), Y((i + 1) * 0.55)); c.stroke(); }
    // the rest of the stack pushes up from below, one layer at a time
    const up = [0, 1, 2].reduce((s, i) => s + io(at(`slab${i}`, u)), 0) * RISE;
    if (up < 0.01) return;
    c.save(); c.beginPath(); c.rect(0, 0, W, G); c.clip();
    SLABS.forEach(([name, col], i) => { const y = up - RISE * (i + 1); if (y > -RISE) { box(12.9, y, 3.1, RISE, col); text(name, 14.45, y + RISE / 2, 0.42); } });
    c.restore();
  }
  function demo(u, t) {
    if (!seen(20.6, 27)) return;
    const on = at('demo', u);
    box(20.8, 0, 6, 4.3, WHITE);
    box(20.8, 3.75, 6, 0.55, on > 0 ? LIME : PAPER);
    [0, 1, 2].forEach((i) => disc(21.15 + i * 0.32, 4.03, 0.09, WHITE));
    [0.9, 1.5, 1.15, 2, 1.7].forEach((v, i) => { const h = 0.12 + v * back(on * 2.2 - i * 0.18) * (1 + 0.05 * Math.sin(t * 2.2 + i * 1.3) * on); box(21.25 + i * 0.58, 1.35, 0.42, Math.max(0.12, h), [CORAL, SKY, LIME, STEEL, SAGE][i]); });
    rule(24.5, 3.2, 1.8 * out(on * 2)); rule(24.5, 2.9, 1.4 * out(on * 2 - 0.2)); rule(24.5, 2.6, 1.6 * out(on * 2 - 0.4));
    const press = clamp(1 - Math.abs(on - 0.78) * 12);
    box(24.5, 1.4 - press * 0.04, 1.8, 0.62, on > 0.78 ? LIME : PAPER, 0.31);
    if (on > 0.78) { c.beginPath(); c.moveTo(X(25.2), Y(1.72)); c.lineTo(X(25.36), Y(1.56)); c.lineTo(X(25.65), Y(1.88)); c.lineWidth = 2.5; c.stroke(); c.lineWidth = line; }
    // the person on the other side of the screen
    const e = io(on * 1.35), cx = 26.35 - e * 0.55, cy = 3.35 - e * 1.75;
    path([[0, 0], [0, -0.72], [0.17, -0.56], [0.3, -0.84], [0.42, -0.78], [0.3, -0.51], [0.52, -0.5]].map(([a, b]) => [cx + a, cy + b]), INK);
  }

  /* ---- chapter two ---- */
  function press(x, name, col, down) {
    if (!seen(x - 2, x + 2)) return;
    const d = down * 0.62;
    box(x - 0.32, 1.02 + 0.62 - d, 0.64, 0.62 + d, WHITE);
    box(x - 0.62, 1.02 + 0.62 - d, 1.24, 0.2, INK);
    box(x - 1.65, 0, 0.16, 2.1, WHITE); box(x + 1.49, 0, 0.16, 2.1, WHITE);
    box(x - 1.65, 2.1, 3.3, 1.15, col); text(name, x, 2.68, 0.42);
  }
  const punch = (t) => { const e = clamp(t); return e < 0.45 ? io(e / 0.45) : 1 - io((e - 0.45) / 0.55); };
  function gate(u, t) {
    if (!seen(38.5, 42)) return;
    const no = u > AT.no.a && u < AT.run5.a, yes = at('yes', u);
    const shake = u > AT.no.a && u < AT.no.b ? Math.sin(at('no', u) * 26) * (1 - at('no', u)) * 0.05 : 0;
    box(40.15 + shake, 0, 0.5, 2.1, WHITE);
    fillBox(40.27 + shake, 0.2, 0.26, 1.7 * (yes || (no ? 1 : 0)), yes ? LIME : CORAL);
    box(38.9, 2.1, 3.3, 1.15, yes > 0 ? LIME : no ? CORAL : WHITE); text('Validation', 40.55, 2.68, 0.42);
    // the bar in the way
    const lift = io(yes) * 1.05;
    c.save(); c.beginPath(); c.rect(0, Y(2.1), W, 2.1 * A); c.clip(); box(40.15 + shake, lift * 2, 0.5, 2.1, no ? CORAL : INK); c.restore();
  }
  function rack(u, p) {
    if (!seen(43.4, 52)) return;
    box(43.6, 0, 7.8, 1.5, WHITE); box(43.6, 1.5, 7.8, 0.35, INK);
    [[LIME, 44.1], [SKY, 46.6], [CORAL, 49.1]].forEach(([col, x], i) => {
      const e = clamp((p.x - (42.4 + i * 2.1)) / 1.7), y = 1.85 + (1 - (e < 0.75 ? io(e / 0.75) : 1)) * 1.5 + (e > 0.75 && e < 1 ? Math.sin(((e - 0.75) / 0.25) * Math.PI) * 0.08 : 0);
      c.beginPath(); c.rect(X(x), Y(y + 1.3), 1.8 * A, 1.3 * A); c.fillStyle = col; c.fill(); c.stroke();
      fillBox(x + 0.3, y - 0.35, 0.3, 0.35, INK); fillBox(x + 1.2, y - 0.35, 0.3, 0.35, INK);
      fillBox(x + 0.3, 1.5, 0.3, 0.35, e > 0.7 ? INK : WHITE); fillBox(x + 1.2, 1.5, 0.3, 0.35, e > 0.7 ? INK : WHITE);
      rule(x + 0.3, y + 0.85, 1.2); rule(x + 0.3, y + 0.55, 0.8);
      disc(x + 0.9, 0.75, 0.16, e > 0.74 ? LIME : PAPER);
    });
  }

  /* ---- chapter three ---- */
  function paper(u, t) {
    if (!seen(53.6, 59.8)) return;
    const e = u < AT.read.a ? 0 : at('read', u), sway = (1 - io(e)) * (0.95 + 0.15 * Math.sin(t * 1.3)), ang = Math.PI * (0.27 + 0.46 * (0.5 + 0.5 * Math.sin(u * 2.1 + t * 1.7) * sway));
    box(53.8, 0, 5.4, 4.6, WHITE);
    text('IEEE', 54.25, 4.12, 0.5, 'left');
    [0, 1, 2].forEach((i) => rule(56.3, 4.28 - i * 0.22, [2.4, 2.4, 1.6][i], 0.07));
    const cx = 56.5, cy = 1.6, R = 1.9;
    // how wide the doubt is
    const half = 0.12 + (1 - io(e)) * 1.05;
    c.beginPath(); c.moveTo(X(cx), Y(cy)); c.arc(X(cx), Y(cy), R * A, -Math.PI / 2 - half, -Math.PI / 2 + half); c.closePath(); c.fillStyle = e > 0.92 ? LIME : CORAL; c.fill();
    c.beginPath(); c.arc(X(cx), Y(cy), R * A, Math.PI, 0); c.closePath(); c.stroke();
    for (let i = 1; i < 10; i++) { const q = (Math.PI * i) / 10; c.beginPath(); c.moveTo(X(cx + Math.cos(q) * R), Y(cy + Math.sin(q) * R)); c.lineTo(X(cx + Math.cos(q) * (R - 0.18)), Y(cy + Math.sin(q) * (R - 0.18))); c.stroke(); }
    const q = Math.PI / 2 + (ang - Math.PI / 2) * (1 - io(e)) * 1.9;
    c.beginPath(); c.moveTo(X(cx), Y(cy)); c.lineTo(X(cx + Math.cos(q) * (R - 0.3)), Y(cy + Math.sin(q) * (R - 0.3))); c.lineWidth = 0.09 * A; c.stroke(); c.lineWidth = line;
    disc(cx, cy, 0.16, INK);
  }
  const PADS = [[64, 3, 'finmcp', SKY], [68, 3, 'swarm', STEEL], [72, 3, null, CORAL]];
  const weigh = (u, i) => { const a = i === 0 ? AT.run8.a + (AT.run8.b - AT.run8.a) * 0.83 : AT[i === 1 ? 'hop1' : 'hop2'].b, b = i === 0 ? AT.hop1.a : i === 1 ? AT.hop2.a : 1e9; return u < a || u > b + 1 ? 0 : Math.min(1, (u - a) * 2) * (u > b ? 1 - (u - b) : 1); };
  function bridge(u) {
    if (!seen(63, 77)) return;
    PADS.forEach(([x, w, id, col], i) => {
      const y = -1.15 - (i < 2 ? weigh(u, i) * 0.14 : 0);
      if (id) {
        c.beginPath(); c.moveTo(X(x + w / 2), Y(y)); c.lineTo(X(x + w / 2), H); c.lineWidth = 0.14 * A; c.stroke(); c.lineWidth = line;
        box(x, y, w, 1.15, col); text(named(id), x + w / 2, y + 0.575, 0.46); return;
      }
      // this one breaks
      const k = at('crack', u), f = at('out', u), fall = f * f * 9;
      [[0, -1], [w / 2, 1]].forEach(([dx, s]) => {
        c.save(); c.translate(X(x + (s < 0 ? 0 : w)), Y(-1.15 - fall)); c.rotate(-s * (io(k) * 0.34 + f * 0.9)); c.beginPath();
        const w2 = (w / 2) * A, h = 1.15 * A, o = s < 0 ? 0 : -w2;
        if (s < 0) { c.moveTo(o, 0); c.lineTo(o, -h); c.lineTo(o + w2, -h); c.lineTo(o + w2 - 0.16 * A, -h * 0.66); c.lineTo(o + w2 + 0.1 * A, -h * 0.33); c.lineTo(o + w2, 0); } else { c.moveTo(0, 0); c.lineTo(0, -h); c.lineTo(o, -h); c.lineTo(o - 0.16 * A, -h * 0.66); c.lineTo(o + 0.1 * A, -h * 0.33); c.lineTo(o, 0); }
        c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.restore();
      });
    });
  }
  function club(u, t) {
    if (!seen(76, 92)) return;
    const w = 4.2, x0 = 81.6, k = io(at('end', u) * 2), drop = (1 - k) * 3.6;
    // the club's board comes up, and the juniors with it
    c.save(); c.beginPath(); c.rect(0, 0, W, G); c.clip();
    box(x0 + 0.4, -drop, 0.16, 1.9, WHITE); box(x0 + w - 0.56, -drop, 0.16, 1.9, WHITE);
    box(x0, 1.9 - drop, w, 1.5, WHITE); text(RECORDS[3].org, x0 + w / 2, 2.65 - drop, 0.62);
    c.restore();
    [[77.6, 0.62, WHITE], [78.7, 0.5, SKY], [81.55, 0.6, CORAL], [82.75, 0.5, STEEL], [83.6, 0.7, SKY], [84.5, 0.46, WHITE], [86.3, 0.62, CORAL]].forEach(([x, z, col], i) => {
      const e = clamp(at('end', u) * 1.7 - i * 0.1); if (e <= 0) return;
      const y = Math.sin(Math.min(1, e) * Math.PI) * 1.1 + Math.max(0, Math.sin(t * 3 - i * 0.8)) ** 6 * 0.3 * (e >= 1 ? 1 : 0), g = Math.min(1, e * 2) * z;
      box(x - g / 2, y, g, g, col);
    });
  }

  function square(u, p, t) {
    const a = AT.cut, b = AT.sql, done = AT.sql2;
    const mid = (s) => s.a + (s.b - s.a) * 0.45, ok = u > mid(done);
    c.save(); c.translate(X(p.x), Y(p.y)); c.rotate((p.r * Math.PI) / 2);
    const h = A / 2, flat = [a, b, done].reduce((m, s) => Math.max(m, u > s.a && u < s.b ? clamp(1 - Math.abs(u - mid(s)) * 2) : 0), 0);
    if (flat) { c.rotate((-p.r * Math.PI) / 2); c.translate(0, flat * 0.07 * A); c.scale(1 + flat * 0.07, 1 - flat * 0.14); c.rotate((p.r * Math.PI) / 2); }
    c.fillStyle = ok ? LIME : INK; c.beginPath(); c.rect(-h, -h, A, A); c.fill(); if (ok) c.stroke();
    c.fillStyle = ok ? INK : WHITE;
    if (u > mid(a)) for (let i = 0; i < 3; i++) c.fillRect(-0.28 * A, (-0.26 + i * 0.21) * A, (u > mid(b) ? 0.3 : 0.56) * A, 0.09 * A);
    if (u > mid(b)) { c.fillStyle = ok ? INK : CORAL; c.fillRect(0.12 * A, -0.26 * A, 0.16 * A, 0.51 * A); }
    c.restore();
  }

  function ground() {
    c.beginPath();
    c.moveTo(0, Y(0)); c.lineTo(X(63), Y(0)); c.lineTo(X(63), H + 2);
    c.moveTo(X(76), H + 2); c.lineTo(X(76), Y(0)); c.lineTo(Math.max(W, X(76)), Y(0));
    c.stroke();
  }

  return {
    size(w, h, a, g) {
      W = w; H = h; A = a; G = g; dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    },
    draw(u, camera, t) {
      cam = camera;
      const p = pose(u);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.lineWidth = line; c.strokeStyle = INK; c.lineJoin = 'miter';
      notebook(u, p); demo(u, t); rack(u, p); paper(u, t);
      ground(); bridge(u); wall(u); club(u, t);
      const under = u < AT.no.a || (u > AT.retry.b && u < AT.yes.b) || u > AT.yes.b;
      if (under) square(u, p, t);
      press(30.5, 'Extraction', SKY, punch(at('cut', u)));
      press(35.5, 'SQL', STEEL, u < AT.no.a ? punch(at('sql', u)) : punch(at('sql2', u)));
      gate(u, t);
      if (!under) square(u, p, t);
    },
  };
}
