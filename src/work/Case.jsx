import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, reduced } from '../lib/motion';
import Chars from '../components/Chars';
import Art from './Poster';
import { Facts } from './Info';
import { WORKS, N, indexOf } from './works';
import { pad } from './util';

/* The case, scrolling inside the right panel. Its first screen is the same
   poster at the same size, so swapping it in cannot be seen. */
const Case = forwardRef(function Case({ p, onNext }, ref) {
  const box = useRef(null), inner = useRef(null), lenis = useRef(null), card = useRef(null);
  const i = indexOf(p.id), next = WORKS[(i + 1) % N], { pair = [], wide } = p.look;

  useEffect(() => {
    if (reduced() || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const l = new Lenis({ wrapper: box.current, content: inner.current, duration: 1.1, easing: (t) => 1 - (1 - t) ** 3 });
    lenis.current = l;
    const tick = (t) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  // tiles grow from their bottom right corner, once
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const tiles = [...inner.current.querySelectorAll('.cs-tile')];
    gsap.set(tiles, { scale: 0, opacity: 0, transformOrigin: '100% 100%' });
    const io = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e, n) => {
        const el = e.target.firstElementChild;
        gsap.to(el, { scale: 1, duration: 1.4, ease: 'land', delay: n * 0.07, clearProps: 'transform,transformOrigin' });
        gsap.to(el, { opacity: 1, duration: 0.9, ease: 'land', delay: n * 0.07 });
        io.unobserve(e.target);
      });
    }, { root: box.current, rootMargin: '0px 0px -6% 0px' });
    tiles.forEach((t) => io.observe(t.parentElement));
    return () => { io.disconnect(); gsap.killTweensOf(tiles); };
  }, []);

  useImperativeHandle(ref, () => ({
    box, card,
    toTop() {
      const y = box.current.scrollTop;
      if (y <= 4 || reduced()) { box.current.scrollTop = 0; lenis.current?.scrollTo(0, { immediate: true, force: true }); return Promise.resolve(); }
      const time = Math.min(0.9, 0.45 + y / 4000), l = lenis.current;
      return new Promise((done) => {
        if (l) { l.scrollTo(0, { duration: time, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), lock: true, force: true }); gsap.delayedCall(time + 0.03, done); return; }
        const at = { y };
        gsap.to(at, { y: 0, duration: time, ease: 'power1.inOut', onUpdate: () => { box.current.scrollTop = at.y; }, onComplete: done });
      });
    },
    fadeNext() { gsap.to(inner.current.querySelectorAll('.nx-word, .nx-meta, .nx-title'), { opacity: 0, duration: 0.34, ease: 'power2.in' }); },
  }), []);

  const cells = p.details.map((d, j) => ({ d, j }));
  const cut = pair.length || wide ? Math.min(4, Math.max(2, p.details.length - (p.details.length % 2 ? 1 : 2))) : p.details.length;
  const card1 = ({ d, j }, list, k) => (
    <div key={j} className={`cs-cell${list.length % 2 && k === list.length - 1 ? ' cs-cell--w' : ''}`}><div className="cs-tile cs-note"><span aria-hidden="true">{pad(j + 1)}</span><p>{d}</p></div></div>
  );
  const first = cells.slice(0, cut), rest = cells.slice(cut);

  return (
    <div ref={box} className="cs" tabIndex={0} role="region" aria-label={`${p.title}, the case`} data-lenis-prevent>
      <div ref={inner} className="cs-in">
        <div className="cs-peek" aria-hidden="true" />
        <div className="cs-body">
          <div className="cs-hero"><Art look={p.look} alt={`${p.title} on screen`} /></div>
          <div className="cs-only-s cs-facts"><Facts p={p} /></div>
          <div className="cs-cell cs-cell--w"><p className="cs-tile cs-lead">{p.lead}</p></div>
          {pair.length > 0 && <div className="cs-grid">{pair.map((s, j) => <div key={s} className="cs-cell"><div className="cs-tile cs-shot"><img src={s} alt={`${p.title}, detail ${j + 1}`} width="1240" height="1120" /></div></div>)}</div>}
          <div className="cs-grid">{first.map((c, k) => card1(c, first, k))}</div>
          {wide && <div className="cs-cell cs-cell--w"><div className="cs-tile cs-shot"><img src={wide.src} alt={wide.alt} style={{ aspectRatio: wide.ratio, objectPosition: wide.at }} /></div></div>}
          {rest.length > 0 && <div className="cs-grid">{rest.map((c, k) => card1(c, rest, k))}</div>}
          <Link className="nx" data-point="" to={`/work/${next.id}`} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onNext(); }} aria-label={`Next project: ${next.title}`} draggable="false">
            <span className="nx-word" aria-hidden="true"><span className="nx-roll"><Chars text="Next" /></span><span className="nx-roll nx-roll--b"><Chars text="Next" /></span></span>
            <span ref={card} className="nx-card"><Art look={next.look} /></span>
            <span className="nx-meta" aria-hidden="true"><span>{next.n} / {pad(N)}</span><span>{next.kind}</span></span>
            <span className="nx-title" aria-hidden="true">{next.title}</span>
          </Link>
        </div>
      </div>
    </div>
  );
});
export default Case;
