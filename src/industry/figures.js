import { C, clamp, fill, land, lerp, loop, mix } from './shapes';

const hush = (pt, x, y, r) => (pt.on ? 0.76 + 0.24 * clamp(Math.hypot(pt.x - x, pt.y - y) / r) : 1);

/* Emerson: each module says what it needs, and the loader wires a new graph. */
export function modules() {
  const KIND = ['circle', 'square', 'arch', 'diamond', 'quarter', 'triangle'];
  // where each module sits (column, row) in four different graphs, and who feeds whom
  const PLAN = [
    { at: [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2]], to: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]] },
    { at: [[0, 0], [0, 2], [1, 1], [2, 1], [3, 1], [2, 2]], to: [[0, 2], [1, 2], [2, 3], [3, 4], [2, 5]] },
    { at: [[1, 0], [0, 1], [1, 1], [1, 2], [2, 1], [3, 1]], to: [[1, 0], [1, 2], [1, 3], [0, 4], [2, 4], [3, 4], [4, 5]] },
    { at: [[0, 1], [3, 1], [1, 1], [2, 0], [2, 2], [3, 0]], to: [[0, 2], [2, 3], [2, 4], [3, 5], [4, 1]] },
  ];
  const HOLD = 3.4;
  return { settles: true, frame(ctx, W, H, time, dt, pt) {
    const u = Math.min(W / 4, H / 3), ox = (W - 4 * u) / 2 + u / 2, oy = (H - 3 * u) / 2 + u / 2;
    const n = Math.floor(time / HOLD), f = (time % HOLD) / HOLD, A = PLAN[n % 4], B = PLAN[(n + 1) % 4];
    const go = (i) => clamp((f - 0.56 - i * 0.03) / 0.26);
    const at = A.at.map((a, i) => { const k = go(i), b = B.at[i]; return [ox + lerp(a[0], b[0], loop(clamp(k * 1.4))) * u, oy + lerp(a[1], b[1], loop(clamp(k * 1.4 - 0.4))) * u]; });
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.beginPath();
    for (let c = 0; c < 4; c += 1) { ctx.moveTo(ox + c * u, 0); ctx.lineTo(ox + c * u, H); } for (let r = 0; r < 3; r += 1) { ctx.moveTo(0, oy + r * u); ctx.lineTo(W, oy + r * u); } ctx.stroke();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    const wires = land(clamp(f / 0.16)) * (1 - land(clamp((f - 0.46) / 0.1)));
    if (wires > 0) A.to.forEach(([a, b]) => {
      const p = at[a], q = at[b], len = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), d = len * wires, mx = Math.abs(q[0] - p[0]);
      const point = (v) => (v < mx ? [p[0] + Math.sign(q[0] - p[0]) * v, p[1]] : [q[0], p[1] + Math.sign(q[1] - p[1]) * (v - mx)]);
      ctx.beginPath(); ctx.moveTo(...p); if (d > mx) ctx.lineTo(q[0], p[1]); ctx.lineTo(...point(d)); ctx.stroke();
      const s = point(len * clamp((f - 0.14) / 0.3)); if (f > 0.14 && f < 0.44) { ctx.fillStyle = '#000'; ctx.fillRect(s[0] - 5, s[1] - 5, 10, 10); }
    });
    at.forEach(([x, y], i) => {
      const s = u * 0.52 * hush(pt, x, y, u) * (1 + 0.1 * Math.sin(Math.PI * clamp((f - 0.02 - i * 0.03) / 0.14)));
      fill(ctx, '#fff', 'square', 'square', 0, x, y, s * 1.34, s * 1.34); ctx.lineWidth = 1; ctx.stroke();
      fill(ctx, '#000', KIND[i], KIND[i], 0, x, y, s * 0.82, s * 0.82);
    });
  } };
}

/* SimpleSight: every tenant's blocks move freely, and never leave their room. */
export function tenants() {
  const SHAPE = ['circle', 'square', 'diamond', 'triangle'], all = [];
  let R = 20, w0 = 0;
  const wall = (time) => [0.5 + 0.09 * Math.sin(time * 0.5), 0.5 + 0.08 * Math.sin(time * 0.37 + 1), 0.5 + 0.08 * Math.sin(time * 0.43 + 4)];
  return {
    settles: true,
    size(w, h) {
      R = Math.min(w, h) * 0.052;
      if (!all.length) for (let r = 0; r < 4; r += 1) for (let i = 0; i < 6; i += 1) { const a = i * 2.4 + r; all.push({ r, fx: 0.2 + 0.6 * ((i * 0.37 + r * 0.21) % 1), fy: 0.2 + 0.6 * ((i * 0.61 + r * 0.43) % 1), vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, x: null }); }
      else if (w0) all.forEach((o) => { o.x *= w / w0; });
      w0 = w;
    },
    frame(ctx, W, H, time, dt, pt) {
      const [y0, xa, xb] = wall(time), pad = 1, my = H * y0, mx = [W * xa, W * xb];
      const room = (r) => (r < 2 ? [r ? mx[0] : pad, pad, r ? W - pad : mx[0], my] : [r === 3 ? mx[1] : pad, my, r === 3 ? W - pad : mx[1], H - pad]);
      ctx.fillStyle = '#fff'; const q = room(pt.on ? [0, 1, 2, 3].find((r) => { const b = room(r); return pt.x > b[0] && pt.x < b[2] && pt.y > b[1] && pt.y < b[3]; }) ?? 9 : 9);
      if (pt.on) ctx.fillRect(q[0], q[1], q[2] - q[0], q[3] - q[1]);
      ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
      ctx.beginPath(); ctx.moveTo(0, my); ctx.lineTo(W, my); ctx.moveTo(mx[0], 0); ctx.lineTo(mx[0], my); ctx.moveTo(mx[1], my); ctx.lineTo(mx[1], H); ctx.stroke();
      ctx.fillStyle = '#000'; [[mx[0], my], [mx[1], my]].forEach(([x, y]) => ctx.fillRect(x - 5, y - 5, 10, 10));
      all.forEach((o) => {
        const b = room(o.r), m = R + 3;
        if (o.x === null) { o.x = lerp(b[0] + m, b[2] - m, o.fx); o.y = lerp(b[1] + m, b[3] - m, o.fy); }
        const dx = o.x - pt.x, dy = o.y - pt.y, d = Math.hypot(dx, dy) || 1;
        if (pt.on && d < R * 5) { const k = (1 - d / (R * 5)) * 1900 * dt; o.vx += (dx / d) * k; o.vy += (dy / d) * k; }
        const v = Math.hypot(o.vx, o.vy) || 1, want = 62, pull = 1 - Math.exp(-dt * 1.4); const s = lerp(v, want, pull) / v; o.vx *= s; o.vy *= s;
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.x < b[0] + m) { o.x = b[0] + m; o.vx = Math.abs(o.vx); } if (o.x > b[2] - m) { o.x = b[2] - m; o.vx = -Math.abs(o.vx); }
        if (o.y < b[1] + m) { o.y = b[1] + m; o.vy = Math.abs(o.vy); } if (o.y > b[3] - m) { o.y = b[3] - m; o.vy = -Math.abs(o.vy); }
      });
      all.forEach((o, i) => all.forEach((p, j) => { if (j <= i || p.r !== o.r) return; const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, over = R * 2.1 - d; if (over > 0) { const nx = dx / d, ny = dy / d; o.x -= nx * over / 2; o.y -= ny * over / 2; p.x += nx * over / 2; p.y += ny * over / 2; const k = (p.vx - o.vx) * nx + (p.vy - o.vy) * ny; if (k < 0) { o.vx += k * nx; o.vy += k * ny; p.vx -= k * nx; p.vy -= k * ny; } } }));
      all.forEach((o) => fill(ctx, '#000', SHAPE[o.r], SHAPE[o.r], 0, o.x, o.y, R * 2, R * 2));
    },
  };
}

/* TCS: LoRA as it is. The big grid stays frozen; one thin column and one thin row
   learn, and what they add to each cell is their product. */
export function adapter() {
  const M = 8, noise = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
  const goal = (i, n) => (0.3 + 0.7 * noise(i, n));
  const bumpA = Array(M).fill(0), bumpB = Array(M).fill(0), LOOP = 7;
  return { settles: true, frame(ctx, W, H, time, dt, pt) {
    const c = Math.min(W / (M + 1.7), H / (M + 1.7)), ox = (W - c * (M + 1.7)) / 2, oy = (H - c * (M + 1.7)) / 2, mx = ox + 1.7 * c, my = oy + 1.7 * c;
    const n = Math.floor(time / LOOP), f = (time % LOOP) / LOOP, learn = (i, s) => {
      const from = n ? goal(i + s, n - 1) : 0.15, k = loop(clamp((f - noise(i, n + s) * 0.2) / 0.5));
      return clamp(lerp(from, goal(i + s, n), k) + (1 - Math.abs(2 * clamp(f / 0.7) - 1)) * 0.22 * Math.sin(time * 9 + i * 2.3 + s));
    };
    const a = [], b = [];
    for (let i = 0; i < M; i += 1) {
      const ha = pt.on && pt.y > my + i * c && pt.y < my + (i + 1) * c, hb = pt.on && pt.x > mx + i * c && pt.x < mx + (i + 1) * c, e = 1 - Math.exp(-dt * 9);
      bumpA[i] += (+ha - bumpA[i]) * e; bumpB[i] += (+hb - bumpB[i]) * e;
      a[i] = lerp(learn(i, 0), 1, bumpA[i]); b[i] = lerp(learn(i, 50), 1, bumpB[i]);
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(mx, my, M * c, M * c); ctx.fillRect(ox, my, c, M * c); ctx.fillRect(mx, oy, M * c, c);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < M; i += 1) { ctx.moveTo(mx + i * c, my); ctx.lineTo(mx + i * c, my + M * c); ctx.moveTo(mx, my + i * c); ctx.lineTo(mx + M * c, my + i * c); ctx.moveTo(ox, my + i * c); ctx.lineTo(ox + c, my + i * c); ctx.moveTo(mx + i * c, oy); ctx.lineTo(mx + i * c, oy + c); }
    ctx.stroke(); ctx.strokeStyle = '#000'; ctx.strokeRect(mx, my, M * c, M * c); ctx.strokeRect(ox, my, c, M * c); ctx.strokeRect(mx, oy, M * c, c);
    for (let i = 0; i < M; i += 1) {
      fill(ctx, '#000', 'square', 'square', 0, ox + c / 2, my + (i + 0.5) * c, c * 0.82 * a[i], c * 0.82 * a[i]);
      fill(ctx, '#000', 'square', 'square', 0, mx + (i + 0.5) * c, oy + c / 2, c * 0.82 * b[i], c * 0.82 * b[i]);
      for (let j = 0; j < M; j += 1) { const v = a[i] * b[j]; fill(ctx, mix(C.coral, C.ink, clamp(v * 2.4 - 0.2)), 'circle', 'circle', 0, mx + (j + 0.5) * c, my + (i + 0.5) * c, c * 0.88 * Math.sqrt(v), c * 0.88 * Math.sqrt(v)); }
    }
  } };
}
