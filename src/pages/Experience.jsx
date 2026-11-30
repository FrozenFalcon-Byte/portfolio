import React, { useEffect, useRef, useState } from 'react';
import { CHAPTERS, FOOTPRINT } from '../content/more';
import { Button, Display, DrawPath, Pill } from '../ds';
import { gsap, ScrollTrigger, reduced } from '../lib/motion';
import { ui } from '../lib/ui';

/* ------------------------------------------------------------------
   /experience: the Emerson internship, as architecture (v1's
   ExperienceDetail, redrawn).

   Shallow on content, deep on structure: the work is Emerson's, the
   shape of it is mine to show. Each system is a chapter whose graph
   stays pinned on one side while its notes scroll past on the other.
   The note being read lights the nodes it talks about.
   ------------------------------------------------------------------ */
const PATH = 'M-40 200 C 200 40, 380 320, 560 180 C 700 70, 620 -10, 560 90 C 480 220, 860 360, 1060 200 S 1380 80, 1500 220';
const NODE_H = 46;
const nodeW = (t) => Math.round(t.length * 8.6 + 40);

const edgePath = (a, b, kind) => {
  if (kind === 'retry') {
    // a loop that bows out below the straight edge, so it reads as "back"
    const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
    const dx = b.x - a.x; const dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1;
    const k = 90;
    return `M${a.x} ${a.y} Q ${mx + (-dy / len) * -k} ${my + (dx / len) * -k} ${b.x} ${b.y}`;
  }
  return `M${a.x} ${a.y} L ${b.x} ${b.y}`;
};

const Board = ({ ch, lit }) => {
  const ref = useRef(null);
  const at = Object.fromEntries(ch.nodes.map((n) => [n.id, n]));
  useEffect(() => {
    const el = ref.current;
    const edges = el.querySelectorAll('.xp-edge');
    const nodes = el.querySelectorAll('.xp-node-in');
    if (reduced()) return undefined;
    gsap.set(edges, { strokeDasharray: '1 1', strokeDashoffset: 1 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' } })
      .fromTo(nodes, { scale: 0.3, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'back.out(2.2)' }, 0)
      .to(edges, { strokeDashoffset: 0, duration: 0.7, stagger: 0.06, ease: 'power2.inOut' }, 0.25);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);
  return (
    <svg ref={ref} className={`xp-board xp-board--${ch.tone}`} viewBox={`0 0 ${ch.board.w} ${ch.board.h}`} role="img" aria-label={`${ch.name}: ${ch.nodes.map((n) => n.id).join(', ')}`}>
      {ch.edges.map(([a, b, kind]) => {
        const on = lit.includes(a) && lit.includes(b);
        return <path key={`${a}-${b}-${kind || ''}`} className={`xp-edge ${kind ? `xp-edge--${kind}` : ''} ${on ? 'is-on' : ''}`} d={edgePath(at[a], at[b], kind)} pathLength="1" />;
      })}
      {ch.nodes.map((n) => {
        const w = nodeW(n.id);
        return (
          <g key={n.id} className={`xp-node ${lit.includes(n.id) ? 'is-on' : ''}`} transform={`translate(${n.x} ${n.y})`}>
            <g className="xp-node-in">
              <rect x={-w / 2} y={-NODE_H / 2} width={w} height={NODE_H} rx={NODE_H / 2} />
              <text y="6" textAnchor="middle">{n.id}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

const Chapter = ({ ch }) => {
  const ref = useRef(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const notes = ref.current.querySelectorAll('.xp-note');
    const sts = Array.from(notes).map((n, i) => ScrollTrigger.create({
      trigger: n, start: 'top 60%', end: 'bottom 60%',
      onToggle: (s) => { if (s.isActive) setOn(i); },
    }));
    return () => sts.forEach((s) => s.kill());
  }, []);
  return (
    <section ref={ref} className={`xp-ch xp-ch--${ch.tone}`} aria-labelledby={`xp-${ch.id}`}>
      <header className="xp-ch-head">
        <span className="xp-n">{ch.n}</span>
        <div>
          <h2 id={`xp-${ch.id}`} className="ds-display ds-display--m">{ch.name}</h2>
          <span className="ds-label">{ch.sub}</span>
        </div>
        <p className="ds-lead">{ch.lead}</p>
      </header>
      <div className="xp-grid">
        <div className="xp-stick"><Board ch={ch} lit={ch.notes[on].hl} /></div>
        <ol className="xp-notes">
          {ch.notes.map((n, i) => (
            <li key={n.k} className={`xp-note ${i === on ? 'is-on' : ''}`}>
              <span className="ds-label">{String(i + 1).padStart(2, '0')} · {n.hl.join(' · ')}</span>
              <h3>{n.k}</h3>
              <p>{n.v}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

const Experience = () => (
  <>
    <section className="pg-head xp-head">
      <DrawPath className="pg-loop" d={PATH} viewBox="0 0 1440 340" width={40} start="top 90%" preserve="none" />
      <Display as="h1" size="xl" duo play="reveal" lines={['Two agents', 'at Emerson']} />
      <div className="pg-pills">
        <Pill tone="ink" tilt={-5} size="lg" delay={0.4}>PMO AI/ML Intern</Pill>
        <Pill tone="lime" tilt={4} size="lg" delay={0.5}>Dec 2025 – now</Pill>
        <Pill tone="violet" tilt={-2} size="lg" delay={0.6}>In production</Pill>
      </div>
      <p className="ds-lead pg-intro">The work is Emerson’s, so this page shows the shape of it: the graphs, and why each node is there. No queries, no columns, no numbers.</p>
    </section>

    <div className="xp-foot" aria-label="Stack used">
      {FOOTPRINT.map((t, i) => <Pill key={t} tone={['outline', 'violet', 'outline', 'ink'][i % 4]} tilt={((i * 5) % 7) - 3} delay={i * 0.03}>{t}</Pill>)}
    </div>

    {CHAPTERS.map((ch) => <Chapter key={ch.id} ch={ch} />)}

    <section className="xp-end">
      <Display size="m" duo lines={['Want the long', 'version?']} />
      <div className="pr-btns">
        <Button variant="violet" size="lg" arrow onClick={ui.openTalk}>Ask me in person</Button>
        <Button to="/work" size="lg">See the side projects</Button>
      </div>
    </section>
  </>
);

export default Experience;
