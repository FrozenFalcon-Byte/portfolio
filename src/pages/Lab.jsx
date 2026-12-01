import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LAB } from '../content/more';
import { PROJECTS } from '../content/projects';
import { Button } from '../ds';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { createMetro } from '../lib/metro';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   /lab: the line (madegood.space's scroll-to-rebuild-the-house).

   One pinned screen. On the right, a metro station drawn in thin ink
   lines; on the left, the chapter you are on. Scroll couples a train
   together: every build is a carriage that drops onto the rails, the
   camera moves along to it and its roof lifts to show what is inside.
   The layers listed beside it are how that build actually works,
   bottom up. The last stop is a dashed outline: the carriage nobody
   has built yet. A segment per chapter fills along the bottom.
   ------------------------------------------------------------------ */
const SITES = LAB.map((s) => ({ ...s, p: PROJECTS.find((p) => p.id === s.id) })).filter((s) => s.p);
const N = SITES.length;
const STEPS = N + 2; // empty station, each build, the ghost

const Lab = () => {
  const navigate = useNavigate();
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const metro = createMetro(canvasRef.current, { builds: SITES.map((s) => ({ acc: s.p.acc, n: s.p.n })) });
    const fills = el.querySelectorAll('.lm-segs i');
    let last = -1;
    const update = (prog) => {
      const p = Math.min(STEPS - 0.001, prog * STEPS);
      metro.set(p);
      fills.forEach((f, j) => { f.style.transform = `scaleX(${Math.min(1, Math.max(0, (p - j) / 1))})`; });
      const k = Math.floor(p);
      if (k !== last) { last = k; setAt(k); }
    };
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: () => `+=${window.innerHeight * (STEPS - 0.4)}`,
      pin: true, scrub: reduced() ? false : 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => update(s.progress),
      onRefresh: (s) => { metro.resize(); update(s.progress); },
    });
    update(0);
    metro.jump();
    if (import.meta.env.DEV) window.__metro = metro;
    const onResize = () => metro.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); st.kill(); metro.dispose(); };
  }, []);

  // each chapter's text rises in when it becomes the current one
  useEffect(() => {
    if (reduced()) return;
    const ch = ref.current.querySelector(`.lm-ch[data-i="${at}"]`);
    if (!ch) return;
    gsap.fromTo(ch.querySelectorAll('.lm-a'), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', overwrite: true });
    const th = ref.current.querySelector(`.lm-thumb[data-i="${at}"]`);
    if (th) gsap.fromTo(th, { y: 30, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
  }, [at]);

  const fig = at === 0 ? 'Fig. 00 · The line, empty track'
    : at <= N ? `Fig. ${SITES[at - 1].p.n} · ${SITES[at - 1].p.title}, carriage ${at}`
      : `Fig. 0${N + 1} · The end of the train`;

  return (
    <section ref={ref} className="lm" aria-label="The workshop">
      <canvas ref={canvasRef} className="lm-canvas" aria-hidden="true" />
      <span className="ds-label lm-fig">{fig}</span>

      <div className="lm-chs">
        <div className={`lm-ch ${at === 0 ? 'is-on' : ''}`} data-i="0" aria-hidden={at !== 0}>
          <span className="ds-label lm-a">The workshop</span>
          <h1 className="lm-t lm-a">Every build<br />is a carriage</h1>
          <p className="lm-d lm-a">Seven builds, coupled into one train. Each carriage opens onto how that build actually works.</p>
          <span className="lm-hint lm-a"><i />Scroll to build the train</span>
        </div>
        {SITES.map((s, i) => (
          <div key={s.id} className={`lm-ch ${at === i + 1 ? 'is-on' : ''}`} data-i={i + 1} aria-hidden={at !== i + 1}>
            <span className="ds-label lm-a">{s.p.kind}</span>
            <h2 className="lm-t lm-a"><em>{s.p.n}</em>{s.p.title}</h2>
            <p className="lm-d lm-a">{s.p.desc}</p>
            <ol className="lm-layers lm-a" aria-label="Layers, bottom up">
              {s.towers.flat().map((l, k) => <li key={k}>{l}</li>)}
            </ol>
            <button type="button" className="lm-link lm-a" tabIndex={at === i + 1 ? 0 : -1} onClick={() => navigate(`/work/${s.p.id}`, { state: { over: true } })}>Open the case →</button>
          </div>
        ))}
        <div className={`lm-ch ${at === N + 1 ? 'is-on' : ''}`} data-i={N + 1} aria-hidden={at !== N + 1}>
          <span className="ds-label lm-a">Your problem here</span>
          <h2 className="lm-t lm-a">One empty<br />carriage</h2>
          <p className="lm-d lm-a">There is room at the end of the train. Bring a problem worth building for.</p>
          <span className="lm-a"><Button variant="violet" arrow onClick={ui.openTalk} tabIndex={at === N + 1 ? 0 : -1}>Let’s build it</Button></span>
        </div>
      </div>

      <div className="lm-thumbs" aria-hidden="true">
        {SITES.map((s, i) => <img key={s.id} className={`lm-thumb ${at === i + 1 ? 'is-on' : ''}`} data-i={i + 1} src={s.p.img} alt="" loading="lazy" />)}
      </div>

      <div className="lm-segs" aria-hidden="true">
        {Array.from({ length: STEPS }, (_, j) => <span key={j}><i /></span>)}
      </div>
    </section>
  );
};

export default Lab;
