import { useRef } from 'react';
import { INDUSTRY } from '../content/v3';
import { useReveal } from '../lib/hooks';
import ClockHero from '../components/ClockHero';

export default function Industry() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <ClockHero label="Industry" title="Where I’ve worked" sub="Emerson, SimpleSight Solutions and TCS: what I built and what it taught me." />
      <section ref={ref} className="sec in">
        <div className="wrap">
          {INDUSTRY.map((r, i) => (
            <article key={r.id} className={`in-role${r.pending ? ' in-role--pending' : ''}`}>
              <div className="in-side rv">
                <span className="label">{String(i + 1).padStart(2, '0')} · {r.when}</span>
                <h2 className="h-sans">{r.org}</h2>
                <span className="chip chip--mono">{r.role}</span>
                {r.where !== '—' && <span className="label">{r.where}</span>}
              </div>
              <div className="in-main">
                <p className="lead rv">{r.lead}</p>
                {r.points.length > 0 && (
                  <ol className="in-pts">{r.points.map((pt, k) => <li key={k} className="rv" style={{ '--d': `${k * 50}ms` }}><span className="label">{String(k + 1).padStart(2, '0')}</span><p>{pt}</p></li>)}</ol>
                )}
                {r.stack.length > 0 && <div className="in-stack rv">{r.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
