import { useEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

/* A canvas that is sharp, follows its box, and only works while on screen.
   scene: { size(w, h), frame(ctx, w, h, time, dt, pointer), tap?(x, y) } */
export default function useScene(make) {
  const canvas = useRef(null), scene = useRef(null), draw = useRef(() => {});
  if (!scene.current) scene.current = make();
  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d'), s = scene.current, still = reduced();
    const pointer = { x: -1e4, y: -1e4, on: 0 };
    let w = 0, h = 0, seen = false, time = 0;
    const paint = (dt) => {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      s.frame(ctx, w, h, time, dt, pointer);
    };
    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth; h = el.clientHeight;
      el.width = Math.round(w * r); el.height = Math.round(h * r);
      ctx.setTransform(r, 0, 0, r, 0, 0);
      if (!w) return;
      s.size?.(w, h);
      // without motion, run ahead unseen and rest on the finished state
      if (still && s.settles && !time) for (time = 1.1; time < 4.5; time += 0.03) s.frame(ctx, w, h, time, 0.03, pointer);
      paint(0);
    };
    draw.current = () => paint(0);
    const tick = (_, ms) => { if (!seen) return; const dt = Math.min(ms / 1000, 0.05); time += dt; paint(dt); };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: '80px' });
    if (!still) { io.observe(el); gsap.ticker.add(tick); }
    const move = (e) => { if (e.pointerType !== 'mouse') return; pointer.x = e.offsetX; pointer.y = e.offsetY; pointer.on = 1; if (s.hot) el.style.cursor = s.hot(e.offsetX, e.offsetY) ? 'pointer' : ''; };
    const out = () => { pointer.x = pointer.y = -1e4; pointer.on = 0; };
    const tap = (e) => { s.tap?.(e.offsetX, e.offsetY); if (still) paint(0); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out); el.addEventListener('click', tap);
    return () => {
      ro.disconnect(); io.disconnect(); gsap.ticker.remove(tick);
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); el.removeEventListener('click', tap);
    };
  }, []);
  return { canvas, scene: scene.current, redraw: () => draw.current() };
}
