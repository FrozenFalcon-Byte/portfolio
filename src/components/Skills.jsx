import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { STACK } from '../content/site';
import { PROJECTS } from '../content/projects';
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

/* Where each tool shows up: the projects whose stack lists it, plus the
   industry work that isn't a project page. */
const WORK = [
  { name: 'Emerson', to: '/industry', tech: ['LangGraph', 'Azure OpenAI', 'Azure', 'Azure AI', 'App Service', 'PostgreSQL', 'SQL', 'TimeGPT', 'React', 'TypeScript', 'Python', 'FastAPI', 'RAG'] },
  { name: 'TCS studio', to: '/industry', tech: ['Python', 'FastAPI', 'React', 'Hugging Face', 'TypeScript'] },
];
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9+]/g, '');
function usedIn(item) {
  const k = norm(item);
  const hit = (list) => list.some((t) => { const n = norm(t); return n === k || n.replace(/\d+$/, '') === k; });
  return [
    ...PROJECTS.filter((p) => hit(p.tech || [])).map((p) => ({ name: p.title, to: `/work/${p.id}` })),
    ...WORK.filter((w) => hit(w.tech)).map((w) => ({ name: w.name, to: w.to })),
  ];
}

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
    <div className={`ss${shut ? ' shut' : ''}`} style={{ '--ink': INK[i], '--tint': TINT[i], '--ox': `${from.x}px`, '--oy': `${from.y}px` }} role="dialog" aria-modal="true" aria-label={g.title}>
      <button className="ss-x" onClick={close} aria-label="Close">Close <i aria-hidden="true">×</i></button>
      <div className="ss-in wrap">
        <figure className="ss-stamp">
          <div className="stamp-in"><StampArt i={i} big /></div>
        </figure>
        <div className="ss-body">
          <span className="label">№ {String(i + 1).padStart(2, '0')} · {g.title} · {String(g.items.length).padStart(2, '0')} tools</span>
          <h3 className="ss-t">{TITLES[i][0]} {TITLES[i][1]}</h3>
          <ol className="ss-list">
            {g.items.map((it, j) => {
              const u = usedIn(it);
              return (
                <li key={it} style={{ '--d': `${200 + j * 40}ms` }}>
                  <span className="ss-n">{String(j + 1).padStart(2, '0')}</span>
                  <b>{it}</b>
                  <span className="ss-u">
                    {u.length ? u.slice(0, 4).map((x) => <Link key={x.name} to={x.to} onClick={() => window.lenis?.start()}>{x.name}</Link>) : <em>Coursework and practice</em>}
                  </span>
                </li>
              );
            })}
          </ol>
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
