import React, { useEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../lib/motion';
import { ui } from '../lib/ui';
import { SignMark } from '../ds';

/* ------------------------------------------------------------------
   The loader: on the bare white page one violet stroke writes the
   looped "aj" by hand, as if signed, and dots it. That signature is
   the site's logo. When the page is ready it flies, at the size it was
   written, straight into the middle of the nav and lands exactly on
   the logo, while the white lifts and the hero rises underneath. No
   cut: the mark you watched being written is the one left in the nav.
   ------------------------------------------------------------------ */
const Loader = () => {
  const [gone, setGone] = useState(false);
  const root = useRef(null);
  const mark = useRef(null);

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    window.lenis?.stop();
    html.classList.add('is-loading');
    const finish = () => {
      html.classList.remove('is-loading');
      ui.setLoaded();
      window.lenis?.start();
      setGone(true);
    };
    const reveal = () => {
      html.classList.add('is-revealed');
      window.dispatchEvent(new Event('site:reveal'));
    };
    const ready = Promise.race([
      Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
      ]),
      new Promise((r) => setTimeout(r, 4500)),
    ]);

    if (reduced()) {
      ready.then(() => { reveal(); gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish }); });
      return undefined;
    }

    const svg = mark.current;
    const path = svg.querySelector('path');
    const dot = svg.querySelector('circle');
    gsap.set(path, { attr: { pathLength: 1 }, strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(dot, { scale: 0, transformOrigin: '50% 50%' });

    const write = gsap.timeline({ delay: 0.15 })
      .to(path, { strokeDashoffset: 0, duration: 1.7, ease: 'power1.inOut' })
      .to(dot, { scale: 1, duration: 0.45, ease: 'back.out(3)' }, '-=0.2');

    let killed = false;
    let out;
    Promise.all([ready, new Promise((r) => write.eventCallback('onComplete', r))]).then(() => {
      if (killed) return;
      const target = document.querySelector('.nav-logo .ds-sign');
      const from = svg.getBoundingClientRect();
      const to = target?.getBoundingClientRect();
      out = gsap.timeline({ onComplete: finish });
      // A little wind-up, then the flight.
      out.to(svg, { scale: 1.06, rotate: -4, duration: 0.25, ease: 'power2.out' });
      if (to && to.width) {
        out.to(svg, {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width, rotate: 0,
          duration: 1.05, ease: 'expo.inOut',
        });
      } else {
        out.to(svg, { scale: 0, duration: 0.6, ease: 'expo.in' });
      }
      out.to(el, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.6, ease: 'power1.inOut' }, '-=0.75')
        .call(reveal, null, '-=0.95');
    });
    return () => { killed = true; write.kill(); out?.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="ld" role="status" aria-label="Loading">
      <SignMark ref={mark} className="ld-sign" />
    </div>
  );
};

export default Loader;
