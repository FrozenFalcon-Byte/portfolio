import React, { useEffect, useRef } from 'react';
import { BADGES } from '../content/site';
import { Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Badges: the Anthropic Academy course badges, as issued.

   As the row comes on screen the badges drop in one after another,
   spinning and settling square, and their issue dates follow. Hovering
   one gives it a little turn.
   ------------------------------------------------------------------ */
const Badges = () => {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.bd-row', start: 'top 80%', toggleActions: 'play none none reverse' } })
        .fromTo('.bd-seal', { y: -140, rotate: -120, scale: 0.4, opacity: 0 }, { y: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'back.out(1.5)' })
        .fromTo('.bd-meta', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0.5);
    }, ref);
    return () => ctx.revert();
  }, []);

  const wobble = (e) => {
    if (reduced()) return;
    gsap.fromTo(e.currentTarget.querySelector('.bd-wob'), { rotate: 0 }, { keyframes: { rotate: [0, -10, 7, -3, 0] }, duration: 0.7, ease: 'power1.inOut', overwrite: true });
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
          <li key={b.t} className="bd-item" onPointerEnter={wobble}>
            <span className="bd-wob"><img className="bd-seal" src={b.img} alt={`${b.t} badge, Anthropic Academy`} width="344" height="344" loading="lazy" /></span>
            <span className="bd-meta">Issued {b.date}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Badges;
