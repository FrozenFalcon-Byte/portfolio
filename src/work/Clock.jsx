import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../lib/motion';
import { PERSON } from '../content/site';
import { createClock } from './clockEngine';
import './util';

const F = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const now = () => F.format(new Date());

/* The colour the clock panel wears. White first; the rest are the site's own. */
const COATS = ['#ffffff', '#c4f041', '#fa8e66', '#bce6fa', '#f3bd77', '#aac2aa'];
let coat = 0;
export const coatNow = () => COATS[coat];

/* Pune time. Only the digits that change slide. */
const Clock = forwardRef(function Clock({ onCoat }, ref) {
  const root = useRef(null), canvas = useRef(null), digits = useRef(null), engine = useRef(null), dot = useRef(null);
  const [said, setSaid] = useState(now);

  useLayoutEffect(() => {
    const e = createClock(canvas.current, canvas.current.parentElement);
    engine.current = e;
    e.accent(coat ? '#000' : '#fa8e66');
    return () => e.destroy();
  }, []);

  // each digit keeps its own width, so a 1 sits close to its neighbours
  const fit = (time) => {
    const wide = (c) => { const s = document.createElement('i'); s.className = 'ck-rule'; s.textContent = c; digits.current.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
    const size = parseFloat(getComputedStyle(digits.current).fontSize);
    [...time].map((c) => wide(c) / size).forEach((w, i) => { digits.current.children[i].style.width = `${w}em`; });
  };
  useLayoutEffect(() => { fit(now()); document.fonts.ready.then(() => digits.current && fit(now())); }, []);

  useEffect(() => {
    let shown = now(), timer;
    const roll = () => {
      const next = now();
      if (next !== shown) {
        [...digits.current.children].forEach((box, i) => {
          if (next[i] === shown[i]) return;
          const old = box.firstElementChild, fresh = old.cloneNode(); fresh.removeAttribute('style');
          fresh.textContent = next[i];
          if (reduced()) { old.replaceWith(fresh); return; }
          box.append(fresh);
          const delay = i * 0.05;
          gsap.fromTo(fresh, { yPercent: 120 }, { yPercent: 0, duration: 0.62, ease: 'reveal', delay });
          gsap.to(old, { yPercent: -120, duration: 0.62, ease: 'reveal', delay, onComplete: () => old.remove() });
        });
        shown = next; setSaid(next); fit(next);
      }
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(roll, 60000 - (Date.now() % 60000) + 8);
    };
    roll();
    document.addEventListener('visibilitychange', roll);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', roll); };
  }, []);

  useImperativeHandle(ref, () => ({
    hide() { gsap.set(digits.current.querySelectorAll('i'), { yPercent: 120 }); gsap.set(root.current.querySelectorAll('.ck-t'), { clipPath: 'inset(-20% 100% -20% 0)' }); },
    enter() {
      gsap.to(digits.current.querySelectorAll('i'), { yPercent: 0, duration: 0.62, ease: 'reveal', stagger: 0.05 });
      gsap.to(root.current.querySelectorAll('.ck-t'), { clipPath: 'inset(-20% -5% -20% 0)', duration: 0.6, ease: 'power1.inOut', stagger: 0.08 });
      engine.current.start();
    },
    play: () => engine.current.start(),
    stop: () => engine.current.stop(),
    move: (e) => engine.current.move(e),
    leave: () => engine.current.leave(),
    root,
  }), []);

  const change = () => {
    coat = (coat + 1) % COATS.length;
    engine.current.accent(coat ? '#000' : '#fa8e66');
    onCoat(COATS[coat]);
    gsap.to(dot.current, { rotation: `+=${180}`, duration: reduced() ? 0 : 0.7, ease: 'panel' });
  };

  return (
    <div ref={root} className="ck">
      <p className="ck-top"><span className="ck-t">{PERSON.where}</span></p>
      <div className="ck-dial">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={digits} className="ck-digits" aria-hidden="true">
          {[...'00:00'].map((c, i) => <span key={i} className={c === ':' ? 'ck-colon' : ''}><i ref={(el) => { if (el && !el.dataset.set) { el.textContent = now()[i]; el.dataset.set = 1; } }} /></span>)}
        </div>
        <p className="wk-sr">The time in Pune is {said}</p>
      </div>
      <div className="ck-foot">
        <button type="button" className="ck-coat" onClick={change} aria-label="Change the clock panel’s colour"><span className="ck-orbit" ref={dot} aria-hidden="true"><i /></span><span className="ck-t">Colour</span></button>
        <span className="ck-t">IST, UTC+5:30</span>
      </div>
    </div>
  );
});
export default Clock;
