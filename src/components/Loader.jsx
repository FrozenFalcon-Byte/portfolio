import { useEffect, useState } from 'react';

/* andreas.vision's opening: a white page with a few cells, which then
   bloom into the sky (the bloom itself is the hero's). The counter is
   ours. Fires `site:ready` when fonts are in or after 1.2s. */
export default function Loader() {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let done = false;
    const s = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - s) / 750);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const finish = () => {
      if (done) return; done = true;
      window.__siteReady = true;
      window.dispatchEvent(new Event('site:ready'));
      setTimeout(() => setGone(true), 500);
    };
    Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, 780))]),
      new Promise((r) => setTimeout(r, 1200)),
    ]).then(finish);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (gone) return null;
  return (
    <div className={`ld${n >= 100 ? ' out' : ''}`} aria-hidden="true">
      <div className="ld-cells">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <span className="ld-n label">{String(n).padStart(3, '0')}</span>
    </div>
  );
}
