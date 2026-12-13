import { useRef } from 'react';
import { INDUSTRY } from '../content/v3';
import { useReveal } from '../lib/hooks';
import ClockHero from '../components/ClockHero';
import Sky from '../components/Sky';

// 5 x 7 pixel capitals for the monogram on each band
const G = {
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
};
const THEME = ['#ffffff', '#82dfae', '#10b866'];
const MONO = { emerson: 'EMR', simplesight: 'SS', tcs: 'TCS' };
function Mono({ text }) {
  const cells = [...text].flatMap((ch, k) => (G[ch] || []).flatMap((row, y) => [...row].map((c, x) => (c === '1' ? [k * 6 + x, y] : null)).filter(Boolean)));
  return (
    <svg className="in-mono" viewBox={`-0.5 -0.5 ${text.length * 6} 8`} shapeRendering="crispEdges" aria-hidden="true">
      {cells.map(([x, y]) => <rect key={`s${x}-${y}`} x={x + 0.35} y={y + 0.35} width="1" height="1" fill="#10b866" />)}
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#000" />)}
    </svg>
  );
}

export default function Industry() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div className="theme-ind">
      <ClockHero label="Industry" title="Where I’ve worked" sub="Emerson, SimpleSight Solutions and TCS: what I built and what it taught me." />
      <section ref={ref} className="sec in">
        <div className="wrap">
          {INDUSTRY.map((r, i) => (
            <article key={r.id} className="in-role">
              <div className="in-band rv">
                <Sky fade="none" seed={i * 7 + 2} level={0.85} palette={THEME} />
                <div className="in-band-in">
                  <div className="in-band-top">
                    <span className="in-tag">{r.when}</span>
                    <span className="in-tag">{r.role}{r.where !== '—' ? ` · ${r.where}` : ''}</span>
                  </div>
                  <h2 className="in-org">{r.org}</h2>
                  {MONO[r.id] && <Mono text={MONO[r.id]} />}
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
    </div>
  );
}
