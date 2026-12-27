import { useEffect, useRef } from 'react';
import { reduced } from '../lib/motion';

/* Calls fn at a steady pace while the element is on screen and nobody is busy
   with it: the mouse over `quiet`, a finger just lifted, focus inside, or `off`. */
export default function useBeat(ref, fn, ms, { quiet, off = false } = {}) {
  const f = useRef(fn);
  f.current = fn;
  useEffect(() => {
    const el = ref.current;
    if (!el || off || reduced()) return undefined;
    const area = quiet ? el.querySelector(quiet) : null;
    let seen = false, over = false, rest = 0;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: '-8% 0px' });
    io.observe(el);
    const enter = (e) => { if (e.pointerType === 'mouse') over = true; };
    const leave = () => { over = false; };
    const touch = (e) => { if (e.pointerType !== 'mouse') rest = performance.now() + 6000; };
    area?.addEventListener('pointerenter', enter);
    area?.addEventListener('pointerleave', leave);
    area?.addEventListener('pointerdown', touch);
    const id = setInterval(() => {
      if (!seen || over || document.hidden || performance.now() < rest) return;
      if (area?.querySelector(':focus-visible')) return;
      f.current();
    }, ms);
    return () => {
      clearInterval(id); io.disconnect();
      area?.removeEventListener('pointerenter', enter);
      area?.removeEventListener('pointerleave', leave);
      area?.removeEventListener('pointerdown', touch);
    };
  }, [ref, ms, quiet, off]);
}
