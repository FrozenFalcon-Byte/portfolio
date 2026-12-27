/* The endless picker. One spring moves everything; `r` says how far we are into
   browsing: 0 is one poster filling the panel, 1 is a strip of posters. */
import { gsap, reduced } from '../lib/motion';
import { clamp, lerp, smooth, mod } from './util';
import { WORKS, fitWin } from './works';

const TICKS = 15;

export function createPicker({ panel, boxes, arts, wins, band, left, right, ticks, n, at, onIndex, onRest }) {
  const m = { r: 0, open: 0, grow: 1, stack: 0, part: 0, fan: 0 };
  let W = 0, H = 0, k = 1, S = 184, k1 = 1, row = 32, fits = [], pos = at, target = at, vel = 0, w = 7, index = at;
  let touched = 0, gliding = false, live = false, moving = false, back = null, deal = null, pending = null, dirty = true;

  const size = () => {
    W = panel.clientWidth; H = panel.clientHeight;
    const tall = W < 520;
    S = tall ? 146 : clamp(H * 0.23, 150, 224);          // the strip the names live in
    panel.style.setProperty('--S', `${S}px`);
    k = clamp(Math.min((W - 56) / 576, H / 884), 0.3, 1);
    k1 = clamp(Math.min((W - 56) / 576, (H - S) / 930), 0.3, 1);
    row = tall ? 42 : 32;
    fits = WORKS.map((p) => { const up = fitWin(p.look, W, H, H * 0.1), low = fitWin(p.look, W, H, S); return { y: low.top - up.top, s: low.w / up.w }; });
    dirty = true;
  };
  const dist = (i) => mod(i - pos + n / 2, n) - n / 2;

  /* Every poster's rectangle, as a column centred on the current position. */
  const layout = () => {
    const k2 = lerp(k, k1, m.part), tw = 160 * k2, thh = 178 * k2, sw = lerp(W, 576 * k2, m.r), sh = lerp(H, 641 * k2, m.r);
    const list = boxes.map((_, i) => ({ i, d: dist(i) })).sort((a, b) => a.d - b.d);
    let y = 0;
    list.forEach((o, j) => {
      const near = smooth(clamp(1 - Math.abs(o.d))) * m.grow;
      o.near = near; o.w = lerp(tw, sw, near); o.h = lerp(thh, sh, near);
      if (j) { const p = list[j - 1]; y += p.h / 2 + o.h / 2 + lerp(40, 60, Math.max(clamp(1 - Math.abs(o.d)), clamp(1 - Math.abs(p.d)))) * k2; }
      o.y = y;
    });
    // the point between the two nearest posters sits at the middle of the panel
    let mid = 0;
    for (let j = 0; j < list.length; j++) { const o = list[j], q = list[j + 1]; if (o.d <= 0 && (!q || q.d > 0)) { mid = q ? lerp(o.y, q.y, -o.d / (q.d - o.d)) : o.y; break; } }
    const drop = (S / 2) * m.r * m.part;   // the strip of posters runs below the names
    list.forEach((o) => { o.y += drop - mid; o.x = 0; });
    return list;
  };

  const place = () => {
    for (const o of layout()) {
      let { x, y, w: bw, h: bh } = o;
      let z = 1, seen = true;   // posters off screen stay drawn, so none stalls on its way in
      if (deal && m.stack > 0) {
        const c = deal[o.i];
        // the nearest cards leave the pile first
        const e = m.stack >= 1 ? 0 : 1 - (1 - clamp(((1 - m.stack) * 1.24 - Math.abs(o.d) * 0.036) / 1)) ** 2;
        x = lerp(c.x * k, x, e); y = lerp(c.y * k, y, e); bw = lerp(160 * k * c.s, bw, e); bh = lerp(178 * k * c.s, bh, e);
        z = c.z; seen = c.z > 0;
      }
      const el = boxes[o.i], c = Math.max(bw / W, bh / H);
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(bw / W).toFixed(5)},${(bh / H).toFixed(5)})`;
      arts[o.i].style.transform = `scale(${((c * W) / bw).toFixed(5)},${((c * H) / bh).toFixed(5)})`;
      // at rest the whole screenshot stands lower, clear of the names
      const e = m.part * o.near * (1 - m.r), f = fits[o.i];
      wins[o.i].style.transform = e > 0.0005 ? `translate3d(0,${(f.y * e).toFixed(2)}px,0) scale(${lerp(1, f.s, e).toFixed(5)})` : 'none';
      el.style.zIndex = z; el.style.opacity = seen ? 1 : 0;
    }
  };
  const words = () => {
    // on the move, posters pass behind a clear strip, so a name never lands on a picture
    const off0 = Math.abs(pos - Math.round(pos));
    band.style.opacity = (m.part * Math.max(smooth(clamp(m.r / 0.3)), smooth(clamp(off0 / 0.03)))).toFixed(3);
    for (let i = 0; i < n; i++) {
      const d = dist(i), a = Math.abs(d), near = clamp(a), sc = lerp(1, 0.75, near), op = a <= 1 ? lerp(1, 0.6, a) : 0.6 * clamp(2 - a);
      const t = `translate3d(0,${(d * row).toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      for (const el of [left[i], right[i]]) { el.style.transform = t; el.style.opacity = op.toFixed(3); }
    }
    const off = mod(pos * 30, 10);
    for (let j = 0; j < TICKS; j++) {
      const y = (j - (TICKS - 1) / 2) * 10 - off, g = Math.abs(y);
      const wd = g < 10 ? lerp(36, 20, g / 10) : lerp(20, 16, clamp((g - 10) / 10)), fade = clamp((46 - g) / 6) * lerp(1, 0.42, clamp(g / 10));
      const inn = clamp((m.fan * 1.6 - g / 76) / 0.6);
      ticks[j].style.transform = `translate3d(0,${(y - 14 * (1 - inn)).toFixed(2)}px,0) scaleX(${(wd / 36).toFixed(4)})`;
      ticks[j].style.opacity = (fade * inn).toFixed(3);
    }
  };

  const browse = () => {
    back?.kill(); back = null;
    if (moving) return;
    moving = true; onRest(false);
    gsap.killTweensOf(m, 'r');
    if (reduced()) return;
    gsap.to(m, { r: 1, duration: 0.8, ease: 'power3.out' });
  };
  const settle = (wait = 0.16, time = 0.8) => {
    if (back) return;
    const done = () => { moving = false; back = null; onRest(true); if (pending) { const f = pending; pending = null; f(); } };
    if (reduced()) { m.r = 0; done(); return; }
    back = gsap.delayedCall(wait, () => { gsap.killTweensOf(m, 'r'); back = gsap.to(m, { r: 0, duration: time, ease: 'power3.inOut', onComplete: done }); });
  };

  let last = performance.now();
  const frame = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!W) return;
    if (gliding && now - touched > 140) { gliding = false; w = 7; target = Math.round(target); }
    const gap = target - pos, busy = Math.abs(gap) > 0.0004 || Math.abs(vel) > 0.002;
    if (busy) {
      if (reduced()) { pos = target; vel = 0; } else {
        for (let i = 0; i < 2; i++) { vel += (w * w * (target - pos) - 2 * w * vel) * (dt / 2); pos += vel * (dt / 2); }
      }
      dirty = true;
      if (live) browse();
    } else if (gap || vel) { pos = target; vel = 0; dirty = true; }
    if (moving && live && !back && !gliding && Math.abs(target - pos) < 0.004 && Math.abs(vel) < 0.02) settle();
    const i = mod(Math.round(pos), n);
    if (i !== index) { onIndex(i, Math.sign(target - pos) || 1); index = i; }
    if (dirty || gsap.isTweening(m) || deal) { place(); words(); dirty = false; }
  };

  const api = {
    m, size, frame,
    get index() { return mod(Math.round(target), n); },
    get still() { return !moving && !gliding && Math.abs(target - pos) < 0.01; },
    set live(v) { live = v; },
    touch() { dirty = true; },
    step(d) { gliding = false; w = 7; target = Math.round(target) + d; touched = performance.now(); },
    follow(d) { gliding = true; w = 16; target += d; touched = performance.now(); if (live) browse(); },
    release(v) { gliding = false; w = 7; target = Math.round(target + v); },
    to(i) { const d = mod(i - target + n / 2, n) - n / 2; if (Math.abs(d) > 0.01) api.step(Math.round(d)); },
    jump(i) { target = pos = i; vel = 0; m.r = 0; moving = false; gliding = false; back?.kill(); back = null; if (index !== i) { index = i; onIndex(i, 0); } dirty = true; frame(); },
    /* Runs fn as soon as one poster fills the panel again. */
    whenStill(fn) {
      if (api.still && m.r < 0.01) { fn(); return; }
      pending = fn; gliding = false; w = 12; target = Math.round(target);
      if (back) { back.kill(); back = null; settle(0, 0.5); }
    },
    /* Cards are dealt in a pile, spread into a column, then the top one grows. */
    intro(done) {
      const top = api.index;
      deal = boxes.map(() => ({ x: 0, y: 0, s: 1, z: 0 }));
      Object.assign(m, { r: 1, grow: 0, stack: 1 });
      const order = Array.from({ length: n }, (_, j) => mod(top + 1 + j, n));
      const tl = gsap.timeline({ onComplete: done });
      let t = 0.25;
      order.forEach((i, j) => {
        tl.add(() => {
          deal[i].z = j + 2;
          if (j) {
            const c = deal[order[j - 1]];
            let x = (Math.random() * 2 - 1) * 60, y = (Math.random() * 2 - 1) * 52;
            if (Math.hypot(x, y) < 34) { x *= 1.8; y *= 1.8; }
            Object.assign(c, { x: x * 1.2, y: y * 1.2, s: 0.74 + Math.random() * 0.86 });
          }
          dirty = true;
        }, t);
        t += 0.12 + Math.random() * 0.04;
      });
      t += 0.42;
      tl.to(m, { stack: 0.0001, duration: 1.164, ease: 'power2.inOut' }, t)
        .to(m, { grow: 1, duration: 0.8, ease: 'power2.inOut' }, t + 0.4)
        .add(() => { deal = null; m.stack = 0; dirty = true; }, t + 1.21)
        .to(m, { r: 0, duration: 1.2, ease: 'power3.inOut' }, t + 1.3)
        .add(() => {}, t + 2.4);
      return tl;
    },
    skipIntro() { deal = null; Object.assign(m, { r: 0, grow: 1, stack: 0 }); dirty = true; },
    destroy() { back?.kill(); gsap.killTweensOf(m); },
  };
  size();
  return api;
}
