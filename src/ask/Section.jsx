import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { glideTo, jumpTo } from '../lib/scroll';
import Btn from '../components/Btn';
import Chars from '../components/Chars';
import { MAX, useAsk } from './useAsk';
import { READY } from './sources';
import Answer from './Answer';
import OwnAI from './OwnAI';
import Wires from './Wires';
import '../styles/ask.css';

const TITLE = 'What would you like to know?';
const HINT = 'Type your own question';
const WIDE = '(min-width: 1101px)';

export default function Section() {
  const root = useRef(null), map = useRef(null), bar = useRef(null), input = useRef(null), hold = useRef(null);
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  const [live, setLive] = useState(false);       // on screen at least once, so the lines may draw
  const [open, setOpen] = useState(READY[0].id);
  const [hot, setHot] = useState(0);
  const [q, setQ] = useState('');
  const [said, setSaid] = useState('');
  const say = useCallback((t) => { setSaid(''); requestAnimationFrame(() => setSaid(t)); }, []);
  const { turns, busy, ask, again, stop, read } = useAsk({ onSay: say });
  const items = [...READY, ...turns];
  const item = items.find((x) => x.id === open) || items[0];

  useEffect(() => {
    const mq = window.matchMedia(WIDE), on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    // loops only run while the section is on screen
    const io = new IntersectionObserver(([e]) => { el.classList.toggle('is-near', e.isIntersecting); if (e.isIntersecting) setLive(true); }, { rootMargin: '-60px' });
    io.observe(el);
    if (reduced()) return () => io.disconnect();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      tl.fromTo('.ak-title .ch', { yPercent: 115 }, { yPercent: 0, duration: 0.7, stagger: 0.01 }, 0);
      gsap.utils.toArray('.ak-line').forEach((l) => gsap.from(l, { scaleX: 0, duration: 1.1, ease: 'loop', scrollTrigger: { trigger: l, start: 'top 96%', once: true } }));
    }, el);
    return () => { io.disconnect(); ctx.revert(); };
  }, []);

  // the lime block slides to the open question
  useLayoutEffect(() => {
    const place = (slow) => {
      const b = map.current?.querySelector('[aria-expanded="true"]');
      if (!b || !wide) return;
      gsap.to(bar.current, { y: b.offsetTop, scaleY: b.offsetHeight / 100, duration: slow && !reduced() ? 0.45 : 0, ease: 'power3.inOut', overwrite: true });
    };
    place(true);
    // it also follows when the window or the fonts change the rows; the first call is the slide above
    let first = true;
    const guard = new ResizeObserver(() => { if (first) first = false; else place(false); });
    guard.observe(map.current.querySelector('.ak-list'));
    return () => guard.disconnect();
  }, [open, wide, turns.length]);

  // on phones a closing answer above must not move the question under your thumb
  useLayoutEffect(() => {
    const h = hold.current; hold.current = null;
    if (!h || wide) return;
    const moved = h.el.getBoundingClientRect().top - h.top;
    if (Math.abs(moved) > 1) jumpTo(window.scrollY + moved);
  }, [open, wide]);

  const pick = (x, e) => {
    if (x.id === open) return;
    hold.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top };
    setHot(0); setOpen(x.id);
    if (x.ready) read(x.id, x.q, x.plain);
  };

  const submit = (e) => {
    e.preventDefault();
    const text = q.trim();
    if (busy) return;
    if (!text) { input.current.focus(); return; }
    const id = ask(text);
    if (!id) return;
    setQ(''); setHot(0); setOpen(id);
    if (!wide) input.current.blur();
    requestAnimationFrame(() => {
      // bring the new question into view if the page has left it behind
      const el = document.getElementById(`${id}-q`), top = el?.getBoundingClientRect().top ?? 200;
      const stage = map.current.getBoundingClientRect().top;
      if (wide ? stage < -60 : top < 90 || top > window.innerHeight * 0.45) glideTo(wide ? map.current : el, { offset: -110, duration: 0.9 });
    });
  };
  // the button that was pressed goes away, so focus moves up to its question
  const retry = (t) => { document.getElementById(`${t.id}-q`)?.focus({ preventScroll: true }); again(t); };
  const halt = () => { stop(); input.current.focus({ preventScroll: true }); };

  const find = useCallback((box) => {
    if (!wide || !live) return [];
    const el = map.current, b = el.querySelector('[aria-expanded="true"]'), ans = el.querySelector('.is-open .ak-answer');
    if (!b || !ans) return [];
    const R = b.getBoundingClientRect(), A = ans.getBoundingClientRect();
    const line = ans.querySelector('.ak-said, .ak-note'), lh = line ? parseFloat(getComputedStyle(line).lineHeight) : 30;
    const y = (line?.getBoundingClientRect().top ?? A.top) + lh / 2 - box.top;
    const out = [{ key: `${item.id}-in`, from: [R.right - box.left, R.top + R.height / 2 - box.top], to: [A.left - box.left - 12, y], lane: 0.5, node: false, late: 0.2, fast: item.status === 'finding' }];
    const mid = (n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 - box.top; };
    const links = [];
    if (item.status === 'finding') el.querySelectorAll('.is-open .ak-slot').forEach((s, i) => links.push({ key: `${item.id}-slot-${i}`, y0: y, y1: mid(s), x1: s.getBoundingClientRect().left - box.left, fast: true }));
    const done = new Set();
    el.querySelectorAll('.is-open .ak-mark').forEach((m) => {
      const n = m.dataset.n, t = el.querySelector(`.is-open [data-src="${n}"]`);
      if (!t || done.has(n)) return;
      done.add(n);
      links.push({ key: `${item.id}-${n}`, y0: mid(m), y1: mid(t), x1: t.getBoundingClientRect().left - box.left, hot: hot === +n, back: true });
    });
    // lanes are dealt so that no two lines cross
    const down = links.filter((l) => l.y1 >= l.y0), up = links.filter((l) => l.y1 < l.y0);
    const deal = (set, flip) => set.forEach((l, i) => { const k = (i + 1) / (set.length + 1); l.lane = flip ? 1 - k : k; });
    deal(down, true); deal(up, false);
    links.forEach((l, i) => out.push({ key: l.key, from: [A.right - box.left, l.y0], to: [l.x1, l.y1], lane: l.lane, hot: l.hot, back: l.back, fast: l.fast, late: 0.12 + i * 0.09 }));
    return out;
  }, [wide, live, hot, item]);

  const left = MAX - q.length;
  return (
    <section ref={root} className="ak" aria-labelledby="ak-title">
      <div className="ak-head wrap">
        <h2 id="ak-title" className="h1 ak-title" aria-label={TITLE}><span aria-hidden="true"><Chars text={TITLE} /></span></h2>
        <p className="lead">Pick a question or type your own. Every answer shows where it comes from.</p>
      </div>
      <div className="ak-row">
        <i className="ak-line" /><i className="sq ak-sq-a" /><i className="sq ak-sq-b" />
        <div ref={map} className="ak-map">
          <i ref={bar} className="ak-bar" aria-hidden="true" />
          <ul className="ak-list" style={{ '--rows': items.length }}>
            {items.map((x, i) => {
              const on = x.id === item.id;
              return (
                <li key={x.id} className={`${on ? "is-open" : ""}${x.ready ? "" : " ak-asked"}`}>
                  <h3 className="ak-qbox" style={{ gridRow: i + 1 }}>
                    <button type="button" id={`${x.id}-q`} className="ak-q" aria-expanded={on} aria-disabled={on || undefined} aria-controls={`${x.id}-a`} onClick={(e) => pick(x, e)}><span>{x.q}</span></button>
                  </h3>
                  <div id={`${x.id}-a`} className="ak-panel" role="group" aria-labelledby={`${x.id}-q`} hidden={!on}>
                    {(on || x.ready) && <Answer item={x} hot={hot} setHot={setHot} again={retry} busy={busy} />}
                  </div>
                </li>
              );
            })}
          </ul>
          <Wires read={find} watch={[find, wide, live, turns.length]} />
        </div>
      </div>
      <form className="ak-ask" onSubmit={submit}>
        <i className="ak-line" /><i className="sq ak-sq-a" /><i className="sq ak-sq-b" />
        <label className="ak-field">
          {!q && <span className="ak-ghost" aria-hidden="true">{HINT}<i className="ak-caret" /></span>}
          <span className="ak-sr">Your question</span>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={HINT} maxLength={MAX} autoComplete="off" enterKeyHint="send" />
        </label>
        {left <= 60 && <span className="ak-left">{left} left</span>}
        {busy ? <button type="button" onClick={halt} className="ak-stop"><i aria-hidden="true" />Stop</button> : <Btn key="ask" type="submit" className="ak-send" aria-disabled={!q.trim() || undefined}>Ask</Btn>}
      </form>
      <div className="ak-row">
        <i className="ak-line" /><i className="sq ak-sq-a" /><i className="sq ak-sq-b" />
        <OwnAI onSay={say} live={live} wide={wide} />
      </div>
      <p className="ak-sr" role="status">{said}</p>
    </section>
  );
}
