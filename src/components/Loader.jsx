import React, { useEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../lib/motion';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   The loader, on two26's mechanism.

   Two enormous brush strokes (3000 units wide, so they cover the whole
   screen) are the loader's background: violet on top, ink beneath. On
   them a short lime ribbon runs like a pen nib (a 7% dash travelling
   the length of a loop), then a swoosh is drawn under the name and the
   letters of AJINKYA pop up one by one from nothing at a random tilt.

   When the page is ready the strokes do the exit: each shrinks to its
   back half, thins to a third and slides off down-right, the second a
   beat after the first, so the white page is wiped clean in two passes.
   The hero's own intro is fired inside that wipe, so the loader and
   the landing page play as one move.
   ------------------------------------------------------------------ */
const BIG_A = 'M-300 -260 C 300 200, 760 420, 1180 700 S 1700 1100, 1900 1300';
const BIG_B = 'M-420 -80 C 200 380, 640 600, 1060 860 S 1600 1240, 1800 1500';
const RIBBON = 'M120 150 C 220 40, 360 40, 420 120 C 470 190, 380 250, 330 190 C 270 120, 420 30, 560 90 C 680 140, 640 240, 560 220 C 470 200, 560 70, 720 80 C 840 88, 900 160, 980 120';
const SWOOSH = 'M150 250 C 400 214, 700 212, 960 236';
const NAME = 'AJINKYA';

const seg = (el, a, b) => {
  el.style.strokeDasharray = `${Math.max(0, b - a)} 3`;
  el.style.strokeDashoffset = String(-a);
};

const Loader = () => {
  const [gone, setGone] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    window.lenis?.stop();
    document.documentElement.classList.add('is-loading');
    const finish = () => {
      document.documentElement.classList.remove('is-loading');
      ui.setLoaded();
      window.lenis?.start();
      setGone(true);
    };
    const reveal = () => {
      document.documentElement.classList.add('is-revealed');
      window.dispatchEvent(new Event('site:reveal'));
    };
    const ready = Promise.race([
      Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
      ]),
      new Promise((r) => setTimeout(r, 5000)),
    ]);

    if (reduced()) {
      ready.then(() => { reveal(); gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish }); });
      return undefined;
    }

    const [a, b] = el.querySelectorAll('.ld-big path');
    const pen = el.querySelector('.ld-pen');
    const sw = el.querySelector('.ld-swoosh');
    const letters = el.querySelectorAll('.ld-l');
    const logo = el.querySelector('.ld-logo');
    const nib = { a: 0, b: 0.07, w: 0 };
    const sws = { a: 0, b: 0 };
    seg(pen, 0, 0); seg(sw, 0, 0);
    gsap.set(letters, { scale: 0, rotate: () => gsap.utils.random(-25, 25) });

    const intro = gsap.timeline({ delay: 0.25 }).timeScale(1.25);
    intro
      .to(nib, { w: 19, duration: 0.3, ease: 'power2.out', onUpdate: () => { pen.style.strokeWidth = nib.w; } }, 0)
      .fromTo(nib, { a: 0, b: 0.07 }, { a: 0.4, b: 0.47, duration: 0.9, ease: 'power1.inOut', onUpdate: () => seg(pen, nib.a, nib.b) }, 0)
      .to(nib, { a: 1, b: 1, duration: 0.8, ease: 'power2.in', onUpdate: () => seg(pen, nib.a, nib.b) })
      .fromTo(sws, { b: 0 }, { b: 1, duration: 0.6, ease: 'power3.inOut', onUpdate: () => seg(sw, 0, sws.b) }, 0.9)
      .to(letters, { scale: 1, rotate: 0, duration: 0.7, stagger: 0.1, ease: 'back.out(3)' }, 0.8)
      .fromTo(letters, { '--sw': '6px' }, { '--sw': '0px', duration: 0.5, stagger: 0.1 }, 1.1);

    let killed = false;
    Promise.all([ready, new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
      if (killed) return;
      const big = { a: 0, w: 3000 };
      const big2 = { a: 0, w: 3000 };
      gsap.timeline({ delay: 0.2, onComplete: finish })
        .to(big, { a: 0.5, w: 1000, duration: 0.65, ease: 'power2.inOut', onUpdate: () => { seg(a, big.a, 1); a.style.strokeWidth = big.w; } }, 0)
        .to(a.parentNode, { x: 900, y: 1800, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(logo, { opacity: 0, scale: 0.92, duration: 0.3, ease: 'power2.in' }, 0.13)
        .to(big2, { a: 0.5, w: 1000, duration: 0.65, ease: 'power2.inOut', onUpdate: () => { seg(b, big2.a, 1); b.style.strokeWidth = big2.w; } }, 0.16)
        .to(b.parentNode, { x: -900, y: 1800, duration: 0.65, ease: 'power2.inOut' }, 0.16)
        .call(reveal, null, 0.3);
    });
    return () => { killed = true; intro.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="ld" role="status" aria-label="Loading">
      <svg className="ld-big" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g><path d={BIG_B} pathLength="1" stroke="var(--ink)" strokeWidth="3000" /></g>
        <g><path d={BIG_A} pathLength="1" stroke="var(--violet)" strokeWidth="3000" /></g>
      </svg>
      <div className="ld-logo" aria-hidden="true">
        <svg className="ld-ink" viewBox="0 0 1100 300">
          <path className="ld-pen" d={RIBBON} pathLength="1" />
          <path className="ld-swoosh" d={SWOOSH} pathLength="1" />
        </svg>
        <span className="ld-word">{Array.from(NAME).map((c, i) => <span className="ld-l" key={i}>{c}</span>)}</span>
      </div>
    </div>
  );
};

export default Loader;
