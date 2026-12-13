import { useRef } from 'react';
import { ABOUT } from '../content/v3';
import { RECORDS, ABOUT_PAGE, BADGES } from '../content/site';
import { useReveal } from '../lib/hooks';
import Sky from '../components/Sky';

export default function About() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div ref={ref} className="ab">
      <section className="ab-hero">
        <div className="wrap sm-grid">
          <div className="sm-pic rv in">
            <Sky className="sm-sky" fade="none" seed={21} speed={0.04} />
            <span className="sm-mono display">AC</span>
          </div>
          <div className="sm-copy">
            <span className="label">{ABOUT.kicker}</span>
            <h1 className="h-sans">{ABOUT.title[0]}<br />{ABOUT.title[1]}</h1>
            {ABOUT.intro.map((p, i) => <p key={i} className="sm-p">{p}</p>)}
            <dl className="ab-facts">{ABOUT.facts.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <section className="sec ab-sec">
        <div className="wrap">
          <span className="label rv">On the record</span>
          <div className="ab-rec">
            {RECORDS.map((r, i) => (
              <article key={r.org} className="ab-card rv" style={{ '--d': `${(i % 2) * 80}ms` }}>
                <span className="ab-mark">{r.mark}</span>
                <h3>{r.head}</h3>
                <p>{r.body}</p>
                <span className="label">{r.org} · {r.role}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="sec ab-sec">
        <div className="wrap">
          {ABOUT_PAGE.story.map((s, i) => (
            <div key={s.title} className="ab-story rv">
              <span className="label">{String(i + 1).padStart(2, '0')} · {s.kicker}</span>
              <h2 className="h-sans h-sans--md">{s.title}</h2>
              <p className="lead">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sec ab-sec">
        <div className="wrap">
          <span className="label rv">How I work</span>
          <ol className="ab-rules">{ABOUT_PAGE.rules.map((r) => <li key={r.t} className="rv"><b className="h-sans h-sans--md">{r.t}</b><span>{r.d}</span></li>)}</ol>
          <div className="ab-badges rv">{BADGES.map((b) => <img key={b.t} src={b.img} alt={b.t} title={b.t} />)}</div>
        </div>
      </section>
    </div>
  );
}
