import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/motion';
import { POSES, SIZE, approve, blend, newGate, paint } from './poses';

const TURN = 1.05;    // seconds from one machine to the next

/* The square stage. It shows one machine at a time and turns it into the next
   whenever `on` changes, starting from whatever is on screen at that moment. */
export default forwardRef(function Stage({ on = 0, still = false }, out) {
  const root = useRef(null), canvas = useRef(null), s = useRef(null);
  if (!s.current) s.current = { on, clock: POSES[on].from, now: 0, p: 1, from: null, pic: null, gate: newGate() };

  useLayoutEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d'), m = s.current;
    const draw = () => {
      const pose = POSES[m.on].at(still ? POSES[m.on].done : m.clock, m.now, m.gate);
      m.pic = m.p < 1 ? blend(m.from, pose, m.p) : pose;
      paint(ctx, m.pic);
    };
    const fit = () => {
      const px = Math.max(1, Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (el.width !== px) { el.width = px; el.height = px; }
      ctx.setTransform(px / SIZE, 0, 0, px / SIZE, 0, 0);
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    if (still) return () => ro.disconnect();
    let last = 0;
    const tick = (time) => {
      const dt = last ? Math.min(0.05, time - last) : 0;
      last = time; m.now += dt;
      if (m.p < 1) m.p = Math.min(1, m.p + dt / TURN);
      if (m.p > 0.75) m.clock += dt;      // the new machine starts as its parts arrive
      draw();
    };
    const io = new IntersectionObserver((list) => {
      gsap.ticker.remove(tick);
      if (list[list.length - 1].isIntersecting) { last = 0; gsap.ticker.add(tick); }
    });
    io.observe(el);
    return () => { io.disconnect(); ro.disconnect(); gsap.ticker.remove(tick); };
  }, [still]);

  useEffect(() => {
    const m = s.current;
    if (m.on === on) return;
    m.from = m.pic; m.on = on; m.p = 0; m.clock = POSES[on].from;
  }, [on]);

  useImperativeHandle(out, () => ({ el: root.current, approve: () => approve(s.current.gate, s.current.now) }), []);
  return (
    <div ref={root} className="hw-stage" aria-hidden="true">
      <canvas ref={canvas} />
      <i /><i /><i /><i />
    </div>
  );
});
