import { useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { BADGES } from '../content/site';

/* The certificates are nearly round, so they roll in along the line and stop upright. */
export default function Badges() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      const rolls = gsap.utils.toArray('.bd-roll');
      rolls.forEach((el, i) => {
        // whole turns only, so each one ends the right way up
        const far = (turns) => -turns * Math.PI * el.offsetWidth;
        const cols = window.innerWidth > 900 ? 4 : 2, turns = 1 + Math.ceil((((i % cols) + 1) * window.innerWidth) / cols / (Math.PI * el.offsetWidth));
        gsap.fromTo(el, { x: () => far(turns), rotation: -360 * turns }, { x: 0, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: el.closest('li'), start: () => `top ${100 - (i % cols) * 3}%`, end: () => `top ${62 - (i % cols) * 4}%`, scrub: 0.5, invalidateOnRefresh: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  const turn = (e) => {
    const img = e.currentTarget.querySelector('img');
    if (reduced() || gsap.isTweening(img)) return;
    gsap.fromTo(img, { rotation: 0 }, { rotation: 360, duration: 1.1, ease: 'loop' });
  };
  return (
    <section ref={root} className="bd" aria-labelledby="bd-h">
      <h2 id="bd-h" className="h2">Certificates</h2>
      <ul className="bd-row">
        {BADGES.map((b) => (
          <li key={b.t} onPointerEnter={turn}>
            <span className="bd-roll"><img src={b.img} alt="" width="184" height="184" draggable="false" /></span>
            <i className="sq" />
            <h3>{b.t}</h3>
            <time>{b.date}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}
