import { C, clamp, fill, land, lerp, loop, mix } from './shapes';

/* A graph with a validator, as a machine that keeps time. On every beat each piece of
   work moves on one place. The validator passes it, or sends it back round to
   the SQL agent, and whatever was behind waits its turn. The tiles are abstract. */
const BEAT = 1.55;
let made = 0;

export default function machine({ onVerdict } = {}) {
  let W = 0, H = 0, P = 90, tall = false, at = {}, beat = 0, list = [], lastY = null, push = 0;
  const make = (slot) => { made += 1; return { id: made, kind: made % 3, slot, from: slot, path: null, form: 0, to: 0, bad: Array(9).fill(0), want: Array(9).fill(0), tries: 0, auto: made % 4 === 2, pop: 0, x: -999, y: -999 }; };
  const isBad = (p) => p.want.some(Boolean);

  const place = () => {
    tall = W < 700;
    if (tall) {
      P = Math.min(W * 0.2, H * 0.105); const x = W * 0.4;
      at = { E: [x, H * 0.3], S: [x, H * 0.53], V: [x, H * 0.76], L: [W * 0.84, H * 0.645] };
      at.in = [x, H * 0.09]; at.out = [x, H + P];
    } else {
      P = Math.min(W * 0.086, H * 0.245); const y = H * 0.37;
      at = { E: [W * 0.29, y], S: [W * 0.54, y], V: [W * 0.79, y], L: [W * 0.665, H * 0.84] };
      at.in = [W * 0.09, y]; at.out = [W + P, y];
    }
  };
  const route = (from, to) => {
    const a = at[from], b = at[to];
    if (to === 'L') return tall ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b];
    if (from === 'L') return tall ? [a, [a[0], b[1]], b] : [a, [b[0], a[1]], b];
    return [a, b];
  };
  const along = (pts, k) => {
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = len.reduce((s, v) => s + v, 0);
    let d = k * all;
    for (let i = 0; i < len.length; i += 1) { if (d <= len[i] || i === len.length - 1) { const f = len[i] ? d / len[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= len[i]; }
    return pts[0];
  };
  const here = (p) => (p.path ? p.path[p.path.length - 1] : at[p.slot]);
  const find = (s) => list.find((p) => p.slot === s);
  const go = (p, to) => { p.path = route(p.slot, to); p.from = p.slot; p.slot = to; p.form = p.to; };

  const step = () => {
    list.forEach((p) => { p.path = null; p.form = p.to; p.from = p.slot; });
    list = list.filter((p) => p.slot !== 'out');
    const v = find('V'), s = find('S'), e = find('E'), back = find('L'), q = find('in');
    if (v) { if (isBad(v)) { v.tries += 1; go(v, 'L'); onVerdict?.(false, v); } else { go(v, 'out'); onVerdict?.(true, v); } }
    if (s) go(s, 'V');
    if (back) go(back, 'S');
    else {
      if (e) go(e, 'S');
      if (q) go(q, 'E');
      list.push(make('in')); list[list.length - 1].fresh = true;
    }
    list.forEach((p) => { p.to = Math.max(p.to, { E: 1, S: 2 }[p.slot] || 0); if (p.slot === 'S') p.work = true; });
  };

  const seed = () => {
    list = ['V', 'S', 'E', 'in'].map(make);
    [2, 2, 1, 0].forEach((f, i) => { list[i].form = list[i].to = f; });
    list.forEach((p) => { p.auto = false; });
    list[1].want[4] = list[1].bad[4] = 1;
    const l = make('L'); l.form = l.to = 2; l.want[2] = l.bad[2] = 1; l.tries = 1; l.auto = false;
    if (me.still) list.push(l);
    beat = 0.7;
  };

  const spoil = (p) => {
    if (!p || p.slot === 'out' || p.slot === 'L' || (p.tries && p.work)) return false;   // about to be mended anyway
    const free = p.want.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (free.length < 5) return false;
    p.want[free[(p.id * 5 + free.length * 3) % free.length]] = 1; p.pop = 1; p.mine = true;
    if (me.still) p.bad = [...p.want];
    return true;
  };
  const over = (x, y) => list.find((p) => Math.abs(p.x - x) < P * 0.75 && Math.abs(p.y - y) < P * 0.75);

  const me = {
    still: false, paused: false, spots: () => ({ ...at, P, tall }),
    size(w, h) { W = w; H = h; place(); if (!list.length) seed(); list.forEach((p) => { if (p.path) p.path = route(p.from, p.slot); }); },
    hot: (x, y) => { const p = over(x, y); return p && p.slot !== 'out' && p.slot !== 'L'; },
    tap: (x, y) => spoil(over(x, y)),
    /* the button breaks whichever piece reaches the validator next */
    breakOne: () => spoil(find('S')) || spoil(find('E')) || spoil(find('in')) || spoil(find('V')),
    frame(ctx, _w, _h, time, dt, pt) {
      const y = window.scrollY, v = lastY === null || !dt ? 0 : Math.abs(y - lastY) / dt; lastY = y;
      push += (Math.min(v / 900, 2) - push) * (1 - Math.exp(-dt * 6));
      if (!me.paused) { beat += (dt / BEAT) * (1 + push); if (beat >= 1) { beat -= 1; step(); } }
      const m = loop(clamp(beat / 0.56)), d = clamp((beat - 0.56) / 0.38);

      /* the line itself */
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
      const poly = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); };
      poly([tall ? [at.in[0], 0] : [0, at.in[1]], at.out]); poly([...route('V', 'L'), ...route('L', 'S')]);

      /* the three stops. Each frame opens as work arrives and closes on it */
      const bad = find('V') && isBad(find('V'));
      ['E', 'S', 'V'].forEach((s) => {
        const busy = list.some((p) => p.slot === s), grip = busy ? Math.sin(Math.PI * clamp((beat - 0.42) / 0.5)) : 0, [cx, cy] = at[s];
        const r = P * (0.86 - 0.1 * grip);
        const hue = s === 'V' ? (bad ? mix(C.white, C.coral, land(clamp(d * 2 - 1))) : '#fff') : '#fff';
        ctx.fillStyle = hue; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.strokeRect(cx - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = '#000'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => ctx.fillRect(cx + a * r - 3, cy + c * r - 3, 6, 6));
      });

      list.forEach((p) => {
        let [x, y0] = p.path ? along(p.path, m) : here(p);
        if (p.fresh) { const k = p.slot === 'in' && !p.path ? m : 1; if (tall) y0 -= (1 - k) * H * 0.2; else x -= (1 - k) * W * 0.16; if (k === 1 && beat > 0.6) p.fresh = false; }
        p.x = x; p.y = y0;
        if (p.work && d > 0.3) {                         // the SQL agent's turn: mend what came back, or now and then slip
          p.work = false;
          if (p.tries) p.want = p.want.map(() => 0); else if (p.auto) { p.auto = false; p.want[(p.id * 7) % 9] = 1; }
        }
        p.pop *= Math.exp(-dt * 6);
        const form = p.path || p.form !== p.to ? lerp(p.form, p.to, loop(d)) : p.to;
        const near = pt.on ? clamp(Math.hypot(pt.x - x, pt.y - y0) / (P * 1.4)) : 1;
        const loose = clamp(1 - form), tight = clamp(form - 1), cell = P / 3, gap = lerp(1.34, 1.12, tight), S = (1 + 0.08 * (1 - near) + 0.12 * p.pop);
        for (let i = 0; i < 9; i += 1) {
          p.bad[i] += (p.want[i] - p.bad[i]) * (1 - Math.exp(-dt * 9));
          const gx = (i % 3) - 1, gy = Math.floor(i / 3) - 1, r1 = Math.sin(i * 12.9 + p.id * 3.1), r2 = Math.sin(i * 7.7 + p.id * 5.3);
          const wob = loose * Math.sin(time * 2 + i * 2) * cell * 0.08;
          const tx = x + (gx * gap + r1 * 0.42 * loose) * cell * S * lerp(1, 0.86, tight), ty = y0 + (gy * gap + r2 * 0.42 * loose) * cell * S * lerp(1, 0.86, tight) + wob;
          const b = p.bad[i], base = lerp(0.62 + 0.2 * r1 * loose, 0.94, tight) * cell * S, z = base * (1 + 0.42 * Math.sin(b * Math.PI * 0.62));
          const shape = ['circle', 'square', 'arch'][p.kind];
          fill(ctx, mix(C.ink, bad && p.slot === 'V' && d > 0.5 ? C.ink : C.coral, b), shape, 'diamond', b, tx, ty, z, z);
          if (b > 0.5) { ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke(); }
        }
      });

      /* the validator reads across the work, once per beat */
      if (find('V') && beat > 0.5 && beat < 0.96) {
        const k = loop(clamp((beat - 0.5) / 0.44)), r = P * 0.86, [cx, cy] = at.V; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath();
        if (tall) { ctx.moveTo(cx - r - 8, cy - r + 2 * r * k); ctx.lineTo(cx + r + 8, cy - r + 2 * r * k); } else { ctx.moveTo(cx - r + 2 * r * k, cy - r - 8); ctx.lineTo(cx - r + 2 * r * k, cy + r + 8); }
        ctx.stroke();
      }
    },
  };
  return me;
}
