/* The seconds of this minute as a fan of threads, drawn on one canvas.
   A new thread is born at nine o'clock every second and the fan ticks on 6°.
   Each thread is a damped spring: it sways, lags behind the tick, and bends
   away from the pointer. At the end of the minute they fall into the centre. */
import { gsap, reduced } from '../lib/motion';
import { clamp, lerp, smooth } from './util';

const OUT = 0.5, GAP = 1 / 60;                      // one label's flight, and the wait before the next, in seconds
const cubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const tick = (t) => 0.92 * cubic(t ** 1.25) + 0.08 * t;
const fall = (p) => { const k = 0.855 * p; return Math.max(0, 1 - 0.088 * k - 1.262 * k * k); };
const label = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const shuffle = () => {
  const key = Array.from({ length: 60 }, (_, i) => (i < 2 ? -1 : i > 57 ? 2 : Math.random()));
  const order = new Array(60);
  [...key.keys()].sort((a, b) => key[a] - key[b]).forEach((i, n) => { order[i] = n; });
  return order;
};

export function createClock(canvas, box) {
  const ctx = canvas.getContext('2d');
  const th = Array.from({ length: 60 }, () => ({ bend: 0, vel: 0, ph: Math.random() * 6.28, per: 5 + Math.random() * 6, x: 0, y: 0, born: false }));
  const mouse = { x: 0, y: 0, on: false, speed: 0 };
  let W = 0, H = 0, cx = 0, cy = 0, R = 0, tip = 0, fs = 10, dpr = 1, half = 60;
  let order = shuffle(), minute = -1, introAt = 0, introOrder = null, last = 0, running = false, accent = '#fa8e66';

  const size = () => {
    const b = box.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const m = Math.min(W, H), roomy = m > 440, s3 = Math.sin(Math.PI / 60);
    const base = (m / 2) * 0.92 * 0.64;
    R = Math.min(m / 2 - 9, Math.max(base * 1.01 + 11.2, 21.67 / (2 * s3)));
    fs = clamp((2 * R * s3) / 1.95, 8.5, 12.5);
    tip = R - fs / 2 - 7;
    cx = W / 2; cy = H / 2;
    half = roomy ? 70 : 60;
    draw(performance.now(), 0);
  };

  function draw(now, dt) {
    const wall = Date.now() / 1000, s = wall % 60, min = Math.floor(wall / 60);
    if (min !== minute) { minute = min; order = shuffle(); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!introAt) return;
    const calm = reduced(), since = (now - introAt) / 1000;
    mouse.speed *= Math.exp(-dt * 9);

    // the pulse is the same for every thread, so one gradient does for all of them
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, tip), phase = (now / 1250) % 1;
    for (let i = 0; i < 7; i++) {
      const f = i / 6, d = Math.abs(f - phase), k = calm ? 0.25 : smooth(clamp(1 - Math.min(d, 1 - d) / 0.3)) * 0.8;
      g.addColorStop(f, `rgba(0,0,0,${lerp(0.2, 0.78, k)})`);
    }
    ctx.font = `500 ${fs}px "Instrument Sans Variable", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 0.6; ctx.lineCap = 'round'; ctx.strokeStyle = g;
    ctx.beginPath();
    const names = [];

    const one = (i, t) => {
      // t is this minute's clock; it runs past 60 for the old minute's stragglers
      const a = t + 0.6, turn = Math.floor(a) + (calm ? 1 : tick(a % 1)), age = t - i;
      const ang = Math.PI - (Math.PI / 30) * (turn - (i + 1));
      let far = 1, len = 1, alpha = 1, hot = 0, blur = 0;
      if (!calm && age < 0.45) { const e = 1 - (1 - age / 0.45) ** 4; far = lerp(1.254, 1, e); len = e; alpha = smooth(clamp(age / 0.1)); blur = 1.5 * (1 - e); }
      if (!calm) hot = 1 - clamp((age - 0.1) / 0.18);
      if (!calm && t > 59.1) {
        const p = clamp((t - 59.1 - order[i] * GAP) / OUT); if (p >= 1) return;
        if (p > 0) { far = fall(p); len = far; blur = 1.5 * p; }
      }
      if (introOrder && age > since) {
        const p = 1 - clamp((since - 0.15 - introOrder[i] * GAP) / OUT); if (p >= 1) return;
        far = Math.min(far, fall(p)); len = Math.min(len, far); blur = 1.5 * p; hot = 0;
      }
      if (far < 0.98) alpha *= clamp((far * R - half - 8) / (0.3 * R) + 0.15);
      const ux = Math.cos(ang), uy = -Math.sin(ang), T = th[i], ex = ux * tip * len, ey = uy * tip * len;
      if (!T.born || age < dt) { T.born = true; T.x = ex; T.y = ey; T.bend = 0; T.vel = (i % 2 ? 1 : -1) * 260; }
      if (!calm && dt > 0) {
        const nx = -uy, ny = ux;
        T.bend -= 0.6 * ((ex - T.x) * nx + (ey - T.y) * ny) * (far > 0.98 || age < 0.5 ? 1 : 0);
        if (mouse.on) {
          const mx = mouse.x - cx, my = mouse.y - cy, q = clamp((mx * ux + my * uy) / (tip * len || 1));
          const b = T.bend * 2 * q * (1 - q) * 2, px = ux * tip * len * q + nx * b - mx, py = uy * tip * len * q + ny * b - my, d = Math.hypot(px, py);
          if (d < 250) T.vel += Math.sign(px * nx + py * ny || 1) * 2400 * (1 - d / 250) ** 1.7 * Math.sin(Math.PI * q) * Math.min(2.2, 0.4 + 0.08 * mouse.speed) * dt;
        }
        const wind = 18 * Math.sin((now / 1000) * (6.283 / T.per) + T.ph);
        for (let n = 0; n < 2; n++) { T.vel += (-140 * (T.bend - wind) - 14 * T.vel) * (dt / 2); T.bend = clamp(T.bend + T.vel * (dt / 2), -60, 60); }
      } else if (calm) T.bend = 18 * Math.sin(T.ph);
      T.x = ex; T.y = ey;
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + ex / 2 - uy * 2 * T.bend * len, cy + ey / 2 + ux * 2 * T.bend * len, cx + ex, cy + ey);
      if (alpha > 0.01) names.push([i, cx + ux * R * far, cy + uy * R * far, alpha, hot, blur]);
    };
    const sec = Math.floor(s);
    for (let i = 0; i <= sec; i++) one(i, s);
    if (s < 0.65 && !calm) for (let i = 1; i < 60; i++) one(i, s + 60);
    ctx.stroke();

    for (const [i, x, y, al, hot, blur] of names) {
      ctx.globalAlpha = al * lerp(0.62, 1, hot);
      ctx.fillStyle = hot > 0.5 ? accent : '#000';
      if (blur > 0.25 && ctx.filter !== undefined) ctx.filter = `blur(${blur.toFixed(1)}px)`;
      ctx.fillText(label[i], x, y);
      if (blur > 0.25 && ctx.filter !== undefined) ctx.filter = 'none';
    }
    ctx.globalAlpha = 1;
  }

  const frame = () => { const now = performance.now(), dt = clamp((now - last) / 1000, 0, 0.05); last = now; draw(now, dt); };
  let slow = 0;
  const api = {
    start() {
      if (!introAt) { introAt = performance.now(); introOrder = reduced() ? null : shuffle(); setTimeout(() => { introOrder = null; }, 1800); }
      if (running) return;
      running = true; last = performance.now();
      if (reduced()) { frame(); slow = setInterval(frame, 1000); } else gsap.ticker.add(frame);
    },
    stop() { running = false; gsap.ticker.remove(frame); clearInterval(slow); },
    move(e) {
      if (e.pointerType !== 'mouse') return;
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (mouse.on) mouse.speed = Math.max(mouse.speed, Math.hypot(x - mouse.x, y - mouse.y));
      mouse.x = x; mouse.y = y; mouse.on = true;
    },
    leave() { mouse.on = false; },
    accent(c) { accent = c; },
    destroy() { api.stop(); ro.disconnect(); },
  };
  const ro = new ResizeObserver(size);
  ro.observe(box);
  return api;
}
