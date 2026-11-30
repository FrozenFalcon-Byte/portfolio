import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

// Still motion: the OS asks for it, or the reader picked it in Settings.
export const reduced = () =>
  typeof window !== 'undefined'
  && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'still');

export const EASE = {
  out: 'expo.out',
  swift: 'power3.inOut',
  pop: 'back.out(1.8)',
  soft: 'power2.out',
};

/* Run a GSAP setup inside a context scoped to `scope`, and return the
   cleanup React expects from an effect. */
export const scoped = (scope, fn) => {
  const ctx = gsap.context(fn, scope);
  return () => ctx.revert();
};

/* Split text into word spans, each holding a letter-masking inner span.
   Rebuilds from the element's text, so calling it twice is safe. */
export const splitWords = (el) => {
  const text = el.dataset.text ?? el.textContent;
  el.dataset.text = text;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return text.split(/\s+/).filter(Boolean).map((w, i, arr) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = w;
    el.appendChild(s);
    if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    return s;
  });
};

export const splitChars = (el) => {
  const text = el.dataset.text ?? el.textContent;
  el.dataset.text = text;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return Array.from(text).map((c) => {
    const s = document.createElement('span');
    s.className = 'ch';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = c === ' ' ? ' ' : c;
    el.appendChild(s);
    return s;
  });
};
