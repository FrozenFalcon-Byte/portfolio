import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced, scoped } from '../lib/motion';
import { ABOUT, FAQ, HERO, MARQUEE, RECORDS, SERVICES } from '../content/site';
import { PROJECTS } from '../content/projects';
import { Button, Check, CharScrub, CurvedMarquee, Display, Pill } from '../ds';
import Character, { Napper } from '../components/Character';
import Glyph from '../components/Glyph';
import { ProjectSelector } from '../components/Reel';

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
  const [hi, setHi] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const lines = el.querySelectorAll('.hero-title .ds-line > span');
    const pills = el.querySelectorAll('.hero-pill');
    const loops = el.querySelectorAll('.hero-loop path');
    const guy = el.querySelector('.hero-guy');
    const meta = el.querySelectorAll('.hero-meta > *');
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

  useEffect(() => {
    if (reduced()) return;
    const b = ref.current.querySelector('.hero-bubble');
    if (hi) gsap.fromTo(b, { scale: 0, rotate: -10 }, { scale: 1, rotate: -4, duration: 0.6, ease: 'back.out(2.5)' });
    else gsap.to(b, { scale: 0, duration: 0.25, ease: 'power2.in' });
  }, [hi]);

  return (
    <section ref={ref} className="hero" aria-label="Introduction">
      <svg className="hero-loop hero-loop--l" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_L} pathLength="1" /></svg>
      <svg className="hero-loop hero-loop--r" viewBox="0 0 380 500" aria-hidden="true"><path d={LOOP_R} pathLength="1" /></svg>

      <h1 className="ds-display ds-display--xl hero-title" aria-label={HERO.lines.join(' ')}>
        {HERO.lines.map((l, i) => <span className="ds-line" key={l} aria-hidden="true"><span>{i === 1 ? <em>{l}</em> : l}</span></span>)}
      </h1>
      {HERO.pills.map((p) => (
        <span key={p.text} className={`ds-pill ds-pill--${p.tone} ds-pill--lg hero-pill`} style={{ left: p.x, top: p.y, '--tilt': `${p.tilt}deg` }}>
          <span>{p.text}</span>
        </span>
      ))}

      <div className="hero-meta">
        <span>AI/ML engineer at Emerson</span>
        <span>B.Tech AI &amp; ML, class of ’27</span>
      </div>

      <div className="hero-guy" onPointerEnter={() => setHi(true)} onPointerLeave={() => setHi(false)} onClick={() => setHi((v) => !v)} data-cursor="Hi!">
        <span className="hero-bubble" aria-hidden={!hi}>hi, I’m Ajinkya</span>
        <Character pose="sign" sign={HERO.sign} speedRef={speed} />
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
      <span className="ds-label sec-cap">Selected work · {PROJECTS.length} builds</span>
      <Display id="sel-h" size="l" duo lines={['Things I’ve', 'built']} />
    </div>
    <ProjectSelector />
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

/* ---------- The journey: what I do, along one winding line ----------
   two26's services: a thin line winds down the section over a pale
   track and is drawn by the scroll, with a little rider at its tip.
   At each bend a stop: the title split by its icon, which grows open
   between the words; what the work is; the proof; and the tools as
   outline pills that tip in. */
const PATH = 'M500 0 C 500 90, 150 90, 150 200 C 150 330, 850 300, 850 450 C 850 600, 150 570, 150 720 C 150 870, 850 840, 850 990 C 850 1110, 500 1110, 500 1200';
const STOPS = [200, 450, 720, 990];
const Journey = () => {
  const ref = useRef(null);
  const svg = useRef(null);
  const rider = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const ink = svg.current.querySelector('.jr-ink');
    const len = ink.getTotalLength();
    const stops = el.querySelectorAll('.jr-stop');
    if (reduced()) { ink.style.strokeDashoffset = '0'; return undefined; }
    return scoped(el, () => {
      ScrollTrigger.create({
        trigger: svg.current,
        start: 'top 70%',
        end: 'bottom 70%',
        scrub: 1.2,
        onUpdate: (self) => {
          const pr = self.progress;
          ink.style.strokeDashoffset = String(1 - pr);
          const a = ink.getPointAtLength(pr * len);
          const b = ink.getPointAtLength(Math.min(len, pr * len + 2));
          const box = svg.current.getBoundingClientRect();
          const sx = box.width / 1000;
          const sy = box.height / 1200;
          const ang = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 57.3;
          rider.current.style.transform = `translate(${a.x * sx}px, ${a.y * sy}px) translate(-50%, -50%) rotate(${(ang - 90) * 0.25}deg)`;
          stops.forEach((s, i) => s.classList.toggle('is-passed', pr * 1200 >= STOPS[i] - 10));
        },
      });
      stops.forEach((s) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 72%', toggleActions: 'play none none reverse' } });
        tl.fromTo(s.querySelectorAll('.jr-word > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'back.out(1.4)' }, 0)
          .fromTo(s.querySelector('.jr-icon'), { width: 0, scale: 0 }, { width: 'auto', scale: 1, duration: 0.8, ease: 'back.out(3.5)' }, 0.15)
          .fromTo(s.querySelectorAll('.jr-what, .jr-proof'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'back.out(1.6)' }, 0.3)
          .fromTo(s.querySelectorAll('.jr-pill'), { scale: 0, rotate: 0 }, { scale: 1, rotate: -5, duration: 0.6, stagger: 0.06, ease: 'back.out(2.5)' }, 0.4)
          .fromTo(s.querySelector('.jr-n'), { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, 0.2);
      });
    });
  }, []);
  return (
    <section ref={ref} className="jr" aria-labelledby="jr-h">
      <div className="sec-head sec-head--c">
        <span className="ds-label sec-cap">What I do</span>
        <Display id="jr-h" size="l" duo lines={['This is', 'my thing']} />
      </div>
      <div className="jr-field">
        <svg ref={svg} className="jr-line" viewBox="0 0 1000 1200" aria-hidden="true">
          <path className="jr-track" d={PATH} />
          <path className="jr-ink" d={PATH} pathLength="1" style={{ strokeDasharray: '1 1', strokeDashoffset: 1 }} />
        </svg>
        <span ref={rider} className="jr-rider" aria-hidden="true"><Glyph kind="face" /></span>
        {SERVICES.map((s, i) => (
          <article key={s.a} className={`jr-stop jr-stop--${i % 2 ? 'l' : 'r'}`} style={{ top: `${(STOPS[i] / 1200) * 100}%` }}>
            <span className="jr-n">{String(i + 1).padStart(2, '0')}<em>/{String(SERVICES.length).padStart(2, '0')}</em></span>
            <h3 className="ds-display ds-display--m jr-title" aria-label={`${s.a} ${s.b}`}>
              <span className="jr-word" aria-hidden="true"><span>{s.a}</span></span>
              <span className={`jr-icon jr-icon--${s.tone}`} aria-hidden="true"><Glyph kind={s.glyph} /></span>
              <span className="jr-word" aria-hidden="true"><span>{s.b}</span></span>
            </h3>
            <p className="jr-what">{s.what}</p>
            <p className="jr-proof"><Check size={18} />{s.proof}</p>
            <div className="jr-pills">{s.pills.map((p) => <span className="ds-pill ds-pill--outline ds-pill--sm jr-pill" key={p}><span>{p}</span></span>)}</div>
          </article>
        ))}
      </div>
    </section>
  );
};

/* ---------- Records: two26's testimonial stack, with real records ----------
   A violet panel holding a pile of cards, each at its own tilt. Next
   throws the top card up and away, slides it under the pile and lets
   it fall back; previous does the reverse. The ticks on the side mark
   where you are. The cursor becomes an arrow: up in the top half for
   back, down in the bottom half for next. */
const TILTS = [-7.5, 6.8, -5.5, 8.2, -4.2, 5.4];
const Records = () => {
  const [top, setTop] = useState(0);
  const deck = useRef(null);
  const busy = useRef(false);
  const n = RECORDS.length;

  const go = (dir) => {
    if (busy.current) return;
    const cards = deck.current.querySelectorAll('.rec-card');
    const next = (top + dir + n) % n;
    if (reduced()) { setTop(next); return; }
    busy.current = true;
    if (dir > 0) {
      const card = cards[top];
      gsap.timeline({ onComplete: () => { busy.current = false; } })
        .to(card, { yPercent: -140, rotate: TILTS[top % TILTS.length] + gsap.utils.random(-14, 14), duration: 0.45, ease: 'power2.in' })
        .call(() => setTop(next))
        .to(card, { yPercent: 0, rotate: TILTS[top % TILTS.length], duration: 0.6, ease: 'back.out(1.3)' });
    } else {
      const card = cards[next];
      gsap.timeline({ onComplete: () => { busy.current = false; } })
        .to(card, { yPercent: -140, duration: 0.35, ease: 'power2.in' })
        .call(() => setTop(next))
        .to(card, { yPercent: 0, duration: 0.6, ease: 'back.out(1.3)' });
    }
  };

  const click = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientY < r.top + r.height / 2 ? -1 : 1);
  };

  return (
    <section className="recs" aria-labelledby="rec-h">
      <div className="recs-panel on-dark">
        <div className="recs-copy">
          <span className="ds-label sec-cap sec-cap--paper">On the record</span>
          <Display id="rec-h" size="l" tone="paper" lines={['Apparently,', 'they trust me']} />
          <p className="recs-note">No made-up testimonials. Just the places that put their name next to mine.</p>
          <div className="recs-btns">
            <Button variant="white" size="sm" onClick={() => go(-1)} aria-label="Previous record">Back</Button>
            <Button variant="ink" size="sm" arrow onClick={() => go(1)}>Next</Button>
          </div>
        </div>
        <div className="recs-stage" onClick={click} data-cursor-arrow="auto-y" role="list" aria-live="polite">
          <div ref={deck} className="rec-deck">
            {RECORDS.map((r, i) => {
              const pos = (i - top + n) % n;
              return (
                <article key={r.title} role="listitem" className={`rec-card rec-card--${r.tone}`} style={{ zIndex: n - pos, '--r': `${TILTS[i % TILTS.length]}deg`, '--pos': pos }} aria-hidden={pos !== 0}>
                  <span className="ds-label">{r.kicker}</span>
                  <h3 className="ds-display ds-display--s">{r.title}</h3>
                  <p>{r.body}</p>
                  <span className="rec-count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
                </article>
              );
            })}
          </div>
        </div>
        <div className="recs-ticks" aria-hidden="true">{RECORDS.map((r, i) => <i key={r.title} className={i === top ? 'is-on' : ''} />)}</div>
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
    <CurvedMarquee items={MARQUEE} className="home-cm" />
    <About />
    <Showcase />
    <Selected />
    <Journey />
    <Records />
    <Faq />
  </>
);

export default Home;
