import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../content/projects';
import { useReveal } from '../lib/hooks';
import ClockHero from '../components/ClockHero';
import { Arrow } from '../components/Icons';

export default function Work() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div className="theme-work">
      <ClockHero label="Work" title="Everything I’ve built" sub="Agent platforms, retrieval systems, full-stack apps and a few classic ML builds." />
      <section ref={ref} className="sec wk">
        <div className="wrap">
          <div className="wk-grid">
            {PROJECTS.map((p, i) => (
              <Link key={p.id} to={`/work/${p.id}`} className={`wk-tile lift rv${i < 3 ? ' wk-tile--big' : ''}`} style={{ '--d': `${(i % 3) * 70}ms` }}>
                <span className="card">
                  <span className="wk-media"><img src={p.img} alt="" loading="lazy" /></span>
                  <span className="round wk-arrow"><Arrow className="arr arr--lift" /></span>
                </span>
                <span className="wk-meta">
                  <span className="label">{p.n} · {p.kind}</span>
                  <b>{p.title}</b>
                  <span className="wk-desc">{p.desc}</span>
                  <span className="wk-tech">{p.tech.slice(0, 5).map((t) => <span key={t} className="chip chip--mono">{t}</span>)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
