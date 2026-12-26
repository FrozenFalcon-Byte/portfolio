import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, reduced } from '../lib/motion';
import Chars from './Chars';

export const Arrow = ({ down }) => (
  <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {down ? <path d="M5 1v7.4M1.6 5.2 5 8.6l3.4-3.4" /> : <path d="M1.4 8.6 8.4 1.6M2.6 1.6h5.8v5.8" />}
  </svg>
);

/* The two-part button: a tilted oval with an arrow, joined to a pill.
   On hover colour sweeps through both, each letter swells as the sweep
   passes, the oval rolls over and the arrow leaves and comes back. */
export default function Btn({ children, to, href, onClick, down, className = '', ...rest }) {
  const ref = useRef(null);
  const on = useRef(false);
  const tl = useRef(null);
  useLayoutEffect(() => { gsap.set(ref.current.querySelectorAll('.btn-fill'), { xPercent: -118, autoAlpha: 1 }); }, []);
  useEffect(() => () => tl.current?.kill(), []);

  const play = (enter) => {
    if (on.current === enter) return;
    on.current = enter;
    if (reduced()) return;
    const q = gsap.utils.selector(ref.current);
    tl.current?.kill();
    tl.current = gsap.timeline({ defaults: { overwrite: 'auto' } })
      .fromTo(q('.btn-fill'), { xPercent: enter ? -118 : gsap.getProperty(q('.btn-fill')[0], 'xPercent') }, { xPercent: enter ? 0 : 118, duration: 0.6, ease: 'loop' }, 0)
      .to(q('.ch'), { color: enter ? '#000' : '#fff', duration: 0.1, stagger: enter ? 0.02 : 0.016, ease: 'none' }, 0.2)
      .to(q('.btn-arrow'), { color: enter ? '#000' : '#fff', duration: 0.1, ease: 'none' }, 0.26)
      // once covered, the base takes the colour too, so no dark rim shows at the curve
      .set(q('.btn-oval, .btn-pill'), { backgroundColor: enter ? '#c4f041' : '#000' }, enter ? 0.58 : 0)
      .to(q('.btn-oval'), { rotation: enter ? 200 : 20, duration: 0.7, ease: 'loop' }, 0);
    if (enter) {
      tl.current
        .fromTo(q('.ch'), { scale: 1, rotation: 0, fontWeight: 600 }, {
          keyframes: [
            { scale: 1.32, rotation: (i) => (i % 2 ? 9 : -9), fontWeight: 700, duration: 0.16, ease: 'power2.out' },
            { scale: 1, rotation: 0, fontWeight: 600, duration: 0.34, ease: 'power2.inOut' },
          ], stagger: 0.022,
        }, 0.1)
        .fromTo(q('.btn-arrow svg'), { xPercent: 0, yPercent: 0 }, { xPercent: down ? 0 : 160, yPercent: down ? 160 : -160, duration: 0.24, ease: 'power2.in' }, 0.05)
        .fromTo(q('.btn-arrow svg'), { xPercent: down ? 0 : -160, yPercent: down ? -160 : 160 }, { xPercent: 0, yPercent: 0, duration: 0.42, immediateRender: false }, 0.3);
    } else {
      tl.current.to(q('.ch'), { scale: 1, rotation: 0, fontWeight: 600, duration: 0.2 }, 0).to(q('.btn-arrow svg'), { xPercent: 0, yPercent: 0, duration: 0.2 }, 0);
    }
  };

  const props = {
    ref, className: `btn ${className}`, onClick, 'aria-label': children,
    onPointerEnter: (e) => e.pointerType === 'mouse' && play(true), onPointerLeave: () => play(false),
    onFocus: (e) => e.target.matches(':focus-visible') && play(true), onBlur: () => play(false), ...rest,
  };
  const inside = (
    <>
      <span className="btn-ovalbox" aria-hidden="true"><span className="btn-oval"><i className="btn-fill" /></span><span className="btn-arrow"><Arrow down={down} /></span></span>
      <span className="btn-pill" aria-hidden="true"><i className="btn-fill" /><span className="btn-text"><Chars text={children} /></span></span>
    </>
  );
  if (to) return <Link to={to} {...props}>{inside}</Link>;
  if (href) return <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} {...props}>{inside}</a>;
  return <button type="button" {...props}>{inside}</button>;
}
