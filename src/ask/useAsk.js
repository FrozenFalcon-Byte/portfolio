import { useCallback, useEffect, useRef, useState } from 'react';
import { reduced } from '../lib/motion';
import { fromApi, plain } from './sources';

export const MAX = 400;                 // the endpoint cuts a question here
const TURNS = 6, EACH = 1200, BODY = 7000; // it keeps six messages, 1200 characters each, and refuses bodies over 8000
const QUIET = 30000;                    // give up when nothing arrives for this long

const OPEN = new Set(['finding', 'writing']);
const SAY = {
  offline: 'You’re offline. Reconnect and try again.',
  reach: 'The assistant can’t be reached right now.',
  down: 'The assistant is unavailable right now.',
  cut: 'The answer was cut short.',
};

/* Conversation with POST /api/ask. A turn is
   { id, q, a, src, status: finding | writing | done | stopped | error, note } */
export function useAsk({ onSay }) {
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const log = useRef([]);               // what has been said so far, ready answers the visitor opened included
  const now = useRef(null);
  const count = useRef(0);

  useEffect(() => {
    // a hot reload in development tears the running request down but keeps the state, so tidy up what it left
    setBusy(false);
    setTurns((ts) => (ts.some((t) => OPEN.has(t.status)) ? ts.map((t) => (OPEN.has(t.status) ? { ...t, status: 'stopped', note: 'Stopped' } : t)) : ts));
    return () => { const n = now.current; now.current = null; if (n) { clearTimeout(n.quiet); cancelAnimationFrame(n.raf); n.stop.abort(); } };
  }, []);

  const read = useCallback((id, q, a) => {
    log.current = [...log.current.filter((m) => m.id !== id), { id, q, a: plain(a) }];
  }, []);

  const run = useCallback(async (id, question) => {
    const job = { stop: new AbortController(), raf: 0, why: '' };
    now.current = job;
    const live = () => now.current === job;
    const put = (part) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...part } : t)));
    setBusy(true); onSay('Looking through the site');

    // text arrives in lumps; it is let out evenly
    let got = '', out = 0, src = [], ended = false, release;
    const allOut = new Promise((r) => { release = r; });
    const drip = () => {
      if (!live()) return;
      const left = got.length - out;
      if (left > 0) {
        out = reduced() ? got.length : Math.min(got.length, out + Math.max(2, Math.ceil(left / 22)));
        put({ a: got.slice(0, out), status: 'writing' });
      } else if (ended) { release(); return; }
      job.raf = requestAnimationFrame(drip);
    };
    const finish = (status, note = '') => {
      if (!live()) return;
      cancelAnimationFrame(job.raf); clearTimeout(job.quiet); now.current = null;
      put({ a: got.slice(0, status === 'stopped' ? out : got.length), src, status, note });
      setBusy(false);
      if (status === 'done') { read(id, question, got); onSay(plain(got)); } else onSay(note);
    };
    job.cancel = () => { job.why = 'stopped'; finish('stopped', 'Stopped'); job.stop.abort(); };
    const beat = () => { clearTimeout(job.quiet); job.quiet = setTimeout(() => job.stop.abort(), QUIET); };

    let msgs = log.current.filter((m) => m.id !== id).flatMap((m) => [{ role: 'user', content: m.q }, { role: 'assistant', content: m.a.slice(0, EACH) }]).slice(-TURNS);
    while (msgs.length && new Blob([JSON.stringify(msgs)]).size > BODY) msgs = msgs.slice(2);

    try {
      beat();
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, history: msgs }), signal: job.stop.signal });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        // a server fault carries notes for whoever runs the site, so visitors get a plain line
        finish('error', res.status < 500 && j.error ? j.error : SAY.down);
        return;
      }
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '', fault = '', closed = false;
      const take = (frame) => {
        const data = frame.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('');
        if (!data) return;
        let m; try { m = JSON.parse(data); } catch { return; }
        if (m.type === 'sources') { src = fromApi(m.sources); if (live()) put({ src }); }
        if (m.type === 'delta' && m.text) { got += m.text; if (!job.raf) job.raf = requestAnimationFrame(drip); }
        if (m.type === 'error') fault = m.error || SAY.cut;
        if (m.type === 'done') closed = true;
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (!live()) return;
        beat();
        buf += done ? dec.decode() : dec.decode(value, { stream: true });
        const frames = buf.split('\n\n'); buf = done ? '' : frames.pop();
        frames.forEach(take);
        if (done) break;
      }
      clearTimeout(job.quiet); ended = true;
      if (got) await allOut;
      if (fault || !closed || !got) finish('error', fault || SAY.cut); else finish('done');
    } catch {
      if (live()) finish('error', navigator.onLine === false ? SAY.offline : got ? SAY.cut : SAY.reach);
    }
  }, [onSay, read]);

  const ask = useCallback((question) => {
    if (now.current) return null;
    const id = `ask-${++count.current}`;
    setTurns((ts) => [...ts, { id, q: question, a: '', src: [], status: 'finding', note: '' }]);
    run(id, question);
    return id;
  }, [run]);
  const again = useCallback((t) => {
    if (now.current) return;
    setTurns((ts) => ts.map((x) => (x.id === t.id ? { ...x, a: '', src: [], status: 'finding', note: '' } : x)));
    run(t.id, t.q);
  }, [run]);
  const stop = useCallback(() => now.current?.cancel(), []);
  return { turns, busy, ask, again, stop, read };
}
