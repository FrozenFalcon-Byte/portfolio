import React, { useEffect, useRef, useState } from 'react';
import { SYSTEMS } from '../content/more';
import { Button, Display } from '../ds';
import { ScrollTrigger, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Emerson, as two pipelines (v1's Experience, in v2's paint).

   Each system is a cream card with its stages on a rail. Scrolling
   past the card runs the pipeline: the rail fills, the stage it has
   reached turns violet, and the line under the rail says what happens
   there. The Retry stage says where it loops back to, which is how the
   self-correcting run is shown rather than described.
   ------------------------------------------------------------------ */
const Pipeline = ({ sys }) => {
  const ref = useRef(null);
  const [head, setHead] = useState(reduced() ? sys.stages.length - 1 : 0);
  const n = sys.stages.length;

  useEffect(() => {
    const el = ref.current;
    if (reduced()) { el.style.setProperty('--p', 1); return undefined; }
    const st = ScrollTrigger.create({
      trigger: el, start: 'top 70%', end: 'bottom 35%', scrub: 0.4,
      onUpdate: (s) => {
        const pos = s.progress * (n - 1);
        el.style.setProperty('--p', (pos / (n - 1)).toFixed(4));
        setHead(Math.round(pos));
      },
    });
    return () => st.kill();
  }, [n]);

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
        {sys.stages.map((s, i) => (
          <li key={s.t} className={`sy-node ${i <= head ? 'is-done' : ''} ${i === head ? 'is-on' : ''}`}>
            <span className="sy-dot">{String(i + 1).padStart(2, '0')}</span>
            <span className="sy-name">{s.t}</span>
            {sys.loop && i === sys.loop[0] && <span className="sy-loop" aria-label={`Loops back to ${sys.stages[sys.loop[1]].t}`}>↺ back to {sys.stages[sys.loop[1]].t}</span>}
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
