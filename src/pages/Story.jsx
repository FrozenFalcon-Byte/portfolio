import React, { useEffect, useRef } from 'react';
import { STORY } from '../content/more';
import { Button, Display, DrawPath, Pill } from '../ds';
import { gsap, reduced } from '../lib/motion';
import Glyph from '../components/Glyph';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   /story: the whole reel as one sentence (gsap.com's sideways strip).

   A dark band pins and one long sentence in giant type slides through
   it. Plain words sit dim and light up as they cross the screen. The
   words that matter each do their own thing on the way past: pills
   drop in, letters wave, a number grows huge, an asterisk spins with
   the scroll, the retry loop draws itself with its bezier handles,
   and a square turns over before the last word hops into place.
   Under the band, the ten chapters are listed in full.
   ------------------------------------------------------------------ */
const W = (t) => ({ w: t });
const SENTENCE = [
  W('A'), W('small'), W('round'), W('mark'), { glyph: 'face' }, W('left'), W('a'), W('lecture'), W('hall'), W('in'), W('Pune'),
  W('and'), W('learned'), W('a'), W('model'), W('is'), { pill: 'easy to call', tone: 'lime' }, W('and'),
  { wave: 'hard to trust' }, { star: true },
  W('So'), W('everything'), W('it'), W('builds'), { pill: 'checks', tone: 'cyan' }, { curve: true }, { pill: 'retries', tone: 'violet' }, W('then'), { pill: 'ships', tone: 'lime' },
  W('At'), W('Emerson,'), W('reports'), { pill: 'write themselves', tone: 'violet' }, W('and'), W('plain'), W('words'), W('become'), { pill: 'checked SQL', tone: 'cyan' },
  { huge: 'Four' }, W('agents'), W('fix'), W('a'), W('flaky'), W('test,'), { pill: 'one human', tone: 'pink' }, W('merges,'),
  W('and'), W('retrieval'), W('learns'), W('to'), W('say'), { wave: '“I don’t know.”' },
  W('Every'), W('floor,'), { pill: 'React → Postgres', tone: 'lime' }, W('built'), W('by'), W('hand.'),
  { huge: '9.55' }, W('on'), W('the'), W('side,'), W('a'), W('paper'), W('at'), { pill: 'IEEE ICICIS', tone: 'violet' },
  W('and'), W('at'), W('the'), W('end'), W('of'), W('the'), W('street'), { cube: true }, W('an'), { hop: 'empty lot.' },
];

const Token = ({ t }) => {
  if (t.w) return <span className="sx-w">{t.w}</span>;
  if (t.pill) return <span className={`sx-pill sx-pill--${t.tone}`}>{t.pill}</span>;
  if (t.wave) return <span className="sx-wave">{[...t.wave].map((c, i) => <span key={i}>{c === ' ' ? ' ' : c}</span>)}</span>;
  if (t.huge) return <span className="sx-huge">{t.huge}</span>;
  if (t.hop) return <span className="sx-hop">{t.hop}</span>;
  if (t.glyph) return <span className="sx-glyph" aria-hidden="true"><Glyph kind={t.glyph} /></span>;
  if (t.star) {
    return (
      <span className="sx-star" aria-hidden="true">
        <svg viewBox="0 0 100 100">{[0, 30, 60, 90, 120, 150].map((r) => <line key={r} x1="50" y1="8" x2="50" y2="92" transform={`rotate(${r} 50 50)`} />)}</svg>
      </span>
    );
  }
  if (t.curve) {
    return (
      <span className="sx-curve" aria-hidden="true">
        <svg viewBox="0 0 220 140">
          <line className="sx-h" x1="20" y1="110" x2="90" y2="110" /><line className="sx-h" x1="200" y1="30" x2="130" y2="30" />
          <path d="M20 110 C 90 110, 130 30, 200 30" />
          <rect className="sx-k" x="12" y="102" width="16" height="16" rx="3" /><rect className="sx-k" x="192" y="22" width="16" height="16" rx="3" />
          <circle className="sx-k" cx="90" cy="110" r="7" /><circle className="sx-k" cx="130" cy="30" r="7" />
        </svg>
      </span>
    );
  }
  if (t.cube) return <span className="sx-cube" aria-hidden="true" />;
  return null;
};

const Chapter = ({ p, i }) => (
  <li className="sx-ch">
    <span className="sx-ch-n">{String(i + 1).padStart(2, '0')}</span>
    <div className="sx-ch-h">
      <span className="ds-label">{p.kicker}</span>
      <h2 className="ds-display ds-display--s">{p.title.join(' ')}</h2>
    </div>
    <div className="sx-ch-b">
      {p.lines.map((l) => <p key={l}>{l}</p>)}
      {p.chips && <p className="sx-ch-chips">{p.chips.join('  →  ')}</p>}
      {p.quote && <p className="sx-ch-quote">“{p.quote}”</p>}
    </div>
  </li>
);

const Story = () => {
  const ref = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    const track = el.querySelector('.sx-track');
    const q = (s) => Array.from(el.querySelectorAll(s));
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const dist = () => track.scrollWidth - window.innerWidth;
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      const at = (node, start = 'left 82%', extra = {}) => ({ trigger: node, containerAnimation: slide, start, ...extra });
      const play = (node) => at(node, 'left 82%', { toggleActions: 'play none none reverse' });

      gsap.fromTo(el.querySelector('.sx-bar i'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, scrub: true } });

      // plain words: dim until they cross into the middle of the screen
      q('.sx-w').forEach((w) => gsap.fromTo(w, { color: 'rgba(255,255,255,0.16)' }, { color: '#ffffff', ease: 'none', scrollTrigger: at(w, 'left 88%', { end: 'left 55%', scrub: true }) }));
      // pills drop in from below and land square
      q('.sx-pill').forEach((p) => gsap.fromTo(p, { yPercent: 140, scale: 0.5, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2)', scrollTrigger: play(p) }));
      // letters jump one after another
      q('.sx-wave').forEach((w) => gsap.fromTo(w.children, { yPercent: 0, color: 'rgba(255,255,255,0.16)' }, {
        keyframes: { yPercent: [0, -45, 0], ease: 'power2.inOut' }, color: '#ffffff', duration: 0.6, stagger: 0.04, scrollTrigger: play(w),
      }));
      // the big numbers grow with the scroll
      q('.sx-huge').forEach((h) => gsap.fromTo(h, { scale: 0.3 }, { scale: 1, ease: 'none', scrollTrigger: at(h, 'left 100%', { end: 'left 50%', scrub: true }) }));
      q('.sx-hop').forEach((h) => gsap.fromTo(h, { y: 0 }, { keyframes: { y: [0, -90, 0], ease: 'power2.inOut' }, duration: 0.8, scrollTrigger: play(h) }));
      // the asterisk spins as long as it is on screen
      q('.sx-star svg').forEach((s) => gsap.fromTo(s, { rotate: 0 }, { rotate: 540, ease: 'none', scrollTrigger: at(s, 'left right', { end: 'right left', scrub: true }) }));
      q('.sx-glyph').forEach((g) => gsap.fromTo(g, { scale: 0 }, { scale: 1, duration: 0.8, ease: 'back.out(2.5)', scrollTrigger: play(g) }));
      // the retry loop draws itself, handles first
      q('.sx-curve').forEach((c) => {
        const path = c.querySelector('path');
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len });
        gsap.timeline({ scrollTrigger: at(c, 'left 90%', { end: 'left 40%', scrub: true }) })
          .fromTo(c.querySelectorAll('.sx-k'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.1, duration: 0.3 })
          .fromTo(c.querySelectorAll('.sx-h'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.2)
          .to(path, { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 0.3);
      });
      // the square turns over, then the last word hops
      q('.sx-cube').forEach((c) => gsap.fromTo(c, { rotate: 0, scale: 0.4 }, { rotate: 360, scale: 1, ease: 'none', scrollTrigger: at(c, 'left 95%', { end: 'left 50%', scrub: true }) }));
    });

    const rows = listRef.current.querySelectorAll('.sx-ch');
    const fades = gsap.utils.toArray(rows).map((r) => gsap.fromTo(r, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 88%', toggleActions: 'play none none reverse' } }));
    return () => { mm.revert(); fades.forEach((f) => { f.scrollTrigger?.kill(); f.kill(); }); };
  }, []);

  return (
    <>
      <section className="pg-head st-head">
        <DrawPath className="pg-loop" d="M-20 220 C 200 40, 420 300, 640 160 C 800 60, 700 -20, 640 80 C 560 220, 940 340, 1140 180 S 1420 80, 1480 200" viewBox="0 0 1440 340" width={40} start="top 90%" preserve="none" />
        <Display as="h1" size="xl" duo play="reveal" lines={['The whole', 'reel']} />
        <div className="pg-pills">
          <Pill tone="ink" size="lg" delay={0.4}>One sentence</Pill>
          <Pill tone="lime" size="lg" delay={0.5}>Scroll sideways</Pill>
        </div>
        <p className="ds-lead pg-intro">Agents, retrieval and the products around them, told in one breath. The chapters are below it.</p>
      </section>

      <section ref={ref} className="sx on-dark" aria-label="The story in one sentence">
        <p className="sr-only">{SENTENCE.map((t) => t.w || t.pill || t.wave || t.huge || t.hop || '').filter(Boolean).join(' ')}</p>
        <div className="sx-track" aria-hidden="true">
          {SENTENCE.map((t, i) => <Token key={i} t={t} />)}
        </div>
        <span className="sx-bar" aria-hidden="true"><i /></span>
      </section>

      <section className="sx-list" aria-labelledby="sx-list-h">
        <div className="sec-head">
          <div>
            <span className="ds-label sec-cap">Ten chapters</span>
            <Display id="sx-list-h" size="l" duo lines={['The reel,', 'in full']} />
          </div>
        </div>
        <ol ref={listRef} className="sx-chs">
          {STORY.map((p, i) => <Chapter key={p.kicker} p={p} i={i} />)}
        </ol>
        <div className="sx-end">
          <Button to="/work" size="lg" arrow>See the seven builds</Button>
          <Button variant="violet" size="lg" onClick={ui.openTalk}>Build the eighth with me</Button>
        </div>
      </section>
    </>
  );
};

export default Story;
