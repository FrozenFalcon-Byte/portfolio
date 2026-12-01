import React, { useEffect, useRef } from 'react';
import { BADGES } from '../content/site';
import { Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Badges: the Anthropic Academy courses, as a row of stamped seals.

   Each badge is a rough-edged seal in one of the site's colours with a
   small line icon of my own drawing. As the row comes on screen the
   seals drop in one after another with a spin and settle square, and
   their icons draw themselves. Hovering a seal gives it a little turn.
   ------------------------------------------------------------------ */
const ICONS = {
  mesh: (
    <>
      <circle cx="32" cy="32" r="22" />
      <path d="M32 10 L32 54 M10 32 L54 32 M16.5 16.5 L47.5 47.5 M47.5 16.5 L16.5 47.5" />
      <circle cx="32" cy="32" r="7" className="bd-fill" />
    </>
  ),
  code: (
    <>
      <rect x="8" y="12" width="48" height="40" rx="4" />
      <path d="M8 22 H56 M26 30 L19 37 L26 44 M38 30 L45 37 L38 44 M34 28 L30 46" />
    </>
  ),
  steps: (
    <>
      <path d="M8 54 H56 M14 54 V42 H24 V32 H34 V22 H44 V12 H52 V54" />
      <rect x="24" y="42" width="10" height="12" className="bd-fill" />
    </>
  ),
  chat: (
    <>
      <path d="M8 14 H40 V36 H22 L14 44 V36 H8 Z" />
      <path d="M28 26 H56 V48 H50 V56 L42 48 H28 Z" className="bd-fill" />
    </>
  ),
};

const Badges = () => {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      const seals = gsap.utils.toArray('.bd-seal');
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.bd-row', start: 'top 80%', toggleActions: 'play none none reverse' } });
      tl.fromTo(seals, { y: -140, rotate: -120, scale: 0.4, opacity: 0 }, { y: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'back.out(1.5)' });
      seals.forEach((s, i) => {
        const paths = s.querySelectorAll('svg path, svg rect, svg circle');
        paths.forEach((p) => { const l = p.getTotalLength?.() || 200; gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
        tl.to(paths, { strokeDashoffset: 0, duration: 0.7, stagger: 0.05, ease: 'power2.out' }, 0.4 + i * 0.12);
      });
      tl.fromTo('.bd-meta', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0.6);
    }, ref);
    return () => ctx.revert();
  }, []);

  const wobble = (e) => {
    if (reduced()) return;
    gsap.fromTo(e.currentTarget.querySelector('.bd-seal'), { rotate: 0 }, { keyframes: { rotate: [0, -10, 7, -3, 0] }, duration: 0.7, ease: 'power1.inOut', overwrite: true });
  };

  return (
    <section ref={ref} className="bd" aria-labelledby="bd-h">
      <div className="sec-head">
        <div>
          <span className="ds-label sec-cap">Anthropic Academy</span>
          <Display id="bd-h" size="l" duo lines={['Freshly', 'certified']} />
        </div>
        <p className="bd-intro">Four courses on the tools I build with every day: Claude, Claude Code and the Model Context Protocol behind FinMCP and Swarm.</p>
      </div>
      <ul className="bd-row">
        {BADGES.map((b) => (
          <li key={b.t} className={`bd-item bd-item--${b.tone}`} onPointerEnter={wobble}>
            <div className="bd-seal">
              <svg viewBox="0 0 64 64" aria-hidden="true">{ICONS[b.icon]}</svg>
              <b>{b.t}</b>
            </div>
            <span className="bd-meta">Issued {b.date}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Badges;
