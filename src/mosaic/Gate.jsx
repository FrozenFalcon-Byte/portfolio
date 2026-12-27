import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

const P = ['M0 110A110 110 0 0 1 110 0V110Z', 'M0 0A110 110 0 0 1 110 110H0Z', 'M0 0H110V110A110 110 0 0 1 0 0Z', 'M0 0H110A110 110 0 0 1 0 110Z'];
const FILL = ['#c4f041', '#fff', '#bce6fa', '#f3bd77'];
const CELL = [[400, 100], [510, 100], [400, 210], [510, 210]];
const LINE = [205, 80, -45, -170];

/* Four pieces wait in line. The first keeps knocking at the gate and goes no
   further until approve() is called. Four approvals make a whole disc. */
export default forwardRef(function Gate({ live }, out) {
  const root = useRef(null), idle = useRef(null);
  const s = useRef({ n: 0, busy: false }).current;
  const q = (c) => root.current.querySelectorAll(c);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => { q('.g-p').forEach((el, i) => gsap.set(el, reduced() ? { x: CELL[i][0], y: CELL[i][1] } : { x: LINE[i], y: 155 })); }, root);
    return () => { idle.current?.kill(); ctx.revert(); s.n = 0; s.busy = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const knock = () => {
    idle.current?.kill();
    if (!live || reduced() || s.busy) return;
    const el = q('.g-p')[s.n];
    idle.current = gsap.timeline({ repeat: -1, repeatDelay: 0.9 })
      .to(el, { x: LINE[0] + 14, duration: 0.16, ease: 'power2.in' }).to(q('.g-bar'), { x: 6, duration: 0.08, ease: 'none' })
      .to(el, { x: LINE[0], duration: 0.4 }).to(q('.g-bar'), { x: 0, duration: 0.4 }, '<')
      .to(el, { x: LINE[0] + 14, duration: 0.16, ease: 'power2.in' }).to(q('.g-bar'), { x: 6, duration: 0.08, ease: 'none' })
      .to(el, { x: LINE[0], duration: 0.4 }).to(q('.g-bar'), { x: 0, duration: 0.4 }, '<');
  };
  useEffect(() => { knock(); return () => idle.current?.kill(); }, [live]); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(out, () => ({
    approve() {
      if (s.busy || reduced()) return;
      s.busy = true; idle.current?.kill();
      const p = [...q('.g-p')], i = s.n, tl = gsap.timeline({ onComplete: () => { s.busy = false; knock(); } });
      tl.to(q('.g-bar'), { x: 0, y: -330, duration: 0.45, ease: 'loop' })
        .to(p[i], { x: CELL[i][0], y: CELL[i][1], duration: 0.8, ease: 'loop' }, 0.2)
        .to(q('.g-bar'), { y: 0, duration: 0.5, ease: 'loop' }, 0.75);
      p.slice(i + 1).forEach((el, k) => tl.to(el, { x: LINE[k], duration: 0.7, ease: 'loop' }, 0.6 + k * 0.05));
      s.n = i + 1;
      if (s.n === 4) {
        s.n = 0;
        tl.to(p, { x: '+=420', duration: 0.8, ease: 'loop' }, 1.7);
        p.forEach((el, k) => tl.fromTo(el, { x: -170 - k * 125, y: 155 }, { x: LINE[k], duration: 0.9, ease: 'loop', immediateRender: false }, 2.5));
      }
    },
  }));

  return (
    <g ref={root}>
      <path d="M0 330H640" stroke="#000" strokeWidth="3" />
      <path d="M400 210H620M510 100V320" stroke="#000" strokeWidth="1.5" /><rect x="400" y="100" width="220" height="220" fill="none" stroke="#000" strokeWidth="1.5" />
      {P.map((d, i) => <path key={d} className="g-p" d={d} fill={FILL[i]} />)}
      <rect className="g-bar" x="336" y="60" width="26" height="270" />
    </g>
  );
});
