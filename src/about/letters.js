/* "big agent energy" as elastic type. Every letter is a spring that can grow
   taller than the font ever drew it. The scroll squeezes the whole word from
   below, the pointer decides which letters stand up straight, and a slow wave
   runs through them when nobody is touching anything. */
import { GLYPHS } from './glyphs';

const DESC = 0.215, X = 0.51, ASC = 0.736;        // em
const TRACK = -26, SPACE = 170;                    // 1/1000 em
const tall = (w) => (/[bdfhiklt]/.test(w) ? ASC : X);

export function createLetters(canvas, words, small) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, rows = [], all = [], ground = 0, top = 0, floor = 0;
  let mx = -1e4, my = -1e4, near = 0, over = false, born = 0, smallY = null, smallV = 0;

  const row = (text, width) => {
    let x = 0; const ls = [];
    for (const c of text) {
      if (c === ' ') { x += SPACE; continue; }
      const g = GLYPHS[c];
      ls.push({ c, g, x, L: 0, v: 0 });
      x += g.w + TRACK;
    }
    const xs = (l) => l.g.p.flatMap((q) => (q[0] === 'Q' ? [q[4]] : q[0] === 'Z' ? [] : [q[1]]));      // trim the side bearings
    const first = Math.min(...xs(ls[0])), z = ls[ls.length - 1], end = z.x + Math.max(...xs(z));
    const size = (width * 1000) / (end - first);
    ls.forEach((l) => { l.px = ((l.x - first) * size) / 1000; l.mid = l.px + (l.g.w * size) / 2000; });
    return { text, size, ls, asc: tall(text) * size };
  };

  /* pad: side margin. top: highest point the small line may reach. floor: where the letters stand. */
  function size({ w, h, pad, top: t, stacked }) {
    W = w; H = h; top = t; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const before = all.map((l) => l.e || 0);
    rows = (stacked ? words : [words.join(' ')]).map((x) => row(x, W - pad * 2));
    all = rows.flatMap((r) => r.ls);
    all.forEach((l, i) => { l.x0 = pad + l.px; l.i = i; l.e = before[i] || 0; });
    rows.forEach((r) => { r.pad = pad; });
  }

  /* How much taller than the font each row can be, given the room between top and floor. */
  function room() {
    const gap = rows.length > 1 ? 10 : 0;
    const need = rows.reduce((s, r) => s + r.asc, 0) + rows.slice(0, -1).reduce((s, r) => s + r.size * DESC, 0) + gap * (rows.length - 1);
    const spare = Math.max(0, ground - top - need), sum = rows.reduce((s, r) => s + Math.sqrt(r.size), 0);
    let y = ground;
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i];
      r.y = y; r.spare = (spare * Math.sqrt(r.size)) / sum;
      y -= r.asc + r.spare + gap + (i ? rows[i - 1].size * DESC : 0);
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000';
    ctx.beginPath();
    for (const r of rows) {
      const s = r.size / 1000;
      for (const l of r.ls) {
        const ox = l.x0, oy = r.y - l.up, L = Math.max(-0.12 * r.size, l.e * r.spare);
        for (const q of l.g.p) {
          const c = q[0];
          if (c === 'M') ctx.moveTo(ox + q[1] * s, oy - q[2] * s - q[3] * L);
          else if (c === 'L') ctx.lineTo(ox + q[1] * s, oy - q[2] * s - q[3] * L);
          else if (c === 'Q') ctx.quadraticCurveTo(ox + q[1] * s, oy - q[2] * s - q[3] * L, ox + q[4] * s, oy - q[5] * s - q[6] * L);
          else ctx.closePath();
        }
      }
    }
    ctx.fill('nonzero');
  }

  /* the short line stands on the letters under it, and rides them */
  function ride(dt, still) {
    const r = rows[0], w = small.offsetWidth, x0 = r.pad;
    let hi = 0;
    for (const l of r.ls) {
      if (l.x0 > x0 + w || l.x0 + (l.g.w * r.size) / 1000 < x0) continue;
      hi = Math.max(hi, (tall(l.c) * r.size) + Math.max(0, l.e * r.spare) + l.up);
    }
    const y = r.y - hi;
    if (smallY === null || still) { smallY = y; smallV = 0; }
    // thrown up by a jump, it falls back under its own weight
    smallV += 2600 * dt; smallY += smallV * dt;
    if (smallY < top) { smallY = top; smallV = Math.max(0, smallV); }          // never into the nav
    if (smallY > y) { smallV = Math.min(0, (y - (smallY - smallV * dt)) / Math.max(dt, 0.008)) * 0.55; smallY = y; }
    small.style.transform = `translate3d(${x0}px,${smallY}px,0) translateY(-100%)`;
  }

  function frame(now, dt, still) {
    ground = floor; room();
    if (still) { all.forEach((l) => { l.e = 1; l.up = 0; }); ride(0, true); draw(); return; }
    near += ((over ? 1 : 0) - near) * Math.min(1, dt * 6);
    const age = born ? now - born : -1;
    const steps = Math.max(1, Math.ceil(dt / 0.0084)), h = dt / steps;
    for (const r of rows) for (const l of r.ls) {
      const x = l.x0 + (l.g.w * r.size) / 2000;
      let goal = 0;
      if (age > l.i * 0.045) {
        const wave = 0.5 + 0.5 * Math.sin(now * 1.15 - l.i * 0.62);
        const idle = 1 - 0.24 * wave * wave;
        const d = Math.hypot(x - mx, rows.length > 1 ? (r.y - r.asc - my) * 0.7 : 0) / (W * (rows.length > 1 ? 0.34 : 0.13));
        goal = idle + near * (0.5 + 0.5 * Math.exp(-d * d) - idle);
      }
      for (let k = 0; k < steps; k++) {
        l.v += ((goal - l.e) * 150 - l.v * 13) * h; l.e += l.v * h;
        l.uv = (l.uv || 0) - 2400 * h; l.up = (l.up || 0) + l.uv * h;
        if (l.up < 0) { l.up = 0; l.uv = l.uv < -90 ? -l.uv * 0.32 : 0; }
      }
      if (l.e > 1.06) { l.e = 1.06; l.v *= 0.4; }
    }
    ride(dt); draw();
  }

  return {
    size, frame,
    drop: () => rows[rows.length - 1].size * DESC,
    setFloor(y) { floor = y; },
    point(x, y) { mx = x; my = y; over = true; },
    leave() { over = false; },
    start(now) { if (!born) born = now; },
    /* a press sends a jolt out from that point */
    hit(x, y, boost = 1) {
      for (const r of rows) for (const l of r.ls) {
        const d = Math.hypot(l.x0 + (l.g.w * r.size) / 2000 - x, rows.length > 1 ? r.y - y : 0) / W;
        const f = Math.exp(-d * d * 26) * boost;
        setTimeout(() => { l.v -= 7 * f; setTimeout(() => { l.v += 13 * f; l.uv = (l.uv || 0) + 520 * f; }, 90); }, d * 420);
      }
    },
  };
}
