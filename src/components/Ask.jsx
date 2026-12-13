import { useRef, useState } from 'react';
import { FAQ } from '../content/site';
import { useReveal, refreshSoon } from '../lib/hooks';

/* andreas.vision's "Small talk": the short answers in an accordion, and
   for anything else, ask the cloud (the /api/ask assistant, grounded in
   this site, showing the passages it used). */
const Cloud = () => (
  <svg viewBox="0 0 10 7" width="22" height="16" shapeRendering="crispEdges" aria-hidden="true">
    {['0011100000', '0111111100', '1111111110', '1111111111', '0111111110'].flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}${y}`} x={x} y={y + 1} width="1" height="1" fill={(x + y) % 3 ? '#00aaff' : '#77ccff'} /> : null)))}
  </svg>
);

export default function Ask() {
  const ref = useRef(null);
  useReveal(ref);
  const [open, setOpen] = useState(-1);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);

  const ask = async (e) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setQ(''); setBusy(true);
    const history = turns.flatMap((t) => [{ role: 'user', content: t.q }, { role: 'assistant', content: t.a }]);
    setTurns((ts) => [...ts, { q: question, a: '', src: [] }]);
    const upd = (fn) => setTurns((ts) => ts.map((t, i) => (i === ts.length - 1 ? fn(t) : t)));
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, history }) });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        upd((t) => ({ ...t, a: j.error || 'The cloud is offline right now. Email works.' }));
      } else {
        const reader = res.body.getReader(), dec = new TextDecoder();
        let buf = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split('\n\n'); buf = parts.pop() || '';
          for (const p of parts) {
            try {
              const m = JSON.parse(p.replace(/^data:\s*/, ''));
              if (m.type === 'delta') upd((t) => ({ ...t, a: t.a + m.text }));
              if (m.type === 'sources') upd((t) => ({ ...t, src: m.sources }));
              if (m.type === 'error') upd((t) => ({ ...t, a: t.a || m.error }));
            } catch { /* partial frame */ }
          }
        }
      }
    } catch {
      upd((t) => ({ ...t, a: 'Could not reach the cloud. Email works: frozenfalcon8494@gmail.com' }));
    }
    setBusy(false);
    refreshSoon();
  };

  return (
    <section ref={ref} className="sec tk">
      <div className="wrap tk-grid">
        <div className="tk-head">
          <h2 className="h-sans rv">Small talk</h2>
          <p className="rv" style={{ '--d': '80ms' }}>The short ones are here.<br />For anything else, ask the cloud.</p>
        </div>
        <div className="tk-list">
          {FAQ.map((f, i) => (
            <div key={f.q} className={`tk-row rv${open === i ? ' open' : ''}`} style={{ '--d': `${i * 50}ms` }}>
              <button className="tk-q" onClick={() => { setOpen(open === i ? -1 : i); refreshSoon(); }} aria-expanded={open === i}>
                <span>{f.q}</span><i className="tk-x" aria-hidden="true" />
              </button>
              <div className="tk-a"><div><p>{f.a}</p></div></div>
            </div>
          ))}
          {turns.map((t, i) => (
            <div key={i} className="tk-row tk-turn open">
              <div className="tk-q"><span>{t.q}</span></div>
              <div className="tk-a"><div>
                <p>{t.a || <span className="tk-dots"><i /><i /><i /></span>}</p>
                {t.a && t.src?.length > 0 && <div className="tk-src">{t.src.map((s) => <span key={s.n}>[{s.n}] {s.title}</span>)}</div>}
              </div></div>
            </div>
          ))}
          <form className="tk-ask rv" onSubmit={ask}>
            <Cloud />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask the cloud anything else" maxLength={400} aria-label="Ask a question" />
            <button disabled={busy || !q.trim()} aria-label="Send">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
