import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CONTACT, HERO, NAV, PROJECTS, ROOMS } from '../content/site';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { glideTo, jumpTo } from '../lib/scroll';
import { stage } from '../lib/stage';
import Btn from '../components/Btn';
import { openContact } from '../components/Contact';
import Title from '../components/Title';

/* The hero and the 3D name are one pinned scene. It opens on tiles lying on
   the floor grid, the name draws itself around them, and scrolling flies
   through its seven rooms to end on the floor plan. */

const project = (id) => ({ to: `/work/${id}`, label: PROJECTS.find((p) => p.id === id).title });
const page = (path) => ({ to: path, label: NAV.find((n) => n.path === path).label });
const TILE = ['lime', 'sky', 'coral', 'lime-l', 'apricot', 'sage', 'coral'];
const PLACES = [page('/industry'), project('trailhead'), project('finmcp'), project('billing'), project('swarm'), page('/about'), { label: CONTACT.title }]
  .map((p, i) => ({ ...ROOMS[i], ...p, tile: TILE[i] }));

const LAST = 8;                          // 0 overview, 1 to 7 rooms, 8 plan
const HOLD = 0.45;                       // extra scroll on the plan
const mix = (a, b, t) => a + (b - a) * t;
/* Scroll moves evenly between stops; the camera lingers at each one. */
const easeStop = (u) => { const i = Math.min(LAST - 1, Math.floor(u)), t = u - i; return i + mix(t, t * t * (3 - 2 * t), 0.8); };

function insets(w, h) {
  if (w < 760) {
    return {
      overview: { top: Math.max(272, h * 0.33), right: 6, bottom: 14, left: 6 },
      room: { top: 84, right: 8, bottom: h * 0.46, left: 8 },
      plan: { top: 100, right: 14, bottom: h * 0.46, left: 14 },
    };
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return {
    overview: { top: Math.max(300, h * 0.33), right: rem * 2, bottom: rem, left: rem * 2 },
    room: { top: rem * 5.6, right: rem * 2.5, bottom: rem * 5.4, left: rem * 28 },
    plan: { top: rem * 9, right: rem * 4, bottom: rem * 9, left: rem * 4 },
  };
}

export default function Building() {
  const root = useRef(null), canvas = useRef(null), copy = useRef(null), bar = useRef(null), plan = useRef(null);
  const [at, setAt] = useState(0);
  const [hot, setHot] = useState(null);
  const [still, setStill] = useState(reduced);
  const [live, setLive] = useState(false);
  const b = useRef(null);
  const go = useNavigate();

  const visit = (i) => { const p = PLACES[i - 1]; if (p.to) go(p.to); else openContact(); };
  const visitRef = useRef(visit); visitRef.current = visit;

  const yOf = (stop) => {
    const s = root.current, run = s.offsetHeight - window.innerHeight;
    return s.getBoundingClientRect().top + window.scrollY + (run * stop) / (LAST + HOLD);
  };

  useEffect(() => {
    if (still) return undefined;
    let dead = false, intro = null, off = () => {}, api = null, claimed = false, started = false;
    const o = { k: 0.6, enter: 0, draw: 0.34 };
    const put = () => { api?.setOpening(o); api?.setDraw(o.draw); };
    const finish = () => { intro?.kill(); Object.assign(o, { k: 1, enter: 1, draw: 1 }); put(); };

    /* ---- scroll ---- */
    let u = 0;
    const apply = () => {
      if (!api) return;
      const e = easeStop(u), i = Math.min(LAST - 1, Math.floor(e));
      api.setProgress(mix(api.stops[i], api.stops[i + 1], e - i));
    };
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        u = Math.min(LAST, self.progress * (LAST + HOLD));
        apply();
        // the card is up from just before the first room to just after the last, and always holds the nearest one
        setAt(u < 0.72 ? (u < 0.08 ? 0 : 0.5) : u > 7.4 ? (u > 7.7 ? LAST : LAST - 0.5) : Math.min(7, Math.max(1, Math.round(u))));
        const lift = Math.min(1, u / 0.42);
        copy.current.style.transform = `translateY(${-lift * 38}vh)`;
        copy.current.style.visibility = lift >= 1 ? 'hidden' : 'visible';
        bar.current.style.transform = `scaleX(${u / LAST})`;
      },
    });

    /* ---- opening ---- */
    const ready = (async () => {
      const { createBuilding } = await import('../three/building');
      if (dead) return;
      const w = window.innerWidth, h = window.innerHeight;
      const made = createBuilding(canvas.current, {
        insets: insets(w, h), planAzimuth: 0, lowWalls: 0.5, autoFill: false, smoothing: 0.07, draw: 0,
      });
      b.current = made;
      if (import.meta.env.DEV) window.building = made;
      made.setOpening(o);
      await made.ready;
      if (dead) { made.destroy(); return; }
      api = made;
      made.onHover(setHot);
      made.onPick((i) => visitRef.current(i));
      made.onFrame(pin);
      apply(); put();
      setLive(true);
    })();
    ready.catch(() => { if (!dead) setStill(true); });

    // full: from the flat plan. short: the camera is most of the way there already
    const rise = (full) => {
      started = true;
      intro = gsap.timeline({ onUpdate: put })
        .to(o, { k: 1, duration: full ? 1.5 : 1.1, ease: full ? 'loop' : 'land' }, 0)
        .to(o, { draw: 1, duration: full ? 1.5 : 1.2, ease: 'none' }, full ? 0.35 : 0)
        .to(o, { enter: 1, duration: 1.7, ease: 'none' }, full ? 0.7 : 0.25);
      return intro;
    };
    const scene = {
      ready,
      // the loader's drawing hands over here: same lines, same place
      take: (rect) => {
        if (!api || dead) return null;
        o.k = 0; api.setWindow(rect); put(); api.paint();
        return rise(true);
      },
    };
    stage.scene = scene;
    // without a loader, or if the scene arrived after it, a short entrance
    off = stage.onOpen(() => ready.then(() => {
      if (dead || started || !api) return;
      if (window.scrollY > 60) { finish(); return; }
      rise(false);
    }, () => {}));

    /* ---- labels over the scene ---- */
    const pins = [...plan.current.children];
    function pin() {
      if (window.innerWidth < 760) return;
      pins.forEach((el, k) => {
        const r = api.rooms[k], up = k % 2 === 0;
        const q = api.project(k + 1, 0, up ? r.bounds.min[2] - 1.1 : r.bounds.max[2] + 1.1);
        el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, ${up ? '-100%' : '0'})`;
      });
    }

    let W = window.innerWidth;
    const size = () => {
      const w = window.innerWidth;
      if (w === W && w < 760) return;     // a phone's address bar is not a resize
      W = w;
      api?.setInsets(insets(w, window.innerHeight));
    };
    window.addEventListener('resize', size);
    const io = new IntersectionObserver(([e]) => api?.setActive(e.isIntersecting));
    io.observe(root.current);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onCalm = () => setStill(calm.matches);
    calm.addEventListener('change', onCalm);

    return () => {
      dead = true; off(); st.kill(); intro?.kill(); gsap.killTweensOf(o); io.disconnect();
      window.removeEventListener('resize', size); calm.removeEventListener('change', onCalm);
      if (stage.scene === scene) stage.scene = null;
      api?.destroy(); b.current = null;
    };
  }, [still]);

  const room = Number.isInteger(at) && at > 0 && at < LAST ? at : 0;
  const page = room || (at > 4 ? 7 : 1);   // what the card says, also while it slides away
  const link = (p, i, rest = {}) => (p.to
    ? <Link to={p.to} {...rest}>{rest.children ?? p.title}</Link>
    : <button type="button" onClick={openContact} {...rest}>{rest.children ?? p.title}</button>);

  useEffect(() => {
    const el = copy.current.querySelector('.lead');
    if (still) { gsap.set(el, { clearProps: 'all' }); return undefined; }
    gsap.set(el, { autoAlpha: 0, y: 16 });
    let tw;
    const off = stage.onOpen(() => { tw = gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.7 }); });
    return () => { off(); tw?.kill(); };
  }, [still]);

  const head = (
    <div ref={copy} className="hb-copy wrap">
      <Title text={HERO.headline} />
      <p className="lead">{HERO.lead}</p>
    </div>
  );

  if (still) {
    return (
      <section className="hs" aria-label="Introduction">
        {head}
        <picture>
          <source media="(max-width: 760px)" srcSet="/building/plan.webp" width="1170" height="480" />
          <img src="/building/name.webp" alt="The name ajinkya as a building seen from above, with seven furnished rooms" width="2400" height="1000" />
        </picture>
        <ol className="hs-rooms wrap">
          {PLACES.map((p, i) => (
            <li key={i}><i className="hb-tile" style={{ background: `var(--${p.tile})` }} /><h2>{p.title}</h2><p>{p.line}</p>{link(p, i, { className: 'ul', children: p.label })}</li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={root} className="hb" style={{ '--stops': LAST + HOLD }} aria-label="Introduction">
      <div className={`hb-pin${room ? ' in-room' : ''}${at === LAST ? ' in-plan' : ''}${live ? ' is-live' : ''}`}>
        <canvas ref={canvas} className="hb-canvas" aria-hidden="true" />
        {head}

        <div className={`hb-rail${at > 0 && at < LAST ? ' on' : ''}`}>
          <div className="hb-track" aria-hidden="true">
            <i ref={bar} />
            {PLACES.map((p, i) => <button key={i} type="button" tabIndex={-1} title={p.title} className={at >= i + 1 ? 'past' : ''} style={{ left: `${((i + 1) / LAST) * 100}%` }} onClick={() => glideTo(yOf(i + 1))} />)}
          </div>
          <button type="button" className="hb-skip" onClick={() => { glideTo('#after'); document.getElementById('after')?.focus({ preventScroll: true }); }}>Skip the tour</button>
        </div>

        <ol className="hb-card" aria-label="Rooms">
          {PLACES.map((p, i) => (
            <li key={i} className={page === i + 1 ? 'on' : ''} onFocus={(e) => { if (room !== i + 1 && e.target.matches(':focus-visible')) jumpTo(yOf(i + 1)); }}>
              <i className="hb-tile" style={{ background: `var(--${p.tile})` }} />
              <p className="hand"><span>{p.aside}</span></p>
              <h2 className="h2"><span>{p.title}</span></h2>
              <p className="lead"><span>{p.line}</span></p>
              <div className="hb-go"><Btn to={p.to} onClick={p.to ? undefined : openContact} aria-label={`${p.title}: ${p.label}`}>{p.label}</Btn></div>
            </li>
          ))}
        </ol>

        <ol ref={plan} className="hb-plan" aria-hidden="true">
          {PLACES.map((p, i) => <li key={i} className={hot === i + 1 ? 'hot' : ''}>{link(p, i, { tabIndex: -1, className: 'ul' })}</li>)}
        </ol>
      </div>
    </section>
  );
}
