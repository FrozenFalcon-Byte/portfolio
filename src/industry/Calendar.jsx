import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { stage } from '../lib/stage';
import Title from '../components/Title';
import { Arrow } from '../components/Btn';
import { JOBS, MONTHS, N } from './months';
import { clamp, lerp, loop } from './shapes';

/* The jobs on a real calendar. It fills the first screen, then folds down into
   a strip along the bottom, where the same bars move you between the jobs.
   fold: 0 open, 1 folded.  place(i, k): job i, k of the way through it. */
const Calendar = forwardRef(function Calendar({ lead, onPick }, out) {
  const root = useRef(null), me = useRef({ fold: 0, grow: 0, on: -1 }).current;

  useImperativeHandle(out, () => ({ fold: (k) => { me.fold = k; me.draw?.(); }, place: (i, k) => me.place?.(i, k), measure: () => me.measure?.() }));

  useLayoutEffect(() => {
    const el = root.current, q = (s) => el.querySelector(s), rows = [...el.querySelectorAll('.cal-row')], months = [...el.querySelectorAll('.cal-m')];
    const parts = rows.map((r) => ({ r, bar: r.querySelector('.cal-bar'), name: r.querySelector('.cal-name'), note: r.querySelector('.cal-note'), sw: 1 }));
    const top = q('.cal-top'), lines = q('.cal-lines'), labels = q('.cal-months'), dock = q('.cal-dock'), head = q('.cal-head'), now = q('.cal-now');
    const still = reduced();
    let g = null;
    me.measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), H = el.clientHeight, W = labels.clientWidth;
      const area = top.offsetTop + top.offsetHeight, small = window.innerWidth < 760;
      const label = 2.2 * rem, rowH = (H - area - label - 1.2 * rem) / JOBS.length, barH = Math.min(rowH * (small ? 0.5 : 0.6), 7.5 * rem), dh = 1.5 * rem, gap = 0.2 * rem, dockH = JOBS.length * (dh + gap) + 1.1 * rem;
      g = { rem, H, W, area, label, rowH, barH, dh, gap, dockH };
      el.style.setProperty('--bar', `${barH}px`); el.style.setProperty('--dock', `${dockH}px`);
      labels.style.top = `${area}px`; lines.style.top = `${area}px`;
      parts.forEach((p, i) => {
        const w = p.name.offsetWidth, bw = (JOBS[i].b - JOBS[i].a) * W, pad = small ? 0.7 * rem : 1.2 * rem, k = 1 / (small ? 2.1 : 3.6);
        p.k = k; p.big = [JOBS[i].a * W + (w + pad * 2 < bw ? pad : bw + pad), area + label + i * rowH + rowH * 0.06];
        p.low = [JOBS[i].a * W + (w * k + rem < bw ? 0.55 * rem : bw + 0.55 * rem), H - dockH + 0.65 * rem + i * (dh + gap)];
        p.name.classList.toggle('is-out', w + pad * 2 >= bw); p.nh = p.name.offsetHeight; p.note.style.left = `${JOBS[i].a * W}px`;
        const over = JOBS[i].a * W + p.note.offsetWidth - W; if (over > 0) p.note.style.left = `${JOBS[i].a * W - over}px`;
      });
      me.draw();
    };
    me.draw = () => {
      if (!g) return;
      const f = still ? 0 : me.fold;
      el.classList.toggle('is-folded', f > 0.9);
      head.style.transform = `translate3d(0,${-f * (g.area + 40)}px,0)`;
      labels.style.transform = `translate3d(0,${lerp(0, g.H - g.area - g.dockH, loop(f))}px,0)`; labels.style.opacity = clamp(1 - f * 4);
      lines.style.transform = `translate3d(0,${lerp(0, g.H - g.area - g.dockH, loop(f))}px,0)`;
      dock.style.transform = `translate3d(0,${(1 - loop(clamp(f * 1.6 - 0.6))) * 100}%,0)`;
      parts.forEach((p, i) => {
        const k = loop(clamp(f * 1.24 - (JOBS.length - 1 - i) * 0.12)), y = lerp(p.big[1], p.low[1], k), h = lerp(g.barH, g.dh, k), grown = clamp(me.grow * 1.5 - i * 0.25);
        const s = (h / g.barH) * lerp(p.sw, 1, k), wide = loop(grown);
        p.r.style.transform = `translate3d(0,${y}px,0)`;
        p.bar.style.transform = `translate3d(0,${(h - g.barH * s) / 2}px,0) scale(${wide},${s})`;
        p.name.style.transform = `translate3d(${lerp(p.big[0], p.low[0], k)}px,${(h - p.nh * lerp(1, p.k, k)) / 2}px,0) scale(${lerp(1, p.k, k)})`;
        p.note.style.opacity = clamp(1 - k * 5); p.note.style.visibility = k > 0.2 ? 'hidden' : '';
      });
      now.style.opacity = clamp(1 - f * 4);
    };
    /* the hand of the calendar: it reads along the months, or follows the pointer */
    let x = 0, mouse = null, ran = false, head_ = -1;
    const hand = q('.cal-hand'), pin = q('.cal-pin'), pinX = gsap.quickTo(pin, 'x', { duration: 0.45, ease: 'power3.out' });
    const tick = (_, ms) => {
      if (!g || !ran || me.fold > 0.6) return;
      const dt = Math.min(ms / 1000, 0.05);
      if (mouse === null) { x += dt / 9; if (x > 1.04) x = -0.04; } else x += (mouse - x) * (1 - Math.exp(-dt * 14));
      hand.style.transform = `translate3d(${clamp(x) * g.W}px,0,0)`; hand.style.opacity = clamp(1 - me.fold * 4) * clamp(Math.min(x, 1 - x) * 30 + 1);
      const m = Math.floor(clamp(x, 0, 0.9999) * N); if (m !== head_) { months[head_]?.classList.remove('on'); months[m].classList.add('on'); head_ = m; }
      parts.forEach((p, i) => { const want = x >= JOBS[i].a && x <= JOBS[i].b ? 1 : 0.8; p.sw += (want - p.sw) * (1 - Math.exp(-dt * 9)); });
      me.draw();
    };
    me.place = (i, k) => {
      if (i !== me.on) { me.on = i; rows.forEach((r, n) => { r.classList.toggle('is-on', n === i); r.classList.toggle('is-off', i >= 0 && n !== i); if (n === i) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); }); }
      if (g) pinX(lerp(JOBS[Math.max(i, 0)].a, JOBS[Math.max(i, 0)].b, clamp(k)) * g.W);
    };
    const move = (e) => { if (e.pointerType === 'mouse' && g) mouse = clamp((e.clientX - labels.getBoundingClientRect().left) / g.W); }, off = () => { mouse = null; };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', off);
    const ro = new ResizeObserver(() => me.measure()); ro.observe(el); me.measure(); document.fonts?.ready.then(() => me.measure?.());
    let tw;
    const cancel = stage.onOpen(() => { if (still) { me.grow = 1; me.draw(); return; } tw = gsap.to(me, { grow: 1, duration: 1.5, delay: 0.25, ease: 'none', onUpdate: me.draw, onComplete: () => { ran = true; } }); });
    if (!still) gsap.ticker.add(tick);
    return () => { cancel(); tw?.kill(); ro.disconnect(); gsap.ticker.remove(tick); gsap.killTweensOf(pin); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', off); me.measure = me.draw = me.place = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { ScrollTrigger.refresh(); }, []);

  const keys = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], all = [...root.current.querySelectorAll('.cal-row')], i = all.indexOf(document.activeElement);
    if (!d || i < 0) return;
    e.preventDefault(); all[(i + d + all.length) % all.length].focus({ preventScroll: true });
  };
  const nowJob = JOBS.find((j) => j.open);
  return (
    <div className="cal" ref={root}>
      <div className="cal-head"><div className="cal-top wrap"><Title text="Where I’ve worked" className="cal-h1" /><p className="lead">{lead}</p></div></div>
      <div className="cal-dock" aria-hidden="true" />
      <div className="cal-lines" aria-hidden="true">{MONTHS.map((m, i) => <i key={i} style={{ left: `${(i / N) * 100}%` }}><b /></i>)}</div>
      <div className="cal-months" aria-hidden="true">{MONTHS.map((m, i) => <span key={i} className={`cal-m${i === 0 ? ' is-first' : i === N - 1 ? ' is-last' : ''}`} style={{ left: `${(i / N) * 100}%`, width: `${100 / N}%` }}><b>{m.m}</b>{(m.y || i === N - 1) && <em className={m.y ? '' : 'cal-extra'}>{m.year}</em>}</span>)}<i className="cal-hand" /></div>
      <nav className="cal-rows" aria-label="Jobs" onKeyDown={keys}>
        {JOBS.map((j, i) => (
          <a key={j.id} href={`#${j.id}`} className="cal-row" aria-label={`${j.org}, ${j.role}, ${j.when}`} onClick={(e) => { e.preventDefault(); onPick(i); }}>
            <i className="cal-bar" style={{ left: `${j.a * 100}%`, width: `${(j.b - j.a) * 100}%`, '--c': `var(--${j.hue})` }} />
            <span className="cal-name"><span>{j.org}</span><Arrow down /></span>
            <span className="cal-note">{j.role}<b>{j.when}</b></span>
          </a>
        ))}
        <i className="cal-now" style={{ left: `${(nowJob?.b ?? 1) * 100}%` }} />
        <i className="cal-pin" aria-hidden="true" />
      </nav>
    </div>
  );
});
export default Calendar;
