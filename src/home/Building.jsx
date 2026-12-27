import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CONTACT, HERO, NAV, PROJECTS, ROOMS } from '../content/site';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { glideTo, lockScroll } from '../lib/scroll';
import { stage } from '../lib/stage';
import Btn from '../components/Btn';
import { openContact } from '../components/Contact';
import Title from '../components/Title';
import { createSteps } from './steps';

/* The hero is one screen with the name as a building in it. As it scrolls
   away the camera lifts and the name turns into its flat plan.
   "Step inside" (or a click on a room) flies in, on the same canvas and the same
   page: from then on scrolling goes from room to room, until you leave. */

const project = (id) => ({ to: `/work/${id}`, label: PROJECTS.find((p) => p.id === id).title });
const page = (path) => ({ to: path, label: NAV.find((n) => n.path === path).label });
const TILE = ['lime', 'sky', 'coral', 'lime-l', 'apricot', 'sage', 'coral'];
const PLACES = [page('/industry'), project('trailhead'), project('finmcp'), project('billing'), project('swarm'), page('/about'), { label: CONTACT.title }]
  .map((p, i) => ({ ...ROOMS[i], ...p, tile: TILE[i] }));

const ROOMS_IN = 7, PLAN = 8;            // stops on the camera path: 0 hero, 1 to 7 rooms, 8 plan
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
/* The camera lingers at each room. */
const easeStop = (u) => { const i = Math.min(PLAN - 1, Math.floor(u)), t = u - i; return i + mix(t, t * t * (3 - 2 * t), 0.8); };

function insets(w, h) {
  if (w < 760) {
    return {
      overview: { top: Math.max(272, h * 0.33), right: 6, bottom: 14, left: 6 },
      room: { top: 84, right: 8, bottom: h * 0.46, left: 8 },
      plan: { top: 100, right: 14, bottom: h * 0.46, left: 14 },
      exit: { top: h * 0.55, right: 14, bottom: h * 0.12, left: 14 },
    };
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return {
    overview: { top: Math.max(300, h * 0.33), right: rem * 2, bottom: rem, left: rem * 2 },
    room: { top: rem * 5.6, right: rem * 2.5, bottom: rem * 5.4, left: rem * 28 },
    plan: { top: rem * 9, right: rem * 4, bottom: rem * 9, left: rem * 4 },
    exit: { top: h * 0.46, right: rem * 4, bottom: h * 0.06, left: rem * 4 },
  };
}

export default function Building() {
  const root = useRef(null), pinned = useRef(null), canvas = useRef(null), copy = useRef(null), door = useRef(null);
  const tour = useRef(null), bar = useRef(null), plan = useRef(null);
  const [mode, setMode] = useState('hero');         // hero, in, plan
  const [room, setRoom] = useState(0);              // whose card is up
  const [page, setPage] = useState(1);              // what the card says, also while it slides away
  const [hot, setHot] = useState(null);
  const [still, setStill] = useState(false);        // no WebGL: a picture and a list
  const [live, setLive] = useState(false);
  const [up, setUp] = useState(false);              // the entrance is over: the way in can show
  const act = useRef({});                           // enter(i), leave(), go(i), while the scene is up
  const go = useNavigate();
  const { key } = useLocation();

  const visit = (i) => { const p = PLACES[i - 1]; if (p.to) go(p.to); else openContact(); };
  const visitRef = useRef(visit); visitRef.current = visit;

  useEffect(() => {
    if (still) return undefined;
    let dead = false, intro = null, api = null, started = false, now = 'hero', at = 0, s = 0;
    let free = null, hushed = [], later = [], arrived = 0;
    const o = { k: 0.6, enter: 0, draw: 0.34 };
    // away: the words have left for the tour. hold: keeps the camera over the plan. open: the scene lies square on the window, however far the page is scrolled
    const m = { away: 0, hold: 0, open: 0 };
    const put = () => { api?.setOpening(o); api?.setDraw(o.draw); };
    const finish = () => { intro?.kill(); Object.assign(o, { k: 1, enter: 1, draw: 1 }); put(); setUp(true); };

    /* ---- the hero, and the way past it ---- */
    const show = () => {
      const lift = reduced() ? 0 : Math.max(m.hold, smooth(clamp(s / 0.62)) * (1 - m.away));
      const gone = Math.max(m.hold, m.away);
      api?.setLift(lift);
      copy.current.style.transform = `translateY(${-gone * 38}vh)`;
      copy.current.style.visibility = gone >= 1 ? 'hidden' : 'visible';
      const shy = Math.max(gone * 2.2, (lift - 0.12) * 3.5);   // the plan would slide in under the button
      door.current.style.opacity = 1 - clamp(shy);
      door.current.style.visibility = shy >= 1 && !(now === 'hero' && m.away) ? 'hidden' : 'visible';   // on the way back it already has the focus
      pinned.current.style.transform = m.open && s ? `translateY(${m.open * s * root.current.offsetHeight}px)` : '';
    };
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom top',
      onUpdate: (self) => { s = self.progress; show(); }, onRefresh: (self) => { s = self.progress; show(); },
    });

    /* ---- the tour ---- */
    const ms = (t) => (reduced() ? 0 : t);
    const after = (t, fn) => { later.push(gsap.delayedCall(ms(t), fn)); };
    const drop = () => { later.forEach((d) => d.kill()); later = []; };
    const turn = (next) => { now = next; setMode(next); };
    const card = (i) => { if (i === at) return; at = i; setRoom(i); if (i) setPage(i); };

    // the page behind holds still and is out of reach; both are undone by release()
    const hold = () => {
      if (free) return;
      free = lockScroll('tour');
      hushed = [...document.querySelectorAll('main > *, main ~ footer')].filter((n) => n !== root.current && !n.inert);
      hushed.forEach((n) => { n.inert = true; });
      root.current.style.zIndex = 2;
      gsap.to(m, { open: 1, duration: ms(0.7), ease: 'loop', onUpdate: show, overwrite: 'auto' });
    };
    const release = () => {
      if (!free) return;
      free(); free = null;
      hushed.forEach((n) => { n.inert = false; }); hushed = [];
      gsap.to(m, { open: 0, duration: ms(s > 0 ? 0.7 : 0), ease: 'loop', onUpdate: show, overwrite: 'auto', onComplete: () => { if (!free && root.current) root.current.style.zIndex = ''; } });
    };
    const settle = () => { gsap.killTweensOf(m, 'hold'); m.hold = 0; };

    const steps = createSteps({
      el: pinned.current, count: ROOMS_IN, calm: reduced,
      onMove: (u) => {
        const e = easeStop(u), i = Math.floor(e);
        api.setProgress(mix(api.stops[i], api.stops[i + 1], e - i));
        bar.current.style.transform = `scaleX(${(u - 1) / (ROOMS_IN - 1)})`;
        if (at) card(Math.round(u));
      },
      onEnd: (dir) => (dir > 0 ? toPlan() : leave()),
    });

    const enter = (i = 1) => {
      if (!api || dead || now !== 'hero') return;
      drop(); intro?.kill(); setHot(null); setUp(true);
      if (!started) finish();
      gsap.killTweensOf(o); o.k = 1;
      if (o.draw < 1 || o.enter < 1) gsap.to(o, { draw: 1, enter: 1, duration: ms(0.8), ease: 'none', onUpdate: put });
      started = true;
      turn('in'); hold();
      api.flyTo(api.stops[i], 1.45);
      put();
      steps.start(i);
      bar.current.style.transform = `scaleX(${(i - 1) / (ROOMS_IN - 1)})`;
      gsap.to(m, { away: 1, hold: 0, duration: ms(0.75), ease: 'power2.inOut', onUpdate: show, overwrite: 'auto' });
      after(0.75, () => card(i));
      tour.current.focus({ preventScroll: true });
    };

    const leave = () => {
      if (now === 'hero') return;
      drop(); steps.stop(); card(0); turn('hero'); release();
      settle();
      api.flyTo(0, 1.25);
      gsap.to(m, { away: 0, duration: ms(0.8), delay: ms(0.5), ease: 'power2.out', onUpdate: show, overwrite: 'auto' });
      show();
      const back = () => { if (now === 'hero') door.current?.querySelector('button').focus({ preventScroll: true }); };
      back(); later.push(gsap.delayedCall(0.06, back));   // twice: it may only be visible a frame or two from now
    };

    // past the last room: up over the whole plan, and on to the next section
    const toPlan = () => {
      if (now !== 'in') return;
      drop(); steps.stop(); card(0); turn('plan'); arrived = performance.now();
      api.flyTo(1, 1.3);
      after(reduced() ? 0 : 2.15, () => { if (reduced()) later.push(gsap.delayedCall(1.4, onward)); else onward(); });
    };
    const onward = () => {
      if (now !== 'plan') return;
      drop(); turn('hero');
      if (!reduced()) m.hold = 1;
      gsap.killTweensOf(m, 'away'); m.away = 0;
      show();
      api.flyTo(0, 0.95);                             // seen from above, the hero's camera is the plan
      release();
      document.getElementById('after')?.focus({ preventScroll: true });
      glideTo('#after', { duration: 1.05, lock: true });
      // by now the scroll holds the camera up by itself; if someone turned back, it comes down to the hero
      later.push(gsap.to(m, { hold: 0, duration: ms(0.8), delay: ms(1.15), ease: 'power2.inOut', onUpdate: show }));
    };
    act.current = { enter, leave, go: (i) => steps.go(i) };

    // on the plan a new push goes on at once
    let nudged = 0;
    const nudge = (e) => {
      if (now !== 'plan') return;
      if (e.type === 'keydown') { if (!['ArrowDown', 'ArrowRight', 'PageDown', ' ', 'End'].includes(e.key) || e.target.closest?.('button')) return; }
      if (e.cancelable) e.preventDefault();
      const fresh = e.timeStamp - nudged > 180 && performance.now() - arrived > 900;   // not the tail of the push that got here
      nudged = e.timeStamp;
      if (fresh) onward();
    };
    const escape = (e) => { if (e.key === 'Escape' && now !== 'hero' && !document.querySelector('dialog[open], .nav.is-open')) { e.preventDefault(); leave(); } };
    window.addEventListener('wheel', nudge, { passive: false });
    window.addEventListener('keydown', nudge); window.addEventListener('keydown', escape);
    const frame = pinned.current;
    frame.addEventListener('touchmove', nudge, { passive: false });

    /* ---- opening ---- */
    const ready = (async () => {
      const { createBuilding } = await import('../three/building');
      if (dead) return;
      const made = createBuilding(canvas.current, {
        insets: insets(window.innerWidth, window.innerHeight), planAzimuth: 0, lowWalls: 0.5, autoFill: false, smoothing: 0.03, draw: 0,
      });
      if (import.meta.env.DEV) window.building = made;
      made.setOpening(o);
      await made.ready;
      if (dead) { made.destroy(); return; }
      api = made;
      made.onHover((i) => setHot(now === 'hero' ? i : null));
      made.onPick((i) => { if (now === 'hero') enter(i); else if (now === 'in') { if (i === at) visitRef.current(i); else steps.go(i); } });
      made.onFrame(pin);
      put(); show();
      setLive(true);
    })();
    ready.catch(() => { if (!dead) setStill(true); });

    // full: from the flat plan. short: the camera is most of the way there already
    const rise = (full) => {
      started = true;
      intro = gsap.timeline({ onUpdate: put })
        .to(o, { k: 1, duration: full ? 1.5 : 1.1, ease: full ? 'loop' : 'land' }, 0)
        .to(o, { draw: 1, duration: full ? 1.5 : 1.2, ease: 'none' }, full ? 0.35 : 0)
        .to(o, { enter: 1, duration: 1.7, ease: 'none' }, full ? 0.7 : 0.25)
        .call(() => setUp(true), null, full ? 1.5 : 1);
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
    const off = stage.onOpen(() => ready.then(() => {
      if (dead || started || !api) return;
      if (window.scrollY > 60 || reduced()) { started = true; finish(); return; }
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

    return () => {
      dead = true; act.current = {}; off(); st.kill(); intro?.kill(); drop(); steps.stop();
      gsap.killTweensOf(o); gsap.killTweensOf(m); io.disconnect();
      free?.(); hushed.forEach((n) => { n.inert = false; });
      window.removeEventListener('resize', size); window.removeEventListener('wheel', nudge);
      window.removeEventListener('keydown', nudge); window.removeEventListener('keydown', escape);
      frame.removeEventListener('touchmove', nudge);
      if (stage.scene === scene) stage.scene = null;
      api?.destroy();
    };
  }, [still]);

  // a link to the page you are on, such as the logo, also leads out of the tour
  const first = useRef(key);
  useEffect(() => { if (first.current !== key) { first.current = key; act.current.leave?.(); } }, [key]);

  useEffect(() => {
    const el = copy.current.querySelector('.lead');
    if (still || reduced()) { gsap.set(el, { clearProps: 'all' }); return undefined; }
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
            <li key={i}>
              <i className="hb-tile" style={{ background: `var(--${p.tile})` }} /><h2>{p.title}</h2><p>{p.line}</p>
              {p.to ? <Link to={p.to} className="ul">{p.label}</Link> : <button type="button" onClick={openContact} className="ul">{p.label}</button>}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={root} className="hb" aria-label="Introduction">
      <div ref={pinned} className={`hb-pin is-${mode}${room ? ' in-room' : ''}${live ? ' is-live' : ''}${up ? ' is-up' : ''}`}>
        <canvas ref={canvas} className="hb-canvas" aria-hidden="true" />
        {head}
        <div ref={door} className="hb-door"><div><Btn onClick={() => act.current.enter?.(1)}>Step inside</Btn></div></div>

        <ol ref={plan} className="hb-plan" aria-hidden="true">
          {PLACES.map((p, i) => <li key={i} className={hot === i + 1 ? 'hot' : ''}><span>{p.title}</span></li>)}
        </ol>

        <div ref={tour} className="hb-tour" role="group" aria-label="Rooms" tabIndex={-1}>
          <div className="hb-rail">
            <div className="hb-track" aria-hidden="true">
              <i ref={bar} />
              {PLACES.map((p, i) => <button key={i} type="button" tabIndex={-1} title={p.title} className={mode === 'plan' || page >= i + 1 ? 'past' : ''} style={{ left: `${(i / (ROOMS_IN - 1)) * 100}%` }} onClick={() => act.current.go?.(i + 1)} />)}
            </div>
            <button type="button" className="hb-leave" onClick={() => act.current.leave?.()}>Leave</button>
          </div>
          {/* out of the tour the cards are off screen but still in the page: tabbing to a link brings its card up */}
          <ol className="hb-card">
            {PLACES.map((p, i) => (
              <li key={i} className={page === i + 1 ? 'on' : ''} onFocus={(e) => { if (!e.target.matches(':focus-visible')) return; if (mode === 'in') act.current.go?.(i + 1); else setPage(i + 1); }}>
                <i className="hb-tile" style={{ background: `var(--${p.tile})` }} />
                <p className="hand"><span>{p.aside}</span></p>
                <h2 className="h2"><span>{p.title}</span></h2>
                <p className="lead"><span>{p.line}</span></p>
                <div className="hb-go"><Btn to={p.to} onClick={p.to ? undefined : openContact} aria-label={`${p.title}: ${p.label}`}>{p.label}</Btn></div>
              </li>
            ))}
          </ol>
          <p className="hb-say" aria-live="polite">{room ? PLACES[room - 1].title : ''}</p>
        </div>
      </div>
    </section>
  );
}
