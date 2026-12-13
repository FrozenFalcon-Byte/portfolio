import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';
import { ABOUT } from '../content/v3';
import { RECORDS, ABOUT_PAGE, BADGES } from '../content/site';
import { useReveal } from '../lib/hooks';
import Sky from '../components/Sky';

export default function About() {
  const ref = useRef(null);
  useReveal(ref);
  const flow = useRef(null);
  // the rail fills as the reader moves down the steps, and each node lights as the fill reaches it
  useEffect(() => {
    const el = flow.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelector('.fl-fill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } });
      el.querySelectorAll('.fl-step').forEach((st) => gsap.to(st, { scrollTrigger: { trigger: st, start: 'top 65%', toggleClass: 'on' } }));
    }, el);
    return () => ctx.revert();
  }, []);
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
              <article key={r.org} className="ab-card rv" style={{ '--d': `${i * 80}ms` }}>
                <div className="ab-art">
                  <Sky fade="none" seed={i * 5 + 11} level={0.8} />
                  <span className="ab-mark">{r.mark}</span>
                  <span className="ab-no">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="ab-txt">
                  <h3>{r.head}</h3>
                  <p>{r.body}</p>
                  <span className="label">{r.org} · {r.role}</span>
                </div>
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
          <div className="fl-head rv">
            <span className="label">How I work</span>
            <h2 className="h-sans h-sans--md">From first draft<br />to handover</h2>
          </div>
          <ol ref={flow} className="fl">
            <span className="fl-rail" aria-hidden="true"><span className="fl-fill" /></span>
            {ABOUT_PAGE.rules.map((r, i) => (
              <li key={r.t} className="fl-step">
                <span className="fl-node">{String(i + 1).padStart(2, '0')}</span>
                <div className="fl-card">
                  <span className="label">{['Start', 'Show', 'Review', 'Measure', 'Hand over'][i] || 'Step'}</span>
                  <b>{r.t}</b>
                  <span className="fl-d">{r.d}</span>
                </div>
              </li>
            ))}
          </ol>
          <span className="label ab-blabel rv">Courses, Anthropic Academy</span>
          <div className="ab-badges rv">{BADGES.map((b) => <img key={b.t} src={b.img} alt={b.t} title={b.t} />)}</div>
        </div>
      </section>
    </div>
  );
}
