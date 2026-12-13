import { useEffect, useState } from 'react';
import { CELLS } from './Nav';

// the mark's cells in the order they land: top bar, then down and round the bowl
const ON = CELLS.flatMap((row, y) => [...row].map((c, x) => (c === '1' ? [x, y] : null)).filter(Boolean));

/* The opening: the site's pixel "a" assembles one cell per step of the
   counter, each cell landing in a blue tone, and the finished mark goes
   solid black before the page opens and the hero sky blooms.
   Fires `site:ready` when fonts are in or after 1.2s. */
export default function Loader() {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let done = false;
    const s = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - s) / 1100);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const finish = () => {
      if (done) return; done = true;
      window.__siteReady = true;
      window.dispatchEvent(new Event('site:ready'));
      setTimeout(() => setGone(true), 520);
    };
    Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, 1250))]),
      new Promise((r) => setTimeout(r, 1700)),
    ]).then(finish);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (gone) return null;
  const landed = Math.floor((n / 100) * ON.length);
  return (
    <div className={`ld${n >= 100 ? ' out' : ''}`} aria-hidden="true">
      <div className="ld-in">
        <svg className={`ld-mark${n >= 100 ? ' done' : ''}`} viewBox="-0.2 -0.2 5.6 5.6" shapeRendering="crispEdges">
          {ON.map(([x, y], i) => (
            <g key={i} className={i < landed ? 'in' : ''}>
              <rect className="ld-sh" x={x + 0.22} y={y + 0.22} width="1" height="1" />
              <rect className={`ld-c ld-c${i % 3}`} x={x} y={y} width="1.01" height="1.01" />
            </g>
          ))}
        </svg>
        <div className="ld-meta label">
          <span>Ajinkya Chavan</span>
          <span className="ld-bar"><i style={{ width: `${n}%` }} /></span>
          <span>{String(n).padStart(3, '0')}</span>
        </div>
      </div>
    </div>
  );
}
