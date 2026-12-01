import React, { useEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   The cursor: an actual arrow pointer, drawn in the site's ink and
   violet, with physics.

   - The tip is exactly where you point. The arrow leans a little into
     the direction you move, on a spring, and settles upright with a
     small overshoot when you stop.
   - Over a link or button it fills lime, grows a touch and nods; a
     ring pulses out from the tip.
   - Anything with data-cursor="Label" hangs a pill under the arrow that
     says what a click does. It trails on a looser spring, so it lags
     and catches up.
   - data-cursor-arrow="up|down|left|right|auto-y" hangs an ink disc
     with an arrow instead.
   - Over text inputs it becomes an I-beam.
   - Pressing presses it in a little.
   ------------------------------------------------------------------ */
const Cursor = () => {
  const root = useRef(null);
  const ptr = useRef(null);
  const tag = useRef(null);
  const label = useRef(null);
  const arrow = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduced()) return undefined;
    const el = root.current;
    const html = document.documentElement;
    html.classList.add('has-cursor');

    const target = { x: window.innerWidth / 2, y: -100 };
    const tip = { x: target.x, y: target.y, vx: 0, vy: 0 };
    const tg = { x: target.x, y: target.y, vx: 0, vy: 0 };
    const sw = { a: 0, v: 0 };
    let mode = '';
    let press = 1;
    let s = 1;
    let shown = false;

    const setMode = (m, text) => {
      if (m === mode && (!text || label.current.textContent === text)) return;
      const was = mode;
      mode = m;
      el.dataset.mode = m;
      if (text) label.current.textContent = text;
      if (m === 'link' && was !== 'link') {
        gsap.fromTo(ring.current, { scale: 0.2, opacity: 0.9 }, { scale: 1.6, opacity: 0, duration: 0.55, ease: 'power2.out' });
        sw.v += 260; // a small nod as it lands on something clickable
      }
      const on = m === 'label' || m === 'arrow';
      gsap.to(tag.current, { scale: on ? 1 : 0, duration: on ? 0.45 : 0.25, ease: on ? 'back.out(2.4)' : 'power2.in', overwrite: true });
    };

    const read = (t) => {
      const a = t.closest?.('[data-cursor-arrow]');
      if (a) {
        const dir = a.dataset.cursorArrow;
        if (dir !== 'auto-y') gsap.to(arrow.current, { rotate: { up: -90, down: 90, left: 180, right: 0 }[dir] ?? 0, duration: 0.45, ease: 'back.out(2)' });
        return setMode('arrow');
      }
      const l = t.closest?.('[data-cursor]');
      if (l) return setMode('label', l.dataset.cursor);
      if (t.closest?.('input, textarea, [contenteditable]')) return setMode('text');
      if (t.closest?.('a, button, [role="button"], label')) return setMode('link');
      return setMode('');
    };

    const move = (e) => {
      target.x = e.clientX; target.y = e.clientY;
      if (!shown) {
        shown = true;
        tip.x = tg.x = target.x; tip.y = tg.y = target.y;
        el.classList.add('is-on');
      }
      read(e.target);
      const a = e.target.closest?.('[data-cursor-arrow="auto-y"]');
      if (a) {
        const r = a.getBoundingClientRect();
        const dir = e.clientY < r.top + r.height / 2 ? 'up' : 'down';
        if (arrow.current.dataset.dir !== dir) {
          arrow.current.dataset.dir = dir;
          gsap.to(arrow.current, { rotate: dir === 'up' ? -90 : 90, duration: 0.45, ease: 'back.out(2)' });
        }
      }
    };
    // What is under the pointer also changes when the page scrolls or
    // re-renders under a still mouse, so look again on scroll and on a
    // light timer; otherwise a label could hang on after its element left.
    const recheck = () => {
      if (!shown) return;
      const t = document.elementFromPoint(target.x, target.y);
      if (t) read(t); else setMode('');
    };
    let since = 0;
    const down = () => { press = 0.86; };
    const up = () => { press = 1; };
    const leave = () => { el.classList.remove('is-on'); shown = false; };

    const spring = (o, k, d, dt) => {
      o.vx += ((target.x - o.x) * k - o.vx * d) * dt;
      o.vy += ((target.y - o.y) * k - o.vy * d) * dt;
      o.x += o.vx * dt; o.y += o.vy * dt;
    };
    let lastX = target.x;
    let vx = 0;
    const tick = (_t, dtMs) => {
      const dt = Math.min(dtMs, 40) / 1000;
      since += dtMs;
      if (since > 180) { since = 0; recheck(); }
      // The tip is exactly where the pointer is, like a real cursor.
      tip.x = target.x; tip.y = target.y;
      vx += (((target.x - lastX) / Math.max(dt, 0.001)) - vx) * Math.min(1, dt * 12);
      lastX = target.x;
      spring(tg, 210, 20, dt);     // the label pill trails and catches up
      // It leans a little into the direction of travel, on a spring, and
      // settles upright with a small overshoot when you stop.
      const want = Math.max(-12, Math.min(12, vx * 0.012));
      sw.v += ((want - sw.a) * 260 - sw.v * 18) * dt;
      sw.a += sw.v * dt;
      s += (press - s) * Math.min(1, dt * 22);
      const k = (mode === 'link' ? 1.18 : 1) * s;
      el.style.transform = `translate3d(${tip.x.toFixed(1)}px, ${tip.y.toFixed(1)}px, 0)`;
      ptr.current.style.transform = `rotate(${sw.a.toFixed(2)}deg) scale(${k.toFixed(3)})`;
      tag.current.parentNode.style.transform = `translate3d(${(tg.x - tip.x).toFixed(1)}px, ${(tg.y - tip.y).toFixed(1)}px, 0)`;
    };
    gsap.ticker.add(tick);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', recheck, { passive: true });
    return () => {
      window.removeEventListener('scroll', recheck);
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      html.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div ref={root} className="cur" aria-hidden="true">
      <span ref={ring} className="cur-ring" />
      <svg ref={ptr} className="cur-ptr" viewBox="0 0 28 34" width="28" height="34">
        <path className="cur-arrowhead" d="M3 2 L 3 27 L 9.5 21 L 14 31.5 L 18.5 29.5 L 14 19.5 L 23 19.5 Z" />
        <path className="cur-shine" d="M6 8 L 6 17" />
      </svg>
      <svg className="cur-beam" viewBox="0 0 14 30" width="14" height="30">
        <path d="M2 2 q 5 0 5 4 q 0 -4 5 -4 M7 6 v 18 M2 28 q 5 0 5 -4 q 0 4 5 4" />
      </svg>
      <div className="cur-follow">
        <div ref={tag} className="cur-tag">
          <span ref={label} className="cur-label" />
          <svg ref={arrow} className="cur-arrow" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Cursor;
