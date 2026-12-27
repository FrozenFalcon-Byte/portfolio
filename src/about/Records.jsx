import { useEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { RECORDS } from '../content/site';
import Btn from '../components/Btn';

const INK = '#000', IDLE = 14, FAST = 200;          // degrees a second
const LOOKS = ['var(--lime)', 'var(--sky)', 'var(--coral)', 'var(--steel)'];

/* Each cover draws its own record. */
const ART = [
  // many modules, one graph
  <g key="0" fill="none" stroke={INK} strokeWidth="50">
    <path d="M70 36v44a70 70 0 0 0 70 70h60M330 36v44a70 70 0 0 1-70 70h-60M200 125v119" />
  </g>,
  // doubt, settling into one centre
  <g key="1" fill="none" stroke={INK} strokeWidth="9">
    {[128, 104, 80, 56, 32].map((r) => <circle key={r} cx={232} cy={156} r={r} className="rc-ring" />)}
    <circle cx="232" cy="156" r="12" fill={INK} stroke="none" />
  </g>,
  // ten bars, 9.55 of them full
  <g key="2" fill={INK}>
    {Array.from({ length: 10 }, (_, i) => {
      const x = 36 + i * 33.4, f = Math.min(1, 9.55 - i);
      return <g key={i}><rect x={x} y="36" width="26" height="190" fill="none" stroke={INK} strokeWidth="2.5" /><rect x={x} y={36 + 190 * (1 - f)} width="26" height={190 * f} /></g>;
    })}
  </g>,
  // one lead, many juniors
  <g key="3" fill={INK}>
    <circle cx="120" cy="120" r="84" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <circle key={i} cx={244 + (i % 3) * 50} cy={62 + Math.floor(i / 3) * 58} r="17" />)}
  </g>,
];

const Disc = ({ color }) => (
  <svg viewBox="0 0 400 400" aria-hidden="true">
    <circle cx="200" cy="200" r="199" />
    <g fill="none" stroke="#4a4a4a" strokeWidth="1.6">
      {[186, 176, 166, 156, 140, 130, 120, 110, 94].map((r, i) => <circle key={r} cx="200" cy="200" r={r} strokeDasharray={`${r * (2.1 + (i % 3) * 0.5)} ${r * 0.42}`} strokeDashoffset={i * 47} />)}
    </g>
    <circle cx="200" cy="200" r="72" style={{ fill: color }} />
    <path d="M128 200a72 72 0 0 0 144 0z" fill="#fff" />
    <rect x="196" y="140" width="8" height="28" /><circle cx="200" cy="200" r="9" />
  </svg>
);

/* Four records you can actually play: they slide out of their sleeves as you
   scroll, turn on their own, and can be spun by hand. */
export default function Records() {
  const root = useRef(null);
  useEffect(() => {
    const still = reduced();
    const items = [...root.current.querySelectorAll('.rc-item')].map((el, i) => {
      const obj = el.querySelector('.rc-obj'), disc = el.querySelector('.rc-disc');
      return { el, obj, disc, face: disc.firstElementChild, rings: el.querySelectorAll('.rc-ring'), a: i * 40, v: IDLE, want: IDLE, out: still ? 1 : 0, held: false, seen: false };
    });
    let w = 0;
    const measure = () => { w = items[0].obj.querySelector('.rc-sleeve').offsetWidth; if (still) items.forEach(place); };
    const place = (r) => { r.disc.style.transform = `translate3d(${r.out * w * 0.56}px,0,0)`; r.face.style.transform = `rotate(${r.a}deg)`;
      r.rings.forEach((c, i) => { const k = (1 - Math.min(1, r.out)) * (4 - i); c.setAttribute('transform', `translate(${-k * 26} ${k * 9 * (i % 2 ? 1 : -1)})`); }); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    const io = new IntersectionObserver((es) => es.forEach((e) => { items.find((r) => r.obj === e.target).seen = e.isIntersecting; }), { rootMargin: '10%' });
    items.forEach((r) => io.observe(r.obj));

    const off = items.map((r) => {
      let last = 0, t0 = 0, moved = 0;
      const mid = () => { const b = r.disc.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      const ang = (e) => { const [x, y] = mid(); return (Math.atan2(e.clientY - y, e.clientX - x) * 180) / Math.PI; };
      const down = (e) => { if (still) return; r.held = true; last = ang(e); t0 = performance.now(); moved = 0; r.v = 0; r.disc.setPointerCapture(e.pointerId); };
      const move = (e) => {
        if (!r.held) return;
        const a = ang(e); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360;
        const now = performance.now(); r.a += d; moved += Math.abs(d); r.v = 0.6 * r.v + 0.4 * ((d * 1000) / Math.max(4, now - t0)); last = a; t0 = now;
      };
      const up = () => { if (!r.held) return; r.held = false; if (performance.now() - t0 > 90) r.v = 0; r.v = Math.max(-2200, Math.min(2200, r.v)); };
      const click = () => { if (still) { r.a += 90; place(r); } else if (moved < 6) r.v = 1300; moved = 0; };
      const enter = (e) => { if (e.pointerType === 'mouse') r.want = FAST; }, leave = () => { r.want = IDLE; };
      const on = [[r.disc, 'pointerdown', down], [r.disc, 'pointermove', move], [r.disc, 'pointerup', up], [r.disc, 'pointercancel', up], [r.disc, 'click', click], [r.obj, 'pointerenter', enter], [r.obj, 'pointerleave', leave]];
      on.forEach(([el, n, f]) => el.addEventListener(n, f));
      return () => on.forEach(([el, n, f]) => el.removeEventListener(n, f));
    });

    const tick = (_, ms) => {
      const dt = Math.min(0.05, ms / 1000), H = window.innerHeight;
      const live = items.filter((r) => r.seen), tops = live.map((r) => r.obj.getBoundingClientRect());
      live.forEach((r, i) => {
        const b = tops[i], p = Math.min(1, Math.max(0, (H * 0.96 - b.top - b.height * 0.3) / (H * 0.5))), goal = 1 - (1 - p) ** 2;
        r.out += (goal + (r.want === FAST ? 0.09 : 0) - r.out) * Math.min(1, dt * 9);
        if (!r.held) { r.v += (r.want - r.v) * Math.min(1, dt * 0.9); r.a += r.v * dt; }
        place(r);
      });
    };
    if (!still) gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); off.forEach((f) => f()); };
  }, []);

  return (
    <section ref={root} className="rc" aria-labelledby="rc-h">
      <div className="rc-head"><h2 id="rc-h" className="h2">Records</h2><p className="hand">Drag one to spin it</p></div>
      <div className="rc-grid">
        <i className="ln-x" /><i className="ln-y" /><i className="sq" />
        {RECORDS.map((r, i) => (
          <article key={r.org} className="rc-item" style={{ '--c': LOOKS[i] }}>
            <div className="rc-obj">
              <button type="button" className="rc-disc" aria-label={`Spin the ${r.org} record`}><Disc color={LOOKS[i]} /></button>
              <div className="rc-sleeve" aria-hidden="true"><svg viewBox="0 0 400 400">{ART[i]}</svg><b>{r.mark}</b></div>
            </div>
            <h3>{r.head}</h3>
            <p className="rc-by">{r.org}<span>{r.role}</span></p>
            <p>{r.body}</p>
            {r.link && <Btn href={r.link.href} className="rc-link">{r.link.label}</Btn>}
          </article>
        ))}
      </div>
    </section>
  );
}
