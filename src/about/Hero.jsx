import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { stage } from '../lib/stage';
import { ABOUT } from '../content/site';
import { createLetters } from './letters';

const WORDS = ABOUT.title[1].split(' ');

/* The headline is the picture: one short line standing on three very tall words.
   The panel below pushes up as you scroll and squeezes them back to normal size. */
export default function Hero() {
  const root = useRef(null), canvas = useRef(null), small = useRef(null);
  const art = useRef(null);

  useLayoutEffect(() => {
    const el = root.current, panel = el.nextElementSibling, still = reduced();
    const a = createLetters(canvas.current, WORDS, small.current);
    art.current = a;
    let stand = 0, seen = true, before = 0;
    const size = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), w = el.clientWidth, h = el.clientHeight, stacked = w < 760;
      const pad = parseFloat(getComputedStyle(small.current).getPropertyValue('--pad')) * rem;
      canvas.current.style.height = `${h}px`;
      a.size({ w, h, pad, stacked, top: rem * (stacked ? 5.3 : 5.6) + small.current.offsetHeight });
      stand = a.drop() + rem * (stacked ? 0.9 : 1.1);
      tick(before, 0);
    };
    function tick(t, ms) {
      const y = panel.getBoundingClientRect().top - el.getBoundingClientRect().top;
      seen = y > 0 && panel.getBoundingClientRect().top > -40;
      if (!seen) return;
      before = t;
      a.setFloor(y - stand);
      a.frame(t, Math.min(0.05, ms / 1000), still);
    }
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    if (still) return () => ro.disconnect();
    const off = stage.onOpen(() => a.start(gsap.ticker.time + 0.12));
    gsap.ticker.add(tick);
    return () => { ro.disconnect(); off(); gsap.ticker.remove(tick); };
  }, []);

  useEffect(() => {
    if (reduced()) return undefined;
    const el = root.current, at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const move = (e) => { if (e.pointerType === 'mouse') art.current.point(...at(e)); };
    const leave = () => art.current.leave();
    const press = (e) => art.current.hit(...at(e));
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('click', press);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('click', press); };
  }, []);

  return (
    <div ref={root} className="ab-hero">
      <h1 className="ab-title" aria-label={ABOUT.title.join(' ')}>
        <span ref={small} className="ab-small" aria-hidden="true">{ABOUT.title[0]}</span>
      </h1>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
