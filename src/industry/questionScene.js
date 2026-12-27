import { C, clamp, fill, land, lerp, loop, mix } from './shapes';

/* One question, five states. The same eleven blocks are the words,
   the typed intent, the SQL, the syntax tree and the answer. `t` runs 0 to 4,
   and every frame is a pure function of it, so it can be scrubbed both ways.
   Everything is drawn on a 10 by 8 grid. */
const TYPES = [['circle', C.coral], ['square', C.sky], ['triangle', C.lime], ['arch', C.apricot], ['diamond', C.steel], ['quarter', C.sage]];
const b = (x, y, w, h = w, s = 'square') => ({ x, y, w, h, s });
const row = (y, h, x, gap, ...ws) => ws.map((w) => { const o = b(x + w / 2, y, w, h); x += w + gap; return o; });

const q1 = row(2.2, 0.82, 0.4, 0.3, 2.5, 1, 3.1, 1.5), q2 = row(4, 0.82, 0.4, 0.3, 1.3, 3.3, 0.9, 2.2), q3 = row(5.8, 0.82, 0.4, 0.3, 2, 1.4, 2.8);
const s1 = row(1.45, 0.9, 1.1, 0.3, 1.9, 2.6, 1.9), s2 = row(3.15, 0.9, 1.1, 0.3, 1.4, 3.3), s3 = row(4.85, 0.9, 1.1, 0.3, 1.6, 1.7, 2.3), s4 = row(6.55, 0.9, 1.1, 0.3, 2.2, 1.6);
const slot = (i) => [2.05 + (i % 3) * 2.95, 2.45 + Math.floor(i / 3) * 3.1];
const LEAF = [1, 2.75, 4.2, 5.8, 7.25, 9];
const A = [[0.5, 1.2, 3.2], [3.7, 1.2, 2.2], [5.9, 1.2, 3.6], [0.5, 2.5, 2.1], [2.6, 2.5, 3.5], [6.1, 2.5, 2]];
const typed = [q1[0], q1[2], q2[1], q2[3], q3[0], q3[2]].map((q, i) => ({
  color: TYPES[i][1], shape: TYPES[i][0], order: i / 9, at: [
    q, b(...slot(i), 1.55, 1.55, TYPES[i][0]), [s1[1], s1[2], s2[1], s3[1], s3[2], s4[1]][i],
    b(LEAF[i], 6.55, 1.25, 1.25, TYPES[i][0]), b(A[i][0] + A[i][2] / 2, A[i][1] + 0.65, A[i][2], 1.3),
  ],
}));
/* the small words: dropped from the intent, back as keywords, then the forks of the tree */
const words = [q1[1], q1[3], q2[0], q2[2]].map((q, i) => ({
  word: true, order: i / 9 + 0.05, at: [
    q, b(q.x, q.y + 0.5, 0), [s1, s2, s3, s4][i][0],
    [b(5, 1.2, 1.25, 1.25, 'circle'), b(1.9, 3.8, 1.05, 1.05, 'circle'), b(5, 3.8, 1.05, 1.05, 'circle'), b(8.1, 3.8, 1.05, 1.05, 'circle')][i],
    b(1.15 + i * 1.92, 6.1, 1.3, 1.3, 'circle'),
  ],
}));
const caret = { word: true, order: 0.5, at: [q3[1], b(q3[1].x, 6.5, 0), b(6.3, 6.55, 0.28, 0.9), b(5, 2.4, 0), b(1.15 + 4 * 1.92, 6.1, 1.3, 1.3, 'circle')] };
const ALL = [...typed, ...words, caret];
const EDGES = [[6, 7], [6, 8], [6, 9], [7, 0], [7, 1], [8, 2], [8, 3], [9, 4], [9, 5]];

export default function question() {
  let u = 60, ox = 0, oy = 0;
  const live = ALL.map(() => ({ x: 0, y: 0, w: 0, h: 0, near: 1 }));
  const me = {
    t: 0,
    size(w, h) { u = Math.min(w / 10, h / 8); ox = (w - u * 10) / 2; oy = (h - u * 8) / 2; },
    frame(ctx, W, H, time, dt, pt) {
      const t = clamp(me.t, 0, 4), X = (v) => ox + v * u, Y = (v) => oy + v * u;
      const i = Math.min(3, Math.floor(t)), f = t - i, on = (n) => clamp(1 - Math.abs(t - n) * 2.4);

      /* the quiet things each state stands on */
      ctx.lineWidth = 1; ctx.strokeStyle = '#000';
      const line = (x1, y1, x2, y2, k = 1) => { if (k <= 0) return; ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(lerp(x1, x2, k)), Y(lerp(y1, y2, k))); ctx.stroke(); };
      const dot = (x, y, k = 1) => { ctx.fillStyle = '#000'; const d = 6 * k; ctx.fillRect(X(x) - d / 2, Y(y) - d / 2, d, d); };
      let k = on(1);
      if (k > 0) for (let n = 0; n < 6; n += 1) {
        const [cx, cy] = slot(n), kk = land(clamp(k * 1.8 - n * 0.13)), r = 1.2;
        line(cx - r, cy - r, cx + r, cy - r, kk); line(cx + r, cy - r, cx + r, cy + r, kk); line(cx + r, cy + r, cx - r, cy + r, kk); line(cx - r, cy + r, cx - r, cy - r, kk);
        if (kk > 0) { dot(cx - r, cy - r, kk); dot(cx + r, cy + r, kk); }
      }
      k = land(on(2));
      if (k > 0) { line(0.55, 0.7, 0.55, 7.3, k); [1.45, 3.15, 4.85, 6.55].forEach((y, n) => dot(0.55, y, clamp(k * 4 - n))); }
      k = on(3);

      ALL.forEach((o, n) => {
        const p = o.at[i], q = o.at[i + 1], l = live[n];
        const raw = clamp((f * 1.55 - o.order * 0.78) / 1);
        /* along the grid: across first, then up or down */
        const kx = loop(clamp(raw * 1.35)), ky = loop(clamp(raw * 1.35 - 0.35)), ks = loop(raw);
        l.x = lerp(p.x, q.x, kx); l.y = lerp(p.y, q.y, ky); l.w = lerp(p.w, q.w, ks); l.h = lerp(p.h, q.h, ks); l.a = p.s; l.b = q.s; l.k = ks;
        if (t < 1) l.y += Math.sin(time * 1.5 + n * 1.9) * 0.1 * (1 - ks);
        if (o.word) l.c = 0; else l.c = i === 0 ? clamp(ks * 2 - 0.7) : 1;
      });
      if (k > 0) EDGES.forEach(([a, c], n) => line(live[a].x, live[a].y, live[c].x, live[c].y, land(clamp(k * 2.2 - (n < 3 ? 0 : 0.7)))));

      /* a slow beat keeps each state awake */
      const beat = (n, every, len) => { const v = (time - n) % every; return v > 0 && v < len ? Math.sin((v / len) * Math.PI) : 0; };
      ALL.forEach((o, n) => {
        const l = live[n];
        const near = clamp(Math.hypot(pt.x - X(l.x), pt.y - Y(l.y)) / (u * 1.9));
        l.near += ((pt.on ? 0.74 + 0.26 * near : 1) - l.near) * (1 - Math.exp(-dt * 10));
        let s = l.near;
        if (n < 6) s *= 1 - 0.16 * beat(n * 0.22, 3.4, 0.7) * on(1);
        if (n > 7) s *= 1 - 0.12 * beat((n - 8) * 0.28, 2.6, 0.8) * on(4);
        const hollow = n > 7 ? loop(clamp(f * 1.5 - 0.5)) * (i === 3 ? 1 : 0) : 0;   // the last three are forecast
        const w = l.w * u * s, h = l.h * u * s;
        let color = mix(C.ink, o.color || C.ink, l.c);
        if (n === 10 && on(2) > 0.6 && time % 1 > 0.55) color = 'rgba(0,0,0,0)';
        fill(ctx, color, l.a, l.b, l.k, X(l.x), Y(l.y), w, h);
        if (hollow > 0) { fill(ctx, '#f0f0f0', 'circle', 'circle', 0, X(l.x), Y(l.y), (w - 3) * hollow, (h - 3) * hollow); }
      });

      /* the check walks down the tree, fork by fork, then lands on each leaf */
      if (k > 0.4) {
        const seen = clamp((t - 2.72) / 0.28) * 4;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, u * 0.055); ctx.lineCap = 'square';
        for (let n = 0; n < 4; n += 1) {
          const l = live[6 + n], g = land(clamp(seen - n)) * clamp((k - 0.4) * 4), d = u * 0.2 * (1 + 0.25 * beat(n * 0.3, 2.8, 0.6));
          if (g <= 0) continue;
          ctx.beginPath(); ctx.moveTo(X(l.x) - d, Y(l.y) + d * 0.05); ctx.lineTo(X(l.x) - d * 0.25, Y(l.y) + d * 0.7);
          if (g > 0.4) ctx.lineTo(lerp(X(l.x) - d * 0.25, X(l.x) + d, (g - 0.4) / 0.6), lerp(Y(l.y) + d * 0.7, Y(l.y) - d * 0.7, (g - 0.4) / 0.6));
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
      }
      /* what is known sits on a line; the forecast carries on past it */
      k = land(clamp(t * 2.4 - 8.6)); ctx.lineWidth = 1; ctx.strokeStyle = '#000';
      if (k > 0) { line(0.5, 7.15, 9.5, 7.15, k); dot(0.5, 7.15, k); dot(4.05, 7.15, clamp(k * 2 - 0.8)); if (k > 0.98) dot(9.5, 7.15); }
    },
  };
  return me;
}
