import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { PROJECTS } from '../content/projects';
import { ArrowUR, Plus, Button } from '../ds';

const blurOK = () => !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);

/* ------------------------------------------------------------------
   The project selector, kept from v1 (layout and behaviour), in the
   v2 system.

   The section pins and the scrollbar rolls a column of name pills past
   a fixed reading line. The pill on the line is the active one: it fills
   with that project's colour and the panel beside it follows. Pills
   further from the line shrink and fade, so the column reads as a drum
   turning. The screenshots are a deck turned by the same scroll: the
   one on the line sits flat and whole, the leaving one lifts away with
   motion blur while the next rises into its place.
   ------------------------------------------------------------------ */
export const Reel = ({ list = PROJECTS }) => {
  const N = list.length;
  const navigate = useNavigate();
  const sceneRef = useRef(null);
  const trackRef = useRef(null);
  const filmRef = useRef(null);
  const copyRef = useRef(null);
  const stRef = useRef(null);
  const [active, setActive] = useState(0);
  const prev = useRef(0);
  const open = (x) => navigate(`/work/${x.id}`, { state: { over: true } });

  useEffect(() => {
    const scene = sceneRef.current;
    const track = trackRef.current;
    const pills = Array.from(track.children);
    const frames = Array.from(filmRef.current.querySelectorAll('.wk-frame'));
    const blur = blurOK();

    const paint = (f) => {
      const step = pills[0].offsetHeight + 10;
      track.style.transform = `translate3d(0, ${-f * step}px, 0)`;
      pills.forEach((el, i) => {
        const d = Math.abs(i - f);
        el.style.opacity = String(Math.max(0.12, 1 - d * 0.3));
        el.style.transform = `scale(${Math.max(0.78, 1 - d * 0.07)})`;
      });
      frames.forEach((fr, i) => {
        const d = i - f;
        const a = Math.abs(d);
        if (a >= 1) { fr.style.visibility = 'hidden'; return; }
        fr.style.visibility = '';
        if (d <= 0) {
          fr.style.zIndex = '2';
          fr.style.opacity = String(Math.max(0, 1 - a * 1.4));
          fr.style.transform = `translate3d(0, ${-a * 18}%, 0) rotate(${-a * 3}deg) scale(${1 + a * 0.04})`;
          fr.style.filter = blur && a > 0.02 ? `blur(${(a * 16).toFixed(1)}px)` : '';
        } else {
          fr.style.zIndex = '1';
          fr.style.opacity = '1';
          fr.style.transform = `translate3d(0, ${a * 6}%, 0) scale(${1 - a * 0.06})`;
          fr.style.filter = blur && a > 0.02 ? `blur(${(a * 6).toFixed(1)}px)` : '';
        }
      });
    };
    paint(0);

    const st = ScrollTrigger.create({
      trigger: scene,
      start: 'top top',
      end: () => `+=${window.innerHeight * 0.6 * (N - 1)}`,
      pin: true,
      scrub: true,
      snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.12, ease: 'power2.inOut' },
      onUpdate: (self) => {
        const f = self.progress * (N - 1);
        paint(f);
        const i = Math.round(f);
        if (i !== prev.current) { prev.current = i; setActive(i); }
      },
    });
    stRef.current = st;
    return () => st.kill();
  }, []);

  useEffect(() => {
    const el = copyRef.current;
    if (!el || reduced()) return undefined;
    const words = el.querySelectorAll('.wk-w > span');
    const rest = el.querySelectorAll('.wk-tags .ds-tag, .wk-actions > *');
    const tl = gsap.timeline()
      .fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.012, ease: 'expo.out' }, 0)
      .fromTo(rest, { y: 18, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.04, ease: 'back.out(2)' }, 0.15);
    return () => tl.kill();
  }, [active]);

  const jump = (i) => {
    const st = stRef.current;
    if (!st) return;
    const y = st.start + (st.end - st.start) * (i / (N - 1));
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const p = list[active];
  return (
    <div className="wk-pinwrap">
      <div className="wk-scene" ref={sceneRef} data-acc={p.acc}>
        <div className="wk-stage">
          <div className="wk-col">
            <div className="wk-reel">
              <ol className="wk-track" ref={trackRef}>
                {list.map((x, i) => (
                  <li key={x.id} className={`wk-pill${i === active ? ' is-on' : ''}`} data-acc={x.acc}>
                    <button onClick={() => (i === active ? open(x) : jump(i))} data-cursor={i === active ? 'Open case' : 'Go'}>
                      <span className="wk-pill-n">{x.n}</span>
                      <span className="wk-pill-t">{x.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="wk-dots">
              {list.map((x, i) => (
                <button key={x.id} className={`wk-dot${i === active ? ' is-on' : ''}`} data-acc={x.acc} onClick={() => jump(i)} aria-label={`${x.n}: ${x.title}`} data-cursor={x.title}>
                  <span>{x.n}</span>
                </button>
              ))}
            </div>
          </div>

          <article className="wk-panel">
            <div className="wk-film" ref={filmRef} data-cursor="Open case" onClick={() => open(p)}>
              <div className="wk-strip">
                {list.map((x, i) => (
                  <div key={x.id} className="wk-frame" data-acc={x.acc}>
                    <div className="wk-chrome" aria-hidden="true">
                      <i /><i /><i />
                      <span className="wk-url">{x.title.toLowerCase().replace(/\s+/g, '-')}</span>
                      <span className="wk-media-tag">{x.meta}</span>
                    </div>
                    <div className="wk-frame-in"><img src={x.img} alt="" decoding="async" loading={i < 2 ? 'eager' : 'lazy'} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="wk-copy" key={p.id} ref={copyRef}>
              <span className="wk-kind"><span className="wk-w"><span>{p.kind}</span></span></span>
              <p className="wk-desc">{p.desc.split(' ').map((w, k) => <span className="wk-w" key={k}><span>{w}</span></span>)}</p>
              <div className="wk-tags">{p.tech.slice(0, 5).map((t) => <span className="ds-tag" key={t}>{t}</span>)}</div>
              <div className="wk-actions">
                <Button variant="ink" icon={Plus} onClick={() => open(p)}>Read the case</Button>
                {p.links[0] && <Button href={p.links[0].href} target="_blank" rel="noreferrer" icon={ArrowUR}>{p.links[0].label}</Button>}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

/* Below the reel's breakpoint the same projects are a column of cards. */
export const Cards = ({ list = PROJECTS }) => {
  const navigate = useNavigate();
  return (
    <ul className="wk-cards">
      {list.map((p) => (
        <li key={p.id} className="wk-card" data-acc={p.acc}>
          <button onClick={() => navigate(`/work/${p.id}`, { state: { over: true } })}>
            <div className="wk-card-media"><img src={p.img} alt="" loading="lazy" decoding="async" /></div>
            <div className="wk-card-top"><span className="ds-pill ds-pill--sm wk-card-n"><span>{p.n}</span></span><span className="wk-kind">{p.kind}</span></div>
            <h3 className="ds-display ds-display--s">{p.title}</h3>
            <p className="wk-card-d">{p.desc}</p>
          </button>
        </li>
      ))}
    </ul>
  );
};

/* Picks the reel on wide screens with motion, the cards otherwise. */
export const ProjectSelector = ({ limit }) => {
  const list = limit ? PROJECTS.slice(0, limit) : PROJECTS;
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 961px)').matches && !reduced());
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)');
    const on = () => setWide(mq.matches && !reduced());
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide ? <Reel list={list} /> : <Cards list={list} />;
};
