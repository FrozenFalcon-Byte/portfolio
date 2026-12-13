import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false });

/* andreas.vision's one curve, and its card curve. */
export const EASE = 'cubic-bezier(.22,1,.36,1)';
gsap.registerEase?.('move', (t) => 1 - (1 - t) ** 3.2);
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger };
