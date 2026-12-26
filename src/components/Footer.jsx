import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollTrigger, reduced } from '../lib/motion';
import { NAV, PERSON, SOCIALS } from '../content/site';
import Btn from './Btn';
import { openContact } from './Contact';

/* The sky, one tile at a time */
const SKY = [188, 230, 250], SKY2 = [178, 222, 245];

export default function Footer() {
  const root = useRef(null);
  const cv = useRef(null);
  const [time, setTime] = useState('');

  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const t = () => setTime(f.format(new Date()));
    t(); const id = setInterval(t, 5000);
    return () => clearInterval(id);
  }, []);

  // one canvas pixel per tile, scaled up by CSS, so the whole sky is a few KB
  useEffect(() => {
    const c = cv.current, ctx = c.getContext('2d');
    let W = 0, H = 0, noise = null, last = -1, p = 0;
    const size = () => {
      const cell = window.innerWidth < 700 ? 8 : Math.max(9, window.innerWidth / 150);
      W = Math.ceil(window.innerWidth / cell); H = Math.ceil(window.innerHeight / cell);
      c.width = W; c.height = H;
      noise = Float32Array.from({ length: W * H }, () => Math.random());
      last = -1; draw();
    };
    const draw = () => {
      if (p === last) return;
      last = p;
      const img = ctx.createImageData(W, H), d = img.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        // the sky fills from the bottom up; each tile has its own moment
        if (noise[i] * 0.75 + (1 - y / H) * 0.55 > p * 1.32) continue;
        const col = (x + y) % 2 ? SKY : SKY2;
        d.set([...col, 255], i * 4);
      }
      ctx.putImageData(img, 0, 0);
    };
    size();
    window.addEventListener('resize', size);
    if (reduced()) { p = 1; draw(); return () => window.removeEventListener('resize', size); }
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top 85%', end: 'bottom bottom', onUpdate: (s) => { p = Math.min(1, s.progress * 1.25); draw(); } });
    return () => { st.kill(); window.removeEventListener('resize', size); };
  }, []);

  return (
    <footer ref={root} className="ft">
      <div className="ft-stick">
        <canvas ref={cv} className="ft-sky" aria-hidden="true" />
        <div className="ft-card">
          <div className="ft-top">
            <i className="sq sq--tl" /><i className="sq sq--tr" /><i className="sq sq--bl" /><i className="sq sq--br" />
            <h2 className="h2">Tell me what<br />keeps breaking</h2>
            <p className="hand">I’m in Pune, it’s {time || 'late'} here</p>
            <Btn onClick={openContact}>Let’s talk</Btn>
          </div>
          <div className="ft-low">
            <ul>{NAV.map((n) => <li key={n.path}><Link to={n.path} className="ul">{n.label}</Link></li>)}</ul>
            <ul>{SOCIALS.map((s) => <li key={s.label}><a className="ul" href={s.href} {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : { download: 'Ajinkya-Chavan-Resume.pdf' })}>{s.label}</a></li>)}</ul>
            <span>© 2026 {PERSON.first} {PERSON.last}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
