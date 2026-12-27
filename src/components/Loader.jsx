import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/motion';
import { stage } from '../lib/stage';
import { BOX, PLAN } from '../home/plan';

/* First visit in a tab. A thin line draws the floor plan of the name, letter
   after letter, as far as loading has really got. On the home page the 3D
   scene then takes over the very same lines and the camera tilts into the
   hero; on other pages the line runs out and the page comes in.
   A click, a key or a scroll skips it, and it never lasts past LIMIT. */
const LIMIT = 9000;
const BASE = 0.3;                        // drawn before anything has arrived, so the line starts at once
const SPEED = 1 / 1.35;                  // the whole plan takes at least this long

export default function Loader({ ready, home, onOpen, onDone }) {
  const root = useRef(null);
  const cb = useRef({});
  cb.current = { onOpen, onDone };

  // before the first paint, so the finished drawing never shows for a frame
  useLayoutEffect(() => {
    const el = root.current, svg = el.querySelector('svg');
    let live = true, opened = false, over = false, tl = null, done = BASE, drawn = 0, last = 0, raf = 0;

    /* the plan lies in the middle of the page */
    let rect;
    const lay = () => {
      const W = window.innerWidth, H = window.innerHeight, w = Math.min(W * (W < 760 ? 0.9 : 0.72), 1500), h = w * BOX[3] / BOX[2];
      rect = { left: (W - w) / 2, top: (H - h) / 2, width: w, height: h };
      Object.assign(svg.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${w}px`, height: `${h}px` });
      // the weight the 3D lines have here: finer when the word is small, and a touch
      // heavier than one line because wall tops and bottoms lie on each other
      const ppu = w / BOX[2], width = 1.25 * (0.8 + 0.2 * Math.min(1, Math.max(0, (ppu - 9) / 6))) + 0.33 / Math.min(2, window.devicePixelRatio || 1);
      svg.querySelectorAll('path').forEach((p) => { p.style.strokeWidth = width / ppu; });
    };
    lay();
    window.addEventListener('resize', lay);

    /* one pen: every stroke of a letter, one after another, then the next letter */
    let total = 0;
    const strokes = [...svg.querySelectorAll('path')].map((p) => { const from = total, len = p.getTotalLength(); total += len; return { p, from, len, at: -1 }; });
    // v: how much of the whole line is out, off: how much of it has run back in from the start
    const put = (v, off = 0) => strokes.forEach((s) => {
      const a = Math.min(1, Math.max(0, (v * total - s.from) / s.len)), z = Math.min(1, Math.max(0, (off * total - s.from) / s.len));
      if (a - z === s.at) return;
      s.at = a - z;
      s.p.style.visibility = s.at > 0 ? 'visible' : 'hidden';
      s.p.style.strokeDasharray = s.at === 1 ? 'none' : `${s.at * s.len} ${s.len * 2}`;
      s.p.style.strokeDashoffset = -z * s.len;
    });
    put(0);

    const open = () => { if (!opened) { opened = true; cb.current.onOpen(); } };
    const end = () => { if (over || !live) return; over = true; cancelAnimationFrame(raf); open(); cb.current.onDone(); };

    const handOver = () => {
      if (tl || over) return;
      const scene = home && stage.scene?.take(rect);
      if (scene) {
        // the same lines are now on the canvas below; let go of the paper and the drawing together
        el.classList.add('is-over'); svg.remove();
        tl = gsap.timeline({ onComplete: end }).add(open, 0.75).to({}, { duration: 0.1 }, 1.4);
        return;
      }
      const o = { off: 0 };           // the line runs out the way it came
      tl = gsap.timeline({ onComplete: end })
        .to(o, { off: 1, duration: 0.65, ease: 'power1.in', onUpdate: () => put(1, o.off) }, 0.15)
        .add(open, 0.6).to(el, { backgroundColor: 'rgba(240,240,240,0)', duration: 0.2, ease: 'none' }, 0.6);
    };

    const step = (now) => {
      if (over) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      // slows as it nears what has loaded, so it never sits dead still for long
      const room = done - drawn;
      drawn = Math.min(1, drawn + Math.min(dt * SPEED, done >= 1 ? 1 : Math.max(0, room) * dt * 3));
      put(drawn);
      if (drawn >= 1) handOver(); else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    /* what is being waited for, and how much of the line each part is worth */
    const quiet = (job) => Promise.resolve(job).catch(() => {});
    const part = (share, job) => quiet(job).then(() => { done = Math.min(1, done + share); });
    const pageIn = ready();
    const parts = home ? [0.15, 0.2, 0.35] : [0.3, 0.4, 0];
    if (home) quiet(import('../three/building'));
    Promise.all([
      part(parts[0], Promise.race([document.fonts.load('600 40px "Instrument Sans Variable"'), new Promise((r) => { setTimeout(r, 2500); })])),
      part(parts[1], pageIn),
      part(parts[2], home ? quiet(pageIn).then(() => new Promise((r) => { requestAnimationFrame(() => r(stage.scene?.ready)); })) : null),
    ]).then(() => { done = 1; });

    /* the ways out */
    const skip = (e) => {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      if (tl) { tl.timeScale(4); return; }
      end();
    };
    const kinds = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    kinds.forEach((k) => window.addEventListener(k, skip, { passive: true }));
    const limit = setTimeout(end, LIMIT);

    return () => {
      live = false; clearTimeout(limit); cancelAnimationFrame(raf); tl?.kill();
      window.removeEventListener('resize', lay);
      kinds.forEach((k) => window.removeEventListener(k, skip));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className="ld" role="status" aria-label="Loading">
      <svg viewBox={BOX.join(' ')} aria-hidden="true">
        {PLAN.map((strokes, i) => <g key={i}>{strokes.map((d, k) => <path key={k} d={d} />)}</g>)}
      </svg>
    </div>
  );
}
