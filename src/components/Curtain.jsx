import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import Character from './Character';

/* ------------------------------------------------------------------
   The page change, in the same paint as Let's Talk: three violet strokes
   are drawn across and swell until the screen is covered, the next
   page's name jumps up over a boiling square, then the strokes
   thin away in reverse order to show the new page.
   ------------------------------------------------------------------ */
const STROKES = [
  'M-200 820 C 200 520, 520 760, 820 420 S 1300 80, 1700 160',
  'M-120 120 C 300 380, 700 40, 1000 360 S 1400 900, 1700 700',
  'M100 1100 C 300 600, 900 900, 1100 500 S 1500 -100, 1300 -200',
];

const Curtain = forwardRef((_props, ref) => {
  const root = useRef(null);
  const label = useRef(null);
  const speed = useRef(1.6);

  useImperativeHandle(ref, () => ({
    cover: (text) => new Promise((resolve) => {
      const el = root.current;
      const strokes = el.querySelectorAll(':scope > svg path');
      const box = el.querySelectorAll('.cu-guy path');
      label.current.textContent = text;
      if (reduced()) { gsap.set(el, { autoAlpha: 1 }); gsap.set(strokes, { strokeWidth: 1600 }); resolve(); return; }
      gsap.timeline()
        .set(el, { autoAlpha: 1 })
        .fromTo(strokes, { strokeWidth: 0, strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeWidth: 1600, strokeDashoffset: 0, duration: 0.8, stagger: 0.08, ease: 'power2.inOut' }, 0)
        // the walker's own lines swell into the boiling square under the
        // label, all inside one short window so it never holds the reveal
        .fromTo(box, { strokeWidth: 0, strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeWidth: 400, strokeDashoffset: 0, duration: 0.8, stagger: { amount: 0.25 }, ease: 'power2.inOut' }, 0)
        .fromTo(label.current, { yPercent: 120, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.5)
        .fromTo(el.querySelector('.cu-guy'), { yPercent: 300, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)' }, 0.55)
        .call(resolve, null, 1.05);
    }),
    reveal: () => new Promise((resolve) => {
      const el = root.current;
      const strokes = [...el.querySelectorAll(':scope > svg path')].reverse();
      if (reduced()) { gsap.set(el, { autoAlpha: 0 }); resolve(); return; }
      // the new page plays its entrance as the strokes clear
      gsap.delayedCall(0.45, () => window.dispatchEvent(new Event('page:reveal')));
      gsap.timeline({ onComplete: () => { gsap.set(el, { autoAlpha: 0 }); resolve(); } })
        .to(label.current, { yPercent: -120, duration: 0.4, ease: 'power3.in' }, 0.1)
        // the square drops well clear of the screen and fades as it goes,
        // so none of it is left peeking up from the bottom edge
        .to(el.querySelector('.cu-guy'), { yPercent: 300, autoAlpha: 0, duration: 0.4, ease: 'power3.in' }, 0.1)
        .to(strokes, { strokeWidth: 0, duration: 0.75, stagger: 0.08, ease: 'power2.inOut' }, 0.3);
    }),
  }));

  return (
    <div ref={root} className="cu" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {STROKES.map((d, i) => <path key={i} d={d} pathLength="1" stroke={i === 1 ? 'var(--violet-2)' : 'var(--violet)'} />)}
      </svg>
      <div className="cu-in">
        <span className="cu-mask"><span ref={label} className="ds-display ds-display--l ds-display--paper cu-label" /></span>
        <div className="cu-guy"><Character pose="walk" speedRef={speed} /></div>
      </div>
    </div>
  );
});

export default Curtain;
