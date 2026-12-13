import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Sky from './Sky';

/* "Let's talk": a full-screen sheet in yellow, opened from anywhere by
   window.dispatchEvent(new CustomEvent('contact:open', { detail: { x, y } })).
   It grows out of the click like the stamp sheets, and every way to reach
   me is a card on it. */
const EMAIL = 'frozenfalcon8494@gmail.com';
const YELLOW = ['#ffd400', '#ffe45c', '#fff3a8'];

export const openContact = (e) => {
  e?.preventDefault?.();
  const r = e?.currentTarget?.getBoundingClientRect?.();
  const x = e?.clientX || (r ? r.left + r.width / 2 : innerWidth - 80);
  const y = e?.clientY || (r ? r.top + r.height / 2 : 40);
  window.dispatchEvent(new CustomEvent('contact:open', { detail: { x, y } }));
};

function Sheet({ from, onClose }) {
  const [shut, setShut] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(new Date());
  const close = () => { setShut(true); setTimeout(onClose, 520); };
  useEffect(() => {
    window.lenis?.stop();
    const k = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', k);
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => { removeEventListener('keydown', k); clearInterval(t); window.lenis?.start(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };
  const pune = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const hour = Number(now.toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false }));
  const awake = hour >= 8 && hour < 24;
  return createPortal(
    <div data-lenis-prevent className={`ct${shut ? ' shut' : ''}`} style={{ '--ox': `${from.x}px`, '--oy': `${from.y}px` }} role="dialog" aria-modal="true" aria-label="Let’s talk">
      <Sky className="ct-sky" fade="none" palette={YELLOW} seed={9} level={0.9} />
      <button className="ss-x ct-x" onClick={close} aria-label="Close">Close <i aria-hidden="true">×</i></button>
      <div className="ct-in wrap">
        <div className="ct-head">
          <span className="label">Contact · {awake ? 'Awake in Pune' : 'Asleep in Pune'} · {pune}</span>
          <h2 className="ct-title">Let’s talk<span aria-hidden="true">.</span></h2>
          <p className="ct-lead">Open to AI/ML engineering roles for 2027, internships and agent problems that need building. Email is the fastest way to reach me.</p>
        </div>
        <div className="ct-grid">
          <div className="ct-card ct-card--big" style={{ '--d': '120ms' }}>
            <span className="label">01 · Email</span>
            <b className="ct-mail">{EMAIL}</b>
            <div className="ct-acts">
              <a className="pill" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}`}>Write an email ↗</a>
              <button type="button" className="pill pill--light" onClick={copy}>{copied ? 'Copied ✓' : 'Copy address'}</button>
            </div>
          </div>
          <a className="ct-card ct-link" style={{ '--d': '180ms' }} href="https://www.linkedin.com/in/ajinkyachavan4829/" target="_blank" rel="noreferrer">
            <span className="label">02 · LinkedIn</span><b>Connect</b><span className="ct-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="ct-card ct-link" style={{ '--d': '240ms' }} href="https://github.com/FrozenFalcon-Byte" target="_blank" rel="noreferrer">
            <span className="label">03 · GitHub</span><b>Read the code</b><span className="ct-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="ct-card ct-link" style={{ '--d': '300ms' }} href="/resume.pdf" download="Ajinkya-Chavan-Resume.pdf">
            <span className="label">04 · Résumé</span><b>Download the PDF</b><span className="ct-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Contact() {
  const [from, setFrom] = useState(null);
  useEffect(() => {
    const on = (e) => setFrom(e.detail || { x: innerWidth / 2, y: innerHeight / 2 });
    addEventListener('contact:open', on);
    return () => removeEventListener('contact:open', on);
  }, []);
  return from ? <Sheet from={from} onClose={() => setFrom(null)} /> : null;
}
