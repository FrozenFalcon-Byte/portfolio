import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { WORK_INTRO } from '../content/site';
import Btn from '../components/Btn';
import Poster from './Poster';
import { WORKS, N } from './works';
import '../styles/work.css';

/* The home page's way in to the work: the picker's strip laid on its side.
   One poster is open; the others wait as plain colour with a name on. Touch, hover or focus moves on. */
const FOUR = WORKS.slice(0, 4);

export default function Teaser() {
  const root = useRef(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    if (reduced()) return undefined;
    const q = gsap.utils.selector(root), items = q('.ts-item');
    gsap.set(items, { clipPath: 'inset(100% 0% 0% 0% round 15px)' });
    gsap.set(q('.ts-title .ts-line > span'), { yPercent: 115 });
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top 68%', once: true,
      onEnter: () => {
        gsap.to(q('.ts-title .ts-line > span'), { yPercent: 0, duration: 0.9, stagger: 0.08 });
        gsap.to(items, { clipPath: 'inset(0% 0% 0% 0% round 15px)', duration: 1.05, ease: 'loop', stagger: 0.08, clearProps: 'clipPath' });
      },
    });
    return () => { st.kill(); gsap.killTweensOf(items); };
  }, []);

  const p = FOUR[on];
  return (
    <section ref={root} className="ts wrap" aria-label="Selected work">
      <div className="ts-head">
        <h2 className="h2 ts-title" aria-label="Seven things I built"><span className="ts-line clip" aria-hidden="true"><span>Seven things</span></span><span className="ts-line clip" aria-hidden="true"><span>I built</span></span></h2>
        <p className="lead">{WORK_INTRO}</p>
      </div>
      <ul className="ts-strip">
        {FOUR.map((x, i) => (
          <li key={x.id} className={`ts-item${i === on ? ' is-on' : ''}`}>
            <Link to={`/work/${x.id}`} className="ts-a" aria-label={`${x.title}, ${x.kind}`} draggable="false"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)} onFocus={() => setOn(i)}
              onClick={(e) => { if (i !== on && e.detail > 0 && window.matchMedia('(hover: none)').matches) { e.preventDefault(); setOn(i); } }}>
              <span className="ts-art"><Poster look={x.look} /></span>
              <span className="ts-tab" aria-hidden="true"><span>{x.n}</span><b>{x.title}</b></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="ts-foot">
        <p className="ts-now" aria-hidden="true"><span className="ts-no">{p.n} / {String(N).padStart(2, '0')}</span><b>{p.title}</b><span>{p.kind}</span></p>
        <Btn to="/work">See all the work</Btn>
      </div>
    </section>
  );
}
