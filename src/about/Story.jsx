import { useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { STORY } from '../content/site';
import { CHAPTERS, LENGTH, STILLS, createRun, look } from './run';

const PACE = 0.55;                   // scroll per beat, in squares

/* Three chapters on one ground line. The page holds still and the scroll walks. */
export default function Story() {
  const root = useRef(null), canvas = useRef(null), track = useRef(null);
  const still = reduced();

  useLayoutEffect(() => {
    const el = root.current;
    if (reduced()) return drawStills(el);
    const box = canvas.current, run = createRun(box), notes = [...track.current.querySelectorAll('.st-note')], marks = [...track.current.querySelectorAll('.st-mark')];
    let W = 0, H = 0, A = 60, gut = 0, anchor = 0, start = 0, travel = 1, u = -1, widths = [];
    const size = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), slim = window.innerWidth < 760;
      W = box.parentElement.clientWidth; H = box.parentElement.clientHeight;
      A = Math.max(34, Math.min(slim ? 56 : W * 0.052, H * (slim ? 0.067 : 0.083)));
      gut = rem * (slim ? 1.25 : 3.2); anchor = W * (slim ? 0.62 : 0.52);
      el.style.setProperty('--ground', `${A * 1.85}px`);
      travel = LENGTH * PACE * A; el.style.height = `${H + travel}px`;
      run.size(W, H, A, Math.round(H - A * 1.85) + 0.25);
      widths = notes.map((n) => n.offsetWidth);
      start = el.getBoundingClientRect().top + window.scrollY;
      u = -1; tick(gsap.ticker.time, 0);
    };
    function tick(t, ms) {
      start = el.getBoundingClientRect().top;
      if (ms && (start > H * 1.05 || start < -travel - H * 1.05)) return;      // size() always places the words
      const goal = Math.min(1, Math.max(0, -start / travel)) * LENGTH;
      u = u < 0 ? goal : u + (goal - u) * (1 - Math.exp(-ms / 70));
      if (Math.abs(goal - u) < 0.002) u = goal;
      const cam = Math.max(0, look(u) * A - anchor);
      run.draw(u, cam, t);
      // a chapter's words come in with its ground, wait at the margin, and are pushed out by the next
      const at = CHAPTERS.map((c, i) => (i ? c * A - cam + A : gut));
      notes.forEach((n, i) => {
        const next = at[i + 1] ?? 1e6, x = Math.min(Math.max(gut, at[i]), Math.max(gut, next) === gut ? gut - 1e4 : next - widths[i] - A);
        n.style.transform = `translate3d(${Math.min(x, W * 1.5)}px,0,0)`;
        marks[i].style.transform = `translate3d(${(i ? CHAPTERS[i] * A + A : gut) - cam}px,0,0)`;
      });
    }
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box.parentElement);
    document.fonts.ready.then(() => { widths = notes.map((n) => n.offsetWidth); });
    gsap.ticker.add(tick);
    return () => { ro.disconnect(); gsap.ticker.remove(tick); };
  }, []);

  return (
    <section ref={root} className={`st${still ? ' st--still' : ''}`} aria-label={STORY.map((s) => s.kicker).join(', ')}>
      <div className="st-stage">
        {!still && <canvas ref={canvas} aria-hidden="true" />}
        <div ref={track} className="st-track">
          {STORY.map((s) => (
            <article key={s.kicker} className="st-ch">
              <p className="st-mark"><i className="sq" />{s.kicker}</p>
              <div className="st-note">
                <h2 className="h2">{s.title}</h2>
                <p>{s.body}</p>
              </div>
              {still && <canvas className="st-still" aria-hidden="true" />}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function drawStills(el) {
  const all = [...el.querySelectorAll('.st-still')];
  const draw = () => all.forEach((cv, i) => {
    const w = el.clientWidth, a = Math.min(60, Math.max(30, w / 15)), h = Math.round(a * 7.2), run = createRun(cv);
    cv.style.height = `${h}px`;
    run.size(w, h, a, Math.round(h - a * 1.5));
    run.draw(STILLS[i], look(STILLS[i]) * a - w * (w < 760 ? 0.62 : 0.55), 0);
  });
  draw(); document.fonts.ready.then(draw);
  const ro = new ResizeObserver(draw);
  ro.observe(el);
  return () => ro.disconnect();
}
