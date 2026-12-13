import React, { useEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../lib/motion';
import { ui } from '../lib/ui';
import { SIGN } from '../ds';
import { loaderWanted } from '../lib/prefs';

/* ------------------------------------------------------------------
   The loader, after two26's.

   The screen is covered by two enormous brush strokes: pale lavender on
   top, violet underneath. A short violet ribbon slides in from off the
   left edge, thickening as it comes, runs through the "aj" signature
   and leaves it written behind it in ink, then carries on out of the
   right edge and thins to nothing. The dot on the j pops in.

   Once the page is ready the lavender stroke slithers off down and to
   the right, the signature fades into the violet beneath it, and a
   moment later the violet stroke slithers off down and to the left,
   uncovering the page.
   ------------------------------------------------------------------ */

// Lead-in from off the left edge into the start of the signature, the
// signature itself (pen never lifts), and a lead-out off the right edge.
const SIGN_BODY = SIGN.replace(/^M24 132 /, '').replace(' M174 58', '');
const LEAD_IN = 'M-760 190 C-600 120 -470 110 -360 170 C-250 230 -130 220 -60 160 C-20 126 0 120 24 132 ';
const LEAD_OUT = ' C340 60 400 30 470 70 C560 120 620 170 720 130 C820 90 900 60 1080 80';
const RIBBON = LEAD_IN + SIGN_BODY + LEAD_OUT;

const Loader = () => {
  const [gone, setGone] = useState(false);
  const root = useRef(null);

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
    // The nav's own "aj" writes itself in rather than popping in.
    const drawNavSign = () => {
      html.classList.remove('is-loading');
      const sign = document.querySelector('.nav-logo .ds-sign');
      if (!sign) return;
      const p = sign.querySelector('path');
      const c = sign.querySelector('circle');
      p.setAttribute('pathLength', '1');
      gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset', onComplete: () => p.removeAttribute('pathLength') });
      gsap.fromTo(c, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, delay: 0.9, ease: 'back.out(3)' });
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
      new Promise((r) => setTimeout(r, 6000)),
    ]);

    if (reduced() || !loaderWanted()) {
      ready.then(() => { reveal(); gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish }); });
      return undefined;
    }

    const back = el.querySelector('.ld-back');
    const front = el.querySelector('.ld-front');
    const logo = el.querySelector('.ld-logo');
    const ribbon = el.querySelector('.ld-ribbon');
    const ink = el.querySelector('.ld-ink');
    const dot = el.querySelector('.ld-dot');

    // Background strokes start wide enough to cover the screen solidly.
    [front, back].forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0, strokeWidth: 3000, x: 0, y: 0 });
    });

    // The ribbon is a short visible stretch [a, b] of one long path.
    const L = ribbon.getTotalLength();
    const inkL = ink.getTotalLength();
    const leadIn = (() => {
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      probe.setAttribute('d', LEAD_IN.trim());
      return probe.getTotalLength();
    })();
    const seg = { a: 0, b: 0 };
    const paint = () => {
      ribbon.style.strokeDasharray = `${Math.max(0.001, (seg.b - seg.a) * L)} ${L * 2}`;
      ribbon.style.strokeDashoffset = `${-seg.a * L}`;
      // ink is left behind wherever the ribbon's head has passed
      const k = gsap.utils.clamp(0, 1, (seg.b * L - leadIn) / inkL);
      ink.style.strokeDashoffset = `${inkL * (1 - k)}`;
    };
    ink.style.strokeDasharray = `${inkL} ${inkL}`;
    paint();
    gsap.set(ribbon, { strokeWidth: 0 });
    gsap.set(dot, { scale: 0, rotation: gsap.utils.random(-25, 25), transformOrigin: '50% 50%' });
    gsap.set(logo, { visibility: 'visible' });

    const signEnd = (leadIn + inkL) / L;
    const write = gsap.timeline({ delay: 0.25 }).timeScale(1.25)
      .to(ribbon, { strokeWidth: 14, duration: 1, ease: 'power2.in' }, 0)
      .to(seg, { b: 0.07, duration: 0.7, ease: 'power2.in', onUpdate: paint }, 0)
      .to(seg, { a: signEnd - 0.07, b: signEnd, duration: 2.1, ease: 'power1.inOut', onUpdate: paint }, 0.7)
      .to(seg, { a: 1, b: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: paint }, '-=0.15')
      .to(ribbon, { strokeWidth: 0, duration: 0.5, ease: 'power2.in' }, '-=0.55')
      .to(dot, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(3)' }, '-=0.9');

    let killed = false;
    let out;
    Promise.all([ready, new Promise((r) => write.eventCallback('onComplete', r))]).then(() => {
      if (killed) return;
      const SWEEP = 0.65;
      const half = (p) => p.getTotalLength() * 0.5;
      out = gsap.timeline({ onComplete: finish })
        .to({}, { duration: 0.2 })
        .addLabel('pink')
        .to(front, { strokeDashoffset: -half(front), strokeWidth: 1000, x: 900, y: 1800, duration: SWEEP, ease: 'power2.inOut' }, 'pink')
        .to(logo, { opacity: 0, duration: 0.15, ease: 'power1.out' }, `pink+=${SWEEP * 0.2}`)
                .to(back, { strokeDashoffset: -half(back), strokeWidth: 1000, x: -900, y: 1800, duration: SWEEP, ease: 'power2.inOut' }, `pink+=${SWEEP * 0.25}`)
        // like two26, the page's entrance waits until the violet has all
        // but gone, so every bit of it plays on a clear screen
        .call(reveal, null, `pink+=${SWEEP * 1.05}`)
        .call(drawNavSign, null, `pink+=${SWEEP * 1.05}`);
    });
    return () => { killed = true; write.kill(); out?.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="ld" role="status" aria-label="Loading">
      <svg className="ld-bg" viewBox="0 0 1500 1093" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="ld-back" d="M1500 0C687.437 32.0206 767.477 1069.1 0 1093" />
        <path className="ld-front" d="M0 0C812.563 32.0206 732.523 1069.1 1500 1093" />
      </svg>
      <svg className="ld-logo" viewBox="0 0 300 220" aria-hidden="true">
        <path className="ld-ink" d={SIGN} />
        <path className="ld-ribbon" d={RIBBON} />
        <circle className="ld-dot" cx="186" cy="30" r="9" />
      </svg>
    </div>
  );
};

export default Loader;
