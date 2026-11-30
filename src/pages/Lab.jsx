import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LAB } from '../content/more';
import { PROJECTS } from '../content/projects';
import { Button, Display, DrawPath, Pill } from '../ds';
import { gsap, reduced } from '../lib/motion';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   /lab: the workshop (v1's isometric town, redrawn flat).

   Story is about time; this page is about structure. Every build is a
   building on its own lot, and each floor is one layer of how the
   thing actually works, bottom up: FinMCP is a ledger with an MCP
   server on it and its clients on top; Swarm is four agent huts and a
   human at the gate. The floors drop in one by one, from the ground,
   as each lot comes on screen. The last lot is empty.
   ------------------------------------------------------------------ */
const SITES = LAB.map((s) => ({ ...s, p: PROJECTS.find((p) => p.id === s.id) })).filter((s) => s.p);

const Lot = ({ s }) => {
  const navigate = useNavigate();
  return (
    <article className={`lb-lot lb-lot--${s.p.acc}`}>
      <div className="lb-site" aria-hidden="true">
        {s.towers.map((t, i) => (
          <div key={i} className="lb-tower" style={{ '--h': t.length }}>
            <span className="lb-roof" />
            {[...t].reverse().map((f, k) => <span key={k} className="lb-floor">{f}</span>)}
          </div>
        ))}
        <i className="lb-ground" />
      </div>
      <div className="lb-info">
        <span className="ds-label">{s.p.n} · {s.p.kind}</span>
        <h2 className="ds-display ds-display--s">{s.p.title}</h2>
        <p>{s.p.desc}</p>
        <p className="sr-only">Layers, bottom up: {s.towers.flat().join(', ')}.</p>
        <Button size="sm" arrow onClick={() => navigate(`/work/${s.p.id}`, { state: { over: true } })}>Open the case</Button>
      </div>
    </article>
  );
};

const Lab = () => {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      ref.current.querySelectorAll('.lb-lot').forEach((lot) => {
        const towers = lot.querySelectorAll('.lb-tower');
        const tl = gsap.timeline({ scrollTrigger: { trigger: lot, start: 'top 78%', toggleActions: 'play none none reverse' } });
        tl.fromTo(lot.querySelector('.lb-ground'), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.out' }, 0);
        towers.forEach((tw, ti) => {
          // bottom floor first: the DOM is roof, top … bottom
          const floors = Array.from(tw.querySelectorAll('.lb-floor')).reverse();
          tl.fromTo(floors, { y: -220, opacity: 0, rotate: () => gsap.utils.random(-8, 8) }, { y: 0, opacity: 1, rotate: 0, duration: 0.55, stagger: 0.12, ease: 'bounce.out' }, 0.15 + ti * 0.1)
            .fromTo(tw.querySelector('.lb-roof'), { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, `>-0.1`);
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="pg-head lb-head">
        <DrawPath className="pg-loop" d="M-20 160 C 180 320, 380 20, 560 160 C 700 270, 800 60, 700 70 C 600 80, 760 300, 980 220 S 1300 40, 1480 160" viewBox="0 0 1440 340" width={40} start="top 90%" preserve="none" />
        <Display as="h1" size="xl" duo play="reveal" lines={['The', 'workshop']} />
        <div className="pg-pills">
          <Pill tone="lime" tilt={-5} size="lg" delay={0.4}>{SITES.length} buildings</Pill>
          <Pill tone="ink" tilt={4} size="lg" delay={0.5}>Every floor is a layer</Pill>
        </div>
        <p className="ds-lead pg-intro">Each build, drawn as what it is made of. Read a building from the ground up: data at the bottom, the people who use it at the top.</p>
      </section>
      <section ref={ref} className="lb" aria-label="Builds">
        {SITES.map((s) => <Lot key={s.id} s={s} />)}
        <article className="lb-lot lb-lot--empty">
          <div className="lb-site lb-site--empty" aria-hidden="true"><span>Lot for sale</span><i className="lb-ground" /></div>
          <div className="lb-info">
            <span className="ds-label">0{SITES.length + 1} · Your problem here</span>
            <h2 className="ds-display ds-display--s">An empty lot</h2>
            <p>There is room at the end of the street. Bring a problem worth a building.</p>
            <Button variant="violet" size="sm" arrow onClick={ui.openTalk}>Let’s build it</Button>
          </div>
        </article>
      </section>
    </>
  );
};

export default Lab;
