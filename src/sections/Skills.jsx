import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { STACK } from '../content/site';
import { ScrollTrigger, reduced } from '../lib/motion';
import { ICONS } from '../mosaic/icons';
import { any, place, shape, slides } from '../mosaic/shapes';
import { BOARDS, HEAD, TILES, chosen, mixed } from '../mosaic/skillsLayout';
import useBeat from '../mosaic/useBeat';
import '../styles/skills.css';

const modeNow = () => (window.innerWidth > 1100 ? 'wide' : window.innerWidth > 640 ? 'mid' : 'tall');
const first = STACK.map((_, g) => TILES.findIndex((t) => t.g === g));

/* The stack as a mosaic. The tiles arrive mixed, sort themselves under their
   five titles, then keep trading places inside their own patch. Choosing a
   title brings that group forward. */
export default function Skills() {
  const root = useRef(null);
  const [mode, setMode] = useState(modeNow);
  const [pick, setPick] = useState(null);
  const [still, setStill] = useState(false);
  const s = useRef({ cells: null, turn: 0, sorted: false, last: [] }).current;
  const board = BOARDS[mode];

  const tiles = () => root.current.querySelectorAll('.sk-tile');
  const draw = (spots, wave) => tiles().forEach((el, i) => {
    const p = spots[i];
    place(el, p.x, p.y, p.s, wave ? wave(p, i) : 0);
    shape(el, p.k);
    el.classList.toggle('is-plain', !!p.plain);
    el.classList.toggle('is-big', !!p.big);
  });
  const rest = () => TILES.map(({ g, k }) => {
    const z = board.zones[g], c = s.cells[g][k];
    return { x: z.x + (c % z.w), y: z.y + Math.floor(c / z.w), s: 1, k: z.map[c] };
  });

  useEffect(() => {
    const on = () => setMode(modeNow());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  // a new board size starts from its own resting layout, without travelling
  useLayoutEffect(() => {
    const el = root.current;
    s.cells = board.zones.map((z) => [...z.at]);
    s.last = [];
    setPick(null);
    const mix = mode === 'wide' && !s.sorted && !reduced();
    el.classList.add('is-set');
    draw(mix ? mixed() : rest());
    el.getBoundingClientRect();
    el.classList.remove('is-set');
    if (!mix) return undefined;
    const st = ScrollTrigger.create({
      trigger: el.querySelector('.sk-board'), start: 'top 72%', once: true,
      onEnter: () => { s.sorted = true; draw(rest(), (p) => p.x * 0.05); },
    });
    return () => st.kill();
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (g) => {
    s.sorted = true;
    if (mode !== 'wide') { // no room to spread out: the group reshuffles in its own patch
      const z = board.zones[g], all = [...Array(z.w * z.h).keys()].sort(() => Math.random() - 0.5);
      s.cells[g] = s.cells[g].map((_, i) => all[i]);
      draw(rest(), (_, i) => (TILES[i].g === g ? TILES[i].k * 0.025 : 0));
      return;
    }
    const next = g === pick ? null : g;
    setPick(next);
    if (next === null) { draw(rest(), (p) => p.x * 0.02); return; }
    const mid = board.zones[g].x + 1;
    draw(chosen(g, s.turn), (p) => Math.abs(p.x - mid) * 0.018);
  };

  useBeat(root, () => {
    if (!s.sorted && mode === 'wide') return;
    if (pick !== null) { s.turn += 1; draw(chosen(pick, s.turn), (p) => p.x * 0.03); return; }
    s.cells.forEach((at, g) => {
      const z = board.zones[g];
      for (let n = 0; n < (z.w > 2 ? 2 : 1); n += 1) {
        const can = slides(at, z.w, z.h).filter((m) => m.i !== s.last[g]);
        if (!can.length) return;
        const m = any(can);
        at[m.i] = m.to; s.last[g] = m.i;
      }
    });
    draw(rest(), (p) => p.x * 0.03);
  }, 1900, { quiet: '.sk-board', off: still });

  return (
    <section ref={root} className={`sk is-${mode}${pick !== null ? ' is-picked' : ''}`} aria-labelledby="sk-h">
      <div className="sk-head wrap">
        <h2 id="sk-h" className="h1">The stack I reach for</h2>
        <div className="sk-tools">
          <button type="button" className={`sk-all${pick !== null ? ' is-on' : ''}`} disabled={pick === null} onClick={() => choose(pick)}>Show all</button>
          <button type="button" className="sk-pause" aria-label={still ? 'Play the tiles' : 'Pause the tiles'} onClick={() => setStill(!still)}>
            <svg viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">{still ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2.2v8H2zM5.8 1H8v8H5.8z" />}</svg>
          </button>
        </div>
      </div>
      <div className="sk-field">
        <div className="sk-frame">
          <div className="sk-board" style={{ '--cols': board.cols, '--rows': board.rows }}>
            {board.zones.map((z, g) => (
              <span key={g} aria-hidden="true" className="sk-rule" style={{ '--zx': z.x, '--zy': z.y, '--zw': z.w, '--zh': z.h }}><i /><i /><i /><i /></span>
            ))}
            {STACK.map((grp, g) => (
              <div key={grp.title} className="sk-group">
                <h3 className="sk-title" style={{ '--zx': board.zones[g].x, '--zy': board.zones[g].y - HEAD, '--h': HEAD }}>
                  <button type="button" aria-pressed={mode === 'wide' ? pick === g : undefined} onClick={() => choose(g)}>{grp.title}</button>
                </h3>
                <ul>
                  {grp.items.map((name, k) => (
                    <li key={name} className={`sk-tile sk-g${g}${k % 2 ? ' is-b' : ''}`} style={{ '--i': first[g] + k }}
                      onClick={() => mode === 'wide' && pick !== g && choose(g)}>
                      <div className="sk-y"><div className="sk-shape" />
                        <div className="sk-in">
                          {ICONS[name] && <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={ICONS[name]} /></svg>}
                          <span className={ICONS[name] ? '' : 'is-word'}>{name}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
