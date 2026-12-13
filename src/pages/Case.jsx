import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PROJECTS } from '../content/projects';
import { useReveal } from '../lib/hooks';
import Sky from '../components/Sky';
import { Arrow } from '../components/Icons';
import PixelText from '../components/PixelText';

export default function Case() {
  const { id } = useParams();
  const ref = useRef(null);
  useReveal(ref, [id]);
  const i = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return (
    <article ref={ref} className="cs">
      <header className="cs-head">
        <Sky className="cs-sky" fade="bottom" seed={i + 4} hole={{ x: 0.5, y: 0.62, rx: 0.5, ry: 0.42 }} />
        <div className="wrap cs-in">
          <Link to="/work" className="label cs-back">← All work</Link>
          <span className="label">{p.n} · {p.kind} · {p.meta}</span>
          <PixelText key={p.id} text={p.title} className="cs-title" />
          <p className="lead">{p.desc}</p>
          <div className="cs-links">{p.links.map((l) => <a key={l.href} className="pill nudge" href={l.href} target="_blank" rel="noreferrer">{l.label} <Arrow /></a>)}</div>
        </div>
      </header>
      <div className="wrap cs-body">
        <figure className="cs-shot rv"><img src={p.img} alt={`${p.title} screenshot`} /></figure>
        <div className="cs-cols">
          <aside className="rv">
            <span className="label">Stack</span>
            <div className="cs-tech">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </aside>
          <div>
            <p className="cs-lead rv">{p.lead}</p>
            <ol className="cs-list">
              {p.details.map((d, k) => <li key={k} className="rv"><span className="label">{String(k + 1).padStart(2, '0')}</span><p>{d}</p></li>)}
            </ol>
          </div>
        </div>
        <Link to={`/work/${next.id}`} className="cs-next lift rv">
          <span className="label">Next</span>
          <PixelText key={next.id} as="b" text={next.title} className="px-text--sm px-text--light" />
          <span className="round"><Arrow className="arr arr--lift" /></span>
        </Link>
      </div>
    </article>
  );
}
