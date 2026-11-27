import React, { useEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   The cursor. A violet blob on a spring: it lags the pointer a little,
   overshoots when you stop, and stretches along its own velocity (and
   squashes across it) the faster it travels, like a drop of paint.

   What it is over changes what it becomes:
   - a link or button: a hollow ring that swells round the target;
   - anything with data-cursor="Label": a pill that says what a click
     will do (Open, Next, Copy, Hi!);
   - data-cursor-arrow="up|down|left|right": an ink disc with an arrow;
   - text inputs: a thin caret.
   Pressing squashes it flat and lets it spring back. The native
   pointer stays hidden on fine pointers only.
   ------------------------------------------------------------------ */
const Cursor = () => {
  const root = useRef(null);
  const blob = useRef(null);
  const label = useRef(null);
  const arrow = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduced()) return undefined;
    const el = root.current;
    const html = document.documentElement;
    html.classList.add('has-cursor');

    const target = { x: window.innerWidth / 2, y: -100 };
    const pos = { x: target.x, y: target.y };
    const vel = { x: 0, y: 0 };
    let mode = '';
    let press = 1;
    let shown = false;

    const setMode = (m, text, dir) => {
      if (m === mode && (!text || label.current.textContent === text)) return;
      mode = m;
      el.dataset.mode = m;
      if (text) label.current.textContent = text;
      if (dir) gsap.to(arrow.current, { rotate: { up: -90, down: 90, left: 180, right: 0 }[dir] ?? 0, duration: 0.5, ease: 'back.out(2)' });
      gsap.fromTo(label.current, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: m === 'label' ? 1 : 0, duration: 0.35, ease: 'back.out(2)' });
    };

    const read = (t) => {
      const a = t.closest?.('[data-cursor-arrow]');
      if (a) return setMode('arrow', '', a.dataset.cursorArrow);
      const l = t.closest?.('[data-cursor]');
      if (l) return setMode('label', l.dataset.cursor);
      if (t.closest?.('input, textarea, [contenteditable]')) return setMode('text');
      if (t.closest?.('a, button, [role="button"], label')) return setMode('link');
      return setMode('');
    };

    const move = (e) => {
      target.x = e.clientX; target.y = e.clientY;
      if (!shown) { shown = true; pos.x = target.x; pos.y = target.y; el.classList.add('is-on'); }
      read(e.target);
    };
    // Arrow mode flips direction across the target's halves.
    const moveArrow = (e) => {
      const a = e.target.closest?.('[data-cursor-arrow="auto-y"]');
      if (!a) return;
      const r = a.getBoundingClientRect();
      const dir = e.clientY < r.top + r.height / 2 ? 'up' : 'down';
      if (arrow.current.dataset.dir !== dir) {
        arrow.current.dataset.dir = dir;
        gsap.to(arrow.current, { rotate: dir === 'up' ? -90 : 90, duration: 0.5, ease: 'back.out(2)' });
      }
    };
    const down = () => { press = 0.72; };
    const up = () => { press = 1; };
    const leave = () => { el.classList.remove('is-on'); shown = false; };

    // The spring, integrated on GSAP's clock with a dt-correct step.
    const K = 260;   // stiffness
    const D = 22;    // damping
    let s = 1;       // eased press
    const tick = (_t, dtMs) => {
      const dt = Math.min(dtMs, 40) / 1000;
      vel.x += ((target.x - pos.x) * K - vel.x * D) * dt;
      vel.y += ((target.y - pos.y) * K - vel.y * D) * dt;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;
      const speed = Math.hypot(vel.x, vel.y);
      const still = mode === 'label' || mode === 'arrow';
      const stretch = still ? 0 : Math.min(0.55, speed / 3200);
      const ang = Math.atan2(vel.y, vel.x) * 57.2958;
      s += (press - s) * Math.min(1, dt * 18);
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      blob.current.style.transform = `rotate(${ang.toFixed(1)}deg) scale(${((1 + stretch) * s).toFixed(3)}, ${((1 - stretch * 0.5) * s).toFixed(3)})`;
    };
    gsap.ticker.add(tick);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointermove', moveArrow, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointermove', moveArrow);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      html.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div ref={root} className="cur" aria-hidden="true">
      <div ref={blob} className="cur-blob" />
      <span ref={label} className="cur-label" />
      <svg ref={arrow} className="cur-arrow" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </div>
  );
};

export default Cursor;
