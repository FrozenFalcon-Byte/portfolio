import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PROJECTS } from '../content/projects';
import { SHELF } from '../content/v3';

const BOOKS = SHELF.flagships.map((id, i) => ({ ...PROJECTS.find((p) => p.id === id), n: `0${i + 1}` }));

/* stripe.press's shelf: titles marquee across the top, the books in the
   middle, the bracketed controls along the bottom. */
export default function Shelf() {
  const stage = useRef(null);
  const api = useRef(null);
  const [st, setSt] = useState({ sel: 0, open: false });
  const nav = useNavigate();

  useEffect(() => {
    let alive = true, shelf;
    const boot = async () => {
      const { createShelf } = await import('../three/shelf');
      if (!alive) return;
      shelf = await createShelf(stage.current, BOOKS, SHELF.books, { onChange: (s) => setSt({ ...s }), onRead: (id) => nav(`/work/${id}`) });
      if (!alive) { shelf.destroy(); return; }
      api.current = shelf;
    };
    // Build the WebGL scene only when the shelf is close to view.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '600px 0px' });
    io.observe(stage.current);
    const key = (e) => {
      const r = stage.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > innerHeight) return;
      if (e.key === 'ArrowRight') api.current?.select(api.current.state.sel + 1);
      if (e.key === 'ArrowLeft') api.current?.select(api.current.state.sel - 1);
    };
    window.addEventListener('keydown', key);
    return () => { alive = false; io.disconnect(); window.removeEventListener('keydown', key); api.current?.destroy(); api.current = null; };
  }, []);

  // centre the chosen title in the marquee
  const track = useRef(null);
  useEffect(() => {
    const place = () => {
      const t = track.current; if (!t) return;
      const el = t.children[st.sel];
      t.style.setProperty('--tx', `${innerWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)}px`);
    };
    place();
    document.fonts?.ready.then(place);
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [st.sel]);
  const cur = BOOKS[st.sel];
  return (
    <section className="sh" aria-label="Selected builds">
      <div className="sh-top">
        <span className="label">[ {SHELF.kicker} ]</span>
        <Link to="/work" className="label sh-all">[ Full catalogue ]</Link>
      </div>
      <div className="sh-titles" aria-hidden="true">
        <div ref={track} className="sh-track">
          {BOOKS.map((b, i) => (
            <button key={b.id} className={`sh-t${i === st.sel ? ' on' : ''}`} onClick={() => api.current?.select(i)} tabIndex={-1}>
              {b.title}<sup>({b.kind.split(' ')[0]})</sup>
            </button>
          ))}
        </div>
      </div>
      <div ref={stage} className="sh-stage">
        <button className={`pill sh-read${st.open ? ' on' : ''}`} onClick={() => nav(`/work/${cur.id}`)} tabIndex={st.open ? 0 : -1}>Read {cur.title} <span aria-hidden="true">→</span></button>
      </div>
      <div className="sh-bar">
        <button className="label sh-cur" onClick={() => api.current?.select(st.sel + 1)}>[▸] {cur.title.toUpperCase()} — {cur.kind.toUpperCase()}</button>
        <div className="sh-acts">
          <button className="label" onClick={() => api.current?.toggle()}>{st.open ? 'Close book [−]' : 'Open book [+]'}</button>
          <span className="sh-sep" />
          <button className="label" onClick={() => nav(`/work/${cur.id}`)}>View details [+]</button>
        </div>
      </div>
      <ul className="sr-only">{BOOKS.map((b) => <li key={b.id}><Link to={`/work/${b.id}`}>{b.title}: {b.desc}</Link></li>)}</ul>
    </section>
  );
}
