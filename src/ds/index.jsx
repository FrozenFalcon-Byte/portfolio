/* The design system's React side. Each component is a thin wrapper over
   a class in styles/ds.css plus the motion it carries. The motion values
   are two26.studio's, read from its scripts; the colours are laboite's. */
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced, scoped } from '../lib/motion';

const cx = (...a) => a.filter(Boolean).join(' ');
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Icons: one stroke family, round caps ---------- */
const I = ({ size = 22, children, sw = 2.4, fill = 'none' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Arrow = (p) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6" /></I>;
export const ArrowUR = (p) => <I {...p}><path d="M7 17 17 7M8 7h9v9" /></I>;
export const Close = (p) => <I {...p}><path d="M6 6l12 12M18 6 6 18" /></I>;
export const Plus = (p) => <I {...p}><path d="M12 5v14M5 12h14" /></I>;
export const Mail = (p) => <I {...p}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></I>;
export const Copy = (p) => <I {...p}><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></I>;
export const Check = (p) => <I {...p}><path d="m5 12 5 5 9-10" /></I>;
export const Doc = (p) => <I {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></I>;
export const Pin = (p) => <I {...p}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></I>;
export const Clock = (p) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>;
export const Spark = (p) => <I {...p} fill="currentColor" sw={0}><path d="M12 1c1 6.4 4.6 10 11 11-6.4 1-10 4.6-11 11-1-6.4-4.6-10-11-11 6.4-1 10-4.6 11-11Z" /></I>;
export const LinkedIn = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-1.8 3.64-1.8 3.9 0 4.6 2.4 4.6 5.6v5.7h-4v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7v5.1h-4z" />
  </svg>
);
export const GitHub = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.38-3.88-1.38-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);
export const ICONS = { LinkedIn, GitHub, Résumé: Doc, Email: Mail };

/* ---------- Magnet: the element leans toward the pointer and springs back ----------
   two26: the button follows by 0.35 of the offset, its content by 0.15,
   and returns on elastic.out(1.1, 0.4). */
export const useMagnet = (ref, { pull = 0.35, inner = 0.15 } = {}) => {
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine() || reduced()) return undefined;
    const content = el.querySelector('[data-magnet-inner]');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const ixTo = content && gsap.quickTo(content, 'x', { duration: 0.5, ease: 'power3.out' });
    const iyTo = content && gsap.quickTo(content, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * pull); yTo(dy * pull);
      if (content) { ixTo(dx * inner); iyTo(dy * inner); }
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1.1, 0.4)', overwrite: true });
      if (content) gsap.to(content, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1.1, 0.4)', overwrite: true });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [ref, pull, inner]);
};

/* ---------- Button ----------
   Copied from two26.
   A plain pill is coloured in by hand: a scribble path draws across
   it while its stroke thickens from 0 to 24, and on leaving the same
   scribble un-draws 1.4× faster.
   A pill with an arrow disc floods from the disc: a circle the size of
   the disc scales 10× from behind it, and the arrow keeps kicking −25°
   and springing back for as long as you stay. Both are magnetic and
   squash when pressed. */
const SCRIBBLE = 'M0 21.5571C0 21.5571 6.56744 2.8501 15.4762 4.44988C25.7691 6.2982 5.66141 21.3471 12.5002 29.1915C22.9246 41.1486 29.3907 -7.93025 42.4603 1.12139C53.3211 8.6432 27.1823 26.7575 37.6982 34.7461C50.754 44.6641 58.0718 -7.92618 67.2619 5.59531C72.4564 13.2381 57.9637 30.3713 67.2619 30.3713C70.8333 30.3713 75 19.753 75 19.753';
export const Button = ({ to, href, onClick, variant, size, arrow, icon, current, className, children, magnet = true, ...rest }) => {
  const ref = useRef(null);
  useMagnet(magnet ? ref : { current: null });
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return undefined;
    const disc = el.querySelector('.ds-btn__disc');
    const flood = el.querySelector('.ds-btn__flood');
    const path = el.querySelector('.ds-btn__scribble path');
    const arrowEl = disc?.querySelector('svg');
    let enter; let leave; let loop = null; let tl = null;
    if (disc && flood) {
      enter = () => {
        gsap.to(flood, { scale: 10, duration: 0.55, ease: 'power2.out', overwrite: 'auto' });
        if (arrowEl) {
          loop?.kill();
          loop = gsap.timeline({ repeat: -1, repeatDelay: 0.2 })
            .to(arrowEl, { rotation: -25, duration: 0.22, ease: 'power2.out' })
            .to(arrowEl, { rotation: 0, duration: 0.4, ease: 'back.out(2.5)' });
        }
      };
      leave = () => {
        gsap.to(flood, { scale: 0, duration: 0.45, ease: 'power2.inOut', overwrite: 'auto' });
        loop?.kill(); loop = null;
        if (arrowEl) gsap.to(arrowEl, { rotation: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      };
    } else if (path) {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, strokeWidth: 0 });
      tl = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } })
        .to(path, { strokeDashoffset: 0, strokeWidth: 24, duration: 0.5 });
      enter = () => tl.timeScale(1).play();
      leave = () => tl.timeScale(1.4).reverse();
    }
    const down = () => gsap.to(el, { scale: 0.94, duration: 0.15, ease: 'power2.out' });
    const up = () => gsap.to(el, { scale: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.4)' });
    if (enter) { el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave); }
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      if (enter) { el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave); }
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      loop?.kill(); tl?.kill();
    };
  }, []);
  const cls = cx('ds-btn', variant && `ds-btn--${variant}`, size && `ds-btn--${size}`, (arrow || icon) && 'ds-btn--disc', current && 'is-current', className);
  const Icon = icon;
  const inner = (
    <>
      {arrow || icon
        ? <span className="ds-btn__flood" aria-hidden="true" />
        : <span className="ds-btn__scribble" aria-hidden="true"><svg viewBox="0 0 75 36" preserveAspectRatio="none" fill="none"><path d={SCRIBBLE} stroke="currentColor" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
      <span className="ds-btn__in" data-magnet-inner>
        <span className="ds-btn__roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
        {(arrow || icon) && <span className="ds-btn__disc">{Icon ? <Icon size={18} /> : <Arrow size={18} />}</span>}
      </span>
    </>
  );
  if (to) return <Link ref={ref} to={to} className={cls} onClick={onClick} aria-current={current ? 'page' : undefined} {...rest}>{inner}</Link>;
  if (href) return <a ref={ref} href={href} className={cls} onClick={onClick} {...rest}>{inner}</a>;
  return <button ref={ref} type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
};

/* ---------- Pill: a sticker label that pops in ----------
   two26: scale 0.4 → 1 with back.out(2.5) while its text rises out of a mask. */
export const Pill = ({ tone = 'violet', tilt = 0, size, className, style, children, play = 'scroll', delay = 0 }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced() || play === 'none') return undefined;
    return scoped(el, () => {
      const tl = gsap.timeline({
        delay,
        scrollTrigger: play === 'scroll' ? { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' } : undefined,
        paused: play === 'manual',
      });
      tl.fromTo(el, { scale: 0.4, opacity: 0, rotate: tilt * 3 }, { scale: 1, opacity: 1, rotate: tilt, duration: 0.8, ease: 'back.out(2.5)' })
        .fromTo(el.querySelector('span'), { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.08);
      el._tl = tl;
    });
  }, [tilt, play, delay]);
  return (
    <span ref={ref} className={cx('ds-pill', `ds-pill--${tone}`, size && `ds-pill--${size}`, className)} style={{ '--tilt': `${tilt}deg`, ...style }}>
      <span>{children}</span>
    </span>
  );
};

/* ---------- Display: lines rise out of masks ----------
   two26's hero: y 115% → 0 with back.out(1.4), 0.85s, 0.12 apart. */
export const Display = ({ as: Tag = 'h2', size = 'l', duo, tone, lines, className, delay = 0, play = 'scroll', ...rest }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    return scoped(el, () => {
      const inner = el.querySelectorAll('.ds-line > span');
      const tw = {
        yPercent: 0, rotate: 0, opacity: 1, duration: 0.85, stagger: 0.12, delay, ease: 'back.out(1.4)',
        scrollTrigger: play === 'scroll' ? { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } : undefined,
      };
      if (play === 'reveal') {
        gsap.set(inner, { yPercent: 115, rotate: 3, opacity: 0 });
        const go = () => gsap.to(inner, tw);
        if (document.documentElement.classList.contains('is-revealed')) go();
        else window.addEventListener('site:reveal', go, { once: true });
      } else gsap.fromTo(inner, { yPercent: 115, rotate: 3, opacity: 0 }, tw);
    });
  }, [delay, play]);
  return (
    <Tag ref={ref} className={cx('ds-display', `ds-display--${size}`, duo && 'ds-display--duo', tone && `ds-display--${tone}`, className)} aria-label={lines.join(' ')} {...rest}>
      {lines.map((l, i) => (
        <span className="ds-line" key={i} aria-hidden="true">
          <span>{duo && i === lines.length - 1 ? <em>{l}</em> : l}</span>
        </span>
      ))}
    </Tag>
  );
};

/* ---------- CurvedMarquee ----------
   two26's exact geometry: a 1440×370 field, a fat stroke along one
   curve, a wider white stroke behind it as a mask, and the words riding
   the curve on a textPath whose start offset runs forever. The band
   draws itself on when it reaches the screen. Scrolling pushes the
   words faster and in the scroll's direction. */
const CURVE = 'M-43.0867 292.81C179.631 174.299 464.078 116.458 712.699 90.6403C934.59 67.5984 1166.5 74.6231 1436.89 105.117 L 5000 507';
export const CurvedMarquee = ({ items, className, id = 'cm', intro = 'scroll' }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const text = el.querySelector('textPath');
    const unit = el.querySelector('.ds-cm__unit');
    const strokes = el.querySelectorAll('.ds-cm__band, .ds-cm__mask');
    const words = el.querySelector('.ds-cm__text');
    const unitLen = unit.getComputedTextLength() || 1200;
    if (reduced()) return undefined;
    // Speed is a smoothed value chasing a target, so a flick of the wheel
    // or a change of direction eases in and out instead of jumping.
    let off = -unitLen / 2;
    let v = -75;
    let target = -75;
    let dir = -1;
    const onScroll = (e) => {
      const vel = e?.velocity ?? 0;
      if (Math.abs(vel) > 1) dir = vel > 0 ? -1 : 1;
      target = dir * (75 + Math.min(420, Math.abs(vel) * 22));
    };
    window.lenis?.on('scroll', onScroll);
    const tick = (_t, dtMs) => {
      const dt = Math.min(dtMs, 50) / 1000;
      target += (dir * 75 - target) * Math.min(1, dt * 2.2);
      v += (target - v) * Math.min(1, dt * 6);
      off += v * dt;
      off = ((off % unitLen) - unitLen) % unitLen; // keep in (-unitLen, 0]
      text.setAttribute('startOffset', off.toFixed(2));
    };
    gsap.ticker.add(tick);
    const ctx = gsap.context(() => {
      gsap.set(strokes, { strokeDasharray: '1 1', strokeDashoffset: -1 });
      gsap.set(words, { opacity: 0 });
      const draw = (delay = 0) => gsap.timeline({ delay })
        .to(strokes, { strokeDashoffset: 0, duration: 1.5, ease: 'power3.inOut', stagger: 0.06 }, 0)
        .to(words, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.7);
      if (intro === 'reveal') {
        if (document.documentElement.classList.contains('is-revealed')) draw(0.2);
        else window.addEventListener('site:reveal', () => draw(0.55), { once: true });
      } else {
        ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => draw() });
      }
    }, el);
    return () => { gsap.ticker.remove(tick); window.lenis?.off('scroll', onScroll); ctx.revert(); };
  }, [intro]);
  const run = items.join('  ✦  ') + '  ✦  ';
  return (
    <div ref={ref} className={cx('ds-cm', className)} role="marquee" aria-label={items.join(', ')}>
      <svg viewBox="0 0 1440 370" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><path id={`${id}-p`} d={CURVE} /></defs>
        <path className="ds-cm__mask" d={CURVE} pathLength="1" />
        <path className="ds-cm__band" d={CURVE} pathLength="1" />
        <text className="ds-cm__text" dominantBaseline="central">
          <textPath href={`#${id}-p`} startOffset="0">
            <tspan className="ds-cm__unit">{run}</tspan>{run}{run}{run}{run}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

/* ---------- CharScrub: the About paragraph, read letter by letter ----------
   two26: each character starts at the accent at 45%, flashes to the
   accent at 1.12× with a small random tilt, then settles to ink, its
   start spread across the scroll. Pills pop at set points. */
export const CharScrub = ({ text, pills = [], className, pin = true }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const p = el.querySelector('.ds-chs__text');
    const words = text.split(' ');
    p.textContent = '';
    const chars = [];
    words.forEach((w, wi) => {
      const ws = document.createElement('span');
      ws.className = 'ds-chs__w';
      Array.from(w).forEach((c) => {
        const s = document.createElement('span');
        s.className = 'ds-chs__c';
        s.textContent = c;
        ws.appendChild(s);
        chars.push(s);
      });
      p.appendChild(ws);
      if (wi < words.length - 1) p.appendChild(document.createTextNode(' '));
    });
    const pillEls = el.querySelectorAll('.ds-chs__pill');
    if (reduced()) { chars.forEach((c) => { c.style.color = 'var(--ink)'; }); return undefined; }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: pin
          ? { trigger: el.closest('section') || el, start: 'top top', end: '+=2200', pin: true, scrub: 0.8 }
          : { trigger: el, start: 'top 80%', end: 'bottom 40%', scrub: 0.8 },
      });
      const n = chars.length;
      chars.forEach((c, i) => {
        const at = (i / n) * 85;
        tl.to(c, { color: 'var(--violet)', scale: 1.12, rotate: gsap.utils.random(-4, 4), duration: 1.75, ease: 'power2.out' }, at)
          .to(c, { color: 'var(--ink)', scale: 1, rotate: 0, duration: 1.75, ease: 'power2.inOut' }, at + 1.75);
      });
      pillEls.forEach((pl, i) => {
        tl.fromTo(pl, { scale: 0, rotate: 0 }, { scale: 1, rotate: pills[i]?.tilt ?? 0, duration: 4, ease: 'back.out(2)' }, pills[i]?.at ?? 30 * (i + 1));
      });
      tl.to({}, { duration: 6 });
    }, el);
    return () => ctx.revert();
  }, [text, pills, pin]);
  return (
    <div ref={ref} className={cx('ds-chs', className)}>
      <p className="ds-chs__text" aria-label={text}>{text}</p>
      {pills.map((pl) => (
        <span key={pl.text} className={`ds-chs__pill ds-pill ds-pill--${pl.tone || 'violet'} ds-pill--lg`} style={{ left: pl.x, top: pl.y }}><span>{pl.text}</span></span>
      ))}
    </div>
  );
};

/* ---------- WiggleText: per-letter wiggle on hover (two26 footer links) ---------- */
export const WiggleText = ({ children, as: Tag = 'span', className, ...rest }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!fine() || reduced()) return undefined;
    const host = el.closest('a, button') || el;
    const go = () => {
      const cs = el.querySelectorAll('.ds-wig__c');
      gsap.timeline()
        .to(cs, { scale: 1.14, rotate: () => gsap.utils.random(-7, 7), y: -2, duration: 0.18, stagger: 0.035, ease: 'power2.out' })
        .to(cs, { scale: 1, rotate: 0, y: 0, duration: 0.5, stagger: 0.035, ease: 'elastic.out(1.2, 0.4)' }, 0.12);
    };
    host.addEventListener('pointerenter', go);
    return () => host.removeEventListener('pointerenter', go);
  }, []);
  const s = String(children);
  return (
    <Tag ref={ref} className={cx('ds-wig', className)} aria-label={s} {...rest}>
      {Array.from(s).map((c, i) => <span key={i} className="ds-wig__c" aria-hidden="true">{c === ' ' ? ' ' : c}</span>)}
    </Tag>
  );
};

/* ---------- DrawPath: an SVG stroke drawn on, by time or by scroll ---------- */
export const DrawPath = ({ d, viewBox, width = 6, className, scrub, start = 'top 80%', end = 'bottom 60%', track, tone, preserve, children }) => {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const path = svg.querySelector('.ds-draw__ink');
    gsap.set(path, { strokeDasharray: '1 1', strokeDashoffset: 1 });
    if (reduced()) { gsap.set(path, { strokeDashoffset: 0 }); return undefined; }
    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0, ease: scrub ? 'none' : 'power2.inOut', duration: scrub ? undefined : 1.6,
        scrollTrigger: { trigger: svg, start, end, scrub: scrub ? 1.2 : false, toggleActions: 'play none none reverse' },
      });
    }, svg);
    return () => ctx.revert();
  }, [d, scrub, start, end]);
  return (
    <svg ref={ref} className={cx('ds-draw', tone && `ds-draw--${tone}`, className)} viewBox={viewBox} preserveAspectRatio={preserve} aria-hidden="true">
      {track && <path className="ds-draw__track" d={d} strokeWidth={width} />}
      <path className="ds-draw__ink" d={d} strokeWidth={width} pathLength="1" />
      {children}
    </svg>
  );
};

/* ---------- Logo: the name, set in the display face, with a violet stop ---------- */
export const Logo = React.forwardRef(({ tone, className, ...rest }, ref) => (
  <span ref={ref} className={cx('ds-logo', tone && `ds-logo--${tone}`, className)} {...rest}>
    Ajinkya<i aria-hidden="true" />
  </span>
));

/* ---------- SignMark: the hand-written "aj", the site's mark ----------
   The loader draws this same path big in the middle of the screen and
   then flies it into the nav, where it stays as the logo. */
export const SIGN = 'M24 132 C 58 66, 122 58, 112 110 C 104 150, 52 152, 62 116 C 72 84, 122 90, 126 122 C 129 142, 146 142, 156 112 L 174 58 M174 58 C 178 104, 184 150, 178 182 C 172 210, 128 204, 140 176 C 152 150, 222 142, 286 96';
export const SignMark = React.forwardRef(({ className, ...rest }, ref) => (
  <svg ref={ref} className={cx('ds-sign', className)} viewBox="0 0 300 220" aria-hidden="true" {...rest}>
    <path d={SIGN} />
    <circle cx="186" cy="30" r="9" />
  </svg>
));

export { ScrollTrigger };
