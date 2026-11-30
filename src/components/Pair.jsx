import React, { useEffect, useRef, useState } from 'react';
import { PAIR_STEPS, PAIR_START, PAIR_QUESTION, PAIR_REMARK, simulate } from '../content/more';
import { Button, Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Pair (v1), in v2's paint: four steps of a retrieval agent sit on a
   rack in the wrong order. Drag them (or use the arrows) and run it.
   The output is worked out from the order, not canned, so every
   arrangement fails, or survives, for its own reason.
   ------------------------------------------------------------------ */
const TONE = { ok: 'Clean', warn: 'Caught', bad: 'Broken' };

const Pair = () => {
  const [order, setOrder] = useState(PAIR_START);
  const [result, setResult] = useState(null);
  const [runs, setRuns] = useState(0);
  const [lit, setLit] = useState(-1);
  const drag = useRef(null);
  const timers = useRef([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const run = (o = order) => {
    clear();
    const r = simulate(o);
    setResult(null);
    const step = reduced() ? 0 : 380;
    o.forEach((_, i) => timers.current.push(setTimeout(() => setLit(i), i * step)));
    timers.current.push(setTimeout(() => {
      setLit(-1); setResult(r); setRuns((n) => n + 1);
    }, o.length * step));
  };

  const move = (from, to) => {
    if (to < 0 || to >= order.length || from === to) return;
    const next = order.slice();
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setOrder(next);
    run(next);
  };

  /* Drag by the grip: the tile follows the pointer, and on release it
     lands in the slot nearest to where it was dropped. */
  const down = (e, i) => {
    if (e.button !== 0) return;
    const tile = e.currentTarget.closest('.pr-tile');
    drag.current = { i, y: e.clientY, h: tile.offsetHeight + 10, tile, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    tile.classList.add('is-drag');
  };
  const drift = (e) => {
    const d = drag.current;
    if (!d) return;
    d.dy = e.clientY - d.y;
    d.tile.style.transform = `translateY(${d.dy}px) rotate(${Math.max(-4, Math.min(4, d.dy / 30))}deg)`;
  };
  const drop = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    d.tile.classList.remove('is-drag');
    const to = Math.max(0, Math.min(order.length - 1, d.i + Math.round(d.dy / d.h)));
    if (reduced() || to !== d.i) d.tile.style.transform = '';
    else gsap.to(d.tile, { y: 0, rotate: 0, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' });
    move(d.i, to);
  };

  const remark = result ? PAIR_REMARK[result.verdict.tone][runs % 3] : 'Drag the steps into an order and run it.';
  const stepRes = result ? Object.fromEntries(result.steps.map((s) => [s.id, s])) : {};

  return (
    <section className="pr" aria-labelledby="pr-h">
      <div className="pr-side">
        <span className="ds-label sec-cap">Pair with me</span>
        <Display id="pr-h" size="m" duo lines={['Put the agent', 'in order']} />
        <p className="ds-body pr-copy">Four steps of a retrieval agent, shuffled. The question stays the same: <b>“{PAIR_QUESTION}”</b> Reorder the rack and see what that order really does.</p>
        <div className="pr-btns">
          <Button variant="violet" arrow onClick={() => run()}>Run it</Button>
          <Button size="sm" onClick={() => { clear(); setLit(-1); setOrder(PAIR_START); setResult(null); }}>Shuffle back</Button>
        </div>
      </div>

      <div className="pr-board">
        <ol className="pr-rack" aria-label="Pipeline order">
          {order.map((id, i) => {
            const s = PAIR_STEPS[id];
            const r = stepRes[id];
            return (
              <li key={s.k} className={`pr-tile ${lit === i ? 'is-lit' : ''} ${r ? `is-${r.tone}` : ''}`}>
                <span className="pr-grip" onPointerDown={(e) => down(e, i)} onPointerMove={drift} onPointerUp={drop} onPointerCancel={drop} data-cursor="Drag" aria-hidden="true">
                  <svg viewBox="0 0 12 20" width="12" height="20"><g fill="currentColor"><circle cx="3" cy="4" r="1.8" /><circle cx="9" cy="4" r="1.8" /><circle cx="3" cy="10" r="1.8" /><circle cx="9" cy="10" r="1.8" /><circle cx="3" cy="16" r="1.8" /><circle cx="9" cy="16" r="1.8" /></g></svg>
                </span>
                <span className="pr-n">{i + 1}</span>
                <span className="pr-k"><b>{s.k}</b><small>{r ? r.text : s.s}</small></span>
                <span className="pr-arrows">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${s.k} up`}>↑</button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === order.length - 1} aria-label={`Move ${s.k} down`}>↓</button>
                </span>
              </li>
            );
          })}
        </ol>
        <div className={`pr-out ${result ? `is-${result.verdict.tone}` : ''}`} aria-live="polite">
          <span className="ds-label">{result ? TONE[result.verdict.tone] : 'Output'}</span>
          <b>{result ? result.verdict.t : 'Not run yet'}</b>
          <p>{result ? result.verdict.b : remark}</p>
          {result && <i className="pr-remark">{remark}</i>}
        </div>
      </div>
    </section>
  );
};

export default Pair;
