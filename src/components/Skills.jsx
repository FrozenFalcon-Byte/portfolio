import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import * as icons from 'simple-icons';
import { STACK } from '../content/site';
import { useReveal } from '../lib/hooks';
import { checker, fbm, hash } from '../lib/pixels';
import { Arrow } from './Icons';

/* andreas.vision's "Taste notes": postage stamps with dithered pixel art,
   one accent each. Ours carry the stack, one group per stamp. */
const INK = ['#44cc88', '#ff44aa', '#ff9900', '#00aaff', '#8800ff'];
const TINT = ['#b4ebcf', '#ffc0e3', '#ffd699', '#99ddff', '#cfa6ff'];
const TITLES = [['Speak', 'the languages'], ['Build', 'the agents'], ['Ship', 'the web'], ['Run', 'it in the cloud'], ['Keep', 'it honest']];

function StampArt({ i, big }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = 240, H = 200, cell = 8;
    c.width = W * dpr; c.height = H * dpr;
    const F = ['#ffffff', checker(x, '#ffffff', TINT[i], dpr), TINT[i], checker(x, TINT[i], INK[i], dpr), INK[i]];
    const cols = W / cell, rows = H / cell, horizon = rows * (0.42 + hash(i, 1) * 0.15);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      let v;
      if (r < horizon) { // sky: darkest at the top, clouds drifting through
        v = 1 - r / horizon + (fbm(q * 0.18, r * 0.35, i + 3) - 0.5) * 1.1;
      } else { // ground: a band of land and its reflection
        v = 0.25 + (fbm(q * 0.12, r * 0.6, i + 9) - 0.45) * 1.4 - (r - horizon) / rows;
      }
      // a sun or a figure on the horizon
      const sx = cols * (0.3 + hash(i, 2) * 0.4), sy = horizon - 2;
      if (Math.hypot(q - sx, (r - sy) * 1.2) < 2.6) v = 1;
      const k = Math.max(0, Math.min(4, Math.floor(v * 5)));
      x.fillStyle = F[k];
      x.fillRect(q * cell * dpr, r * cell * dpr, cell * dpr, cell * dpr);
    }
  }, [i]);
  return <canvas ref={ref} className={`st-art${big ? ' st-art--big' : ''}`} aria-hidden="true" />;
}

/* Each tool's logo, redrawn in pixels: the mark (24-unit SVG path, from
   simple-icons where it has one, hand-drawn otherwise) is rasterised,
   then every cell is inked by how much of it the mark covers, full or
   checkered, in the stamp's colour. */
const DRAWN = {
  Azure: 'M10.5 3h4.2L7.6 21H2.5ZM13.8 10.5l2.6 1.1L21.5 21H8.6l5.6-2.3-2.4-3.6Z',
  'Azure AI': 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z',
  'Azure OpenAI': 'M12 2l8.66 5v10L12 22l-8.66-5V7ZM12 6.2l5 2.9v5.8L12 17.8l-5-2.9V9.1ZM12 10l1.7 1v2L12 14l-1.7-1v-2Z',
  'App Service': 'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20ZM12 4.2a7.8 7.8 0 1 0 0 15.6a7.8 7.8 0 1 0 0-15.6ZM11 4.2h2v15.6h-2ZM4.2 11H11v2H4.2ZM13 11h6.8v2H13Z',
  'AWS S3': 'M3 4.5h18L18.6 21H5.4ZM5.6 8.5h12.8l-.3 2.2H5.9Z',
  'AWS EC2': 'M6.5 6.5h11v11h-11ZM9.5 9.5h5v5h-5ZM8.5 2.5h2v3h-2ZM13.5 2.5h2v3h-2ZM8.5 18.5h2v3h-2ZM13.5 18.5h2v3h-2ZM2.5 8.5h3v2h-3ZM2.5 13.5h3v2h-3ZM18.5 8.5h3v2h-3ZM18.5 13.5h3v2h-3Z',
  RAG: 'M3 2h10l4 4v6h-2V7h-4V4H5v16h7v2H3ZM6.5 9h6v2h-6ZM6.5 13h4v2h-4ZM17 13a4 4 0 1 1 0 8a4 4 0 1 1 0-8ZM17 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4ZM20 20.4l1.4-1.4 2.6 2.6-1.4 1.4Z',
  TimeGPT: 'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20ZM12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15ZM11 7h2v5.2l3.6 2.1-1 1.7L11 13.4Z',
};
const SI = { Python: 'siPython', Java: 'siOpenjdk', 'C++': 'siCplusplus', JavaScript: 'siJavascript', TypeScript: 'siTypescript', SQL: 'siMysql', LangGraph: 'siLanggraph', LangChain: 'siLangchain', MCP: 'siModelcontextprotocol', A2A: 'siGoogle', 'Scikit-Learn': 'siScikitlearn', TensorFlow: 'siTensorflow', Keras: 'siKeras', React: 'siReact', FastAPI: 'siFastapi', Supabase: 'siSupabase', PostgreSQL: 'siPostgresql', Streamlit: 'siStreamlit', Vercel: 'siVercel', Render: 'siRender', Firebase: 'siFirebase', Git: 'siGit', 'GitHub Actions': 'siGithubactions', Docker: 'siDocker', 'Hugging Face': 'siHuggingface' };
const pathOf = (name) => (DRAWN[name] ? { d: DRAWN[name], rule: 'evenodd' } : SI[name] && icons[SI[name]] ? { d: icons[SI[name]].path, rule: 'nonzero' } : null);

const N = 16; // logo cells per side
function coverage(name) {
  const p = pathOf(name);
  const S = 8, c = document.createElement('canvas');
  c.width = c.height = 24 * S;
  const x = c.getContext('2d');
  x.scale(S, S);
  if (p) x.fill(new Path2D(p.d), p.rule);
  else { x.font = '700 14px sans-serif'; x.textAlign = 'center'; x.fillText(name.slice(0, 2), 12, 17); }
  const d = x.getImageData(0, 0, c.width, c.height).data, b = c.width / N, out = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let a = 0;
    for (let y = 0; y < b; y++) for (let q = 0; q < b; q++) a += d[(((j * b + y) * c.width) + i * b + q) * 4 + 3];
    out.push(a / (b * b * 255));
  }
  return out;
}

function Logo({ name, i }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2), W = 280, H = 168, cell = 8;
    c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
    const cols = W / cell, rows = H / cell, sd = seedOf(name);
    // a faint pixel ground in the stamp's tint, thinning toward the middle
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const edge = Math.min(q, cols - 1 - q, r, rows - 1 - r);
      const v = fbm(q * 0.3 + (sd % 17), r * 0.3, sd % 89) - edge * 0.06;
      if (v > 0.5) { x.fillStyle = TINT[i]; x.fillRect(q * cell, r * cell, cell, cell); }
    }
    const cov = coverage(name), ox = (cols - N) / 2 * cell, oy = (rows - N) / 2 * cell;
    x.clearRect(ox - cell, oy - cell, (N + 2) * cell, (N + 2) * cell);
    cov.forEach((a, k) => {
      const q = k % N, r = (k / N) | 0, px = ox + q * cell, py = oy + r * cell;
      if (a > 0.5) { x.fillStyle = INK[i]; x.fillRect(px, py, cell, cell); }
      else if (a > 0.18) { x.fillStyle = INK[i]; x.fillRect(px, py, cell / 2, cell / 2); x.fillRect(px + cell / 2, py + cell / 2, cell / 2, cell / 2); }
    });
  }, [name, i]);
  return <canvas ref={ref} className="ss-mini" aria-hidden="true" />;
}
const seedOf = (t) => [...t].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;

/* Clicking a stamp opens its sheet: the stamp large on a field of its
   colour, every tool on it, and where each one was used. */
function StampSheet({ i, from, onClose }) {
  const g = STACK[i];
  const [shut, setShut] = useState(false);
  useEffect(() => {
    window.lenis?.stop();
    const k = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', k);
    return () => { removeEventListener('keydown', k); window.lenis?.start(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { setShut(true); setTimeout(onClose, 520); };
  return createPortal(
    <div data-lenis-prevent className={`ss${shut ? ' shut' : ''}`} style={{ '--ink': INK[i], '--tint': TINT[i], '--ox': `${from.x}px`, '--oy': `${from.y}px` }} role="dialog" aria-modal="true" aria-label={g.title}>
      <button className="ss-x" onClick={close} aria-label="Close">Close <i aria-hidden="true">×</i></button>
      <div className="ss-in wrap">
        <figure className="ss-stamp">
          <div className="stamp-in"><StampArt i={i} big /></div>
        </figure>
        <div className="ss-body">
          <span className="label">№ {String(i + 1).padStart(2, '0')} · {g.title} · {String(g.items.length).padStart(2, '0')} tools</span>
          <h3 className="ss-t">{TITLES[i][0]} {TITLES[i][1]}</h3>
          <ul className="ss-grid">
            {g.items.map((it, j) => (
              <li key={it} className="ss-tile" style={{ '--d': `${220 + j * 45}ms` }}>
                <Logo name={it} i={i} />
                <span className="ss-n">{String(j + 1).padStart(2, '0')}</span>
                <b>{it}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Skills() {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section ref={ref} className="sec sk">
      <div className="wrap">
        <div className="sk-head">
          <h2 className="h-sans rv">Field kit</h2>
          <div className="sk-side rv" style={{ '--d': '80ms' }}>
            <p>The stack I reach for, one stamp per part of the job: the languages, the agents, the web around them, the cloud underneath, and the tools that keep it honest.</p>
            <div className="em-cta">
              <Link to="/about" className="pill">More about me</Link>
              <Link to="/about" className="round" aria-label="About"><Arrow /></Link>
            </div>
          </div>
        </div>
        <div className="sk-stamps">
          {STACK.map((g, i) => (
            <figure key={g.title} className="stamp rv" style={{ '--d': `${i * 70}ms`, '--ink': INK[i] }}
              role="button" tabIndex={0} aria-label={`Open ${g.title}`}
              onClick={(e) => setOpen({ i, from: { x: e.clientX, y: e.clientY } })}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setOpen({ i, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); } }}>
              <div className="stamp-in">
                <StampArt i={i} />
                <figcaption>
                  <span className="st-no">№ {String(i + 1).padStart(2, '0')} · {g.title}</span>
                  <span className="st-t">{TITLES[i][0]}<br />{TITLES[i][1]}</span>
                  <b className="st-n">{String(g.items.length).padStart(2, '0')}</b>
                </figcaption>
              </div>
              <p className="st-items">{g.items.join(' · ')}</p>
            </figure>
          ))}
        </div>
      </div>
      {open && <StampSheet i={open.i} from={open.from} onClose={() => setOpen(null)} />}
    </section>
  );
}
