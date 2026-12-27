import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { gsap, reduced } from '../lib/motion';
import { stage } from '../lib/stage';
import NotFound from './NotFound';
import Art from '../work/Poster';
import Clock, { coatNow } from '../work/Clock';
import Picker from '../work/Picker';
import Info from '../work/Info';
import Case from '../work/Case';
import Pointer from '../work/Pointer';
import { WORKS, indexOf, preload } from '../work/works';
import '../styles/work.css';

const wait = (s) => new Promise((r) => { setTimeout(r, reduced() ? 0 : s * 1000); });
let lastSeen = 0, introPlayed = false;

export default function Work() {
  const { id } = useParams();
  if (id && indexOf(id) < 0) return <NotFound />;
  return <Desk id={id || null} />;
}

/* The desk: clock or case notes on the left, picker or case on the right.
   The address is the only source of truth. A small queue walks from the
   project on screen to the one in the address, one transition at a time. */
function Desk({ id }) {
  const nav = useNavigate();
  const [info, setInfo] = useState(id);        // whose notes are on the left
  const [open, setOpen] = useState(id);        // whose case is on the right
  const [copy, setCopy] = useState(null);      // the card that grows into the next case
  const left = useRef(null), rightEl = useRef(null), clock = useRef(null), picker = useRef(null), notes = useRef(null), kase = useRef(null), pointer = useRef(null), x = useRef(null), grown = useRef(null);
  const st = useRef({ at: id, want: id, busy: false, alive: true, live: false, intro: null, fromCard: false }).current;
  const first = useRef(id ? indexOf(id) : lastSeen).current;

  const coat = (c, time = 0.62) => gsap.to(left.current, { backgroundColor: c, duration: reduced() ? 0 : time, ease: 'panel', overwrite: 'auto' });
  const showX = (on) => gsap.to(x.current, { scale: on ? 1 : 0, autoAlpha: on ? 1 : 0, duration: reduced() ? 0 : 0.4, ease: on ? 'land' : 'power2.in' });
  const point = (still) => {
    const el = picker.current?.root.current; if (!el) return;
    el.dataset.point = ''; el.toggleAttribute('data-still', still);
    pointer.current.check();
  };

  /* ---- the three moves ---- */
  const toCase = async (to) => {
    const { engine } = picker.current, p = WORKS[indexOf(to)];
    if (engine.index !== indexOf(to) || engine.m.r > 0.02) engine.jump(indexOf(to));
    lastSeen = indexOf(to); engine.live = false; point(false);
    flushSync(() => setInfo(to));
    notes.current.play(0.2);
    picker.current.textOut();
    coat(p.look.color);
    gsap.to(clock.current.root.current, { autoAlpha: 0, duration: reduced() ? 0 : 0.2, ease: 'none', overwrite: true, onComplete: () => clock.current?.stop() });
    gsap.to(engine.m, { open: 1, duration: reduced() ? 0 : 0.6, ease: 'power3.inOut', onUpdate: engine.touch });
    await wait(0.64);
    if (!st.alive) return;
    engine.touch();
    flushSync(() => setOpen(to));
    showX(true); pointer.current.check();
    kase.current.box.current.focus({ preventScroll: true });
  };
  const toList = async (from) => {
    await kase.current.toTop();
    if (!st.alive) return;
    const { engine } = picker.current;
    engine.jump(indexOf(from)); engine.m.open = 1; engine.touch(); engine.frame();
    lastSeen = indexOf(from);
    flushSync(() => setOpen(null));
    showX(false);
    notes.current.out();
    coat(coatNow());
    gsap.to(engine.m, { open: 0, duration: reduced() ? 0 : 0.6, ease: 'power3.inOut', onUpdate: engine.touch });
    clock.current.play();
    gsap.to(clock.current.root.current, { autoAlpha: 1, duration: reduced() ? 0 : 0.3, delay: reduced() ? 0 : 0.24, ease: 'none', overwrite: true });
    await wait(0.2);
    if (!st.alive) return;
    picker.current.textIn();
    await wait(0.45);
    if (!st.alive) return;
    flushSync(() => setInfo(null));
    engine.live = true; point(true);
    picker.current.root.current.closest('.wk').focus({ preventScroll: true });
  };
  const toNext = async (to) => {
    const p = WORKS[indexOf(to)], panel = rightEl.current.getBoundingClientRect(), hit = st.fromCard;
    st.fromCard = false;
    // without a card on screen (browser back) the poster grows from the middle instead
    let r = kase.current.card.current.getBoundingClientRect();
    if (!hit) r = { left: panel.left + panel.width * 0.2, top: panel.top + panel.height * 0.2, width: panel.width * 0.6, height: panel.height * 0.6 };
    else kase.current.fadeNext();
    flushSync(() => setCopy(to));
    const el = grown.current, W = panel.width, H = panel.height, s = { t: 0 };
    const grow = () => {
      const t = s.t, w = r.width + (W - r.width) * t, h = r.height + (H - r.height) * t, l = (r.left - panel.left) * (1 - t), tp = (r.top - panel.top) * (1 - t), c = Math.max(w / W, h / H);
      el.style.transform = `translate3d(${l + w / 2 - W / 2}px,${tp + h / 2 - H / 2}px,0) scale(${c})`;
      el.style.clipPath = `inset(${(H - h / c) / 2}px ${(W - w / c) / 2}px round ${15 / c}px)`;
    };
    grow();
    if (!hit) gsap.from(el, { opacity: 0, duration: 0.2, ease: 'none' });
    coat(p.look.color);
    notes.current.out();
    const growing = new Promise((done) => { gsap.to(s, { t: 1, duration: reduced() ? 0 : 0.62, ease: 'panel', onUpdate: grow, onComplete: done }); });
    await wait(0.27);
    if (!st.alive) return;
    flushSync(() => setInfo(to));
    notes.current.play(0);
    await growing;
    if (!st.alive) return;
    lastSeen = indexOf(to);
    flushSync(() => setOpen(to));
    await wait(0.06);
    if (!st.alive) return;
    flushSync(() => setCopy(null));
    pointer.current.check();
    kase.current.box.current.focus({ preventScroll: true });
  };

  const pump = async () => {
    if (st.busy || !st.live) return;
    st.busy = true;
    await null;                                  // out of React's effect before flushing
    while (st.alive && st.at !== st.want) {
      const from = st.at, to = st.want;
      if (!from) await toCase(to); else if (!to) await toList(from); else await toNext(to);
      st.at = to;
    }
    st.busy = false;
  };
  useEffect(() => { st.want = id; pump(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- arriving ---- */
  useLayoutEffect(() => {
    const { engine } = picker.current;
    st.alive = true;
    engine.size();
    gsap.set(left.current, { backgroundColor: id ? WORKS[first].look.color : coatNow() });
    gsap.set(x.current, { scale: 0, autoAlpha: 0 });
    picker.current.textOut(true);
    clock.current.hide();
    if (id) { gsap.set(clock.current.root.current, { autoAlpha: 0 }); engine.m.open = 1; } else gsap.set(picker.current.root.current.querySelector('.pk-strip'), { autoAlpha: 0 });
    engine.frame();
    const start = async () => {
      if (!st.alive) return;
      if (id) {
        clock.current.enter(); clock.current.stop();
        notes.current.play(0.35); gsap.delayedCall(0.8, () => showX(true));
        st.live = true; pump();
        return;
      }
      const strip = picker.current.root.current.querySelector('.pk-strip');
      const ready = () => { st.intro = null; st.live = true; engine.live = true; point(true); pump(); };
      if (reduced()) { gsap.set(strip, { autoAlpha: 1 }); clock.current.enter(); picker.current.textIn(); ready(); return; }
      await Promise.race([Promise.all([preload(), wait(0.6)]), wait(2.5)]);
      if (!st.alive) return;
      clock.current.enter();
      st.intro = engine.intro(() => { picker.current.textIn(); gsap.delayedCall(0.3, ready); });
      if (introPlayed) st.intro.timeScale(1.5);
      introPlayed = true;
      gsap.set(strip, { autoAlpha: 1 });
    };
    const off = stage.onOpen(start);
    gsap.ticker.add(engine.frame);
    return () => { st.alive = false; off(); st.intro?.kill(); gsap.ticker.remove(engine.frame); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- hands: wheel, finger, keys. Any of them hurries the intro along. ---- */
  const root = useRef(null);
  useEffect(() => {
    const el = root.current, eng = () => picker.current.engine;
    const free = () => { if (st.intro) st.intro.timeScale(4); return st.live && !st.busy && !st.at && !st.want && !document.querySelector('dialog[open]'); };
    const wheel = (e) => {
      if (st.at || st.want) return;
      e.preventDefault();
      if (!free() || e.ctrlKey) return;
      const d = e.deltaMode ? e.deltaY * 32 : e.deltaY, notch = Math.abs(d) >= 50 && (e.deltaMode || (Number.isInteger(d) && (e.wheelDeltaY || 0) % 120 === 0));
      if (notch) eng().step(Math.sign(d)); else eng().follow(d / 420);
    };
    const key = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && st.at && !document.querySelector('dialog[open]')) { nav('/work'); return; }
      const d = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key];
      if (!d || st.at || st.want) return;
      e.preventDefault();
      if (free()) eng().step(d);
    };
    let y = 0, t = 0, v = 0, way = null, x0 = 0;
    const hit = () => el.querySelector('.pk-hit');
    const down = (e) => { if (st.at || e.touches.length > 1) return; y = e.touches[0].clientY; x0 = e.touches[0].clientX; t = performance.now(); v = 0; way = null; if (hit()) hit().dataset.dragged = ''; };
    const drag = (e) => {
      if (st.at || st.want || e.touches.length > 1) return;
      const ny = e.touches[0].clientY, dy = y - ny;
      if (!way && Math.hypot(dy, e.touches[0].clientX - x0) < 6) return;
      way = 'y'; if (e.cancelable) e.preventDefault();
      if (!free()) return;
      hit().dataset.dragged = '1';
      const now = performance.now(); v = 0.6 * v + 0.4 * (dy / Math.max(1, now - t)); t = now; y = ny;
      eng().follow(dy / 260);
    };
    const up = () => { if (!way || !free()) return; eng().release(performance.now() - t > 90 ? 0 : Math.max(-1.4, Math.min(1.4, (v * 260) / 360))); way = null; };
    el.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    el.addEventListener('touchstart', down, { passive: true }); el.addEventListener('touchmove', drag, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    return () => {
      el.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key);
      el.removeEventListener('touchstart', down); el.removeEventListener('touchmove', drag); el.removeEventListener('touchend', up); el.removeEventListener('touchcancel', up);
    };
  }, [nav, st]);

  const choose = () => {
    if (!st.live || st.busy || st.at) return;
    const { engine } = picker.current;
    engine.whenStill(() => { if (!st.at && !st.want) nav(`/work/${WORKS[engine.index].id}`); });
  };

  const infoP = info && WORKS[indexOf(info)], openP = open && WORKS[indexOf(open)];
  return (
    <div ref={root} className="wk" tabIndex={-1} data-lenis-prevent onPointerMove={(e) => clock.current?.move(e)} onPointerLeave={() => clock.current?.leave()}>
      {!info && <h1 className="wk-sr">Work: {WORKS.length} projects</h1>}
      <section ref={left} className="wk-l" aria-label={infoP ? `About ${infoP.title}` : 'Clock'}>
        <Clock ref={clock} onCoat={(c) => coat(c, 0.7)} />
        {infoP && <Info key={infoP.id} ref={notes} p={infoP} />}
      </section>
      <section ref={rightEl} className="wk-r" aria-label={openP ? openP.title : 'Projects'}>
        <div className="wk-pick" inert={open || copy ? '' : undefined}>
          <Picker ref={picker} start={first} onOpen={choose} onRest={(v) => { if (!st.at && !st.want) point(v); }} />
        </div>
      </section>
      {openP && <Case key={openP.id} ref={kase} p={openP} onNext={() => { st.fromCard = true; }} />}
      {copy && <div className="wk-over"><div ref={grown} className="wk-copy"><Art look={WORKS[indexOf(copy)].look} /></div></div>}
      <button ref={x} type="button" className="wk-x" onClick={() => nav('/work')} aria-label="Back to all projects"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 1l8 8M9 1 1 9" /></svg></button>
      <Pointer ref={pointer} />
    </div>
  );
}
