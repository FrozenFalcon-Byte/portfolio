import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MAC } from '../content/v3';
import { ScrollTrigger } from '../lib/motion';
import { Arrow } from './Icons';

/* Pinned: the scroll turns the laptop to face you, opens the lid, lights
   the screen and then runs the three flagships on it one after another. */
const phase = (p) => (p < 0.3 ? 'closed' : p < 0.66 ? 'opening' : 'on');
const shotAt = (p) => Math.min(MAC.screens.length - 1, Math.floor(Math.max(0, (p - 0.66) / 0.34) * MAC.screens.length));

export default function Mac() {
  const sec = useRef(null), stage = useRef(null);
  const [st, setSt] = useState({ ph: 'closed', i: 0 });
  useEffect(() => {
    let alive = true, mac = null, trig = null;
    const boot = async () => {
      const { createMac } = await import('../three/macbook');
      if (!alive) return;
      mac = await createMac(stage.current, { shots: MAC.screens.map((s) => ({ ...s, src: `/work/${s.id}.webp` })) });
      if (!alive) { mac.destroy(); return; }
      trig = ScrollTrigger.create({
        trigger: sec.current, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (s) => {
          mac.progress = s.progress;
          const ph = phase(s.progress), i = shotAt(s.progress);
          setSt((o) => (o.ph === ph && o.i === i ? o : { ph, i }));
        },
      });
      mac.progress = trig.progress;
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '800px 0px' });
    io.observe(sec.current);
    return () => { alive = false; io.disconnect(); trig?.kill(); mac?.destroy(); };
  }, []);
  const cur = MAC.screens[st.i];
  return (
    <section ref={sec} className="mc" aria-label={MAC.title.join(' ')}>
      <div className="mc-pin">
        <div className={`mc-copy wrap${st.ph !== 'closed' ? ' off' : ''}`}>
          <h2 className="h-sans">{MAC.title[0]}<br />{MAC.title[1]}</h2>
          <div className="mc-side">
            <p>{MAC.text}</p>
          </div>
        </div>
        <div ref={stage} className="mc-stage" />
        <div className={`mc-now${st.ph === 'on' ? ' on' : ''}`}>
          <div className="mc-dots" aria-hidden="true">{MAC.screens.map((s, i) => <i key={s.id} className={i === st.i ? 'on' : ''} />)}</div>
          <div className="mc-now-t" key={cur.id}>
            <span className="label">Now running · {String(st.i + 1).padStart(2, '0')} / {String(MAC.screens.length).padStart(2, '0')}</span>
            <b>{cur.title}</b>
            <span>{cur.line}</span>
          </div>
          <Link to={`/work/${cur.id}`} className="pill">Open case study <Arrow /></Link>
        </div>
      </div>
    </section>
  );
}
