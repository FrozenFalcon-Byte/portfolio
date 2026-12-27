import { useLayoutEffect, useRef } from 'react';
import { fitWin } from './works';

/* A project's poster: its colour, with one whole screenshot standing on it and
   running off the bottom edge. The picker lowers the same piece to make room
   for the names; nothing is ever laid across it. */
export default function Poster({ look, alt = '' }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current, win = el.firstElementChild;
    // the "next" card shows exactly what the full panel will show, only smaller
    const panel = el.closest('.nx-card') && document.querySelector('.wk-r');
    const fit = () => {
      const W = el.clientWidth, H = panel ? (W * panel.clientHeight) / panel.clientWidth : el.clientHeight;
      if (!W || !H) return;
      const f = fitWin(look, W, H, H * 0.1);
      win.style.top = `${f.top}px`; win.style.width = `${f.w}px`; win.style.marginLeft = `${-f.w / 2}px`;
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [look]);
  return (
    <div ref={root} className={`art${look.mark ? ' art--mark' : ''}`} style={{ backgroundColor: look.color }}>
      <div className="art-win" style={{ backgroundColor: look.ground }}><img src={look.win || look.mark} alt={alt} draggable="false" /></div>
    </div>
  );
}
