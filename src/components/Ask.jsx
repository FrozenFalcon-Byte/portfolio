import React, { useEffect, useRef, useState } from 'react';
import { ASK } from '../content/more';
import { Arrow, Display } from '../ds';
import { gsap, reduced } from '../lib/motion';
import { getPrefs } from '../lib/prefs';

/* ------------------------------------------------------------------
   Ask (v1's assistant), on a violet slab.

   Questions go to /api/ask, which retrieves passages from this site,
   streams an answer grounded in them, and sends the passages with
   their match scores first. The scores are drawn as bars under the
   answer: the part of a RAG system a visitor normally never sees.
   ------------------------------------------------------------------ */
const Sources = ({ list }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!list.length || reduced()) return undefined;
    const t = gsap.fromTo(ref.current.querySelectorAll('i'), { scaleX: 0 }, { scaleX: (k, el) => Number(el.dataset.s) || 0.05, duration: 0.8, stagger: 0.07, ease: 'power3.out' });
    return () => t.kill();
  }, [list]);
  if (!list.length) return null;
  return (
    <ol ref={ref} className="ak-src" aria-label="Passages used">
      {list.map((s) => (
        <li key={s.n}>
          <span className="ak-src-n">{s.n}</span>
          <span className="ak-src-t">{s.title}{s.section ? <small> · {s.section}</small> : null}</span>
          <span className="ak-bar"><i data-s={Math.max(0.05, Math.min(1, s.score))} style={reduced() ? { transform: `scaleX(${s.score})` } : undefined} /></span>
          <span className="ak-score">{s.score.toFixed(2)}</span>
        </li>
      ))}
    </ol>
  );
};

const Ask = () => {
  const [thread, setThread] = useState([]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread]);

  const ask = async (question) => {
    const q = question.trim();
    if (!q || busy) return;
    const history = thread.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content }));
    setThread((t) => [...t, { role: 'user', content: q }, { role: 'assistant', content: '', sources: [] }]);
    setValue('');
    setBusy(true);
    const patch = (fn) => setThread((t) => { const next = t.slice(); next[next.length - 1] = fn(next[next.length - 1]); return next; });
    try {
      const { answer, sources } = getPrefs();
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, history, style: { answer, sources } }),
      });
      if (!res.ok || !res.body) {
        const detail = await res.json().catch(() => ({}));
        throw new Error(detail.error || `Request failed (${res.status}).`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';
        for (const frame of frames) {
          const line = frame.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === 'delta') patch((m) => ({ ...m, content: m.content + ev.text }));
          else if (ev.type === 'sources') patch((m) => ({ ...m, sources: ev.sources }));
          else if (ev.type === 'error') patch((m) => ({ ...m, error: ev.error }));
        }
      }
    } catch (err) {
      patch((m) => ({ ...m, error: err.message }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ak" aria-labelledby="ak-h">
      <div className="ak-slab on-dark">
        <div className="ak-side">
          <span className="ds-label sec-cap sec-cap--paper">Or just ask</span>
          <Display id="ak-h" size="m" tone="paper" lines={['Ask my', 'assistant']} />
          <p className="ak-intro">{ASK.intro}</p>
          <ol className="ak-how">
            {ASK.how.map((h, i) => <li key={h.k}><span>{String(i + 1).padStart(2, '0')}</span><b>{h.k}</b>{h.v}</li>)}
          </ol>
        </div>

        <div className="ak-chat">
          <div ref={logRef} className="ak-log" aria-live="polite">
            {!thread.length && (
              <div className="ak-empty">
                <p>Try one of these, or type your own.</p>
                <div className="ak-sugg">
                  {ASK.suggested.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}
                </div>
              </div>
            )}
            {thread.map((m, i) => (
              <div key={i} className={`ak-msg ak-msg--${m.role}`}>
                {m.role === 'assistant' ? (
                  <>
                    {m.content ? <p>{m.content}</p> : !m.error && <p className="ak-dots" aria-label="Thinking"><i /><i /><i /></p>}
                    {m.error && <p className="ak-err">{m.error}</p>}
                    <Sources list={m.sources || []} />
                  </>
                ) : <p>{m.content}</p>}
              </div>
            ))}
          </div>
          <form className="ak-form" onSubmit={(e) => { e.preventDefault(); ask(value); }}>
            <label className="sr-only" htmlFor="ak-in">Your question</label>
            <input id="ak-in" value={value} onChange={(e) => setValue(e.target.value)} maxLength={400} placeholder="Ask about the work, the stack, the paper…" autoComplete="off" />
            <button type="submit" disabled={busy || !value.trim()} aria-label="Send"><Arrow size={20} /></button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Ask;
