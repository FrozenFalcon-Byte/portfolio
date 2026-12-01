import React, { useEffect, useRef, useState } from 'react';
import Systems from '../components/Systems';
import Skills from '../components/Skills';
import Ask from '../components/Ask';
import { Link, useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced, scoped } from '../lib/motion';
import { ABOUT, FAQ, HERO, MARQUEE, RECORDS } from '../content/site';
import { PROJECTS } from '../content/projects';
import { Arrow, Button, Check, CharScrub, CurvedMarquee, Display } from '../ds';
import Glyph from '../components/Glyph';
import { ProjectSelector } from '../components/Reel';
import StackShelf from '../components/StackShelf';

/* ------------------------------------------------------------------
   Hero, on two26's timeline. Nothing is on the page until the loader's
   wipe fires `site:reveal`; then, at three-quarter speed:
   - the headline lines rise out of their masks on back.out(1.4);
   - the pills pop from 40% size, spread across the lines' time;
   - the two loop lines at the edges draw on as their strokes thicken;
   - Ajinkya walks up into frame and keeps walking on the spot, sign up.
   The walk quickens with the scroll. Pointing at him gets a hello.
   ------------------------------------------------------------------ */
const LOOP_L = 'M-40 60 C 140 10, 250 170, 150 260 C 60 340, -20 230, 60 180 C 160 120, 300 270, 220 400 C 180 470, 80 500, -40 470';
const LOOP_R = 'M380 30 C 200 50, 130 200, 220 270 C 300 330, 370 230, 300 190 C 210 140, 80 300, 160 410 C 210 470, 300 500, 380 470';

const Hero = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const lines = el.querySelectorAll('.hero-title .ds-line > span');
    const pills = el.querySelectorAll('.hero-pill');
    const loops = el.querySelectorAll('.hero-loop path');
    const meta = el.querySelectorAll('.hero-meta > *, .hero-tag > span');
    if (reduced()) return undefined;

    gsap.set(lines, { yPercent: 115, opacity: 0 });
    gsap.set(pills, { scale: 0.4, opacity: 0, y: 20 });
    // dashes in the path's real length: with pathLength="1" the offset
    // only had the values 1 and 0, so the loops jumped in instead of drawing
    loops.forEach((l) => { const len = l.getTotalLength(); gsap.set(l, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, strokeWidth: 0 }); });
    gsap.set(meta, { yPercent: 100, opacity: 0 });

    const linesTime = 0.85 + 0.12 * (lines.length - 1);
    const tl = gsap.timeline({ paused: true }).timeScale(0.75);
    tl.to(lines, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.12, ease: 'back.out(1.4)' }, 0);
    pills.forEach((p, i) => {
      tl.to(p, { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'back.out(2.5)' }, 0.25 + (i / pills.length) * linesTime)
        .fromTo(p.querySelector('span'), { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'back.out(1.6)' }, 0.33 + (i / pills.length) * linesTime);
    });
    loops.forEach((l, i) => {
      tl.to(l, { strokeDashoffset: 0, strokeWidth: 28, duration: 1.6, ease: 'power2.inOut' }, linesTime * 0.4 + i * 0.15);
    });
    tl.to(meta, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'back.out(1.6)' }, linesTime);

    // First visit: wait for the loader. Coming back from another page:
    // wait for the curtain to start lifting.
    const play = () => tl.play();
    const ev = document.documentElement.classList.contains('is-revealed') ? 'page:reveal' : 'site:reveal';
    const cu = document.querySelector('.cu');
    if (ev === 'page:reveal' && !(cu && getComputedStyle(cu).visibility === 'visible')) play();
    else window.addEventListener(ev, play, { once: true });

    // The headline eases away under the marquee as you leave the hero.
    const st = gsap.to(el.querySelector('.hero-title'), { yPercent: -18, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    return () => { tl.kill(); st.scrollTrigger?.kill(); window.removeEventListener(ev, play); };
  }, []);


  return (
    <section ref={ref} className="hero" aria-label="Introduction">
      <svg className="hero-loop hero-loop--l" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_L} /></svg>
      <svg className="hero-loop hero-loop--r" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_R} /></svg>

      <h1 className="ds-display ds-display--xl hero-title" aria-label={HERO.lines.join(' ')}>
        {HERO.lines.map((l, i) => <span className="ds-line" key={l} aria-hidden="true"><span>{i === 1 ? <em>{l}</em> : l}</span></span>)}
      </h1>
      <p className="hero-tag"><span>{HERO.tagline}</span></p>
      {HERO.pills.map((p) => (
        <span key={p.text} className={`ds-pill ds-pill--${p.tone} ds-pill--lg hero-pill`} style={{ left: p.x, top: p.y, '--tilt': `${p.tilt}deg` }}>
          <span>{p.text}</span>
        </span>
      ))}

      <div className="hero-meta">
        <span>AI/ML intern at Emerson</span>
        <span>B.Tech AI &amp; ML, class of ’27</span>
      </div>
    </section>
  );
};

/* ---------- About: pinned, read letter by letter ---------- */
const About = () => (
  <section className="about" aria-label={ABOUT.label}>
    <span className="ds-label sec-cap">{ABOUT.label}</span>
    <CharScrub text={ABOUT.text} pills={ABOUT.pills} className="about-text" />
  </section>
);

/* ---------- Selected work: v1's reel, kept ---------- */
const KEEP = [
  { to: '/work', t: `All ${PROJECTS.length} projects`, d: 'Every build, with the case behind it.' },
  { to: '/lab', t: 'The workshop', d: 'Each build drawn as the layers it is made of.' },
  { to: '/story', t: 'The whole reel', d: 'The same story, told panel by panel.' },
];
const Selected = () => (
  <section className="sel" aria-labelledby="sel-h">
    <div className="sec-head">
      <span className="ds-label sec-cap">Selected work · 3 of {PROJECTS.length}</span>
      <Display id="sel-h" size="l" duo lines={['Things I’ve', 'built']} />
    </div>
    <ProjectSelector limit={3} />
    <div className="keep">
      <Display size="m" lines={['I could keep going,', 'there’s a page for that']} duo />
      <ul className="keep-links">
        {KEEP.map((k, i) => (
          <li key={k.to}>
            <Link to={k.to}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <div><b>{k.t}</b><span>{k.d}</span></div>
              <Arrow size={28} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ---------- Records: a pinned pile of paper ----------
   After two26's testimonials. A violet panel pins, and the records
   lie on it as a loose pile of cream cards, each knocked a few degrees
   off square. Scrolling lifts the top card up and off the panel, and
   the one beneath straightens as it comes to the top. The dashes on
   the right show where you are; click one to go there. */
const Records = () => {
  const ref = useRef(null);
  const st = useRef(null);
  const [top, setTop] = useState(0);
  const n = RECORDS.length;
  const TILT = [-1, 4.5, -3.5, 2.5, -5];

  useEffect(() => {
    const el = ref.current;
    const cards = Array.from(el.querySelectorAll('.rc-card'));
    const place = (p) => {
      const lift = window.innerHeight * 1.1;
      cards.forEach((c, i) => {
        const d = i - p; // 0 on top, >0 underneath, <0 lifted away
        let tf;
        if (d >= 0) {
          const k = Math.min(d, 1);
          const s = 1 - Math.min(d, 3) * 0.025;
          tf = `translate3d(0, ${(Math.min(d, 3) * 10).toFixed(1)}px, 0) rotate(${(TILT[i % TILT.length] * k).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        } else {
          const k = -d;
          tf = `translate3d(${(k * 40).toFixed(1)}px, ${(-k * lift).toFixed(1)}px, 0) rotate(${(-k * 9).toFixed(2)}deg)`;
        }
        c.style.transform = tf;
        c.style.zIndex = String(100 - i);
        c.style.visibility = d < -1.05 || d > 3.5 ? 'hidden' : 'visible';
      });
      setTop(Math.max(0, Math.min(n - 1, Math.round(p))));
    };
    place(0);
    if (reduced()) return undefined;

    const trig = ScrollTrigger.create({
      trigger: el, start: 'top top', end: `+=${(n - 1) * 100 + 40}%`, pin: el.querySelector('.rc-pin'), scrub: 0.6,
      onUpdate: (s) => place(Math.min(n - 1, s.progress * (n - 1) * 1.08)),
    });
    st.current = trig;

    // the panel opens out as it arrives
    const panel = gsap.fromTo(el.querySelector('.rc-panel'), { scale: 0.92, borderRadius: 80 }, {
      scale: 1, borderRadius: 32, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true },
    });
    return () => { trig.kill(); panel.scrollTrigger?.kill(); panel.kill(); };
  }, [n]);

  const go = (k) => {
    const t = st.current;
    if (!t) return;
    const y = t.start + (t.end - t.start) * (k / ((n - 1) * 1.08)) + 2;
    window.lenis ? window.lenis.scrollTo(y, { duration: 1.1 }) : window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="rc" aria-labelledby="rec-h">
      <div className="rc-pin">
        <div className="rc-panel">
          <div className="rc-head">
            <h2 id="rec-h" className="rc-h">Apparently, they trust me</h2>
          </div>
          <div className="rc-pile" role="list" aria-live="polite">
            {RECORDS.map((r, i) => (
              <article key={r.org} role="listitem" className="rc-card" aria-hidden={i !== top}>
                <h3 className="rc-quote">{r.head}</h3>
                <div className="rc-foot">
                  <div className="rc-who">
                    <span className={`rc-mark rc-mark--${r.tone}`} aria-hidden="true">{r.mark}</span>
                    <b>{r.org}</b>
                    <span>{r.role}</span>
                  </div>
                  <p className="rc-body">{r.body}</p>
                </div>
              </article>
            ))}
          </div>
          <nav className="rc-dash" aria-label="Records">
            {RECORDS.map((r, i) => (
              <button key={r.org} type="button" className={i === top ? 'is-on' : ''} onClick={() => go(i)} aria-label={`${r.org}`} aria-current={i === top} data-cursor={r.org} />
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
};

/* ---------- FAQ: a chat ----------
   two26's FAQ reads like a conversation. Every question is a full-width
   pill; ask one and it shrinks to a sent bubble, and my answer pops out
   of the bottom corner with my face on it. The first one is open. */
const Faq = () => {
  const [open, setOpen] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (reduced() || open < 0) return;
    const item = ref.current.querySelectorAll('.faq-item')[open];
    const bubble = item?.querySelector('.faq-a');
    if (!bubble) return;
    gsap.fromTo(bubble, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' });
    gsap.fromTo(bubble.querySelector('p'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.25, ease: 'power2.out' });
    gsap.fromTo(item.querySelector('.faq-av'), { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.6, delay: 0.1, ease: 'back.out(2.5)' });
  }, [open]);
  return (
    <section className="faq" aria-labelledby="faq-h">
      <div className="faq-side">
        <Display id="faq-h" size="l" duo lines={['Things you', 'might ask']} />
      </div>
      <div ref={ref} className="faq-chat">
        {FAQ.map((f, i) => (
          <div key={f.q} className={`faq-item ${open === i ? 'is-open' : ''}`}>
            <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{f.q}</span><i aria-hidden="true" />
            </button>
            {open === i && (
              <div className="faq-row" role="region">
                <div className="faq-a"><p>{f.a}</p></div>
                <span className="faq-av" aria-hidden="true"><Glyph kind="face" /></span>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

const Home = () => {
  return (
  <>
    <Hero />
    <CurvedMarquee items={MARQUEE} className="home-cm" intro="reveal" />
    <About />
    <Systems />
    <Selected />
    <Skills />
    <StackShelf />
    <Records />
    <Faq />
    <Ask />
  </>
  );
};

export default Home;
