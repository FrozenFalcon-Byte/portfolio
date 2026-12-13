import { useEffect, useRef, useState } from 'react';
import { AGENT_PROMPT } from '../content/v3';
import { gsap } from '../lib/motion';
import { useReveal } from '../lib/hooks';
import { Arrow } from './Icons';

/* andreas.vision's "Beyond work": a big centred heading with picture cards
   scattered around it at different depths, drifting at different speeds
   as you scroll. Ours: ask your own AI about me. */
const enc = encodeURIComponent(AGENT_PROMPT);
const TARGETS = [
  { id: 'claude', name: 'Claude', href: `https://claude.ai/new?q=${enc}` },
  { id: 'chatgpt', name: 'ChatGPT', href: `https://chatgpt.com/?q=${enc}` },
  { id: 'gemini', name: 'Gemini', href: 'https://gemini.google.com/app', copy: true },
];
// x (vw %), y (% of the tall stage), w px, aspect, depth: near cards are big
// and travel fast, far ones are small, soft and slow, so the heading floats
const CARDS = [
  { src: '/work/swarm.webp', x: 6, y: 8, w: 300, r: 4 / 3, d: 'near' },
  { src: '/work/finmcp.webp', x: 70, y: 4, w: 250, r: 4 / 5, d: 'mid' },
  { src: '/work/trailhead.webp', x: 76, y: 44, w: 320, r: 4 / 3, d: 'near' },
  { src: '/work/risk.webp', x: 4, y: 52, w: 230, r: 4 / 5, d: 'mid' },
  { src: '/work/nature.webp', x: 30, y: 0, w: 170, r: 4 / 3, d: 'far' },
  { src: '/work/signal.webp', x: 52, y: 74, w: 190, r: 4 / 5, d: 'far' },
  { src: '/work/fleet.webp', x: 24, y: 78, w: 280, r: 4 / 3, d: 'near' },
  { src: '/work/swarm.webp', x: 86, y: 80, w: 150, r: 1, d: 'far' },
];
const SPEED = { near: 1.4, mid: 0.8, far: 0.4 };

export default function Agents() {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useReveal(ref);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.bw-card').forEach((el) => {
        const k = SPEED[el.dataset.depth];
        gsap.fromTo(el, { y: 240 * k }, { y: -240 * k, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  const go = async (t) => {
    if (!t.copy) return;
    try { await navigator.clipboard.writeText(AGENT_PROMPT); setCopied(true); setTimeout(() => setCopied(false), 4000); } catch { /* opens anyway */ }
  };
  return (
    <section ref={ref} className="bw">
      <div className="bw-cards" aria-hidden="true">
        {CARDS.map((c, i) => (
          <div key={i} className="bw-card" data-depth={c.d}
            style={{ left: `min(${c.x}%, calc(100% - ${(c.w / 14.4).toFixed(2)}vw - 2vw))`, top: `${c.y}%`, width: `${(c.w / 14.4).toFixed(2)}vw`, aspectRatio: c.r, zIndex: c.d === 'near' ? 30 : c.d === 'mid' ? 10 : 1 }}>
            <img src={c.src} alt="" loading="lazy" />
          </div>
        ))}
      </div>
      <div className="bw-copy">
        <h2 className="h-sans rv">Ask your<br />own AI</h2>
        <p className="rv" style={{ '--d': '80ms' }}>Open your assistant with my résumé and this site already in context, then ask it whatever you’d ask me.</p>
        <div className="bw-acts rv" style={{ '--d': '140ms' }}>
          {TARGETS.map((t) => (
            <a key={t.id} href={t.href} target="_blank" rel="noreferrer" onClick={() => go(t)} className="pill nudge">
              {t.name}{t.copy && copied ? ' · copied, paste it' : ''} <Arrow />
            </a>
          ))}
        </div>
        <p className="bw-note rv">Gemini has no way to prefill, so its button copies the prompt first.</p>
      </div>
    </section>
  );
}
