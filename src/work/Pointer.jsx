import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { gsap } from '../lib/motion';
import { fine } from './util';

/* A black square that stands in for the pointer over a poster. It carries no
   label, so it never hides what it points at; the words live in the strip. */
const Pointer = forwardRef(function Pointer(_, ref) {
  const root = useRef(null), api = useRef({});
  useEffect(() => {
    if (!fine()) return undefined;
    const el = root.current, tx = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3' }), ty = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3' });
    let shown = false, lx = -1, ly = -1;
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      lx = e.clientX; ly = e.clientY;
      const on = e.target?.closest?.('[data-point]');
      if (on) {
        if (!shown) { gsap.set(el, { x: e.clientX, y: e.clientY }); tx(e.clientX, e.clientX); ty(e.clientY, e.clientY); }
        tx(e.clientX); ty(e.clientY);
      }
      if (!!on !== shown) { shown = !!on; gsap.to(el, { scale: shown ? 1 : 0, duration: 0.25, ease: 'power2.out' }); }
    };
    window.addEventListener('pointermove', move, { passive: true });
    const out = () => { lx = -1; if (shown) { shown = false; gsap.to(el, { scale: 0, duration: 0.2 }); } };
    document.documentElement.addEventListener('pointerleave', out);
    // something changed under a pointer that has not moved
    api.current.check = () => { if (lx >= 0) move({ pointerType: 'mouse', clientX: lx, clientY: ly, target: document.elementFromPoint(lx, ly) }); };
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); gsap.killTweensOf(el); };
  }, []);
  useImperativeHandle(ref, () => ({ check: () => api.current.check?.() }), []);
  return <div ref={root} className="pt" aria-hidden="true"><i /></div>;
});
export default Pointer;
