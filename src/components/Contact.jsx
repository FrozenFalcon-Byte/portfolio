import { useEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../lib/motion';
import { lockScroll } from '../lib/scroll';
import { CONTACT, PERSON, SOCIALS } from '../content/site';
import { Arrow } from './Btn';

export const openContact = () => window.dispatchEvent(new Event('contact'));

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);
  const tl = useRef(null);

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener('contact', on);
    return () => window.removeEventListener('contact', on);
  }, []);

  // a native dialog brings focus trapping, Escape and return focus with it
  useEffect(() => {
    if (!open) return undefined;
    const d = ref.current, free = lockScroll('contact'), q = gsap.utils.selector(d);
    d.showModal();
    tl.current = gsap.timeline({ paused: reduced() })
      .fromTo(q('.ct-shade'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 0)
      .fromTo(q('.ct-part'), { yPercent: 0, y: window.innerHeight }, { y: 0, duration: 0.95, stagger: 0.07, ease: 'loop' }, 0)
      .fromTo(q('.ct-rise'), { yPercent: 115 }, { yPercent: 0, duration: 0.7, stagger: 0.05 }, 0.6);
    if (reduced()) tl.current.progress(1);
    return () => { free(); tl.current?.kill(); };
  }, [open]);

  const close = () => {
    if (!open) return;
    const end = () => { ref.current?.close(); setOpen(false); };
    if (reduced()) { end(); return; }
    tl.current.eventCallback('onReverseComplete', end);
    tl.current.timeScale(1.7).reverse();
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(PERSON.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the address is on screen */ }
  };
  if (!open) return null;
  return (
    <dialog ref={ref} className="ct" aria-label={CONTACT.title} onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="ct-shade" onClick={close} />
      <div className="ct-card">
        <div className="ct-part ct-main">
          <h2 className="h1 clip"><span className="ct-rise">{CONTACT.title}</span></h2>
          <div>
            <p className="ct-mail clip"><a className="ct-rise" href={`mailto:${PERSON.email}`}>{PERSON.email}</a></p>
            <button type="button" className="ct-copy" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy address'}</button>
          </div>
        </div>
        <div className="ct-part ct-side">
          <p>{CONTACT.lead}</p>
          <ul className="sq-list">
            {SOCIALS.map((s) => <li key={s.label}><a href={s.href} {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : { download: 'Ajinkya-Chavan-Resume.pdf' })}>{s.label}<Arrow down={!s.href.startsWith('http')} /></a></li>)}
          </ul>
        </div>
        <a className="ct-part ct-bar" href={`mailto:${PERSON.email}`}>Write an email<Arrow /></a>
        <button type="button" className="ct-x" onClick={close} aria-label="Close"><svg viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.5"><path d="M1 1l8 8M9 1 1 9" /></svg></button>
      </div>
    </dialog>
  );
}
