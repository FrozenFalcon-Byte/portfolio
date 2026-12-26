import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';

/* First visit only. The two names arrive from either side and close up,
   then the curtain takes over. The count is real: it will not pass 90
   until the fonts and the first page are here. */
export default function Loader({ ready, onDone }) {
  const root = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const q = gsap.utils.selector(root);
    let live = true, here = false, tl;
    const n = { v: 0 };
    const count = q('.ld-n')[0];
    const write = () => { count.textContent = `${Math.round(n.v)}%`; };

    const ctx = gsap.context(() => {
      gsap.set(q('.ld-w b'), { yPercent: 110 });
      const word = (side) => {
        const el = q(`.ld-w--${side} b`);
        return gsap.fromTo(el, { yPercent: 110 }, { yPercent: 0, duration: 0.55 });
      };
      const gap = window.innerWidth < 700 ? 70 : 118;
      gsap.set(q('.ld-w--l'), { x: -gap }); gsap.set(q('.ld-w--r'), { x: gap });

      tl = gsap.timeline({ onComplete: () => setTimeout(() => live && done.current(), 0) })
        .fromTo(q('.ld-x'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'loop' }, 0)
        .fromTo(q('.ld-y'), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: 'loop' }, 0.08)
        .fromTo(q('.ld-dot'), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.05 }, 0.6)
        .add(word('r'), 0.75)
        .add(word('l'), 0.95)
        .addLabel('gate', 1.7)
        .add(() => { if (!here) tl.pause(); }, 'gate')
        .to(q('.ld-w'), { x: 0, duration: 0.6, ease: 'loop' }, 'gate')
        .to({}, { duration: 0.28 });
    }, root);

    // 0 to 90 on a clock, the rest once everything has arrived
    gsap.to(n, { v: 90, duration: 1.5, ease: 'power1.inOut', onUpdate: write, onComplete: () => here && finish() });
    const finish = () => gsap.to(n, { v: 100, duration: 0.35, onUpdate: write });

    // slow networks wait at the gate; after 8s go anyway rather than trap anyone
    const slow = new Promise((r) => { setTimeout(r, 8000); });
    Promise.race([Promise.all([document.fonts.load('600 40px "Instrument Sans Variable"'), ready()]).catch(() => {}), slow]).then(() => {
      if (!live) return;
      here = true;
      if (n.v >= 90) finish();
      if (tl.paused()) tl.play();
    });
    return () => { live = false; ctx.revert(); gsap.killTweensOf(n); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className="ld" role="status" aria-label="Loading">
      <i className="ld-line ld-x ld-x--a" /><i className="ld-line ld-x ld-x--b" />
      <i className="ld-line ld-y ld-y--a" /><i className="ld-line ld-y ld-y--b" />
      <div className="ld-frame"><i className="ld-dot" /><i className="ld-dot" /><i className="ld-dot" /><i className="ld-dot" /></div>
      <div className="ld-stage" aria-hidden="true">
        <p className="ld-words"><span className="ld-w ld-w--l"><b>Ajinkya</b></span><span className="ld-w ld-w--r"><b>Chavan</b></span></p>
      </div>
      <span className="ld-n hand" aria-hidden="true">0%</span>
    </div>
  );
}
