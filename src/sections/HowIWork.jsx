import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HERO, RULES } from '../content/site';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { glideTo } from '../lib/scroll';
import Btn from '../components/Btn';
import Chars from '../components/Chars';
import Stage from '../mosaic/Stage';
import useBeat from '../mosaic/useBeat';
import '../styles/how.css';

const END = 'makes sense';
const DRAFTS = [
  { text: 'sounds right', note: 'sent back: where’s the source?', no: true },
  { text: 'guesses well', note: 'sent back: check the SQL', no: true },
  { text: END, note: 'approved' },
];

export default function HowIWork() {
  return <section className="hw" aria-label={HERO.headline}><Drafts /><Rules /></section>;
}

/* The headline corrects itself: two drafts are struck out, the third stays. */
function Drafts() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context((self) => {
      const q = self.selector, band = q('.hw-draft'), bar = q('.hw-strike'), note = q('.hw-note b');
      const up = (i) => () => q('.hw-stick')[0].clientHeight - band[i].offsetTop + 2;
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top 12%', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
      const write = (i, t) => tl.fromTo(note[i], { clipPath: 'inset(-20% 100% -30% 0%)' }, { clipPath: 'inset(-20% -4% -30% 0%)', duration: 0.9 }, t);
      tl.fromTo(bar[0], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power1.inOut' }, 0.5);
      write(0, 1.2);
      tl.fromTo(band[1], { y: up(1) }, { y: 0, duration: 1.3, ease: 'power2.inOut' }, 2.1);
      tl.fromTo(bar[1], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power1.inOut' }, 3.4);
      write(1, 4.1);
      tl.fromTo(band[2], { y: up(2) }, { y: 0, duration: 1.3, ease: 'power2.inOut' }, 5);
      write(2, 6.3);
      tl.to({}, { duration: 0.6 });
    }, root);
    return () => ctx.revert();
  }, []);

  // letters hop when the pointer crosses a line, and now and then on the newest line
  const hop = (band) => {
    const ch = band.querySelectorAll('.ch');
    if (reduced() || gsap.isTweening(ch[0]) || gsap.isTweening(ch[ch.length - 1])) return;
    gsap.fromTo(ch, { yPercent: 0 }, { keyframes: [{ yPercent: -9, duration: 0.18, ease: 'power2.out' }, { yPercent: 0, duration: 0.45, ease: 'power2.inOut' }], stagger: 0.03 });
  };
  useBeat(root, () => {
    const low = window.innerHeight * 0.85, bands = [...root.current.querySelectorAll('.hw-draft')].filter((b) => { const y = b.getBoundingClientRect().top; return y > 0 && y < low; });
    if (bands.length) hop(bands[bands.length - 1]);
  }, 2600);
  useEffect(() => () => gsap.killTweensOf('.hw-word .ch'), []);
  return (
    <div ref={root} className="hw-drafts">
      <div className="hw-stick">
        <h2 className="hw-lead"><span className="hw-sr">{HERO.headline}</span><span aria-hidden="true">{HERO.headline.replace(` ${END}`, '')}</span></h2>
        {DRAFTS.map((d, i) => (
          <div key={d.text} className={`hw-draft hw-draft--${i}`} onPointerEnter={(e) => e.pointerType === 'mouse' && hop(e.currentTarget)}>
            <p className="hw-word"><span className="hw-sr">{d.no ? <del>{d.text}</del> : d.text}</span><span aria-hidden="true"><Chars text={d.text} />{d.no && <i className="hw-strike" />}</span></p>
            <p className="hw-note"><b>{d.note}</b></p>
            <span className="hw-no">Draft {i + 1}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const LAST = RULES.length - 1;
const shut = gsap.parseEase('power2.inOut');
const intro = () => window.innerHeight * 0.6;      // scroll spent closing the lime

/* Five rules in order: the stage plays the active one, the type beside it is
   the way to the others. Scroll moves through them while the scene is pinned. */
function Rules() {
  const root = useRef(null), stage = useRef(null), wash = useRef(null), held = useRef(0);
  const [on, setOn] = useState(0);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const el = root.current;
    const st = ScrollTrigger.create({
      trigger: el, start: () => `top+=${intro()} top`, end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate: (me) => { if (performance.now() > held.current) setOn(Math.min(LAST, Math.floor(me.progress * RULES.length))); },
    });
    // the lime of "makes sense" closes in until it is the tile on the stage
    let box = [0, 0, 0, 0];
    const measure = () => {
      const a = el.querySelector('.hw-pin').getBoundingClientRect(), b = stage.current.el.getBoundingClientRect(), u = b.width / 720;
      box = [b.top - a.top + 120 * u, a.right - b.left - 480 * u, a.bottom - b.top - 600 * u, b.left - a.left];
    };
    const close = (me) => {
      const p = shut(me.progress);
      wash.current.style.visibility = p >= 1 ? 'hidden' : 'visible';
      wash.current.style.clipPath = `inset(${box.map((v) => `${(v * p).toFixed(1)}px`).join(' ')})`;
    };
    measure();
    const lime = ScrollTrigger.create({
      trigger: el, start: 'top top', end: () => `+=${intro()}`, invalidateOnRefresh: true,
      onRefresh: (me) => { measure(); close(me); }, onUpdate: close,
    });
    close(lime);
    // a hand on the page always wins over a jump that is still under way
    const free = () => { held.current = 0; };
    window.addEventListener('wheel', free, { passive: true });
    window.addEventListener('touchstart', free, { passive: true });
    return () => { st.kill(); lime.kill(); window.removeEventListener('wheel', free); window.removeEventListener('touchstart', free); };
  }, []);

  const go = (i) => {
    const el = root.current, run = el.offsetHeight - el.querySelector('.hw-pin').offsetHeight - intro();
    held.current = performance.now() + 1700;      // straight there, without playing the rules in between
    setOn(i);
    glideTo(el.getBoundingClientRect().top + window.scrollY + intro() + ((i + 0.5) / RULES.length) * run);
  };
  const keys = (e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(LAST, on + by)), list = e.currentTarget;
    go(i);
    requestAnimationFrame(() => list.querySelectorAll('button')[i].focus({ preventScroll: true }));
  };

  if (reduced()) {
    return (
      <ol className="hw-plain wrap">
        {RULES.map((r, i) => <li key={r.step}><Stage on={i} still /><div><b>{r.step}</b><h3 className="h2">{r.t}</h3><p className="lead">{r.d}</p></div></li>)}
      </ol>
    );
  }
  return (
    <div ref={root} className="hw-rules">
      <div className="hw-pin">
        <div ref={wash} className="hw-wash" />
        <Stage ref={stage} on={on} />
        <div className="hw-side">
          <ol className="hw-list" onKeyDown={keys}>
            {RULES.map((r, i) => (
              <li key={r.t} className={on === i ? 'is-on' : ''}>
                <h3><button type="button" aria-current={on === i ? 'step' : undefined} onClick={() => go(i)}><span>{r.t}</span></button></h3>
                <p className="hw-sr">{r.step}. {r.d}</p>
              </li>
            ))}
          </ol>
          <div className="hw-foot">
            <div className="hw-now" aria-hidden="true"><b>{RULES[on].step}</b><p>{RULES[on].d}</p></div>
            {on === 2 && <Btn onClick={() => stage.current.approve()}>Approve</Btn>}
          </div>
          <nav className="hw-steps" aria-label="Rules" onKeyDown={keys}>
            {RULES.map((r, i) => <button key={r.step} type="button" aria-current={on === i ? 'step' : undefined} onClick={() => go(i)}>{r.step}</button>)}
          </nav>
        </div>
      </div>
    </div>
  );
}
