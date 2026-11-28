import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced, scoped } from '../lib/motion';
import { ABOUT, FAQ, HERO, MARQUEE, RECORDS, STACK } from '../content/site';
import { PROJECTS } from '../content/projects';
import { Button, Check, CharScrub, CurvedMarquee, Display, Pill } from '../ds';
import { Napper } from '../components/Character';
import Walker from '../components/Walker';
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
        <span>AI/ML engineer at Emerson</span>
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
/* The paragraph reads in letter by letter while the section is pinned;
   near the end, four fact cards deal in underneath it. */
const About = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const cards = el.querySelectorAll('.about-fact');
    if (reduced()) return undefined;
    gsap.set(cards, { yPercent: 60, opacity: 0, rotate: (i) => (i % 2 ? 4 : -4) });
    let shown = false;
    const show = (on) => {
      if (on === shown) return;
      shown = on;
      gsap.to(cards, on
        ? { yPercent: 0, opacity: 1, rotate: (i) => [-2, 1.5, -1, 2][i % 4], duration: 0.8, stagger: 0.08, ease: 'back.out(1.6)', overwrite: true }
        : { yPercent: 60, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.in', overwrite: true });
    };
    // CharScrub pins the section for 2200px; the cards come in at 55%.
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=2200', onUpdate: (s) => show(s.progress > 0.55), onLeaveBack: () => show(false) });
    return () => st.kill();
  }, []);
  return (
    <section ref={ref} className="about" aria-label={ABOUT.label}>
      <span className="ds-label sec-cap">{ABOUT.label}</span>
      <CharScrub text={ABOUT.text} pills={ABOUT.pills} className="about-text" />
      <ul className="about-facts">
        {ABOUT.facts.map((f) => (
          <li key={f.k} className={`about-fact about-fact--${f.tone}`}>
            <span className="about-fact__k">{f.k}</span>
            <b className="about-fact__v">{f.v}</b>
            <span className="about-fact__s">{f.s}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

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

/* ---------- What I work with: the stack as a neural network ----------
   The skills are laid out as a small network, the way they actually get
   used: languages feed the GenAI and ML layer, which feeds the web
   layer, then cloud, then tooling, and everything ends in one output
   node. Each skill is a node; the canvas behind draws every connection
   between neighbouring layers, each with its own weight (thickness).

   The section is tall with a sticky stage, and the scroll runs a forward pass: signals leave
   the input layer, travel each connection as a bright pulse and switch
   on the next layer's nodes (they pop and fill) as they arrive, until
   the output lights up. After that the net stays alive: pulses keep
   firing along random connections. Hovering a skill lights up all its
   connections. Phones get the layers as stacked groups, no canvas. */
const Journey = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const stage = el.querySelector('.sk-stage');
    const cv = el.querySelector('.sk-canvas');
    const ctx = cv.getContext('2d');
    const cols = Array.from(el.querySelectorAll('.sk-col'));
    const nodeEls = cols.map((c) => Array.from(c.querySelectorAll('.sk-node')));
    const wide = () => window.matchMedia('(min-width: 961px)').matches;
    if (reduced()) { el.classList.add('is-static'); return undefined; }
    const css = getComputedStyle(document.documentElement);
    const VIOLET = css.getPropertyValue('--violet').trim() || '#6630ff';
    const LIME = css.getPropertyValue('--lime').trim() || '#62f740';

    let W = 0; let H = 0; let dpr = 1;
    let nodes = []; let edges = [];
    const pass = { p: 0 };
    let hover = null;
    let live = false;
    const sparks = [];
    let st; let tl; const solo = [];
    const L = cols.length;

    const kill = () => { tl?.scrollTrigger?.kill(); tl?.kill(); st?.kill(); solo.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); solo.length = 0; };
    const rnd = (i) => { const v = Math.sin(i * 91.17) * 10000; return v - Math.floor(v); };

    const measure = () => {
      const B = stage.getBoundingClientRect();
      W = B.width; H = B.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      nodes = nodeEls.map((list, li) => list.map((n) => {
        const r = n.getBoundingClientRect();
        return { el: n, li, x: r.left - B.left, r: r.right - B.left, y: r.top + r.height / 2 - B.top };
      }));
      edges = [];
      let k = 0;
      for (let li = 0; li < L - 1; li++) {
        nodes[li].forEach((a) => nodes[li + 1].forEach((b) => {
          k += 1;
          edges.push({ a, b, li, w: 0.6 + rnd(k) * 2.4, phase: rnd(k * 3) });
        }));
      }
    };

    const curve = (e, t) => {
      // a horizontal S from a's right edge to b's left edge
      const x0 = e.a.r + 4; const y0 = e.a.y; const x3 = e.b.x - 4; const y3 = e.b.y;
      const mx = (x0 + x3) / 2;
      if (t == null) { ctx.moveTo(x0, y0); ctx.bezierCurveTo(mx, y0, mx, y3, x3, y3); return null; }
      const u = 1 - t;
      return {
        x: u * u * u * x0 + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * x3,
        y: u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y3 + t * t * t * y3,
      };
    };

    const paint = (time) => {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';
      const f = pass.p * (L - 1); // how far the pass has got, in layers
      edges.forEach((e) => {
        const lit = hover && (e.a.el === hover || e.b.el === hover);
        const done = f >= e.li + 1;
        ctx.beginPath(); curve(e);
        ctx.lineWidth = lit ? e.w + 1.5 : e.w;
        ctx.strokeStyle = lit ? VIOLET : done ? 'rgba(102, 48, 255, 0.28)' : 'rgba(102, 48, 255, 0.09)';
        ctx.stroke();
        // the pass's pulse on this connection
        const t = f - e.li;
        if (t > 0 && t < 1) {
          const q = curve(e, Math.min(1, t * (0.85 + e.phase * 0.3)));
          ctx.fillStyle = VIOLET;
          ctx.beginPath(); ctx.arc(q.x, q.y, 2.2 + e.w * 0.6, 0, Math.PI * 2); ctx.fill();
        }
      });
      // after the pass, the net keeps firing
      if (pass.p >= 0.999) {
        if (sparks.length < 14 && Math.random() < 0.18) {
          const e = edges[Math.floor(Math.random() * edges.length)];
          sparks.push({ e, t0: time, d: 700 + Math.random() * 600 });
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]; const t = (time - sp.t0) / sp.d;
        if (t >= 1) { sparks.splice(i, 1); continue; }
        const q = curve(sp.e, t);
        ctx.fillStyle = LIME; ctx.strokeStyle = VIOLET; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    };

    const setOn = () => {
      const f = pass.p * (L - 1);
      nodes.forEach((list, li) => list.forEach((n) => {
        const on = f >= li - 0.02;
        if (on !== n.on) {
          n.on = on;
          n.el.classList.toggle('is-on', on);
          if (on) gsap.fromTo(n.el, { scale: 0.7 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
        }
      }));
    };

    const build = () => {
      kill();
      nodes.flat().forEach((n) => { n.on = undefined; });
      if (!wide()) {
        cv.width = cv.height = 0; W = 0;
        nodeEls.flat().forEach((n) => n.classList.add('is-on'));
        cols.forEach((c) => solo.push(gsap.fromTo(c.querySelectorAll('.sk-node'), { scale: 0 }, {
          scale: 1, duration: 0.5, stagger: 0.04, ease: 'back.out(2.5)',
          scrollTrigger: { trigger: c, start: 'top 85%', toggleActions: 'play none none reverse' },
        })));
        return;
      }
      measure();
      tl = gsap.timeline({
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: 1,
          onUpdate: () => { setOn(); },
        },
      });
      tl.to(pass, { p: 1, ease: 'none', duration: 1 });
      setOn();
      paint(0);
    };

    const tick = (time) => { if (live) paint(time * 1000); };
    gsap.ticker.add(tick);
    st = null;
    const vis = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (self) => { live = self.isActive; } });

    const over = (e) => { const n = e.target.closest?.('.sk-node'); hover = n || null; };
    stage.addEventListener('pointerover', over);
    stage.addEventListener('pointerleave', () => { hover = null; });

    let raf = 0;
    const rebuild = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { build(); ScrollTrigger.refresh(); }); };
    (document.fonts?.ready ?? Promise.resolve()).then(rebuild);
    window.addEventListener('resize', rebuild);
    return () => {
      window.removeEventListener('resize', rebuild); cancelAnimationFrame(raf);
      kill(); vis.kill(); gsap.ticker.remove(tick); stage.removeEventListener('pointerover', over);
    };
  }, []);

  const layers = [...STACK, { title: 'Output', items: ['Agents that actually work'], out: true }];
  return (
    <section ref={ref} className="sk" aria-labelledby="sk-h">
      <div className="sk-sticky">
      <div className="sk-head">
        <span className="ds-label">What I work with</span>
        <h2 id="sk-h" className="ds-display sk-h">This is<br />my stack</h2>
        <p className="sk-note">Read it like a network: each layer feeds the next. Scroll to run it; hover a skill to see what it connects to.</p>
      </div>
      <div className="sk-stage">
        <canvas className="sk-canvas" aria-hidden="true" />
        {layers.map((l) => (
          <div key={l.title} className={`sk-col${l.out ? ' sk-col--out' : ''}`}>
            <span className="sk-layer">{l.title}</span>
            <ul>
              {l.items.map((it) => (
                <li key={it}><span className="sk-node" data-cursor={l.out ? 'That’s the goal' : l.title}>{it}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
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
    <CurvedMarquee items={MARQUEE} className="home-cm" intro="reveal" />
    <About />
    <Showcase />
    <Selected />
    <Journey />
    <Records />
    <Faq />
  </>
);

export default Home;
