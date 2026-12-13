import { useEffect, useRef, useState } from 'react';
import { CELL, fills, fitCanvas, hash } from '../lib/pixels';

/* petrillo.studio's secondary hero, in our pixels: four rolling digit
   reels in the corners, a live clock in the middle on a dithered disc,
   a cell grid, and layers that drift against the cursor. */
const Reel = ({ value, cls }) => (
  <div className={`ch-digits ${cls}`}>
    {String(value).split('').map((d, i) => (
      <span key={i} className="ch-reel"><b className="ch-size">{d}</b><span style={{ transform: `translateY(${-Number(d) * 10}%)` }}>{'0123456789'.split('').map((n) => <i key={n}>{n}</i>)}</span></span>
    ))}
  </div>
);

function Disc() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d');
    const draw = () => {
      const { dpr, w } = fitCanvas(c);
      const css = getComputedStyle(c);
      const F = fills(ctx, dpr, [css.getPropertyValue('--blue').trim() || '#00aaff', css.getPropertyValue('--blue-l').trim() || '#77ccff', css.getPropertyValue('--b0').trim() || '#ffffff']);
      const cell = CELL * 0.75, cols = Math.ceil(w / cell), cpx = cell * dpr, mid = cols / 2;
      ctx.clearRect(0, 0, c.width, c.height);
      for (let y = 0; y < cols; y++) for (let x = 0; x < cols; x++) {
        const r = Math.hypot(x + 0.5 - mid, y + 0.5 - mid) / mid + (hash(x, y, 5) - 0.5) * 0.12;
        if (r > 1) continue;
        const k = r < 0.55 ? 4 : r < 0.7 ? 3 : r < 0.82 ? 2 : r < 0.92 ? 1 : 0;
        if (!k) continue;
        ctx.fillStyle = F[k];
        ctx.fillRect(Math.round(x * cpx), Math.round(y * cpx), Math.ceil(cpx), Math.ceil(cpx));
      }
    };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(c);
    addEventListener('themechange', draw);
    return () => { ro.disconnect(); removeEventListener('themechange', draw); };
  }, []);
  return <canvas ref={ref} className="ch-disc" aria-hidden="true" />;
}

export default function ClockHero({ label, title, sub }) {
  const [now, setNow] = useState(() => new Date());
  const root = useRef(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  // measured factors: disc .005, grid .013, digits .03, chrome .04, all against the cursor
  useEffect(() => {
    const el = root.current;
    let tx = 0, ty = 0, x = 0, y = 0, raf;
    const move = (e) => { tx = e.clientX - innerWidth / 2; ty = e.clientY - innerHeight / 2; };
    const loop = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      el.style.setProperty('--mx', x.toFixed(2)); el.style.setProperty('--my', y.toFixed(2));
      // scrolling away racks focus: the near digits blur out first, then the disc
      el.style.setProperty('--sp', Math.min(1, Math.max(0, scrollY / innerHeight)).toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  const p2 = (n) => String(n).padStart(2, '0');
  return (
    <>
    <section ref={root} className="ch" aria-label={label}>
      <div className="ch-grid" aria-hidden="true" />
      <div className="ch-deep"><Disc />
        <div className="ch-title">
          <h1 className="ch-h">{label}</h1>
          <span className="ch-time">Pune · {p2(now.getHours())}:{p2(now.getMinutes())}:{p2(now.getSeconds())}</span>
        </div>
      </div>
      <div className="ch-dig" aria-hidden="true">
        <Reel value={p2(now.getHours())} cls="tl" />
        <Reel value={p2(now.getMinutes())} cls="tr" />
        <Reel value={p2(now.getMonth() + 1)} cls="bl" />
        <Reel value={p2(now.getDate())} cls="br" />
      </div>
      <div className="ch-chrome">
      </div>
    </section>
    <div className="ch-intro">
      <div className="wrap">
        <h2 className="display display--md">{title}</h2>
        {sub && <p className="lead">{sub}</p>}
      </div>
    </div>
    </>
  );
}
