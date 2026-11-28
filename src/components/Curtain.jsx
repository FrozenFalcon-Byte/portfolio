import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import Character from './Character';

/* ------------------------------------------------------------------
   The page change: three violet brush strokes sweep across one after
   another until the screen is covered, the next page's name jumps up
   with Ajinkya walking under it, then the strokes sweep on off the
   other side, last one first, to show the new page.

   Each stroke is drawn once, at full size, in its own layer, and only
   that layer moves. Thickening a screen-sized stroke every frame made
   the browser redraw it each time and the curtain stalled; sliding a
   finished layer is done by the GPU and stays smooth.
   ------------------------------------------------------------------ */
const STROKES = [
  'M-200 820 C 200 520, 520 760, 820 420 S 1300 80, 1700 160',
  'M-120 120 C 300 380, 700 40, 1000 360 S 1400 900, 1700 700',
  'M100 1100 C 300 600, 900 900, 1100 500 S 1500 -100, 1300 -200',
];
const IN = [{ xPercent: -115, yPercent: 18, rotate: -8 }, { xPercent: -115, yPercent: -14, rotate: 6 }, { xPercent: -115, yPercent: 24, rotate: -4 }];
const OUT = [{ xPercent: 115, yPercent: -18, rotate: 8 }, { xPercent: 115, yPercent: 14, rotate: -6 }, { xPercent: 115, yPercent: -24, rotate: 4 }];

const Curtain = forwardRef((_props, ref) => {
  const root = useRef(null);
  const label = useRef(null);
  const speed = useRef(1.6);

  useImperativeHandle(ref, () => ({
    cover: (text) => new Promise((resolve) => {
      const el = root.current;
      const layers = el.querySelectorAll('.cu-stroke');
      label.current.textContent = text;
      gsap.killTweensOf([...layers, label.current]);
      if (reduced()) { gsap.set(el, { autoAlpha: 1 }); gsap.set(layers, { xPercent: 0, yPercent: 0, rotate: 0 }); resolve(); return; }
      const tl = gsap.timeline().set(el, { autoAlpha: 1 });
      layers.forEach((l, i) => tl.fromTo(l, IN[i], { xPercent: 0, yPercent: 0, rotate: 0, duration: 0.75, ease: 'power3.inOut' }, i * 0.08));
      tl.fromTo(label.current, { yPercent: 120, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.5)
        .fromTo(el.querySelector('.cu-guy'), { yPercent: 120 }, { yPercent: 0, duration: 0.5, ease: 'back.out(1.6)' }, 0.55)
        .call(resolve, null, 1.0);
    }),
    reveal: () => new Promise((resolve) => {
      const el = root.current;
      const layers = [...el.querySelectorAll('.cu-stroke')];
      if (reduced()) { gsap.set(el, { autoAlpha: 0 }); resolve(); return; }
      // the new page plays its entrance as the strokes clear
      gsap.delayedCall(0.45, () => window.dispatchEvent(new Event('page:reveal')));
      const tl = gsap.timeline({ onComplete: () => { gsap.set(el, { autoAlpha: 0 }); resolve(); } })
        .to(label.current, { yPercent: -120, duration: 0.4, ease: 'power3.in' }, 0.1)
        .to(el.querySelector('.cu-guy'), { yPercent: 120, duration: 0.4, ease: 'power3.in' }, 0.1);
      layers.reverse().forEach((l, k) => {
        const i = layers.length - 1 - k;
        tl.to(l, { ...OUT[i], duration: 0.75, ease: 'power3.inOut' }, 0.3 + k * 0.08);
      });
    }),
  }));

  return (
    <div ref={root} className="cu" aria-hidden="true">
      {STROKES.map((d, i) => (
        <div className="cu-stroke" key={i}>
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
            <path d={d} stroke={i === 1 ? 'var(--violet-2)' : 'var(--violet)'} strokeWidth="1600" />
          </svg>
        </div>
      ))}
      <div className="cu-in">
        <span className="cu-mask"><span ref={label} className="ds-display ds-display--l ds-display--paper cu-label" /></span>
        <div className="cu-guy"><Character pose="walk" speedRef={speed} /></div>
      </div>
    </div>
  );
});

export default Curtain;
