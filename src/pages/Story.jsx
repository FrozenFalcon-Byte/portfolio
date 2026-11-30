import React, { useEffect, useRef } from 'react';
import { STORY } from '../content/more';
import { Button, Display, DrawPath, Pill } from '../ds';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import Glyph from '../components/Glyph';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   /story: the whole reel, panel by panel (v1's graphic novel, redrawn).

   The panels sit side by side on one strip. The strip pins and the
   scroll slides it along, with a fat violet line drawn through every
   panel as you go. Inside each panel, the headline rises, the copy
   follows and the panel's prop (a row of steps, a chat bubble) plays
   as the panel reaches the middle of the screen. On a phone the
   panels simply stack.
   ------------------------------------------------------------------ */
const LINE = (n) => {
  // one long hand-drawn loop per panel, joined end to end
  let d = 'M-40 520';
  for (let i = 0; i < n; i += 1) {
    const x = i * 1000;
    d += ` C ${x + 220} 300, ${x + 420} 760, ${x + 560} 560 C ${x + 680} 380, ${x + 520} 300, ${x + 480} 420 C ${x + 440} 560, ${x + 820} 700, ${x + 1000} 520`;
  }
  return d;
};

const Panel = ({ p, i }) => (
  <article className={`st-panel st-panel--${p.tone}`} aria-labelledby={`st-${i}`}>
    <div className="st-top">
      <span className="st-num">{String(i + 1).padStart(2, '0')}</span>
      <span className="ds-label">{p.kicker}</span>
    </div>
    <h2 id={`st-${i}`} className="ds-display ds-display--l st-title">
      {p.title.map((l, k) => <span key={k} className="ds-line"><span>{k === p.title.length - 1 ? <em>{l}</em> : l}</span></span>)}
    </h2>
    <div className="st-body">
      {p.lines.map((l) => <p key={l}>{l}</p>)}
    </div>
    <div className="st-prop">
      {p.chips && (
        <ol className="st-chips">
          {p.chips.map((c, k) => <li key={c} style={{ '--r': `${((k * 7) % 9) - 4}deg` }}>{c}</li>)}
        </ol>
      )}
      {p.quote && <p className="st-quote">{p.quote}</p>}
      {p.end && (
        <div className="st-cta">
          <Button to="/work" variant="white" size="lg" arrow>See the seven builds</Button>
          <Button variant="ink" size="lg" onClick={ui.openTalk}>Build the eighth with me</Button>
        </div>
      )}
      <span className="st-glyph" aria-hidden="true"><Glyph kind={p.art} /></span>
    </div>
  </article>
);

const Story = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const track = el.querySelector('.st-track');
    const panels = Array.from(el.querySelectorAll('.st-panel'));
    if (reduced()) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const dist = () => track.scrollWidth - window.innerWidth;
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      gsap.fromTo(el.querySelector('.st-line path'), { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, scrub: 0.8, invalidateOnRefresh: true },
      });
      panels.forEach((p) => {
        gsap.timeline({ scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 70%', toggleActions: 'play none none reverse' } })
          .fromTo(p.querySelectorAll('.st-title .ds-line > span'), { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 0.8, stagger: 0.1, ease: 'back.out(1.4)' })
          .fromTo(p.querySelectorAll('.st-body p'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 0.2)
          .fromTo(p.querySelectorAll('.st-chips li, .st-quote, .st-cta'), { scale: 0.4, opacity: 0, rotate: 8 }, { scale: 1, opacity: 1, rotate: (k, c) => getComputedStyle(c).getPropertyValue('--r') || 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2.2)' }, 0.35)
          .fromTo(p.querySelector('.st-glyph'), { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(2.5)' }, 0.3);
      });
      // panels lean a little while the strip moves, and settle when it stops
      const lean = gsap.quickTo(panels, 'skewX', { duration: 0.5, ease: 'power3.out' });
      const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: () => `+=${dist()}`, onUpdate: (s) => lean(gsap.utils.clamp(-4, 4, s.getVelocity() / -400)) });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <section className="pg-head st-head">
        <DrawPath className="pg-loop" d="M-20 220 C 200 40, 420 300, 640 160 C 800 60, 700 -20, 640 80 C 560 220, 940 340, 1140 180 S 1420 80, 1480 200" viewBox="0 0 1440 340" width={40} start="top 90%" preserve="none" />
        <Display as="h1" size="xl" duo play="reveal" lines={['The whole', 'reel']} />
        <div className="pg-pills">
          <Pill tone="ink" tilt={-4} size="lg" delay={0.4}>Ten panels</Pill>
          <Pill tone="lime" tilt={5} size="lg" delay={0.5}>Scroll sideways</Pill>
        </div>
        <p className="ds-lead pg-intro">Agents, retrieval and the products around them, told panel by panel.</p>
      </section>
      <section ref={ref} className="st" aria-label="The story">
        <div className="st-track">
          <svg className="st-line" viewBox={`0 0 ${STORY.length * 1000} 900`} preserveAspectRatio="none" aria-hidden="true">
            <path d={LINE(STORY.length)} pathLength="1" />
          </svg>
          {STORY.map((p, i) => <Panel key={p.kicker} p={p} i={i} />)}
        </div>
      </section>
    </>
  );
};

export default Story;
