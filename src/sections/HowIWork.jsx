import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HERO, RULES } from '../content/site';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { glideTo } from '../lib/scroll';
import Btn from '../components/Btn';
import Chars from '../components/Chars';
import Gate from '../mosaic/Gate';
import { DEMOS } from '../mosaic/ruleDemos';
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

const ease = gsap.parseEase('power2.inOut');
const clamp = (v) => Math.max(0, Math.min(1, v));
const HOLD = 0.4;      // share of each step where the open rule stands still

/* Five rules in order. One is open, the rest wait as strips above and below. */
function Rules() {
  const root = useRef(null), gate = useRef(null);
  const [on, setOn] = useState(-1);
  const step = useRef(0);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const el = root.current, stick = el.querySelector('.hw-rulestick'), bands = [...el.querySelectorAll('.hw-rule')], heads = bands.map((b) => b.querySelector('.hw-title'));
    let H, S, N, small, now = -1;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), narrow = window.innerWidth <= 900;
      H = stick.clientHeight; S = (narrow ? 3.7 : 4.1) * rem; N = (narrow ? 5 : 4.7) * rem; small = narrow ? 1 : 0.46;
      step.current = (el.offsetHeight - H) / (RULES.length - 1 + HOLD);
    };
    const draw = (raw) => {
      const f = Math.floor(raw), p = Math.min(RULES.length - 1, f + ease(clamp((raw - f - HOLD) / (1 - HOLD))));
      bands.forEach((b, i) => {
        const top = i ? N + i * S : 0, low = H - (bands.length - i) * S, t = clamp(p - i + 1);
        b.style.transform = `translate3d(0,${(i ? low + (top - low) * t : 0).toFixed(1)}px,0)`;
        const open = clamp(1 - Math.abs(p - i));
        heads[i].style.transform = `scale(${(small + (1 - small) * open).toFixed(4)})`;
      });
      const k = Math.round(p);
      if (k !== now) { now = k; setOn(k); }
    };
    measure();
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onRefresh: (me) => { measure(); draw(me.progress * (RULES.length - 1 + HOLD)); },
      onUpdate: (me) => draw(me.progress * (RULES.length - 1 + HOLD)),
    });
    draw(st.progress * (RULES.length - 1 + HOLD));
    return () => st.kill();
  }, []);

  // only the open rule's machine runs, and only while it is on screen
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-10% 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  const tls = useRef([]);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      tls.current = DEMOS.map((d, i) => {
        if (!d) return null;
        const svg = root.current.querySelectorAll('.hw-demo')[i], tl = d.run(gsap.utils.selector(svg));
        return tl.pause(d.done);
      });
    }, root);
    return () => ctx.revert();
  }, []);
  useEffect(() => {
    if (reduced()) return;
    tls.current.forEach((tl, i) => { if (tl) { if (seen && i === on) tl.play(); else tl.pause(); } });
  }, [on, seen]);

  const go = (i) => glideTo(root.current.getBoundingClientRect().top + window.scrollY + (i + HOLD / 2) * step.current);
  return (
    <div ref={root} className="hw-rules">
      <ol className="hw-rulestick">
        {RULES.map((r, i) => (
          <li key={r.step} className={`hw-rule hw-rule--${i}${on === i ? ' is-on' : ''}`}>
            <h3><button type="button" className="hw-row" aria-current={on === i ? 'step' : undefined} onClick={() => go(i)}>
              <span className="hw-step">{r.step}</span><span className="hw-title">{r.t}</span>
            </button></h3>
            <div className="hw-body">
              <div className="hw-say">
                <p>{r.d}</p>
                {!DEMOS[i] && <Btn onClick={() => gate.current.approve()} tabIndex={on === i || reduced() ? 0 : -1}>Approve</Btn>}
              </div>
              <svg className="hw-demo" viewBox="0 0 640 420" aria-hidden="true">{DEMOS[i] ? DEMOS[i].art : <Gate ref={gate} live={seen && on === i} />}</svg>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
