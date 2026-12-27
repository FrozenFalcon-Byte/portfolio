import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';

/* A heading that rises out of its mask, line by line, just as it comes into view. */
export default function Rise({ lines, as: Tag = 'h2', className = 'h1', ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const c = gsap.context(() => {
      const parts = gsap.utils.toArray('.clip > *', ref.current);
      gsap.set(parts, { yPercent: 135 });
      ScrollTrigger.create({ trigger: ref.current, start: 'top 98%', once: true, onEnter: () => gsap.to(parts, { yPercent: 0, duration: 0.85, stagger: 0.07 }) });
    });
    return () => c.revert();
  }, []);
  return <Tag ref={ref} className={className} aria-label={lines.join(' ')} {...rest}>{lines.map((l) => <span key={l} className="in-line clip" aria-hidden="true"><span>{l}</span></span>)}</Tag>;
}
