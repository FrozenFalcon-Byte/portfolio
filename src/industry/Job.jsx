import { useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import useScene from './useScene';
import Rise from './Rise';
import { adapter, modules, tenants } from './figures';

const FIG = { emerson: modules, simplesight: tenants, tcs: adapter };

/* One job. Its colour starts as wide as its bar on the calendar and opens to the full page. */
export default function Job({ job }) {
  const root = useRef(null), { canvas } = useScene(FIG[job.id] || modules);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const c = gsap.context(() => {
      gsap.fromTo('.job-bg', { scaleX: job.b - job.a, xPercent: job.a * 100 }, { scaleX: 1, xPercent: 0, ease: 'power2.inOut', scrollTrigger: { trigger: '.job-band', start: 'top 92%', end: 'top 12%', scrub: true } });
    }, root);
    return () => c.revert();
  }, [job]);
  return (
    <article className={`job job--${job.id}`} id={job.id} ref={root} tabIndex={-1} aria-labelledby={`${job.id}-h`} style={{ '--c': `var(--${job.hue})` }}>
      <div className="job-band">
        <i className="job-bg" aria-hidden="true" />
        <div className="job-id">
          <p className="job-when">{job.when}<span>{job.where}</span></p>
          <div><Rise lines={job.org.split(' ')} className="job-h" id={`${job.id}-h`} /><p className="job-role">{job.role}</p></div>
        </div>
        <div className="job-fig"><canvas ref={canvas} aria-hidden="true" /></div>
      </div>
      <div className="job-body wrap">
        <p className="em-say job-lead">{job.lead}</p>
        <div>
          <ul className="job-points">{job.points.map((p) => { const m = p.match(/^([^:]{4,24}): ([\s\S]*)$/); return <li key={p}>{m ? <><b>{m[1]}:</b> {m[2]}</> : p}</li>; })}</ul>
          <ul className="job-stack" aria-label="Tools used">{job.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>
    </article>
  );
}
