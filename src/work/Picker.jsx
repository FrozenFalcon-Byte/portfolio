import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap, reduced } from '../lib/motion';
import { createPicker } from './pickerEngine';
import { WORKS, N } from './works';
import { pad } from './util';
import Art from './Poster';

const Picker = forwardRef(function Picker({ start, onOpen, onRest, onInput }, ref) {
  const root = useRef(null), eng = useRef(null), num = useRef(null), band = useRef(null);
  const boxes = useRef([]), arts = useRef([]), left = useRef([]), right = useRef([]), ticks = useRef([]);
  const [index, setIndex] = useState(start);
  const cb = useRef({}); cb.current = { onOpen, onRest, onInput };

  useLayoutEffect(() => {
    const flip = (i, dir) => {
      setIndex(i);
      const box = num.current, old = box.lastElementChild, fresh = old.cloneNode(); fresh.removeAttribute('style');
      fresh.textContent = pad(i + 1);
      if (!dir || reduced()) { box.replaceChildren(fresh); gsap.set(fresh, { yPercent: 0 }); return; }
      [...box.children].slice(0, -1).forEach((c) => c.remove());
      box.append(fresh);
      gsap.fromTo(fresh, { yPercent: dir * 110 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' });
      gsap.to(old, { yPercent: dir * -110, duration: 0.5, ease: 'expo.out', onComplete: () => old.remove() });
    };
    const e = createPicker({
      panel: root.current, boxes: boxes.current, arts: arts.current, wins: arts.current.map((a) => a.querySelector('.art-win')), band: band.current, left: left.current, right: right.current, ticks: ticks.current,
      n: N, at: start, onIndex: flip, onRest: (v) => cb.current.onRest(v),
    });
    eng.current = e;
    const ro = new ResizeObserver(() => { e.size(); e.frame(); });
    ro.observe(root.current);
    return () => { ro.disconnect(); e.destroy(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* list in, list out: words through their masks, the ruler fans from its middle */
  const list = useRef(null);
  const words = () => {
    const i = eng.current.index, near = [i, (i + 1) % N, (i + N - 1) % N], all = [...root.current.querySelectorAll('.pk-w')];
    const mine = near.flatMap((k) => [left.current[k], right.current[k]].map((el) => el.querySelector('.pk-w')));
    return { all, mine };
  };
  useImperativeHandle(ref, () => ({
    get engine() { return eng.current; },
    root,
    /* The names leave and the screenshot rises to its opened place. */
    textOut(instant) {
      list.current?.kill();
      const m = eng.current.m, { all, mine } = words(), nums = root.current.querySelectorAll('.pk-n');
      if (instant || reduced()) { gsap.set(all, { yPercent: 125 }); gsap.set(nums, { opacity: 0 }); m.fan = m.part = 0; eng.current.touch(); return; }
      list.current = gsap.timeline()
        .to(mine, { yPercent: -125, duration: 0.36, ease: 'leave', stagger: 0.012 }, 0)
        .to(m, { fan: 0, duration: 0.3, ease: 'power2.in' }, 0)
        .to(nums, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
        .to(m, { part: 0, duration: 0.54, ease: 'panel' }, 0.07);
    },
    /* The screenshot steps down and the names rise into the strip. */
    textIn() {
      list.current?.kill();
      const m = eng.current.m, { all, mine } = words(), nums = root.current.querySelectorAll('.pk-n');
      gsap.set(all, { yPercent: 0 });
      if (reduced()) { gsap.set(nums, { opacity: 1 }); m.fan = m.part = 1; eng.current.touch(); return; }
      list.current = gsap.timeline()
        .to(m, { part: 1, duration: 0.62, ease: 'panel' }, 0)
        .fromTo(mine, { yPercent: 125 }, { yPercent: 0, duration: 0.62, ease: 'reveal', stagger: 0.03 }, 0.4)
        .fromTo(m, { fan: 0 }, { fan: 1, duration: 0.95, ease: 'power3.out' }, 0.4)
        .fromTo(nums, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.5);
    },
  }), []);

  const go = (e, i) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (e.currentTarget.dataset.dragged === '1') return;
    if (i !== undefined) eng.current.to(i);
    cb.current.onOpen();
  };
  const here = WORKS[index];
  const rows = (side, refs) => WORKS.map((p, i) => (
    <span key={p.id} ref={(el) => { refs.current[i] = el; }} className="pk-row"><span className="wm"><span className="pk-w">{side === 'l' ? p.kind : p.title}</span></span></span>
  ));

  return (
    <div ref={root} className="pk">
      <div className="pk-strip" aria-hidden="true">
        {WORKS.map((p, i) => (
          <div key={p.id} className="pk-box" ref={(el) => { boxes.current[i] = el; }}>
            <div className="pk-art" ref={(el) => { arts.current[i] = el; }}><Art look={p.look} /></div>
          </div>
        ))}
      </div>
      <Link className="pk-hit" to={`/work/${here.id}`} tabIndex={-1} aria-hidden="true" onClick={(e) => go(e)} draggable="false" />
      <div ref={band} className="pk-band" aria-hidden="true" />
      <div className="pk-plate">
        <span className="pk-n pk-no" aria-hidden="true"><span ref={num} className="pk-slot"><b>{pad(start + 1)}</b></span></span>
        <div className="pk-col pk-col--l" aria-hidden="true">{rows('l', left)}</div>
        <div className="pk-ticks" aria-hidden="true">{Array.from({ length: 15 }, (_, j) => <i key={j} ref={(el) => { ticks.current[j] = el; }} />)}</div>
        <div className="pk-col pk-col--r" aria-hidden="true">{rows('r', right)}</div>
        <span className="pk-n pk-of" aria-hidden="true"><span className="pk-of-a">/ {pad(N)}</span><span className="pk-of-b">See the case</span></span>
        <ul className="pk-keys">
          {WORKS.map((p, i) => <li key={p.id}><Link to={`/work/${p.id}`} onFocus={(e) => { if (e.target.matches(':focus-visible')) eng.current.to(i); }} onClick={(e) => go(e, i)}>{p.title}, {p.kind}</Link></li>)}
        </ul>
      </div>
    </div>
  );
});
export default Picker;
