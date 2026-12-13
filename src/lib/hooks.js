import { useEffect } from 'react';
import { ScrollTrigger } from './motion';

/* Adds .in to every .rv inside the root as it enters the viewport. */
export function useReveal(ref, deps = []) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    root.querySelectorAll('.rv').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/* Re-measure ScrollTrigger after late layout (fonts, images). */
export const refreshSoon = (() => {
  let t;
  return () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 120); };
})();
