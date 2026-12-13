/* The pixel system: a drifting noise field quantised to 22px cells and
   dithered into five tones (white, white/light checker, light,
   light/blue checker, blue). One engine draws the hero sky, the seams,
   the clock disc and the page-transition flood. */

export const CELL = 22;
export const TONES = { white: '#ffffff', light: '#77ccff', blue: '#00aaff' };

/* ---- noise ---- */
const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const smooth = (t) => t * t * (3 - 2 * t);
const vnoise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = smooth(x - xi), yf = smooth(y - yi);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
};
export const fbm = (x, y, s = 1) => (vnoise(x, y, s) * 0.6 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.12);
export { hash };

/* Checker patterns at device resolution: one CSS pixel per square. */
const patternCache = new Map();
export function checker(ctx, a, b, dpr) {
  const key = `${a}${b}${dpr}`;
  if (patternCache.has(key)) return patternCache.get(key);
  const p = Math.max(1, Math.round(dpr));
  const c = document.createElement('canvas');
  c.width = c.height = p * 2;
  const x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, p * 2, p * 2);
  x.fillStyle = b; x.fillRect(p, 0, p, p); x.fillRect(0, p, p, p);
  const pat = ctx.createPattern(c, 'repeat');
  patternCache.set(key, pat);
  return pat;
}

/* The five fills, lightest first. `palette` can be inverted for blue rooms. */
export function fills(ctx, dpr, pal) {
  // no palette = the site's blues on the current page colour (white, or night in dark mode)
  const [w0, l, b] = pal || [TONES.white, TONES.light, TONES.blue];
  const w = w0 === '#ffffff' && document.documentElement.dataset.theme === 'dark' ? '#0b0c0e' : w0;
  return [w, checker(ctx, w, l, dpr), l, checker(ctx, l, b, dpr), b];
}

/* A canvas that tracks its element's size at device resolution. */
export function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { dpr, w: r.width, h: r.height };
}

/* ---- Sky: the hero cloud field ----
   opts.mask(cx, cy, cols, rows) -> 0..1 multiplier (0 forces white)
   opts.bloom: start with seeds and grow (the loader)
   opts.speed: drift in noise units per second */

/* Cursor reaction for the pixel fields: the cursor parts the sky around it
   (a clear core with a raised ring), and leaves a short wake that closes
   back up over ~0.8s. bump(x, y) is in canvas CSS px; add it to the field. */
export function createPointer(canvas, { core = 74, ring = 104, life = 800 } = {}) {
  const trail = [];
  let rect = canvas.getBoundingClientRect(), last = 0;
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - last < 24) return;
    last = now;
    rect = canvas.getBoundingClientRect();
    trail.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t: now });
    if (trail.length > 28) trail.shift();
  };
  addEventListener('pointermove', onMove, { passive: true });
  const g = (d, r) => Math.exp(-(d * d) / (r * r));
  return {
    active(now) { while (trail.length && now - trail[0].t > life) trail.shift(); return trail.length > 0; },
    bump(x, y, now) {
      let v = 0;
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i], age = (now - p.t) / life;
        if (age >= 1) continue;
        const a = (1 - age) * (1 - age) * (i === trail.length - 1 ? 1 : 0.55);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d > ring * 2) continue;
        v += a * (0.55 * g(Math.abs(d - ring), 26) - 1.3 * g(d, core));
      }
      return Math.max(-1.4, Math.min(0.6, v));
    },
    destroy() { removeEventListener('pointermove', onMove); },
  };
}

export function createSky(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  const cell = opts.cell || CELL;
  const scale = opts.scale || 0.085;
  const speed = opts.speed ?? 0.06;
  const seed = opts.seed ?? 3;
  let size = fitCanvas(canvas);
  let F = fills(ctx, size.dpr, opts.palette);
  let raf = 0, t0 = performance.now(), visible = true, bloomStart = opts.bloom ? null : -1;
  let seeds = [];
  let level = opts.level ?? 1; // global coverage, tweenable
  let lastLevel = level;
  const ptr = opts.hover === false ? null : createPointer(canvas);

  const resize = () => { size = fitCanvas(canvas); F = fills(ctx, size.dpr, opts.palette); };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  window.addEventListener('themechange', resize);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
  io.observe(canvas);

  let lastDraw = 0;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    // clouds move a cell at a time, so 30 redraws a second look identical; the cursor gets full rate
    if (now - lastDraw < 31 && !(ptr && ptr.active(now)) && bloomStart !== null && level === lastLevel) { raf = requestAnimationFrame(frame); return; }
    lastDraw = now; lastLevel = level;
    const t = (now - t0) / 1000;
    const { dpr, w, h } = size;
    const cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1;
    const cpx = cell * dpr;
    ctx.fillStyle = F[0];
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bloom: cells appear outward from a few seeds over ~0.85s.
    let grow = 1;
    if (bloomStart !== -1) {
      if (bloomStart === null) {
        bloomStart = now;
        seeds = Array.from({ length: 7 }, (_, i) => [hash(i, 1, seed) * cols, hash(i, 2, seed) * rows * 0.8]);
      }
      grow = Math.min(1, (now - bloomStart) / (opts.bloomMs || 1100));
      if (grow >= 1) bloomStart = -1;
    }
    const reach = grow * Math.hypot(cols, rows) * 0.75;
    const hot = ptr && ptr.active(now);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let v = fbm(x * scale + t * speed, y * scale * 1.25 - t * speed * 0.35, seed);
        v = (v - 0.3) / 0.55; // spread to ~0..1
        if (opts.mask) v *= opts.mask(x, y, cols, rows);
        v *= level;
        if (hot) v += ptr.bump((x + 0.5) * cell, (y + 0.5) * cell, now);
        if (grow < 1) {
          let d = Infinity;
          for (const [sx, sy] of seeds) d = Math.min(d, Math.hypot(x - sx, y - sy));
          const j = hash(x, y, 9) * 4;
          if (d + j > reach) continue;
        }
        const k = Math.max(0, Math.min(4, Math.floor(v * 5)));
        if (!k) continue;
        ctx.fillStyle = F[k];
        ctx.fillRect(Math.round(x * cpx), Math.round(y * cpx), Math.ceil(cpx), Math.ceil(cpx));
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    set level(v) { level = v; },
    get level() { return level; },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ptr?.destroy(); window.removeEventListener('themechange', resize); },
  };
}

/* ---- Flood: the page-transition overlay ----
   cover(): cells step from white checker to solid blue, bottom first.
   reveal(): they step back down and vanish, top first. */
export function createFlood(canvas) {
  const ctx = canvas.getContext('2d');
  let size = fitCanvas(canvas);
  let pal; // the palette of the page being entered; undefined = the site's blues
  let F = fills(ctx, size.dpr);
  const onResize = () => { size = fitCanvas(canvas); F = fills(ctx, size.dpr, pal); };
  window.addEventListener('resize', onResize);

  const draw = (p, dir) => {
    const { dpr, w, h } = size;
    const cols = Math.ceil(w / CELL) + 1, rows = Math.ceil(h / CELL) + 1;
    const cpx = CELL * dpr;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < rows; y++) {
      const row = dir > 0 ? 1 - y / rows : y / rows;
      for (let x = 0; x < cols; x++) {
        const delay = row * 0.55 + hash(x, y, 4) * 0.35;
        const local = Math.max(0, Math.min(1, (p * 1.9 - delay) / 0.45));
        const k = dir > 0 ? Math.round(local * 5) : Math.round((1 - local) * 5);
        if (k <= 0) continue;
        ctx.fillStyle = F[Math.min(4, k)];
        if (k > 4) ctx.fillStyle = F[4];
        ctx.fillRect(Math.round(x * cpx), Math.round(y * cpx), Math.ceil(cpx), Math.ceil(cpx));
      }
    }
  };
  const run = (dir, ms) => new Promise((res) => {
    const s = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - s) / ms);
      draw(p, dir);
      if (p < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  return {
    cover: (ms = 620, palette) => { pal = palette; onResize(); return run(1, ms); },
    reveal: (ms = 620) => run(-1, ms),
    destroy: () => window.removeEventListener('resize', onResize),
  };
}

/* ---- Seam: a ragged pixel edge between a light and a blue section ---- */
export function drawSeam(canvas, { flip = false, rows = 5, seed = 2 } = {}) {
  const ctx = canvas.getContext('2d');
  const { dpr, w } = fitCanvas(canvas);
  const F = fills(ctx, dpr);
  const cols = Math.ceil(w / CELL) + 1, cpx = CELL * dpr;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let x = 0; x < cols; x++) {
    const height = 1 + fbm(x * 0.22, 0.5, seed) * (rows - 1) + hash(x, 0, seed) * 1.2;
    for (let r = 0; r < rows; r++) {
      const fromEdge = rows - r; // distance from the blue side
      if (fromEdge > height) continue;
      const k = Math.max(1, Math.min(4, Math.round(4 - ((fromEdge - 1) / Math.max(1, height - 1)) * 3)));
      ctx.fillStyle = F[k];
      const yy = flip ? (rows - 1 - r) : r;
      ctx.fillRect(Math.round(x * cpx), Math.round(yy * cpx), Math.ceil(cpx), Math.ceil(cpx));
    }
  }
}

/* ---- Hero sky (andreas.vision's opening sequence) ----
   state(): { p1, p2, square: {x,y,w}, slot: {x,y,w} } read each frame.
   p1 0..1: the full sky dissolves cell by cell while a square miniature
            of it fills in from its edges.
   p2 0..1: the square flies into the headline's slot, shrinking its cells. */
export function createHeroSky(canvas, state, { seed = 3, speed = 0.05, bloomMs = 1000 } = {}) {
  const ctx = canvas.getContext('2d');
  let size = fitCanvas(canvas);
  let F = fills(ctx, size.dpr);
  const refit = () => { size = fitCanvas(canvas); F = fills(ctx, size.dpr); };
  const ro = new ResizeObserver(refit);
  window.addEventListener('themechange', refit);
  ro.observe(canvas);
  let raf = 0, visible = true, t0 = performance.now(), bloom0 = null;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
  io.observe(canvas);
  const ease = (t) => 1 - (1 - t) ** 3;
  const io3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  // The field, in normalised coordinates (u, v in 0..1 of the viewport).
  const field = (u, v, t, cols, rows) => {
    const x = u * cols, y = v * rows;
    let f = fbm(x * 0.065 + t * speed, y * 0.08 - t * speed * 0.3, seed);
    // denser toward the edges and the top right, like the reference
    const ex = Math.abs(u - 0.5) * 2, ey = Math.abs(v - 0.46) * 2;
    const edge = Math.max(ex * 0.9, ey);
    f = (f - 0.42) / 0.36 + edge * 0.55 + Math.max(0, u - 0.55) * Math.max(0, 0.45 - v) * 2.2;
    // the white hole behind the headline
    const hx = (u - 0.5) / 0.4, hy = (v - 0.47) / 0.34;
    const hole = Math.sqrt(hx * hx + hy * hy);
    f *= Math.min(1, Math.max(0, (hole - 0.82) * 2.6));
    return f;
  };
  const tone = (f) => Math.max(0, Math.min(4, Math.floor(f * 5)));
  const ptr = createPointer(canvas, { core: 90, ring: 124 });

  function frame(now) {
    raf = 0;
    if (!visible) return;
    if (bloom0 === null) bloom0 = now;
    const t = (now - t0) / 1000;
    const { dpr, w, h } = size;
    const s = state();
    const p1 = s.p1, p2 = s.p2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cols = Math.ceil(w / CELL) + 1, rows = Math.ceil(h / CELL) + 1;
    const cpx = CELL * dpr;
    const grow = Math.min(1, (now - bloom0) / bloomMs);
    const reach = ease(grow) * 1.25;

    // 1) the full sky, dissolving
    const hot = ptr.active(now) && p1 < 0.6;
    if (p1 < 1) {
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const r = hash(x, y, 31);
        if (r < p1 * 1.08) continue;
        if (grow < 1 && Math.hypot(x / cols - 0.82, y / rows - 0.1) + hash(x, y, 2) * 0.25 > reach) continue;
        let f = field(x / cols, y / rows, t, cols, rows);
        if (hot) f += ptr.bump((x + 0.5) * CELL, (y + 0.5) * CELL, now) * (f > 0.02 ? 1 : 0.6);
        const k = tone(f);
        if (!k) continue;
        ctx.fillStyle = F[k];
        ctx.fillRect(Math.round(x * cpx), Math.round(y * cpx), Math.ceil(cpx), Math.ceil(cpx));
      }
    }

    // 2) the square miniature, filling from its edges, then flying to the slot
    if (p1 > 0 && s.square) {
      const N = 14;
      const q = io3(p2);
      const sq = s.square, sl = s.slot || sq;
      const side = sq.w + (sl.w - sq.w) * q;
      const ox = sq.x + (sl.x - sq.x) * q, oy = sq.y + (sl.y - sq.y) * q;
      const c = side / N;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const d = Math.min(i, j, N - 1 - i, N - 1 - j) / (N / 2);
        if (hash(i, j, 77) > p1 * 1.9 - d * 0.9) continue;
        // sample the same sky, shrunk to the square (hole included)
        const k = Math.max(1, tone(field((i + 0.5) / N, (j + 0.5) / N, t, cols, rows)));
        const kk = field((i + 0.5) / N, (j + 0.5) / N, t, cols, rows) <= 0.02 ? 0 : k;
        ctx.fillStyle = kk ? F[kk] : '#fff';
        const X = (ox + i * c) * dpr, Y = (oy + j * c) * dpr;
        ctx.fillRect(Math.round(X), Math.round(Y), Math.ceil(c * dpr), Math.ceil(c * dpr));
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ptr.destroy(); window.removeEventListener('themechange', refit); } };
}
