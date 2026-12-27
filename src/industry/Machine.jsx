import { useEffect, useRef, useState } from 'react';
import { reduced } from '../lib/motion';
import useScene from './useScene';
import machine from './machineScene';

/* It runs by itself, runs faster while you scroll,
   and lets you break a piece of work to see the validator catch it. */
export default function Machine({ system }) {
  const names = useRef({}), box = useRef(null), waiting = useRef(false);
  const [paused, setPaused] = useState(false), [said, setSaid] = useState('');
  const { canvas, scene, redraw } = useScene(() => {
    const m = machine({ onVerdict: (ok, p) => { if (!ok && p.mine && waiting.current) { waiting.current = false; p.mine = false; setSaid('The validator sent it back for a retry.'); } } });
    m.still = reduced();
    return m;
  });
  useEffect(() => {
    const put = () => {
      const s = scene.spots(); if (!s.E) return;
      const set = (k, x, y, tx = -50, ty = 0) => { const el = names.current[k]; if (el) el.style.transform = `translate(${x}px, ${y}px) translate(${tx}%, ${ty}%)`; };
      const r = s.P * 0.86;
      ['E', 'S', 'V'].forEach((k) => (s.tall ? set(k, s[k][0] - r - 12, s[k][1], -100, -50) : set(k, s[k][0], s[k][1] - r - 14, -50, -100)));
      if (s.tall) set('L', s.L[0] - s.P * 0.7, s.L[1], -100, -50); else set('L', s.L[0], s.L[1] - s.P * 0.72, -50, -100);
      box.current.classList.add('is-set');
    };
    const ro = new ResizeObserver(() => requestAnimationFrame(put)); ro.observe(canvas.current); document.fonts?.ready.then(put); put();
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const spoil = () => { if (scene.breakOne()) { waiting.current = true; setSaid(''); } if (reduced()) redraw(); };
  const hold = () => { scene.paused = !paused; setPaused(!paused); };
  const N = ({ k, children }) => <span ref={(el) => { names.current[k] = el; }}>{children}</span>;
  return (
    <div className="em-m">
      <div className="em-mhead">
        <div><h3 className="h2">{system.name}</h3><p className="em-sub">{system.sub}</p></div>
        <p className="lead">{system.text}</p>
      </div>
      <div className="em-mart" ref={box}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="em-names" aria-hidden="true">
          {N({ k: 'E', children: 'Extraction' })}{N({ k: 'S', children: 'SQL' })}{N({ k: 'V', children: 'Validator' })}{N({ k: 'L', children: 'Retry' })}
        </div>
      </div>
      <div className="em-mfoot">
        <button type="button" className="em-pill em-pill--on" onClick={spoil}><i aria-hidden="true" />Break a piece</button>
        {!reduced() && <button type="button" className="em-pill" onClick={hold}>{paused ? 'Play' : 'Pause'}</button>}
        <p aria-live="polite">{said}</p>
      </div>
    </div>
  );
}
