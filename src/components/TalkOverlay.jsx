import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, reduced, splitChars } from '../lib/motion';
import { ui, useUI } from '../lib/ui';
import { PERSON, SOCIALS } from '../content/site';
import { Button, Close, Copy, Check, Mail, Pin, Clock, Doc, LinkedIn, GitHub, Logo, WiggleText } from '../ds';
import { HandSign } from './Character';

/* ------------------------------------------------------------------
   Let's Talk, on two26's contact modal.
   In: three fat violet strokes are drawn across the screen and swell
   from 0 to 1600 units wide, a tenth of a second apart, until the page
   is under paint. The logo and Close pop, the headline's letters jump
   in one by one (from half size, overshooting with a small random tilt),
   the contact blocks rise, the social pills pop into the corners, and a
   hand comes up from the bottom holding a "Let's talk" card.
   Out: everything drops and the strokes thin away in reverse.
   ------------------------------------------------------------------ */
const STROKES = [
  'M-200 820 C 200 520, 520 760, 820 420 S 1300 80, 1700 160',
  'M-120 120 C 300 380, 700 40, 1000 360 S 1400 900, 1700 700',
  'M100 1100 C 300 600, 900 900, 1100 500 S 1500 -100, 1300 -200',
];

const TalkOverlay = () => {
  const open = useUI((s) => s.talk);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef(null);
  const tl = useRef(null);
  const lastFocus = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { if (pathname === '/contact') ui.openTalk(); }, [pathname]);
  useEffect(() => { if (open) setMounted(true); }, [open]);

  useEffect(() => {
    if (!mounted) return undefined;
    const el = root.current;
    const strokes = el.querySelectorAll('.tk-paint path');
    const chars = Array.from(el.querySelectorAll('.tk-line')).flatMap((l) => splitChars(l));
    const rise = el.querySelectorAll('.tk-rise');
    const pops = el.querySelectorAll('.tk-pop');
    const hand = el.querySelector('.tk-hand');
    const close = el.querySelector('.tk-close');

    if (open) {
      lastFocus.current = document.activeElement;
      window.lenis?.stop();
      document.documentElement.classList.add('is-talking');
      if (reduced()) { gsap.set(strokes, { strokeWidth: 1600 }); close.focus(); return undefined; }
      tl.current?.kill();
      tl.current = gsap.timeline()
        .fromTo(strokes, { strokeWidth: 0, strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeWidth: 1600, strokeDashoffset: 0, duration: 0.9, stagger: 0.1, ease: 'power2.inOut' }, 0)
        .fromTo(pops, { scale: 0, rotate: () => gsap.utils.random(-12, 12) }, { scale: 1, rotate: 0, duration: 0.7, stagger: 0.06, ease: 'back.out(2.5)' }, 0.55)
        .fromTo(chars, { opacity: 0, scale: 0.5, rotate: () => gsap.utils.random(-6, 6), yPercent: 30 }, {
          keyframes: [
            { opacity: 1, scale: 1.1, yPercent: -6, duration: 0.22, ease: 'power2.out' },
            { scale: 1, rotate: 0, yPercent: 0, duration: 0.4, ease: 'back.out(2)' },
          ],
          stagger: 0.022,
        }, 0.6)
        .fromTo(rise, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(1.6)' }, 0.85)
        .fromTo(hand, { yPercent: 105, rotate: 10 }, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'back.out(1.3)' }, 0.9);
      close.focus({ preventScroll: true });
    } else {
      const done = () => {
        setMounted(false);
        window.lenis?.start();
        document.documentElement.classList.remove('is-talking');
        lastFocus.current?.focus?.({ preventScroll: true });
      };
      if (reduced()) { done(); return undefined; }
      tl.current?.kill();
      tl.current = gsap.timeline({ onComplete: done })
        .to(hand, { yPercent: 105, duration: 0.45, ease: 'power3.in' }, 0)
        .to([...chars, ...rise], { yPercent: 40, opacity: 0, duration: 0.3, stagger: 0.003, ease: 'power2.in' }, 0)
        .to(pops, { scale: 0, duration: 0.3, ease: 'power2.in' }, 0)
        .to([...strokes].reverse(), { strokeWidth: 0, duration: 0.7, stagger: 0.08, ease: 'power2.inOut' }, 0.25);
    }
    return undefined;
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') doClose();
      if (e.key === 'Tab') {
        const f = root.current.querySelectorAll('a, button');
        const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const doClose = () => {
    ui.closeTalk();
    if (pathname === '/contact') navigate('/', { replace: true });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { window.location.href = `mailto:${PERSON.email}`; }
  };

  if (!mounted) return null;
  const resume = SOCIALS.find((s) => s.label === 'Résumé');
  return (
    <div ref={root} className="tk" role="dialog" aria-modal="true" aria-label="Let's talk">
      <svg className="tk-paint" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {STROKES.map((d, i) => <path key={i} d={d} pathLength="1" stroke={i === 1 ? 'var(--violet-2)' : 'var(--violet)'} />)}
      </svg>

      <div className="tk-top">
        <span className="tk-pop"><Logo tone="paper" /></span>
        <span className="tk-pop"><Button className="tk-close" variant="white" size="sm" icon={Close} onClick={doClose}>Close</Button></span>
      </div>

      <div className="tk-grid">
        <div className="tk-left">
          <h2 className="ds-display tk-title" aria-label="Got something to build? Or just say hello!">
            <span className="tk-line">Got something</span>
            <span className="tk-line">to build?</span>
          </h2>
          <p className="tk-hello tk-rise">or just say hello!</p>
        </div>

        <div className="tk-right">
          <div className="tk-block tk-rise">
            <span className="tk-h"><Mail size={16} />Roles, internships &amp; builds</span>
            <div className="tk-mailrow">
              <a className="tk-mail" href={`mailto:${PERSON.email}`} data-cursor="Write"><WiggleText>{PERSON.email}</WiggleText></a>
              <button className="tk-copy" onClick={copy} data-cursor={copied ? 'Copied!' : 'Copy'} aria-label="Copy email address">
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </button>
            </div>
            <span className="tk-note" aria-live="polite">{copied ? 'Copied. Paste it anywhere.' : 'I read everything, and reply within a day.'}</span>
          </div>
          <div className="tk-block tk-rise">
            <span className="tk-h"><Pin size={16} />Where I am</span>
            <p className="tk-big">{PERSON.where}<em> · IST, UTC+5:30</em></p>
          </div>
          <div className="tk-block tk-rise">
            <span className="tk-h"><Clock size={16} />Available</span>
            <p className="tk-big">{PERSON.status}</p>
          </div>
        </div>
      </div>

      <div className="tk-corner tk-corner--l">
        {SOCIALS.filter((s) => s.label !== 'Résumé').map((s) => (
          <span className="tk-pop" key={s.label}>
            <Button href={s.href} target="_blank" rel="noreferrer" variant="outline" size="sm" icon={s.label === 'LinkedIn' ? LinkedIn : GitHub}>{s.label}</Button>
          </span>
        ))}
      </div>
      {resume && (
        <div className="tk-corner tk-corner--r">
          <span className="tk-pop"><Button href={resume.href} target="_blank" rel="noreferrer" variant="outline" size="sm" icon={Doc}>Résumé</Button></span>
        </div>
      )}
      <HandSign className="tk-hand" />
    </div>
  );
};

export default TalkOverlay;
