import { useEffect, useRef } from 'react';
import { ScrollTrigger, reduced } from '../lib/motion';
import { glideTo } from '../lib/scroll';
import useScene from './useScene';
import question from './questionScene';
import { clamp } from './shapes';

const STEPS = ['Question', 'Typed intent', 'SQL', 'Check', 'Answer'];
const SPAN = 4.7, LEAD = 0.35;                         // steps of scroll, with a pause at each end

/* The Sales Agent. Scroll turns one question into its answer; the steps below are buttons. */
export default function Question({ system }) {
  const root = useRef(null), bar = useRef(null), btns = useRef([]);
  const { canvas, scene, redraw } = useScene(question);

  const show = (t) => {
    scene.t = t;
    if (bar.current) bar.current.style.transform = `translate3d(${t * 100}%,0,0)`;
    const n = Math.round(t);
    btns.current.forEach((b, i) => { if ((b.getAttribute('aria-current') === 'step') !== (i === n)) { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); } });
  };
  useEffect(() => {
    if (reduced()) { show(4); redraw(); return undefined; }
    const at = (p) => { const r = clamp(p * SPAN - LEAD, 0, 4), i = Math.min(3, Math.floor(r)); show(i + clamp((r - i - 0.17) / 0.66)); };
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => at(s.progress), onRefresh: (s) => at(s.progress) });
    at(st.progress);
    return () => st.kill();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n) => {
    if (reduced()) { show(n); redraw(); return; }
    const r = root.current.getBoundingClientRect(), len = r.height - window.innerHeight;
    glideTo(window.scrollY + r.top + ((n + LEAD) / SPAN) * len, { duration: 1.1 });
  };
  const keys = (e) => {
    const i = btns.current.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !d) return;
    e.preventDefault(); const n = clamp(i + d, 0, 4); btns.current[n].focus({ preventScroll: true }); go(n);
  };
  const next = () => go((Math.round(scene.t) + 1) % 5);
  return (
    <div className="em-q" ref={root}>
      <div className="em-qpin">
        <div className="em-qtext">
          <h3 className="h2">{system.name}</h3>
          <p className="em-sub">{system.sub}</p>
          <p className="lead">{system.text}</p>
        </div>
        <div className="em-qart"><canvas ref={canvas} onClick={next} aria-hidden="true" /></div>
        <div className="em-steps" role="group" aria-label={`${system.name}, steps`} onKeyDown={keys}>
          <i ref={bar} className="em-bar" aria-hidden="true" />
          {STEPS.map((s, i) => <button key={s} type="button" ref={(el) => { btns.current[i] = el; }} onClick={() => go(i)}><span>{s}</span></button>)}
        </div>
      </div>
    </div>
  );
}
