import { useEffect, useRef, useState } from 'react';
import { AGENT_PROMPT } from '../content/v3';
import { BADGES } from '../content/site';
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
// x, y in % of the stage, w in px, depth 0..1 (deeper = smaller, slower, fainter)
const CARDS = [
  { src: '/work/swarm.webp', x: 4, y: 22, w: 230, z: 0.2 },
  { src: '/work/finmcp.webp', x: 13, y: 52, w: 260, z: 0.9 },
  { src: BADGES[0].img, x: 9, y: 6, w: 120, z: 0.5, badge: true },
  { src: '/work/trailhead.webp', x: 74, y: 12, w: 220, z: 0.4 },
  { src: BADGES[1].img, x: 80, y: 46, w: 128, z: 0.8, badge: true },
  { src: '/work/risk.webp', x: 68, y: 62, w: 250, z: 1 },
  { src: BADGES[2].img, x: 28, y: 76, w: 110, z: 0.3, badge: true },
  { src: '/work/nature.webp', x: 30, y: 2, w: 170, z: 0.15 },
  { src: BADGES[3].img, x: 58, y: 80, w: 116, z: 0.6, badge: true },
  { src: '/work/signal.webp', x: 57, y: 0, w: 150, z: 0.1 },
];

export default function Agents() {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useReveal(ref);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.bw-card').forEach((el) => {
        const z = Number(el.dataset.z);
        gsap.fromTo(el, { y: 160 * (0.4 + z) }, { y: -160 * (0.4 + z), ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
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
          <div key={i} className={`bw-card${c.badge ? ' bw-card--badge' : ''}`} data-z={c.z}
            style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w, '--s': 0.78 + c.z * 0.22, opacity: 0.55 + c.z * 0.45, zIndex: Math.round(c.z * 10) }}>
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
