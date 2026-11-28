import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { reduced } from '../lib/motion';
import { STACK } from '../content/site';
import { PROJECTS } from '../content/projects';

/* ------------------------------------------------------------------
   The stack as a box of loose parts.

   Every skill is a solid pill with weight. When the box scrolls into
   view they rain in, one category after another, and pile up at the
   bottom. Then it is a toy:

   - grab a pill and throw it; the pointer also shoves anything it
     runs into;
   - pick a category and its pills jump out of the pile and light up
     while the rest go quiet;
   - shake the box;
   - a fast scroll makes the pile hop;
   - click a pill (without dragging it) to see which projects use it.

   Physics is matter-js; the pills themselves are DOM, so the type
   stays crisp, positioned from their bodies every frame. The engine
   sleeps while the box is off screen.
   ------------------------------------------------------------------ */

const TONES = ['lime', 'violet', 'cyan', 'pink', 'white'];
const ROLE = ['What I think in', 'What I build with', 'How it reaches people', 'Where it runs', 'How it ships'];
/* Bin widths follow how much is in them, with a floor. */
const WEIGHTS = STACK.map((c) => Math.max(6, c.items.length));
const SUMW = WEIGHTS.reduce((a, b) => a + b, 0);
const binEdges = (W) => { let x = 0; return WEIGHTS.map((w) => { const a = x; x += (w / SUMW) * W; return [a, x]; }); };
const BIG = new Set(['Python', 'LangGraph', 'RAG', 'MCP', 'React', 'FastAPI', 'Azure', 'Docker']);
const SKILLS = STACK.flatMap((c, ci) => c.items.map((name) => ({ name, cat: ci, big: BIG.has(name) })));
const usedIn = (name) => {
  const n = name.toLowerCase();
  return PROJECTS.filter((p) => (p.tech || []).some((t) => t.toLowerCase() === n || t.toLowerCase().startsWith(`${n} `))).map((p) => p.title);
};

const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events } = Matter;

const SkillPit = () => {
  const box = useRef(null);
  const pills = useRef([]);
  const api = useRef({});
  const [cat, setCat] = useState(-1);
  const [info, setInfo] = useState(null);

  useEffect(() => {
    const el = box.current;
    const els = pills.current;
    if (reduced()) { el.classList.add('is-static'); return undefined; }

    const engine = Engine.create({ gravity: { y: 1.1 }, enableSleeping: false });
    const world = engine.world;
    let W = 0; let H = 0;
    let walls = [];
    const T = 200;
    const buildWalls = () => {
      walls.forEach((w) => Composite.remove(world, w));
      W = el.clientWidth; H = el.clientHeight;
      const opt = { isStatic: true, friction: 0.4, restitution: 0.2 };
      walls = [
        Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, opt),
        Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, opt),
        Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, opt),
        Bodies.rectangle(W / 2, -H * 1.6, W + T * 2, T, opt),
        // low dividers between the bins
        ...binEdges(W).slice(1).map(([a]) => Bodies.rectangle(a, H - H * 0.21, 8, H * 0.42, { ...opt, chamfer: { radius: 4 } })),
      ];
      el.style.setProperty('--bins', WEIGHTS.map((w) => `${w}fr`).join(' '));
      Composite.add(world, walls);
    };
    buildWalls();

    // One body per pill, sized from the rendered element.
    const bodies = els.map((p) => {
      const w = p.offsetWidth; const h = p.offsetHeight;
      const b = Bodies.rectangle(-999, -999, w, h, {
        chamfer: { radius: h / 2 - 1 }, restitution: 0.35, friction: 0.25, frictionAir: 0.012, density: 0.0016,
      });
      b.plugin.el = p; b.plugin.w = w; b.plugin.h = h;
      return b;
    });

    // The pointer: a round pusher, and a grab that can throw.
    const fine = window.matchMedia('(pointer: fine)').matches;
    const pusher = Bodies.circle(-500, -500, 34, { isStatic: true, render: { visible: false } });
    let mc = null;
    if (fine) {
      const mouse = Mouse.create(el);
      // matter's mouse would swallow the page's wheel scrolling
      el.removeEventListener('wheel', mouse.mousewheel);
      el.removeEventListener('mousewheel', mouse.mousewheel);
      el.removeEventListener('DOMMouseScroll', mouse.mousewheel);
      mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.08, render: { visible: false } } });
      Composite.add(world, [mc, pusher]);
    }
    const ptr = { x: -500, y: -500, down: null };
    const local = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onMove = (e) => { const p = local(e); ptr.x = p.x; ptr.y = p.y; };
    const onLeave = () => { ptr.x = -500; ptr.y = -500; };
    const onDown = (e) => { ptr.down = { ...local(e), t: performance.now() }; };
    const onUp = (e) => {
      const d = ptr.down; ptr.down = null;
      if (!d) return;
      const p = local(e);
      if (Math.hypot(p.x - d.x, p.y - d.y) > 6 || performance.now() - d.t > 320) return;
      const hit = Matter.Query.point(bodies, p)[0];
      if (!hit) { setInfo(null); return; }
      const s = SKILLS[bodies.indexOf(hit)];
      setInfo({ ...s, used: usedIn(s.name), x: p.x, y: p.y });
      Body.setVelocity(hit, { x: (Math.random() - 0.5) * 4, y: -9 });
      Body.setAngularVelocity(hit, (Math.random() - 0.5) * 0.3);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);

    // Drop them in, one category after another.
    let dropped = false;
    const timers = [];
    const drop = () => {
      if (dropped) return;
      dropped = true;
      el.classList.add('is-live');
      bodies.forEach((b, i) => {
        timers.push(setTimeout(() => {
          const s = SKILLS[i];
          const [a, z] = binEdges(W)[s.cat];
          const half = Math.min(b.plugin.w / 2, (z - a) / 2 - 8);
          const x = a + half + 8 + Math.random() * Math.max(0, z - a - half * 2 - 16);
          Body.setPosition(b, { x, y: -60 - Math.random() * 120 });
          Body.setAngle(b, (Math.random() - 0.5) * 0.8);
          Body.setVelocity(b, { x: (Math.random() - 0.5) * 3, y: 4 });
          Composite.add(world, b);
          b.plugin.el.classList.add('is-in');
        }, i * 70));
      });
    };

    // Run only while on screen.
    let raf = 0; let running = false; let last = 0;
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(32, t - (last || t)); last = t;
      if (fine && !mc?.body) Body.setPosition(pusher, { x: ptr.x, y: ptr.y });
      else Body.setPosition(pusher, { x: -500, y: -500 });
      Engine.update(engine, dt || 16.7);
      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (!b.plugin.el.classList.contains('is-in')) continue;
        // anything thrown out of the box comes back in from the top
        if (b.position.y > H + 200 || b.position.x < -200 || b.position.x > W + 200) {
          const [a, z] = binEdges(W)[SKILLS[i].cat];
          Body.setPosition(b, { x: (a + z) / 2, y: -80 }); Body.setVelocity(b, { x: 0, y: 0 });
        }
        b.plugin.el.style.transform = `translate3d(${(b.position.x - b.plugin.w / 2).toFixed(1)}px, ${(b.position.y - b.plugin.h / 2).toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (e.intersectionRatio > 0.25) drop();
        if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
      } else if (running) { running = false; cancelAnimationFrame(raf); }
    }, { threshold: [0, 0.25, 0.5] });
    io.observe(el);

    // A fast scroll makes the pile hop.
    const onScroll = (e) => {
      const v = Math.abs(e?.velocity || 0);
      if (!running || v < 18) return;
      const k = Math.min(10, v * 0.18);
      bodies.forEach((b) => { if (b.position.y > H - 260) Body.setVelocity(b, { x: b.velocity.x + (Math.random() - 0.5) * 2, y: -k * (0.6 + Math.random() * 0.6) }); });
    };
    window.lenis?.on('scroll', onScroll);

    api.current = {
      jump: (ci) => {
        bodies.forEach((b, i) => {
          if (ci >= 0 && SKILLS[i].cat !== ci) return;
          Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -(12 + Math.random() * 6) });
          Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.35);
        });
      },
      shake: () => {
        let n = 0;
        const iv = setInterval(() => {
          engine.gravity.x = n % 2 ? 0.9 : -0.9;
          bodies.forEach((b) => Body.setVelocity(b, { x: b.velocity.x + (Math.random() - 0.5) * 10, y: -(4 + Math.random() * 9) }));
          n += 1;
          if (n > 5) { clearInterval(iv); engine.gravity.x = 0; }
        }, 110);
        timers.push(iv);
      },
    };

    const onResize = () => {
      buildWalls();
      bodies.forEach((b) => {
        if (b.position.x > W - 20) Body.setPosition(b, { x: W - b.plugin.w / 2 - 10, y: b.position.y });
      });
    };
    window.addEventListener('resize', onResize);

    return () => {
      io.disconnect(); cancelAnimationFrame(raf); timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
      window.lenis?.off('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp);
      if (mc) Mouse.clearSourceEvents?.(mc.mouse);
      Events.off(engine); Composite.clear(world, false); Engine.clear(engine);
    };
  }, []);

  const pick = (ci) => {
    const next = cat === ci ? -1 : ci;
    setCat(next);
    setInfo(null);
    if (next >= 0) api.current.jump?.(next);
  };

  return (
    <section className="pit" aria-labelledby="pit-h">
      <div className="pit-head">
        <span className="ds-label">What I work with</span>
        <h2 id="pit-h" className="ds-display pit-h">This is<br />my stack</h2>
        <p className="pit-sum">
          I build <mark className="pit-m pit-m--violet">AI agents and retrieval</mark> in <mark className="pit-m pit-m--lime">Python</mark>,
          {' '}put them in <mark className="pit-m pit-m--cyan">React and FastAPI apps</mark> and run them on <mark className="pit-m pit-m--pink">Azure</mark>.
        </p>
      </div>

      <div className="pit-bar">
        <span className="pit-tip">Each bin is one part of the job. Throw things around, tap a bin to make it jump, tap a skill to see where I used it.</span>
        <button type="button" className="pit-chip pit-chip--shake" onClick={() => { setInfo(null); api.current.shake?.(); }}>Shake the box</button>
      </div>

      <div ref={box} className="pit-box" data-cat={cat} data-cursor-none="">
        <div className="pit-bins">
          {STACK.map((c, ci) => (
            <button key={c.title} type="button" className={`pit-bin pit-bin--${TONES[ci]}${cat === ci ? ' is-on' : ''}`} onClick={() => pick(ci)} aria-pressed={cat === ci}>
              <span className="pit-bin__role">{ROLE[ci]}</span>
              <b className="pit-bin__t">{c.title}</b>
              <span className="pit-bin__n">{c.items.length} tools</span>
            </button>
          ))}
        </div>
        <ul className="pit-list">
          {SKILLS.map((s, i) => (
            <li
              key={s.name}
              ref={(n) => { pills.current[i] = n; }}
              className={`pit-pill pit-pill--${TONES[s.cat]}${s.big ? ' is-big' : ''}${cat >= 0 && cat !== s.cat ? ' is-dim' : ''}`}
            >
              {s.name}
            </li>
          ))}
        </ul>
        {info && (
          <div className="pit-info" style={{ left: Math.min(info.x, (box.current?.clientWidth || 600) - 300), top: Math.max(16, info.y - 150) }} role="status">
            <span className="pit-info__k">{STACK[info.cat].title}</span>
            <b>{info.name}</b>
            <p>{info.used.length ? <>Used in {info.used.join(', ')}.</> : 'In daily use at Emerson and in my coursework.'}</p>
            <button type="button" onClick={() => setInfo(null)} aria-label="Close">×</button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SkillPit;
