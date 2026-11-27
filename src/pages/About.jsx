import React, { useEffect, useRef } from 'react';
import { ABOUT_PAGE, PERSON, STACK, SOCIALS } from '../content/site';
import { Button, CharScrub, Display, DrawPath, Pill, LinkedIn, GitHub, Doc, Pin, Clock } from '../ds';
import { gsap, reduced, scoped } from '../lib/motion';
import Character from '../components/Character';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   About, on two26's About page:
   - a hero title with a fat violet path drawn across it by the scroll,
     then the intro read letter by letter;
   - the team card, here one card: me, with the facts that matter;
   - "Behind the work": a strip of story cards that drifts and can be
     dragged;
   - the house rules, each a full-width card that stacks over the last;
   - "I've got range": every tool, as pills that pop in by group.
   ------------------------------------------------------------------ */
const PATH = 'M-40 120 C 240 -40, 420 300, 640 180 C 820 80, 700 -20, 620 80 C 520 200, 900 380, 1120 220 S 1400 120, 1500 260';
const INTRO = 'One engineer in Pune, building agent systems that people use on a Tuesday morning, not just in a demo. I like owning the whole path: the prompt, the graph, the API, the interface and the deploy.';

const Story = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const track = el.querySelector('.ab-track');
    if (reduced()) return undefined;
    let x = 0; let v = -0.6; let drag = null;
    const down = (e) => { drag = { x: e.clientX, start: x }; el.setPointerCapture(e.pointerId); el.classList.add('is-drag'); };
    const move = (e) => { if (!drag) return; const nx = drag.start + (e.clientX - drag.x); v = nx - x; x = nx; };
    const up = () => { drag = null; el.classList.remove('is-drag'); };
    const tick = (_t, dt) => {
      if (!drag) { x += v * (dt / 16.67); v += (-0.6 - v) * 0.04; }
      const half = track.scrollWidth / 2;
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px,0,0)`;
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
  const cards = [...ABOUT_PAGE.story, ...ABOUT_PAGE.story];
  return (
    <section className="ab-story" aria-labelledby="ab-story-h">
      <div className="sec-head sec-head--c">
        <span className="ds-label sec-cap">Off the clock</span>
        <Display id="ab-story-h" size="l" duo lines={['Behind', 'the work']} />
      </div>
      <div ref={ref} className="ab-strip" data-cursor="Drag">
        <div className="ab-track">
          {cards.map((s, i) => (
            <article key={i} className={`ab-card ab-card--${i % 3}`} aria-hidden={i >= ABOUT_PAGE.story.length}>
              <span className="ds-label">{s.kicker}</span>
              <h3 className="ds-display ds-display--s">{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const Rules = () => {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    return scoped(ref.current, () => {
      const cards = ref.current.querySelectorAll('.ab-rule');
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        gsap.to(c, { scale: 0.92, rotate: i % 2 ? 2 : -2, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
      });
    });
  }, []);
  return (
    <section ref={ref} className="ab-rules" aria-labelledby="ab-rules-h">
      <div className="sec-head sec-head--c">
        <span className="ds-label sec-cap">How I work</span>
        <Display id="ab-rules-h" size="l" duo lines={['The house', 'rules']} />
      </div>
      <ol>
        {ABOUT_PAGE.rules.map((r, i) => (
          <li key={r.t} className={`ab-rule ab-rule--${i % 3}`} style={{ top: `${110 + i * 18}px` }}>
            <span className="ds-display ab-rule-n">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 className="ds-display ds-display--m">{r.t}</h3>
              <p className="ds-lead">{r.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

const Range = () => (
  <section className="ab-range" aria-labelledby="ab-range-h">
    <div className="sec-head sec-head--c">
      <span className="ds-label sec-cap">Capabilities</span>
      <Display id="ab-range-h" size="l" duo lines={['I’ve got', 'range']} />
    </div>
    <div className="ab-groups">
      {STACK.map((g, gi) => (
        <div key={g.title} className="ab-group">
          <span className="ds-label">{g.title}</span>
          <div>
            {g.items.map((t, i) => (
              <Pill key={t} tone={['violet', 'ink', 'lime', 'cyan', 'outline'][gi % 5]} tilt={((i * 7) % 9) - 4} delay={i * 0.04}>{t}</Pill>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

const About = () => (
  <>
    <section className="ab-hero">
      <DrawPath className="ab-path" d={PATH} viewBox="0 0 1440 360" width={64} scrub start="top 70%" end="bottom 20%" preserve="none" />
      <Display as="h1" size="xl" duo play="reveal" lines={ABOUT_PAGE.title} />
      <div className="pg-pills">
        {ABOUT_PAGE.stickers.map((s, i) => <Pill key={s.text} tone={s.tone} tilt={s.tilt} size="lg" delay={0.5 + i * 0.1}>{s.text}</Pill>)}
      </div>
      <CharScrub text={INTRO} pin={false} className="ab-intro" />
    </section>

    <section className="ab-me" aria-label="The team, which is me">
      <div className="ab-me-art"><Character pose="wave" /></div>
      <div className="ab-me-card">
        <span className="ds-label">The whole team</span>
        <h2 className="ds-display ds-display--l">{PERSON.first}<br /><em>{PERSON.last}</em></h2>
        <ul className="ab-facts">
          <li><b>Role</b>PMO AI/ML Intern, Emerson</li>
          <li><b>Studying</b>B.Tech CSE (AI &amp; ML), VIIT Pune · 9.55 CGPA</li>
          <li><b>Published</b>IEEE ICICIS 2026, on LLM truthfulness</li>
          <li><b><Pin size={14} /> Based</b>{PERSON.where}</li>
          <li><b><Clock size={14} /> Status</b>{PERSON.status}</li>
        </ul>
        <div className="ab-me-btns">
          <Button variant="violet" arrow onClick={ui.openTalk}>Say hi</Button>
          {SOCIALS.map((s) => (
            <Button key={s.label} href={s.href} target="_blank" rel="noreferrer" size="sm" icon={{ LinkedIn, GitHub, Résumé: Doc }[s.label]}>{s.label}</Button>
          ))}
        </div>
      </div>
    </section>

    <Story />
    <Rules />
    <Range />
  </>
);

export default About;
