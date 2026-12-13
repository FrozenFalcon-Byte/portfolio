import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, SignMark, LinkedIn, GitHub, Doc, useMagnet } from '../ds';
import { PAGES, PERSON, SOCIALS } from '../content/site';
import { ui, useUI } from '../lib/ui';
import { gsap, reduced } from '../lib/motion';

/* two26's nav: page pills on the left, the logo in the middle, and on the
   right, in place of their office hours, the links people actually
   want: LinkedIn, GitHub, the résumé, then Let's talk. */
/* A round icon link that leans to the pointer and spins its icon on hover. */
const IconLink = ({ href, label, children }) => {
  const ref = useRef(null);
  useMagnet(ref, { pull: 0.4, inner: 0.2 });
  return <a ref={ref} className="nav-ico" href={href} target="_blank" rel="noreferrer" aria-label={label} data-cursor={label}><span data-magnet-inner>{children}</span></a>;
};
const resume = SOCIALS.find((x) => x.label === 'Résumé')?.href;

const Nav = () => {
  const { pathname } = useLocation();
  const loaded = useUI((s) => s.loaded);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const parts = el.querySelectorAll('.nav-in');
    const intro = () => {
      if (reduced()) return;
      gsap.fromTo(parts, { y: -40, opacity: 0, scale: 0.6 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, stagger: 0.08, ease: 'back.out(2)' });
    };
    if (document.documentElement.classList.contains('is-revealed')) intro();
    else window.addEventListener('site:reveal', intro, { once: true });

    let hidden = false;
    const DARK = '.on-dark';
    const tone = () => {
      const hit = document.elementsFromPoint(window.innerWidth / 2, 40).some((n) => n.matches?.(DARK) && !el.contains(n));
      el.classList.toggle('on-violet', hit);
    };
    const onScroll = ({ scroll, direction }) => {
      tone();
      const hide = scroll > 200 && direction === 1;
      if (hide === hidden) return;
      hidden = hide;
      el.classList.toggle('is-hidden', hide);
    };
    const t = setInterval(() => window.lenis?.on && (clearInterval(t), window.lenis.on('scroll', onScroll)), 100);
    return () => { clearInterval(t); window.lenis?.off('scroll', onScroll); window.removeEventListener('site:reveal', intro); };
  }, []);

  return (
    <header ref={ref} className={`nav ${loaded ? '' : 'is-pre'}`}>
      <nav className="nav-l" aria-label="Pages">
        {PAGES.filter((p) => p.nav).map((p) => (
          <span className="nav-in" key={p.path}>
            <Button to={p.path} size="sm" current={pathname === p.path || pathname.startsWith(`${p.path}/`)}>{p.label}</Button>
          </span>
        ))}
      </nav>
      <Link to="/" className="nav-logo" aria-label={`${PERSON.first} ${PERSON.last}, home`} data-cursor="Home">
        <SignMark />
      </Link>
      <div className="nav-r">
        {SOCIALS.filter((x) => x.label !== 'Résumé').map((x) => (
          <span className="nav-in" key={x.label}><IconLink href={x.href} label={x.label}>{x.label === 'LinkedIn' ? <LinkedIn size={18} /> : <GitHub size={18} />}</IconLink></span>
        ))}
        <span className="nav-in"><Button href={resume} target="_blank" rel="noreferrer" size="sm" icon={Doc}>Résumé</Button></span>
        <span className="nav-in"><Button variant="ink" size="sm" arrow onClick={ui.openTalk}>Let’s talk</Button></span>
      </div>
    </header>
  );
};

export default Nav;
