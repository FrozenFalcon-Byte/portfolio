import React, { useEffect, useRef, useState } from 'react';
import { ASK } from '../content/more';
import { Arrow, Display, SignMark } from '../ds';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { getPrefs } from '../lib/prefs';

/* ------------------------------------------------------------------
   Ask: a chat window, built in front of you by four agents.

   The assistant itself: questions go to /api/ask, which retrieves
   passages from this site, streams an answer grounded in them, and
   sends the passages with their match scores first. The scores are
   drawn as bars under each answer.

   The entrance: once the window comes on screen, four agent cursors,
   each with its name on a tag, put it together by themselves (it plays
   once, in about seven seconds, whatever the scroll does). The Planner traces the outline like a blueprint, the
   Builder drags the window out like a selection box, the Writer sets
   the title bar and types the greeting, and the Tester drops in the
   quick replies and clicks into the composer. Then they leave.
   ------------------------------------------------------------------ */
const GREETING = 'Hi! I answer questions about Ajinkya from what is on this site, and I show you the passages I used. What would you like to know?';
const AGENTS = [
  { k: 'plan', name: 'Planner', tone: 'violet' },
  { k: 'build', name: 'Builder', tone: 'lime' },
  { k: 'write', name: 'Writer', tone: 'cyan' },
  { k: 'test', name: 'Tester', tone: 'pink' },
];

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
          <span className="ak-meter"><i data-s={Math.max(0.05, Math.min(1, s.score))} style={reduced() ? { transform: `scaleX(${s.score})` } : undefined} /></span>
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
  const ref = useRef(null);
  const bodyRef = useRef(null);

  /* ---------- the agents build the window ---------- */
  useEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    const ctx = gsap.context(() => {
      const cur = (k) => el.querySelector(`.ak-agent--${k}`);
      const go = (tl, k, x, y, d, pos) => tl.to(cur(k), { left: `${x}%`, top: `${y}%`, duration: d, ease: 'power2.inOut' }, pos);
      const frame = el.querySelector('.ak-blueprint rect');
      const len = frame.getTotalLength();
      const greet = el.querySelector('.ak-greet-text');

      gsap.set(el.querySelectorAll('.ak-agent'), { left: '50%', top: '120%', opacity: 0 });
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        // not tied to the scroll: once the window is on screen the agents
        // build it by themselves, at their own pace, one time only
        paused: true,
        scrollTrigger: { trigger: el.querySelector('.ak-stage'), start: 'top 70%', once: true, onEnter: () => tl.timeScale(0.7).play() },
      });

      // the agents arrive
      tl.to(el.querySelectorAll('.ak-agent'), { opacity: 1, duration: 0.2, stagger: 0.05 }, 0);
      go(tl, 'plan', 0, 0, 0.5, 0);
      go(tl, 'build', -6, -8, 0.5, 0.05);
      go(tl, 'write', 30, -14, 0.5, 0.1);
      go(tl, 'test', 104, 40, 0.5, 0.15);

      // Planner traces the outline, corner to corner
      tl.fromTo(frame, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: 'none' }, 0.5);
      go(tl, 'plan', 100, 0, 0.3, 0.5); go(tl, 'plan', 100, 100, 0.3, 0.8); go(tl, 'plan', 0, 100, 0.3, 1.1); go(tl, 'plan', 0, 0, 0.3, 1.4);

      // Builder drags the window out like a selection box
      go(tl, 'build', 0, 0, 0.2, 1.0);
      tl.fromTo('.ak-win', { clipPath: 'inset(0% 100% 100% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 0.9, ease: 'power1.inOut' }, 1.2);
      go(tl, 'build', 100, 100, 0.9, 1.2);
      tl.to('.ak-blueprint', { opacity: 0, duration: 0.3 }, 2.0);

      // Writer sets the title bar, then types the greeting
      go(tl, 'write', 12, 7, 0.4, 1.5);
      tl.fromTo('.ak-bar-top > *', { y: -20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.4, ease: 'back.out(2)' }, 1.7);
      go(tl, 'write', 14, 26, 0.3, 2.05);
      tl.fromTo('.ak-greet', { scale: 0.6, opacity: 0, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, 2.25);
      tl.fromTo(greet, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'none' }, 2.4);
      go(tl, 'write', 70, 30, 0.9, 2.4);

      // Tester drops in the quick replies and clicks into the composer
      el.querySelectorAll('.ak-sugg button').forEach((b, i) => {
        go(tl, 'test', 18 + i * 18, 62, 0.25, 2.6 + i * 0.22);
        tl.fromTo(b, { y: 30, scale: 0.5, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2.5)' }, 2.75 + i * 0.22);
      });
      tl.fromTo('.ak-compose', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' }, 3.5);
      go(tl, 'test', 40, 92, 0.35, 3.55);
      tl.fromTo('.ak-agent--test .ak-ping', { scale: 0, opacity: 1 }, { scale: 2.4, opacity: 0, duration: 0.4 }, 3.9);
      tl.fromTo('.ak-foot > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, 3.9);

      // and they leave
      tl.to(el.querySelectorAll('.ak-agent'), { top: '-30%', opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.in' }, 4.3);
    }, el);
    return () => ctx.revert();
  }, []);

  // the window grows with the conversation (no scrolling inside it), so
  // the scroll animations below it are re-measured as it does
  useEffect(() => {
    const win = ref.current.querySelector('.ak-win');
    let t;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); });
    ro.observe(win);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, []);

  // a new question brings its answer into view on the page
  useEffect(() => {
    const last = bodyRef.current?.lastElementChild;
    if (!thread.length || !last || thread[thread.length - 1].content) return;
    const r = last.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 160) window.lenis?.scrollTo(last, { offset: -window.innerHeight * 0.35 });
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
    <section ref={ref} className="ak" aria-labelledby="ak-h">
      <div className="sec-head sec-head--c">
        <span className="ds-label sec-cap">Or just ask</span>
        <Display id="ak-h" size="l" duo lines={['Ask me', 'anything']} />
      </div>

      <div className="ak-stage">
        <svg className="ak-blueprint" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1000 640">
          <rect x="2" y="2" width="996" height="636" rx="28" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="ak-win">
          <header className="ak-bar-top">
            <span className="ak-lights" aria-hidden="true"><i /><i /><i /></span>
            <span className="ak-who">
              <span className="ak-ava" aria-hidden="true"><SignMark /></span>
              <b>Ask Ajinkya</b>
            </span>
            {thread.length > 0
              ? <button type="button" className="ak-reset" onClick={() => setThread([])} disabled={busy}>New chat</button>
              : <span className="ak-tag">RAG · cited</span>}
          </header>

          <div ref={bodyRef} className="ak-body" aria-live="polite">
            <div className="ak-msg ak-msg--bot ak-greet"><p className="ak-greet-text">{GREETING}</p></div>
            {!thread.length && (
              <div className="ak-sugg">
                {ASK.suggested.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}
              </div>
            )}
            {thread.map((m, i) => (
              <div key={i} className={`ak-msg ak-msg--${m.role === 'user' ? 'me' : 'bot'}`}>
                {m.content ? <p>{m.content}</p> : !m.error && m.role !== 'user' && <p className="ak-dots" aria-label="Thinking"><i /><i /><i /></p>}
                {m.error && <p className="ak-err">{m.error}</p>}
                {m.role !== 'user' && <Sources list={m.sources || []} />}
              </div>
            ))}
          </div>

          <form className="ak-compose" onSubmit={(e) => { e.preventDefault(); ask(value); }}>
            <label className="sr-only" htmlFor="ak-in">Your question</label>
            <input id="ak-in" value={value} onChange={(e) => setValue(e.target.value)} maxLength={400} placeholder="Ask about the work, the stack, the paper…" autoComplete="off" />
            <button type="submit" disabled={busy || !value.trim()} aria-label="Send"><Arrow size={20} /></button>
          </form>
          <ol className="ak-foot" aria-label="How it answers">
            {ASK.how.map((h) => <li key={h.k} title={h.v}><b>{h.k}</b></li>)}
          </ol>
        </div>

        {AGENTS.map((a) => (
          <span key={a.k} className={`ak-agent ak-agent--${a.k} ak-agent--${a.tone}`} aria-hidden="true">
            <svg viewBox="0 0 28 34" width="26" height="32"><path d="M3 2 L 3 27 L 9.5 21 L 14 31.5 L 18.5 29.5 L 14 19.5 L 23 19.5 Z" /></svg>
            <span className="ak-ping" />
            <b>{a.name}</b>
          </span>
        ))}
      </div>
    </section>
  );
};

export default Ask;
