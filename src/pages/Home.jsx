import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced, scoped } from '../lib/motion';
import { ABOUT, FAQ, HERO, MARQUEE, RECORDS } from '../content/site';
import { PROJECTS } from '../content/projects';
import { Button, Check, CharScrub, CurvedMarquee, Display, Pill } from '../ds';
import { Napper } from '../components/Character';
import Walker from '../components/Walker';
import Glyph from '../components/Glyph';
import { ProjectSelector } from '../components/Reel';
import SkillPit from '../components/SkillPit';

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
  const speed = useRef(1);

  useEffect(() => {
    const el = ref.current;
    const lines = el.querySelectorAll('.hero-title .ds-line > span');
    const pills = el.querySelectorAll('.hero-pill');
    const loops = el.querySelectorAll('.hero-loop path');
    const guy = el.querySelector('.hero-guy');
    const meta = el.querySelectorAll('.hero-meta > *, .hero-tag > span');
    if (reduced()) return undefined;

    gsap.set(lines, { yPercent: 115, opacity: 0 });
    gsap.set(pills, { scale: 0.4, opacity: 0, y: 20 });
    gsap.set(loops, { strokeDasharray: '1 1', strokeDashoffset: 1, strokeWidth: 0 });
    gsap.set(guy, { yPercent: 40, opacity: 0 });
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
    tl.to(guy, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.2)' }, 0.35)
      .to(meta, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'back.out(1.6)' }, linesTime);

    const play = () => tl.play();
    if (document.documentElement.classList.contains('is-revealed')) tl.progress(1);
    else window.addEventListener('site:reveal', play, { once: true });

    // Scroll speeds up the walk; it settles back to a stroll.
    let boost = 0;
    const onScroll = (e) => { boost = Math.min(3, Math.abs(e.velocity || 0) * 0.15); };
    const tick = () => { boost *= 0.94; speed.current = 1 + boost; };
    window.lenis?.on('scroll', onScroll);
    gsap.ticker.add(tick);
    // The headline eases away under the marquee as you leave the hero.
    const st = gsap.to(el.querySelector('.hero-title'), { yPercent: -18, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    return () => { tl.kill(); st.scrollTrigger?.kill(); gsap.ticker.remove(tick); window.lenis?.off('scroll', onScroll); window.removeEventListener('site:reveal', play); };
  }, []);


  return (
    <section ref={ref} className="hero" aria-label="Introduction">
      <svg className="hero-loop hero-loop--l" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_L} pathLength="1" /></svg>
      <svg className="hero-loop hero-loop--r" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_R} pathLength="1" /></svg>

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

      {/* The walker under the title, like the reference's hero, drawn by
          us; his board says AI/ML. */}
      <div className="hero-guy hero-walkers" aria-hidden="true">
        <Walker sign={HERO.sign} speedRef={speed} className="hero-w" />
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

/* ---------- Showcase: two26's slider ----------
   A strip of rounded screenshots running on its own at 1.5px a frame.
   Scrolling turns it to follow the scroll and kicks it faster for a
   moment; tiles near the middle sit slightly smaller than at the edges. */
const Showcase = () => {
  const ref = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const track = ref.current.querySelector('.show-track');
    const tiles = Array.from(track.children);
    if (reduced()) return undefined;
    let x = 0;
    let dir = -1;
    let boost = 0;
    const onScroll = (e) => {
      const v = e.velocity || 0;
      if (Math.abs(v) > 0.3) dir = v > 0 ? -1 : 1;
      boost = Math.min(30, boost + Math.abs(v) / 2.2);
    };
    window.lenis?.on('scroll', onScroll);
    const tick = (_t, dt) => {
      const half = track.scrollWidth / 2;
      x += dir * (1.5 + boost) * (dt / 16.67);
      boost *= 0.92;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      const mid = window.innerWidth / 2;
      tiles.forEach((t) => {
        const r = t.getBoundingClientRect();
        const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / mid);
        t.style.setProperty('--s', (0.95 + d * 0.05).toFixed(3));
      });
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); window.lenis?.off('scroll', onScroll); };
  }, []);
  const row = [...PROJECTS, ...PROJECTS];
  return (
    <section ref={ref} className="show" aria-label="Screens from the projects">
      <div className="show-track">
        {row.map((p, i) => (
          <button key={`${p.id}-${i}`} className="show-tile" data-acc={p.acc} onClick={() => navigate(`/work/${p.id}`, { state: { over: true } })} data-cursor={p.title} tabIndex={i >= PROJECTS.length ? -1 : 0} aria-label={`Open ${p.title}`}>
            <img src={p.img} alt="" loading="lazy" decoding="async" />
            <span className="show-name">{p.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

/* ---------- Selected work: v1's reel, kept ---------- */
const Selected = () => (
  <section className="sel" aria-labelledby="sel-h">
    <div className="sec-head">
      <span className="ds-label sec-cap">Selected work · 3 of {PROJECTS.length}</span>
      <Display id="sel-h" size="l" duo lines={['Things I’ve', 'built']} />
    </div>
    <ProjectSelector limit={3} />
    <div className="keep">
      <Display size="m" lines={['I could keep going,', 'there’s a page for that']} duo />
      <div className="keep-row">
        <Pill tone="ink" tilt={-5}>Seriously</Pill>
        <Pill tone="lime" tilt={4} delay={0.08}>Ask me about Swarm</Pill>
        <Button to="/work" variant="violet" size="lg" arrow>See all projects</Button>
      </div>
    </div>
  </section>
);

/* ---------- Records: a pinned stack in depth ----------
   The section pins and the scroll drives a camera through a stack of
   record cards. The next card rises from the back of the pile, lands
   in front of you, then flies past over your shoulder as the one after
   comes forward. The stage leans toward the pointer and a glare slides
   over the front card; a huge index number and a rail track progress.
   Back and Next scroll to the neighbouring card. */
const Records = () => {
  const ref = useRef(null);
  const st = useRef(null);
  const [top, setTop] = useState(0);
  const n = RECORDS.length;

  useEffect(() => {
    const el = ref.current;
    const cards = Array.from(el.querySelectorAll('.rc-card'));
    const scene = el.querySelector('.rc-scene');
    const glare = el.querySelector('.rc-glare');
    const fill = el.querySelector('.rc-rail i');
    const big = el.querySelector('.rc-big');
    const place = (p) => {
      cards.forEach((c, i) => {
        const d = i - p; // 0 front, >0 waiting behind, <0 gone past
        let tf; let op = 1;
        if (d >= 0) {
          const k = Math.min(d, 3.2);
          tf = `translate3d(${k * 46}px, ${-k * 54}px, ${-k * 260}px) rotateX(${k * 6}deg) rotateY(${-k * 9}deg) rotateZ(${(i % 2 ? 1 : -1) * (2 + k * 3)}deg)`;
          op = d > 3 ? Math.max(0, 4 - d) : 1;
        } else {
          const k = -d;
          tf = `translate3d(${k * 140}px, ${k * 320}px, ${k * 480}px) rotateX(${-k * 40}deg) rotateY(${-k * 12}deg) rotateZ(${k * 12}deg)`;
          op = Math.max(0, 1 - k * 2.2);
        }
        c.style.transform = tf;
        c.style.opacity = op.toFixed(3);
        c.style.zIndex = String(100 - Math.round(Math.abs(d) * 10) + (d < 0 ? 50 : 0));
        c.style.filter = d > 0.05 ? `brightness(${(1 - Math.min(d, 3) * 0.12).toFixed(2)})` : 'none';
      });
      fill.style.transform = `scaleY(${(p / (n - 1)).toFixed(3)})`;
      const idx = Math.max(0, Math.min(n - 1, Math.round(p)));
      big.textContent = String(idx + 1).padStart(2, '0');
      setTop(idx);
    };
    place(0);
    if (reduced()) return undefined;

    const trig = ScrollTrigger.create({
      trigger: el, start: 'top top', end: `+=${(n - 1) * 90 + 60}%`, pin: el.querySelector('.rc-pin'), scrub: 0.7,
      onUpdate: (s) => place(Math.min(n - 1, s.progress * (n - 1) * 1.08)),
    });
    st.current = trig;

    // the panel slides up and opens out as it arrives
    const intro = gsap.fromTo(el.querySelector('.rc-panel'), { scale: 0.9, borderRadius: 120, y: 80 }, {
      scale: 1, borderRadius: 40, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true },
    });

    // lean toward the pointer, glare follows
    const rx = gsap.quickTo(scene, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(scene, 'rotationY', { duration: 0.8, ease: 'power3' });
    const move = (e) => {
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * 10); ry(x * 14);
      glare.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      glare.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const leave = () => { rx(0); ry(0); };
    const stage = el.querySelector('.rc-stage');
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerleave', leave);
    return () => { trig.kill(); intro.scrollTrigger?.kill(); intro.kill(); stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); };
  }, [n]);

  const go = (dir) => {
    const t = st.current;
    if (!t) return;
    const target = Math.max(0, Math.min(n - 1, top + dir));
    const y = t.start + (t.end - t.start) * (target / ((n - 1) * 1.08)) + 2;
    window.lenis ? window.lenis.scrollTo(y, { duration: 1.1 }) : window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="rc" aria-labelledby="rec-h">
      <div className="rc-pin">
        <div className="rc-panel on-dark">
          <span className="rc-big" aria-hidden="true">01</span>
          <div className="rc-copy">
            <span className="ds-label sec-cap sec-cap--paper">On the record</span>
            <Display id="rec-h" size="l" tone="paper" lines={['Apparently,', 'they trust me']} />
            <p className="recs-note">No made-up testimonials. Just the places that put their name next to mine.</p>
            <div className="recs-btns">
              <Button variant="white" size="sm" onClick={() => go(-1)} aria-label="Previous record">Back</Button>
              <Button variant="ink" size="sm" arrow onClick={() => go(1)}>Next</Button>
            </div>
          </div>
          <div className="rc-stage" role="list" aria-live="polite">
            <div className="rc-scene">
              {RECORDS.map((r, i) => (
                <article key={r.title} role="listitem" className={`rc-card rc-card--${r.tone}`} aria-hidden={i !== top}>
                  <div className="rc-card__top">
                    <span className="ds-label">{r.kicker}</span>
                    <span className="rc-count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
                  </div>
                  <div className="rc-stat"><b>{r.stat}</b><span>{r.statLabel}</span></div>
                  <h3 className="ds-display ds-display--s">{r.title}</h3>
                  <p>{r.body}</p>
                  <span className="rc-stamp" aria-hidden="true">On record</span>
                </article>
              ))}
              <span className="rc-glare" aria-hidden="true" />
            </div>
          </div>
          <div className="rc-rail" aria-hidden="true"><i /></div>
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
        <div className="faq-nap">
          <Napper />
          <span className="faq-note">answered these,<br />then took a nap</span>
        </div>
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

const Home = () => (
  <>
    <Hero />
    <CurvedMarquee items={MARQUEE} className="home-cm" intro="reveal" />
    <About />
    <Showcase />
    <Selected />
    <SkillPit />
    <Records />
    <Faq />
  </>
);

export default Home;
