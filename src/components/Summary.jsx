import { useRef } from 'react';
import { SUMMARY } from '../content/v3';
import { useReveal } from '../lib/hooks';
import Sky from './Sky';

/* What you'll find below: one huge blackletter line across the page with
   a live pixel tile and the turning badge set into the words, and the two
   short paragraphs in columns underneath. */
export default function Summary() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section id="summary" ref={ref} className="sec sm">
      <div className="wrap">
        <div className="sm-top rv">
          <span className="label">{SUMMARY.kicker}</span>
          <span className="label">Agents · Retrieval · MCP · Full-stack · Evals</span>
        </div>
        <h2 className="blk sm-big">
          <span className="sm-line rv">Agents,<span className="sm-tile" aria-hidden="true"><Sky fade="none" seed={11} speed={0.05} /></span>end</span>
          <span className="sm-line rv" style={{ '--d': '90ms' }}>to end
            <svg className="sm-badge" viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="sm-c" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs>
              <text><textPath href="#sm-c">AGENTS · RETRIEVAL · MCP · FULL-STACK · EVALS · </textPath></text>
              <path d="M100 70 L106 94 L130 100 L106 106 L100 130 L94 106 L70 100 L94 94 Z" />
            </svg>
          </span>
        </h2>
        <div className="sm-cols">
          {SUMMARY.body.map((p, i) => <p key={i} className="rv" style={{ '--d': `${180 + i * 80}ms` }}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}
