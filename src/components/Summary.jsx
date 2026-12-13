import { useRef } from 'react';
import { SUMMARY } from '../content/v3';
import { useReveal } from '../lib/hooks';
import Sky from './Sky';

/* ryanritzenthaler.com's "What you'll find below": a tall picture on the
   left, a blackletter heading and two short paragraphs on the right. */
export default function Summary() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="summary" ref={ref} className="sec sm">
      <div className="wrap sm-grid">
        <div className="sm-pic rv">
          <Sky className="sm-sky" fade="none" seed={11} speed={0.04} />
          <span className="sm-mono display">AC</span>
          <svg className="sm-badge" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="sm-c" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs>
            <text><textPath href="#sm-c">AGENTS · RETRIEVAL · MCP · FULL-STACK · EVALS · </textPath></text>
            <path d="M100 70 L106 94 L130 100 L106 106 L100 130 L94 106 L70 100 L94 94 Z" />
          </svg>
        </div>
        <div className="sm-copy">
          <span className="label rv">{SUMMARY.kicker}</span>
          <h2 className="blk rv" style={{ '--d': '80ms' }}>{SUMMARY.title[0]}<br />{SUMMARY.title[1]}</h2>
          {SUMMARY.body.map((p, i) => <p key={i} className="sm-p rv" style={{ '--d': `${160 + i * 80}ms` }}>{p}</p>)}
          <i className="sm-dot rv" style={{ '--d': '320ms' }} />
        </div>
      </div>
    </section>
  );
}
