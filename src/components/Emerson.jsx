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
const mix = (t) => `rgb(${Math.round(255 - 255 * t)},${Math.round(255 - 85 * t)},255)`;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function view(p, vw, vh) {
  const a = ease(clamp(p / 0.14));              // rise
  const b = ease(clamp((p - 0.12) / 0.38));     // tilt + zoom in
  const d = ease(clamp((p - 0.62) / 0.24));     // pull back
  const R0 = vw * 0.62, R1 = Math.max(vw, vh) * 1.45, R2 = vh * 0.3;
  let R = lerp(R0, R1, b);
  R = lerp(R, R2, d);
  const cyStart = lerp(vh + R0 * 1.05, vh * 0.42 + R0, a);
  let cy = lerp(cyStart, vh * 0.5, b);
  cy = lerp(cy, vh * 0.36, d);
  return {
    lat: lerp(88, PUNE.lat, b), lon: PUNE.lon, R, cx: vw / 2, cy,
    cell: 10,
    bg: mix(clamp((p - 0.6) / 0.14)),
  };
}

export default function Emerson() {
  const stage = useRef(null), canvas = useRef(null);
  const pins = useRef(null), endRef = useRef(null);

  useEffect(() => {
    let globe, trig, alive = true, raf = 0, cur = 0, target = 0, last = -1;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      if (cur === last) return;
      last = cur;
      const v = view(cur, innerWidth, innerHeight);
      globe.draw(v);
      const pt = globe.project(v, PUNE.lat, PUNE.lon);
      const show = pt.front && cur > 0.4 ? clamp((cur - 0.42) / 0.06) : 0;
      const end = clamp((cur - 0.84) / 0.08);
      if (pins.current) { pins.current.style.opacity = show; pins.current.style.transform = `translate(${pt.x}px, ${pt.y}px)`; pins.current.style.setProperty('--s', 0.6 + show * 0.4); }
      if (endRef.current) { endRef.current.style.opacity = end; endRef.current.style.transform = `translateY(${(1 - end) * 40}px)`; }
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
