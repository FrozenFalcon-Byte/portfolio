import { useEffect, useRef, useState } from 'react';
import { MAC } from '../content/v3';
import { ScrollTrigger } from '../lib/motion';

const CAPS = ['Closed, 1.13 cm thin', 'The lid lifts', 'FinMCP, live on the 13.6" screen'];

/* Pinned: the scroll turns the laptop to face you, opens the lid and
   lights the screen with a flagship build. */
export default function Mac() {
  const sec = useRef(null), stage = useRef(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    let alive = true, mac = null, st = null;
    const boot = async () => {
      const { createMac } = await import('../three/macbook');
      if (!alive) return;
      mac = await createMac(stage.current, { shotSrc: `/work/${MAC.screen}.webp` });
      if (!alive) { mac.destroy(); return; }
      st = ScrollTrigger.create({
        trigger: sec.current, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (s) => { mac.progress = s.progress; setStep(s.progress < 0.3 ? 0 : s.progress < 0.62 ? 1 : 2); },
      });
      mac.progress = st.progress;
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '800px 0px' });
    io.observe(sec.current);
    return () => { alive = false; io.disconnect(); st?.kill(); mac?.destroy(); };
  }, []);
  return (
    <section ref={sec} className="mc" aria-label={MAC.title}>
      <div className="mc-pin">
        <div className={`mc-copy wrap${step > 0 ? ' off' : ''}`}>
          <h2 className="h-sans">{MAC.title}</h2>
          <p>{MAC.text}</p>
        </div>
        <div ref={stage} className="mc-stage" />
        <div className="mc-steps">
          {CAPS.map((c, i) => <span key={c} className={i === step ? 'on' : ''}>{c}</span>)}
        </div>
      </div>
    </section>
  );
}
