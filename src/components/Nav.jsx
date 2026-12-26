import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV } from '../content/site';
import Btn from './Btn';
import { openContact } from './Contact';

/* Full width at the top of a page, a small pill once you scroll. */
export default function Nav({ hidden }) {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setCompact(window.scrollY > 80);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => e.key === 'Escape' && setOpen(false);
    const away = (e) => !ref.current.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', key); window.addEventListener('pointerdown', away);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', away); };
  }, [open]);

  const links = (tab) => (
    <>
      {NAV.map((l) => <NavLink key={l.path} to={l.path} className="nav-link" tabIndex={tab}><span data-t={l.label}>{l.label}</span></NavLink>)}
      <a href="/resume.pdf" download="Ajinkya-Chavan-Resume.pdf" className="nav-link" tabIndex={tab}><span data-t="Résumé">Résumé</span></a>
    </>
  );
  return (
    <header ref={ref} className={`nav${compact ? ' is-compact' : ''}${open ? ' is-open' : ''}${hidden ? ' is-hidden' : ''}`}>
      <div className="nav-bar">
        <Link to="/" className="nav-logo" aria-label="Ajinkya Chavan, home">ajinkya<i aria-hidden="true" /></Link>
        <nav className="nav-links" aria-label="Pages">{links()}</nav>
        <div className="nav-end">
          <Btn onClick={openContact}>Let’s talk</Btn>
          <button type="button" className="nav-burger" aria-expanded={open} aria-controls="nav-panel" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
        </div>
      </div>
      <div id="nav-panel" className="nav-panel" inert={open ? undefined : ''}><nav aria-label="Menu">{links(open ? undefined : -1)}</nav></div>
    </header>
  );
}
