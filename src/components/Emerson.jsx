import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { EMERSON } from '../content/v3';
import { ScrollTrigger } from '../lib/motion';
import Seam from './Seam';
import { Mark } from './Nav';
import { Arrow } from './Icons';

/* andreas.vision's map section, pointed at Pune: a pixel globe rises from
   below seen over the pole, tilts down and zooms until India fills the
   screen, drops a marker and chips, then pulls back to a whole planet on
   blue, where the Emerson story begins. Scrubbed on a pinned stage. */
const PUNE = { lat: 18.52, lon: 73.86 };
const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
// the stage starts on the page colour and floods to blue (night start in dark mode)
const mix = (t) => {
  const d = document.documentElement.dataset.theme === 'dark';
  const r0 = d ? 21 : 248, g0 = d ? 23 : 248, b0 = d ? 26 : 248;
  return `rgb(${Math.round(r0 - r0 * t)},${Math.round(g0 + (170 - g0) * t)},${Math.round(b0 + (255 - b0) * t)})`;
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function view(p, vw, vh) {
  // 1 rise from below (pole view)  2 turn the whole globe down to India
  // 3 zoom in on India              4 pull back to the planet on blue
  const a = ease(clamp(p / 0.14));
  const t = ease(clamp((p - 0.1) / 0.24));
  const z = ease(clamp((p - 0.32) / 0.2));
  const d = ease(clamp((p - 0.56) / 0.22));
  const e = clamp((p - 0.8) / 0.2);              // the tail never holds still: keep turning, drift up and out
  const R0 = Math.min(vw * 0.42, vh * 0.62), R1 = Math.max(vw, vh) * 1.45, R2 = vh * 0.3;
  let R = R0 * Math.pow(R1 / R0, z);           // geometric zoom feels even
  R = lerp(R, R2, d);
  let cy = lerp(vh + R0 * 0.9, vh * 0.5, a);
  cy = lerp(cy, vh * 0.36, d);
  cy = lerp(cy, vh * 0.2, e * e);
  return {
    lat: lerp(88, PUNE.lat, t), lon: lerp(PUNE.lon + 40, PUNE.lon, t) - d * 18 - e * 22, R, cx: vw / 2, cy,
    cell: 10,
    bg: mix(clamp((p - 0.54) / 0.14)),
  };
}

export default function Emerson() {
  const stage = useRef(null), canvas = useRef(null);
  const pins = useRef(null), endRef = useRef(null);

  useEffect(() => {
    let globe, trig, alive = true, raf = 0, cur = 0, target = 0, last = -1;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      cur += (target - cur) * 0.32;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      if (cur === last) return;
      last = cur;
      const v = view(cur, innerWidth, innerHeight);
      globe.draw(v);
      const pt = globe.project(v, PUNE.lat, PUNE.lon);
      const show = pt.front && cur > 0.4 ? clamp((cur - 0.42) / 0.06) : 0;
      const end = clamp((cur - 0.7) / 0.1), out = clamp((cur - 0.8) / 0.2);
      if (pins.current) { pins.current.style.opacity = show; pins.current.style.transform = `translate(${pt.x}px, ${pt.y}px)`; pins.current.style.setProperty('--s', 0.6 + show * 0.4); }
      if (endRef.current) { endRef.current.style.opacity = end; endRef.current.style.transform = `translateY(${(1 - end) * 40 - out * 70}px)`; }
    };
    (async () => {
      const { createGlobe } = await import('../lib/globe');
      if (!alive) return;
      globe = createGlobe(canvas.current);
      trig = ScrollTrigger.create({ trigger: stage.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { target = s.progress; } });
      target = cur = trig.progress;
      raf = requestAnimationFrame(frame);
    })();
    const onResize = () => { last = -1; };
    addEventListener('themechange', onResize);
    addEventListener('resize', onResize);
    return () => { alive = false; cancelAnimationFrame(raf); trig?.kill(); globe?.destroy(); removeEventListener('resize', onResize); };
  }, []);

  return (
    <section className="em">
      <div ref={stage} className="em-stage">
        <div className="em-sticky">
          <canvas ref={canvas} className="em-globe" aria-hidden="true" />
          <div ref={pins} className="em-pins" style={{ opacity: 0 }} aria-hidden="true">
            <span className="em-badge"><Mark size={28} /></span>
            <span className="em-chip em-chip--a"><i className="flag-in" /> Pune, India</span>
            <span className="em-chip em-chip--c"><i className="flag-ai" /> AI/ML Intern</span>
          </div>
          <div ref={endRef} className="em-end wrap" style={{ opacity: 0 }}>
            <h2 className="h-sans h-sans--md">{EMERSON.title}</h2>
            <div>
              <p>{EMERSON.lead}</p>
              <div className="em-cta">
                <Link to="/industry" className="pill">How I build there</Link>
                <Link to="/industry" className="round round--white" aria-label="Industry"><Arrow /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Seam flip seed={5} />
    </section>
  );
}
