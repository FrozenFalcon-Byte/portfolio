import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV } from '../content/v3';

/* Our mark: an "a" drawn on a 5x5 pixel grid. */
export const CELLS = ['01110', '00001', '01111', '10001', '01111'];
export const Mark = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true">
    {CELLS.flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" /> : null)))}
  </svg>
);
const Up = () => (
  <svg className="arr arr--up" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* On the clock-hero pages the pills would sit on the digits, so while the
   hero is on screen the nav is a single bare mono row between the reels. */
const BARE = ['/work', '/industry'];

const Dl = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function Nav() {
  const { pathname } = useLocation();
  const [top, setTop] = useState(true);
  useEffect(() => {
    const on = () => setTop(window.scrollY < innerHeight * 0.8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [pathname]);
  if (BARE.includes(pathname) && top) {
    return (
      <header className="nav-bare">
        <Link to="/" className="nb-home"><Mark size={18} /> Ajinkya Chavan</Link>
        <span className="nb-sep" />
        {NAV.map((p) => <NavLink key={p.path} to={p.path} className={({ isActive }) => (isActive ? 'on' : '')}>{p.label}</NavLink>)}
        <a href="/resume.pdf" download="Ajinkya-Chavan-Resume.pdf">Résumé ↓</a>
        <span className="nb-sep" />
        <a href="mailto:frozenfalcon8494@gmail.com">Let’s talk ↗</a>
      </header>
    );
  }
  return (
    <header className="nav">
      <nav className="nav-pill" aria-label="Pages">
        <Link to="/" className="nav-mark" aria-label="Home"><Mark /></Link>
        {NAV.map((p) => <NavLink key={p.path} to={p.path} className={({ isActive }) => (isActive ? 'on' : '')}>{p.label}</NavLink>)}
        <a className="nav-cv" href="/resume.pdf" download="Ajinkya-Chavan-Resume.pdf"><Dl /> Résumé</a>
      </nav>
      <a className="nav-cta lift" href="mailto:frozenfalcon8494@gmail.com">
        <span className="pill">Let’s talk</span>
        <span className="round"><Up /></span>
      </a>
    </header>
  );
}
