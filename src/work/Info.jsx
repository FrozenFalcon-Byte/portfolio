import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { Arrow } from '../components/Btn';
import { Words, sweep } from './util';

const rowsOf = (p) => [['Type', p.kind], ['At a glance', p.meta], ['Built with', p.tech.join(', ')], ...(p.links.length ? [['See it', p.links]] : [])];

export function Facts({ p }) {
  return (
    <dl className="facts">
      {rowsOf(p).map(([k, v]) => (
        <div key={k} className="facts-row"><i className="facts-ln" />
          <dt>{k}</dt>
          <dd>{Array.isArray(v) ? v.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="facts-a"><span className="ul">{l.label}</span><Arrow /></a>) : <Words text={v} />}</dd>
        </div>
      ))}
    </dl>
  );
}

/* The left panel of a case: title rises, then each line of facts is wiped on. */
const Info = forwardRef(function Info({ p }, ref) {
  const root = useRef(null), tl = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const q = gsap.utils.selector(root);
    gsap.set(q('.in-title .wi'), { yPercent: 120 });
    gsap.set(q('.facts-ln'), { scaleX: 0 });
    gsap.set(q('.in-desc .wi, dt, dd .wi, .facts-a'), { clipPath: 'inset(-10% 100% -20% 0)' });
    return () => tl.current?.kill();
  }, []);
  useImperativeHandle(ref, () => ({
    root,
    play(at = 0.2) {
      if (reduced()) return;
      const q = gsap.utils.selector(root);
      tl.current = gsap.timeline({ delay: at })
        .to(q('.in-title .wi'), { yPercent: 0, duration: 0.62, ease: 'reveal', stagger: 0.05 }, 0)
        .add(sweep(q('.in-desc .wi')), 0.4);
      q('.facts-row').forEach((r, i) => {
        const t = 0.7 + i * 0.24, s = gsap.utils.selector(r);
        tl.current.to(s('.facts-ln'), { scaleX: 1, duration: 0.4, ease: 'power2.out' }, t)
          .to(s('dt, .facts-a'), { clipPath: 'inset(-10% -2% -20% 0)', duration: 0.4, ease: 'power1.inOut' }, t + 0.06)
          .add(sweep(s('dd .wi')), t + 0.1);
      });
    },
    out() { tl.current?.kill(); return gsap.to(root.current, { y: -14, autoAlpha: 0, duration: reduced() ? 0 : 0.26, ease: 'power2.in' }); },
  }), []);
  return (
    <div ref={root} className="in" data-lenis-prevent>
      <h1 className="in-title" aria-label={p.title}><span aria-hidden="true"><Words text={p.title} /></span></h1>
      <p className="in-desc"><Words text={p.desc} /></p>
      <Facts p={p} />
    </div>
  );
});
export default Info;
