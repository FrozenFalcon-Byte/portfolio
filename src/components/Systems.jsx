import React, { useEffect, useRef, useState } from 'react';
import { SYSTEMS } from '../content/more';
import { Button, Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Emerson, as two pipelines (v1's Experience, in v2's paint).

   Each system is a cream card with its stages on a rail. Scrolling
   Once the card is on screen the pipeline runs by itself: the rail
   fills, the stage it has reached lights up, and the line under the
   rail says what happens there. In the PMO run, Retry sends it back:
   an arc draws from Retry to SQL over the rail, the head runs back,
   and the run goes round again before it reaches the report.
   ------------------------------------------------------------------ */
const Pipeline = ({ sys }) => {
  const ref = useRef(null);
  const [head, setHead] = useState(reduced() ? sys.stages.length - 1 : 0);
  const n = sys.stages.length;

  useEffect(() => {
    const el = ref.current;
    if (reduced()) { el.style.setProperty('--p', 1); el.style.setProperty('--arc', 0); return undefined; }
    const ctx = gsap.context(() => {
      const pos = { v: 0 };
      const show = () => {
        el.style.setProperty('--p', (pos.v / (n - 1)).toFixed(4));
        setHead(Math.round(pos.v));
      };
      el.style.setProperty('--arc', 1);
      const tl = gsap.timeline({
        paused: true,
        scrollTrigger: { trigger: el, start: 'top 65%', once: true, onEnter: () => tl.play() },
      });
      // stage to stage, with a short stop on each
      const to = (i, d = 0.5) => tl.to(pos, { v: i, duration: d, ease: 'power2.inOut', onUpdate: show }).to({}, { duration: 0.9 });
      const [from, back] = sys.loop || [n - 1, n - 1];
      for (let i = 1; i <= from; i += 1) to(i);
      if (sys.loop) {
        tl.to(el, { '--arc': 0, duration: 0.7, ease: 'power2.inOut' });
        to(back, 0.8);
        for (let i = back + 1; i <= from; i += 1) to(i, 0.35);
      }
      for (let i = from + 1; i < n; i += 1) to(i);
    }, el);
    return () => ctx.revert();
  }, [n, sys.loop]);

  const at = sys.stages[head];
  return (
    <article ref={ref} className={`sy-card sy-card--${sys.tone}`}>
      <header className="sy-top">
        <div>
          <span className="ds-label">{sys.sub}</span>
          <h3 className="ds-display ds-display--s">{sys.name}</h3>
        </div>
        <p className="sy-lead">{sys.lead}</p>
      </header>
      <ol className="sy-rail" style={{ '--n': n }}>
        <i className="sy-track" aria-hidden="true"><b /></i>
        {sys.loop && (
          <span className="sy-arc" aria-hidden="true" style={{ '--a': sys.loop[1], '--b': sys.loop[0] }}>
            <i />
            <em>↺ back to {sys.stages[sys.loop[1]].t}</em>
          </span>
        )}
        {sys.stages.map((s, i) => (
          <li key={s.t} className={`sy-node ${i <= head ? 'is-done' : ''} ${i === head ? 'is-on' : ''}`}>
            <span className="sy-dot">{String(i + 1).padStart(2, '0')}</span>
            <span className="sy-name">{s.t}</span>
          </li>
        ))}
      </ol>
      <p className="sy-say" aria-live="polite"><b>{at.t}.</b> {at.c}</p>
    </article>
  );
};

const Systems = () => (
  <section className="sy" aria-labelledby="sy-h">
    <div className="sec-head">
      <span className="ds-label sec-cap">Right now · Emerson</span>
      <Display id="sy-h" size="l" duo lines={['Two agents,', 'in production']} />
    </div>
    <div className="sy-list">
      {SYSTEMS.map((s) => <Pipeline key={s.id} sys={s} />)}
    </div>
    <div className="sy-more">
      <p className="ds-lead">The graphs behind both, node by node.</p>
      <Button to="/experience" variant="ink" size="lg" arrow>See the architecture</Button>
    </div>
  </section>
);

export default Systems;
