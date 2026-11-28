import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   The stack, from v1, in v2's colours.

   Five layers stand side by side like volumes on a shelf. One is
   pulled out and open: it takes most of the width, filled with its
   colour, and lists its tools in large type. The others stay closed as
   narrow spines with their names set sideways, so the whole stack is
   always in view.

   On a wide screen the shelf pins and the scroll opens the layers one
   after another (snapping to each); clicking a spine scrolls to its
   place. On a narrow screen the layers stack as rows and a tap opens one.
   ------------------------------------------------------------------ */
const LAYERS = [
  { n: '01', title: 'Languages', tone: 'lime', blurb: 'The base layer. Typed, compiled or scripted, whatever the problem is actually shaped like.', items: ['Python', 'Java', 'C++', 'JavaScript', 'TypeScript', 'SQL'] },
  { n: '02', title: 'GenAI & ML', tone: 'violet', blurb: 'Where most of the work happens now: agent graphs, retrieval, and the evaluation loops around them.', items: ['LangGraph', 'LangChain', 'RAG', 'MCP', 'A2A', 'Azure OpenAI', 'TimeGPT', 'Scikit-Learn', 'TensorFlow', 'Keras'] },
  { n: '03', title: 'Web', tone: 'cyan', blurb: 'Models are useless behind a bad interface. Front to back, so the system ships whole.', items: ['React', 'TypeScript', 'FastAPI', 'Supabase', 'PostgreSQL', 'Streamlit'] },
  { n: '04', title: 'Cloud', tone: 'pink', blurb: 'Where it runs when it stops running on a laptop.', items: ['Azure', 'Azure AI', 'App Service', 'AWS S3', 'AWS EC2', 'Vercel', 'Render', 'Firebase'] },
  { n: '05', title: 'Tooling', tone: 'ink', blurb: 'Reproducible environments and version control, because "works on my machine" is not a deployment.', items: ['Git', 'GitHub Actions', 'Docker', 'Hugging Face'] },
];
const GROW = 7.5;

const StackShelf = () => {
  const shelfRef = useRef(null);
  const stRef = useRef(null);
  const [on, setOn] = useState(0);

  // The open page is laid out at its open width, so widening a spine
  // only uncovers it and never reflows the words.
  useEffect(() => {
    const shelf = shelfRef.current;
    const size = () => {
      const gap = parseFloat(getComputedStyle(shelf).columnGap) || 10;
      const n = LAYERS.length;
      shelf.style.setProperty('--open-w', `${Math.floor(((shelf.clientWidth - gap * (n - 1)) * GROW) / (GROW + n - 1))}px`);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(shelf);
    return () => ro.disconnect();
  }, []);

  // Arrival: the spines rise one after another.
  useEffect(() => {
    if (reduced()) return undefined;
    const t = gsap.fromTo(shelfRef.current.children, { y: 80, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: 'back.out(1.3)',
      scrollTrigger: { trigger: shelfRef.current, start: 'top 85%' },
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, []);

  // Wide screens: pin, and let the scroll open each layer in turn.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      const n = LAYERS.length;
      const st = ScrollTrigger.create({
        trigger: shelfRef.current.closest('.ss'),
        start: 'top top',
        end: () => `+=${window.innerHeight * 0.7 * (n - 1)}`,
        pin: true,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power2.inOut' },
        onUpdate: (self) => {
          const k = Math.round(self.progress * (n - 1));
          setOn((cur) => (cur === k ? cur : k));
        },
      });
      stRef.current = st;
      return () => { stRef.current = null; };
    });
    return () => mm.revert();
  }, []);

  // The open layer's contents settle in once its spine has widened.
  useEffect(() => {
    const open = shelfRef.current.querySelector('.ss-col.is-on .ss-open');
    if (!open || reduced()) return undefined;
    const t = gsap.fromTo(open.querySelectorAll('.ss-o-head, .ss-blurb, .ss-tool'), { y: 22, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.6, stagger: 0.03, delay: 0.18, ease: 'back.out(1.4)', overwrite: true,
    });
    return () => t.kill();
  }, [on]);

  const pick = (k) => {
    const st = stRef.current;
    if (!st) { setOn(k); return; }
    const y = st.start + (st.end - st.start) * (k / (LAYERS.length - 1));
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const total = LAYERS.reduce((n, l) => n + l.items.length, 0);
  return (
    <section className="ss" aria-labelledby="ss-h">
      <div className="ss-head">
        <span className="ds-label">What I work with</span>
        <h2 id="ss-h" className="ds-display ss-h">Assembled<br />layer by layer</h2>
        <span className="ss-note">{total} tools · 5 layers</span>
      </div>
      <ol className="ss-shelf" ref={shelfRef}>
        {LAYERS.map((l, k) => {
          const open = k === on;
          return (
            <li key={l.n} className={`ss-col ss-col--${l.tone}${open ? ' is-on' : ''}`}>
              <button type="button" className="ss-spine" onClick={() => pick(k)} aria-expanded={open} aria-controls={`ss-open-${k}`} data-cursor={open ? undefined : l.title} tabIndex={open ? -1 : 0}>
                <span className="ss-n">{l.n}</span>
                <span className="ss-sname">{l.title}</span>
                <span className="ss-count">{l.items.length}</span>
              </button>
              <div className="ss-open" id={`ss-open-${k}`} aria-hidden={!open}>
                <div className="ss-o-head"><span className="ss-n">{l.n}</span><span className="ss-oname">{l.title}</span></div>
                <p className="ss-blurb">{l.blurb}</p>
                <ul className="ss-tools">{l.items.map((w) => <li key={w} className="ss-tool">{w}</li>)}</ul>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default StackShelf;
