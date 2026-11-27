import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap, reduced } from '../lib/motion';
import { PROJECTS } from '../content/projects';
import { Arrow, ArrowUR, Close } from '../ds';

const N = PROJECTS.length;
const SWIFT = 'expo.out';
const GLIDE = 'power3.inOut';

/* ------------------------------------------------------------------
   The case, as v1's two-page spread, in the v2 system.
   The left page holds the identity of the thing (number, name, what
   it is built from, where it lives) and stays put. The right page
   scrolls: the argument, the screenshot, then what was built, one
   numbered step per row. The pages slide in from opposite edges and
   meet in the middle; paging swaps the contents in place.
   ------------------------------------------------------------------ */
const CaseSheet = ({ id, onClose, onPage }) => {
  const asideRef = useRef(null);
  const mainRef = useRef(null);
  const scrimRef = useRef(null);
  const closing = useRef(false);
  const idx = Math.max(0, PROJECTS.findIndex((x) => x.id === id));
  const p = PROJECTS[idx];

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduced()) { onClose(); return; }
    gsap.timeline({ onComplete: onClose })
      .to(asideRef.current, { xPercent: -104, duration: 0.7, ease: GLIDE }, 0)
      .to(mainRef.current, { xPercent: 104, duration: 0.7, ease: GLIDE }, 0.04)
      .to(scrimRef.current, { opacity: 0, duration: 0.5 }, 0.2);
  }, [onClose]);

  const page = useCallback((dir) => {
    const next = PROJECTS[(idx + dir + N) % N].id;
    if (reduced()) { onPage(next); return; }
    const parts = [asideRef.current.querySelectorAll('.sh-swap'), mainRef.current.querySelectorAll('.sh-swap')];
    gsap.to(parts, { y: -24 * dir, opacity: 0, duration: 0.3, stagger: 0.02, ease: 'power2.in', onComplete: () => onPage(next) });
  }, [idx, onPage]);

  useEffect(() => {
    mainRef.current.scrollTop = 0;
    if (reduced()) return;
    const parts = [asideRef.current.querySelectorAll('.sh-swap'), mainRef.current.querySelectorAll('.sh-swap')];
    gsap.fromTo(parts, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, stagger: 0.04, ease: SWIFT, delay: 0.05 });
  }, [idx]);

  useEffect(() => {
    window.lenis?.stop();
    if (!reduced()) {
      gsap.timeline()
        .fromTo(scrimRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
        .fromTo(asideRef.current, { xPercent: -104 }, { xPercent: 0, duration: 0.95, ease: SWIFT }, 0)
        .fromTo(mainRef.current, { xPercent: 104 }, { xPercent: 0, duration: 0.95, ease: SWIFT }, 0.05);
    }
    mainRef.current.querySelector('.sh-close')?.focus({ preventScroll: true });
    return () => window.lenis?.start();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') page(1);
      if (e.key === 'ArrowLeft') page(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, page]);

  const nextP = PROJECTS[(idx + 1) % N];
  return createPortal(
    <div className="sh" role="dialog" aria-modal="true" aria-label={p.title} data-acc={p.acc}>
      <div className="sh-scrim" ref={scrimRef} onClick={close} />
      <div className="sh-spread">
        <aside className="sh-aside" ref={asideRef}>
          <div className="sh-top sh-swap">
            <span className="sh-n">{p.n}<em>/{String(N).padStart(2, '0')}</em></span>
            <span className="sh-kind">{p.kind}</span>
          </div>
          <h2 className="ds-display sh-title sh-swap">{p.title}<i className="sh-stop" aria-hidden="true" /></h2>
          <div className="sh-foot">
            <div className="sh-swap">
              <span className="sh-label">Built with</span>
              <p className="sh-stack">{p.tech.map((t) => <span className="ds-tag" key={t}>{t}</span>)}</p>
            </div>
            {p.links.length > 0 && (
              <div className="sh-links sh-swap">
                {p.links.map((l) => (
                  <a key={l.href} className="sh-link" href={l.href} target="_blank" rel="noreferrer">{l.label}<ArrowUR size={17} /></a>
                ))}
              </div>
            )}
            <div className="sh-pager">
              <button onClick={() => page(-1)} aria-label="Previous project" data-cursor="Previous"><Arrow size={18} style={{ transform: 'scaleX(-1)' }} /></button>
              <span className="sh-pager-t">{nextP.title}</span>
              <button onClick={() => page(1)} aria-label="Next project" data-cursor="Next"><Arrow size={18} /></button>
            </div>
          </div>
        </aside>

        <div className="sh-main" ref={mainRef} data-lenis-prevent>
          <button className="sh-close" onClick={close} aria-label="Close" data-cursor="Close"><Close size={20} /></button>
          <div className="sh-main-in">
            <span className="sh-meta sh-swap">{p.meta}</span>
            <p className="sh-lead sh-swap">{p.lead}</p>
            <div className="sh-shot sh-swap"><img src={p.img} alt="" decoding="async" /></div>
            <span className="sh-label sh-swap">What I built</span>
            <ol className="sh-steps">
              {p.details.map((d, i) => (
                <li key={i} className="sh-step sh-swap">
                  <span className="ds-display sh-step-n">{String(i + 1).padStart(2, '0')}</span>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
            <button className="sh-next sh-swap" onClick={() => page(1)} data-cursor="Next case">
              <span className="sh-label">Next case</span>
              <span className="ds-display sh-next-t">{nextP.title}<Arrow size={30} /></span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CaseSheet;
