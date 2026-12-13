import { useEffect, useRef, useState } from 'react';
import { HERO } from '../content/v3';
import { ScrollTrigger } from '../lib/motion';
import { createHeroSky } from '../lib/pixels';

/* andreas.vision's opening, on a pinned stage 1.8 screens tall:
   sky + sentence A -> the sky collapses into a square miniature while
   A fades -> the square flies into sentence B's slot as B pops in. */
const clamp = (v) => Math.min(1, Math.max(0, v));

function Line({ words, start, fade }) {
  return (
    <span className="hl">
      {words.map((w, i) => {
        const n = start + i;
        if (w === '#slot') return <span key={i} className="hw hw--slot" style={{ '--i': n }}><span className="hslot" /></span>;
        return (
          <span key={i} className="hw" style={{ '--i': n, '--dir': n % 2 ? 1 : -1, ...(fade ? { opacity: fade(n) } : null) }}>
            <span className="hw-mark" /><span className="hw-text">{w}</span>
          </span>
        );
      })}
    </span>
  );
}

export default function Hero() {
  const stage = useRef(null), sticky = useRef(null), canvas = useRef(null), slot = useRef(null);
  const [ready, setReady] = useState(() => !!window.__siteReady);
  const [p, setP] = useState(0);
  const st = useRef({ p1: 0, p2: 0, square: null, slot: null });

  useEffect(() => {
    if (window.__siteReady) setReady(true);
    const on = () => setReady(true);
    window.addEventListener('site:ready', on, { once: true });
    return () => window.removeEventListener('site:ready', on);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const measure = () => {
      if (!sticky.current) return; // unmounted mid-scroll (leaving the page)
      const vw = innerWidth, vh = innerHeight;
      const w = Math.round(Math.min(304, vh * 0.36, vw * 0.6));
      st.current.square = { x: (vw - w) / 2, y: vh * 0.415 - w / 2, w };
      const r = slot.current?.getBoundingClientRect(), base = sticky.current.getBoundingClientRect();
      if (r) st.current.slot = { x: r.left - base.left, y: r.top - base.top, w: r.width };
    };
    measure();
    const sky = createHeroSky(canvas.current, () => st.current);
    const trig = ScrollTrigger.create({
      trigger: stage.current, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (s) => {
        const v = s.progress;
        st.current.p1 = clamp(v / 0.42);
        st.current.p2 = clamp((v - 0.5) / 0.38);
        measure();
        setP(v);
      },
    });
    addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => { sky.destroy(); trig.kill(); removeEventListener('resize', measure); };
  }, [ready]);

  const fadeA = (n) => 1 - clamp((p - 0.04 - n * 0.025) / 0.16);
  const swapped = p > 0.48;
  let n = 0;
  return (
    <section ref={stage} className={`hero${ready ? ' ready' : ''}`}>
      <div ref={sticky} className="hero-sticky">
        <canvas ref={canvas} className="sky" aria-hidden="true" />
        <div className="hero-copy">
          <h1 className={`display hero-h${swapped ? ' swapped' : ''}`} aria-label={HERO.b.flat().filter((w) => w !== '#slot').join(' ')}>
            <span className="hb" aria-hidden="true">
              {HERO.a.map((line, li) => { const el = <Line key={li} words={line} start={n} fade={fadeA} />; n += line.length; return el; })}
            </span>
            <span className="ha" aria-hidden="true" ref={(el) => { slot.current = el?.querySelector('.hslot'); }}>
              {(() => { let m = 0; return HERO.b.map((line, li) => { const el = <Line key={li} words={line} start={m} />; m += line.length; return el; }); })()}
            </span>
          </h1>
          <p className="lead hero-lead">{HERO.lead}</p>
        </div>
      </div>
    </section>
  );
}
