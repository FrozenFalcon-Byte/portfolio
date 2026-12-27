import { gsap } from '../lib/motion';
import { CustomEase } from 'gsap/CustomEase';

CustomEase.create('reveal', '.16,1,.3,1');   // text rising out of a mask
CustomEase.create('panel', '.65,0,.35,1');   // colour and panels
CustomEase.create('leave', '.7,0,.84,0');    // text going away

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const mod = (a, n) => ((a % n) + n) % n;
export const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const pad = (n) => String(n).padStart(2, '0');

/* Each word sits in its own mask. */
export function Words({ text }) {
  return text.split(' ').map((w, i) => <span key={i}><span className="wm"><span className="wi">{w}</span></span>{' '}</span>);
}

/* Words wiped on from the left, white at the leading edge. */
export const sweep = (words, at = 0) => gsap.timeline({ delay: at })
  .fromTo(words, { clipPath: 'inset(-10% 100% -20% 0)' }, { clipPath: 'inset(-10% -2% -20% 0)', duration: 0.48, ease: 'power1.inOut', stagger: 0.024 }, 0)
  .fromTo(words, { color: '#fff' }, { color: '#000', duration: 0.42, ease: 'power2.in', stagger: 0.024 }, 0.1);
