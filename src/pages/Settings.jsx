import React, { useLayoutEffect, useRef, useState } from 'react';
import { SETTINGS } from '../content/more';
import { Button, Display, DrawPath, Pill, Copy, Check } from '../ds';
import { setPrefs, resetPrefs, usePrefs } from '../lib/prefs';

/* ------------------------------------------------------------------
   /settings (v1's, in v2's paint).

   Everything here is live: a choice is cleaned by the same schema the
   API validates against, saved on this device, and the parts of the
   site that care (motion, Lenis, the loader, the cursor, the
   assistant) pick it up without a reload. The log on the right says
   what each change actually did. A setup can travel as a short code
   the server signs, so a typo or a forged code is refused rather than
   half applied.
   ------------------------------------------------------------------ */

/* A row of choices with a violet thumb that slides to the one picked. */
const Seg = ({ s, value, onPick }) => {
  const track = useRef(null);
  const thumb = useRef(null);
  useLayoutEffect(() => {
    const place = () => {
      const on = track.current?.querySelector('[aria-checked="true"]');
      if (!on || !thumb.current) return;
      thumb.current.style.width = `${on.offsetWidth}px`;
      thumb.current.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(track.current);
    return () => ro.disconnect();
  }, [value]);
  return (
    <div ref={track} className="se-seg" role="radiogroup" aria-label={s.label}>
      <span ref={thumb} className="se-thumb" aria-hidden="true" />
      {Object.entries(s.options).map(([v, label]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onPick(v)}>{label}</button>
      ))}
    </div>
  );
};

const Settings = () => {
  const prefs = usePrefs();
  const [log, setLog] = useState([]);
  const [code, setCode] = useState('');
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const pick = (s, v) => {
    if (prefs[s.k] === v) return;
    setPrefs({ [s.k]: v });
    setCode('');
    setLog((l) => [{ k: s.label, v: s.options[v], d: s.effect[v], t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...l].slice(0, 8));
  };

  const makeCode = async () => {
    setMsg(null);
    try {
      const res = await fetch('/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefs }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not make a code.');
      setCode(body.code);
    } catch (e) { setMsg({ tone: 'bad', t: e.message }); }
  };

  const useCode = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await fetch(`/api/prefs?code=${encodeURIComponent(paste.trim())}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'That code did not work.');
      setPrefs(body.prefs);
      setPaste('');
      setMsg({ tone: 'ok', t: 'Applied. Everything below is now from that code.' });
      setLog((l) => [{ k: 'Sync code', v: 'applied', d: 'Every setting replaced from the signed code.', t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...l].slice(0, 8));
    } catch (err) { setMsg({ tone: 'bad', t: err.message }); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };

  return (
    <>
      <section className="pg-head se-head">
        <DrawPath className="pg-loop" d="M-20 200 C 160 60, 340 300, 520 180 S 760 40, 900 160 C 1000 250, 1160 260, 1240 150 S 1400 60, 1480 140" viewBox="0 0 1440 340" width={40} start="top 90%" preserve="none" />
        <Display as="h1" size="xl" duo play="reveal" lines={['Make it', 'yours']} />
        <div className="pg-pills">
          <Pill tone="ink" tilt={-4} size="lg" delay={0.4}>Saved on this device</Pill>
          <Pill tone="lime" tilt={5} size="lg" delay={0.5}>No reload</Pill>
        </div>
        <p className="ds-lead pg-intro">How this site moves, scrolls, points and talks. Every switch takes effect the moment you flip it.</p>
      </section>

      <section className="se" aria-label="Settings">
        <div className="se-list">
          {SETTINGS.map((s) => (
            <div key={s.k} className="se-row">
              <div className="se-what">
                <h2>{s.label}</h2>
                <p>{s.help}</p>
              </div>
              <Seg s={s} value={prefs[s.k]} onPick={(v) => pick(s, v)} />
              <p className="se-now">{s.effect[prefs[s.k]]}</p>
            </div>
          ))}
          <div className="se-reset">
            <Button size="sm" onClick={() => { resetPrefs(); setCode(''); setLog((l) => [{ k: 'Everything', v: 'reset', d: 'Back to how the site ships.', t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...l].slice(0, 8)); }}>Reset to defaults</Button>
          </div>
        </div>

        <aside className="se-side">
          <div className="se-card se-card--ink">
            <span className="ds-label">What just happened</span>
            {log.length ? (
              <ol className="se-log">
                {log.map((e, i) => <li key={i}><time>{e.t}</time><b>{e.k} → {e.v}</b><span>{e.d}</span></li>)}
              </ol>
            ) : <p className="se-empty">Flip something and it shows up here, with what it changed.</p>}
          </div>
          <div className="se-card">
            <span className="ds-label">Take it with you</span>
            <p>Turn this setup into a short signed code, then paste it on another device.</p>
            {code ? (
              <button type="button" className="se-code" onClick={copy} aria-label="Copy code">
                <span>{code}</span>{copied ? <Check size={18} /> : <Copy size={18} />}
              </button>
            ) : <Button variant="violet" size="sm" arrow onClick={makeCode}>Make my code</Button>}
            <form className="se-paste" onSubmit={useCode}>
              <label className="sr-only" htmlFor="se-in">Paste a code</label>
              <input id="se-in" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Paste a code" maxLength={64} autoComplete="off" />
              <Button size="sm" type="submit">Apply</Button>
            </form>
            {msg && <p className={`se-msg se-msg--${msg.tone}`}>{msg.t}</p>}
          </div>
        </aside>
      </section>
    </>
  );
};

export default Settings;
