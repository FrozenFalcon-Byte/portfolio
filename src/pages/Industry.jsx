import { useRef } from 'react';
import { INDUSTRY } from '../content/v3';
import { useReveal } from '../lib/hooks';
import ClockHero from '../components/ClockHero';
import Sky from '../components/Sky';

export default function Industry() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <ClockHero label="Industry" title="Where I’ve worked" sub="Emerson, SimpleSight Solutions and TCS: what I built and what it taught me." />
      <section ref={ref} className="sec in">
        <div className="wrap">
          {INDUSTRY.map((r, i) => (
            <article key={r.id} className="in-role">
              <div className="in-band rv">
                <Sky fade="none" seed={i * 7 + 2} level={0.85} />
                <div className="in-band-in">
                  <div className="in-band-top">
                    <span className="in-tag">{r.when}</span>
                    <span className="in-tag">{r.role}{r.where !== '—' ? ` · ${r.where}` : ''}</span>
                  </div>
                  <h2 className="in-org">{r.org}</h2>
                </div>
              </div>
              <div className="in-body">
                <div className="in-lead-col rv">
                  <p className="in-lead">{r.lead}</p>
                  {r.stack.length > 0 && <div className="in-stack">{r.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
                </div>
                {r.points.length > 0 && (
                  <ol className="in-pts">{r.points.map((pt, k) => <li key={k} className="rv" style={{ '--d': `${k * 60}ms` }}><span className="in-n">{String(k + 1).padStart(2, '0')}</span><p>{pt}</p></li>)}</ol>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
