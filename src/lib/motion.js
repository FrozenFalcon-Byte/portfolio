import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, CustomEase);
gsap.config({ nullTargetWarn: false });

/* One slow-fast-slow curve moves big things; `out` lands small ones.
   Mirrored in CSS as --ease and --out. */
CustomEase.create('loop', '.84,0,.16,1');
CustomEase.create('land', '.22,1,.36,1');
gsap.defaults({ ease: 'land', duration: 0.8 });

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };
