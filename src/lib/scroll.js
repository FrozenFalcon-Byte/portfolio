import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduced } from './motion';

let lenis = null;
const locks = new Set();

export function startScroll() {
  if (reduced()) return () => {};
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  if (locks.size) lenis.stop();
  return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null; };
}

/* Several things can hold the page still at once; it moves again when all let go. */
export function lockScroll(key) {
  locks.add(key); lenis?.stop(); document.documentElement.classList.add('is-locked');
  return () => {
    locks.delete(key);
    if (locks.size) return;
    document.documentElement.classList.remove('is-locked'); lenis?.start();
  };
}

export function jumpTo(y) {
  lenis?.resize();                       // it may still know the height of the page before
  window.scrollTo(0, y);
  lenis?.scrollTo(y, { immediate: true, force: true });
}

export function glideTo(target, opts) {
  if (lenis) lenis.scrollTo(target, { duration: 1.4, ...opts });
  else if (typeof target === 'number') window.scrollTo(0, target);
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView();
}
