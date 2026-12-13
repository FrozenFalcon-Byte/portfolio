import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button, Display, WiggleText, LinkedIn, GitHub, Doc, Mail } from '../ds';
import { PAGES, PERSON, SOCIALS } from '../content/site';
import { ui } from '../lib/ui';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';

const LOOPS = 'M-60 140 C 80 -20, 220 280, 330 120 C 420 -10, 300 -40, 280 60 C 260 170, 520 230, 600 110 S 760 -40, 860 120 C 940 250, 1060 230, 1080 120 C 1100 10, 960 0, 980 110 C 1000 220, 1240 260, 1320 120 S 1460 -10, 1520 80';
const ICON = { LinkedIn, GitHub, Résumé: Doc };

/* two26's footer: a coloured slab with a thin looping texture, a sign-off
   headline, the menus, and the logotype across the whole width. The
   logotype starts squashed flat and grows with the scroll (faster when
   you scroll faster), then bounces fully upright near the bottom. */
const Footer = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const big = el.querySelector('.ft-big');
    if (reduced()) return undefined;
    let done = false;
    const ctx = gsap.context(() => {
      gsap.set(big, { scaleY: 0.15, transformOrigin: '50% 100%' });
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (done) return;
          const v = Math.min(0.25, Math.abs(self.getVelocity()) / 12000);
          if (self.progress > 0.9) {
            done = true;
            gsap.to(big, { scaleY: 1, duration: 1.2, ease: 'elastic.out(1.2, 0.35)', overwrite: true });
            return;
          }
          gsap.to(big, { scaleY: 0.15 + self.progress * 0.6 + v, duration: 0.4, ease: 'power2.out', overwrite: true });
        },
        onLeaveBack: () => { done = false; gsap.to(big, { scaleY: 0.15, duration: 0.4, overwrite: true }); },
      });
      gsap.fromTo(el.querySelectorAll('.ft-loop path'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom bottom', scrub: 1 } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={ref} className="ft on-dark">
      <svg className="ft-loop" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path d={LOOPS} pathLength="1" /></svg>
      <div className="ft-top">
        <div className="ft-sign">
          <Display size="l" tone="paper" lines={['Okay, that’s', 'enough website']} />
          <div className="ft-cta">
            <Button variant="white" size="lg" arrow onClick={ui.openTalk}>Let’s talk</Button>
            <a className="ft-mail" href={`mailto:${PERSON.email}`}><Mail size={18} /><WiggleText>{PERSON.email}</WiggleText></a>
          </div>
        </div>
        <nav className="ft-cols" aria-label="Footer">
          <div>
            <span className="ds-label">Pages</span>
            <ul>{PAGES.map((p) => <li key={p.path}><Link to={p.path}><WiggleText>{p.label}</WiggleText></Link></li>)}</ul>
          </div>
          <div>
            <span className="ds-label">Elsewhere</span>
            <ul>{SOCIALS.map((s) => {
              const Ic = ICON[s.label];
              return <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer">{Ic && <Ic size={16} />}<WiggleText>{s.label}</WiggleText></a></li>;
            })}</ul>
          </div>
        </nav>
      </div>
      <div className="ft-base">
        <span>© {new Date().getFullYear()} {PERSON.first} {PERSON.last}</span>
        <span>Handmade in {PERSON.city}, no templates harmed</span>
      </div>
      <div className="ft-big" aria-hidden="true">Ajinkya<i /></div>
    </footer>
  );
};

export default Footer;
