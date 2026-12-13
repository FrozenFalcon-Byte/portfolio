import { useEffect, useRef } from 'react';
import { createSky } from '../lib/pixels';

/* A canvas pixel sky. `hole` keeps an ellipse white behind the hero
   headline; `bloom` grows it out of a few seeds once the site is ready. */
export default function Sky({ className = '', hole, bloom = false, fade = 'bottom', palette, level, seed, speed, apiRef }) {
  const ref = useRef(null);
  const api = useRef(null);
  useEffect(() => {
    const mask = (x, y, cols, rows) => {
      let m = 1;
      if (hole) {
        const dx = (x - cols * hole.x) / (cols * hole.rx), dy = (y - rows * hole.y) / (rows * hole.ry);
        const d = Math.sqrt(dx * dx + dy * dy);
        m *= Math.min(1, Math.max(0, (d - 0.75) * 2.2));
      }
      if (fade === 'bottom') m *= Math.min(1, Math.max(0, (rows * 0.98 - y) / (rows * 0.3)));
      if (fade === 'both') m *= Math.min(1, Math.max(0, Math.min(y, rows - y) / (rows * 0.25)));
      return m;
    };
    const start = () => { api.current = createSky(ref.current, { mask, bloom, palette, level, seed, speed }); if (apiRef) apiRef.current = api.current; };
    if (bloom && !window.__siteReady) {
      window.addEventListener('site:ready', start, { once: true });
      return () => { window.removeEventListener('site:ready', start); api.current?.destroy(); };
    }
    start();
    return () => api.current?.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={`sky ${className}`} aria-hidden="true" />;
}
