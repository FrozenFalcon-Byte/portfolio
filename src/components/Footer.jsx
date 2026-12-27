import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV, PERSON, SOCIALS } from '../content/site';
import { reduced } from '../lib/motion';
import Columns from '../mosaic/Columns';
import useBeat from '../mosaic/useBeat';
import useNarrow from '../mosaic/useNarrow';
import Btn from './Btn';
import { openContact } from './Contact';
import '../styles/footer.css';

/* outlines and colours, cell by cell: two columns at the sides, or two rows on a narrow screen */
const TALL = [
  { map: '1l 12 s3 os as 43 sk 12', fill: '.p ll gc a. .b tt lc a.' },
  { map: 'k2 1s 12 43 as a4 4o 12', fill: 'g. .c ac bl .g l. .a p.' },
];
const FLAT = [
  { map: '12so 43as', fill: 'llg. .bca' },
  { map: 'sa12 ok43', fill: 'g.ac lcb.' },
];

export default function Footer() {
  const narrow = useNarrow(900), [left, right] = narrow ? FLAT : TALL;
  const [time, setTime] = useState('');
  const root = useRef(null), a = useRef(null), b = useRef(null), side = useRef(0);

  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const t = () => setTime(f.format(new Date()));
    t(); const id = setInterval(t, 5000);
    return () => clearInterval(id);
  }, []);

  // the two columns come in from opposite ends as the footer scrolls up
  useEffect(() => {
    if (reduced()) return undefined;
    const el = root.current;
    const on = () => {
      const top = el.getBoundingClientRect().top / window.innerHeight;
      if (top < 1.2) el.style.setProperty('--in', Math.max(0, Math.min(1, top)).toFixed(4));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useBeat(root, () => { side.current ^= 1; (side.current ? a : b).current?.(2); }, 1000);

  return (
    <footer className="ft" ref={root}>
      <div className="ft-stick">
        <div className="ft-side ft-side--a"><Columns key={`a${narrow}`} beat={a} {...left} /></div>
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
        <div className="ft-side ft-side--b"><Columns key={`b${narrow}`} beat={b} {...right} /></div>
      </div>
    </footer>
  );
}
