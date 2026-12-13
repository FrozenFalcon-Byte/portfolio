import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV } from '../content/v3';
import { Mark } from './Nav';

/* andreas.vision's footer: the italic name, social chips, the nav, three
   city clocks, and the mark drawn huge in hatching. */
const CITIES = [
  ['Pune, IN', 'Asia/Kolkata', 'GMT+5:30', '◐'],
  ['London, UK', 'Europe/London', 'GMT+0', '○'],
  ['San Francisco, US', 'America/Los_Angeles', 'GMT−8', '◑'],
];
const fmt = (tz, d) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d);
const CHIPS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ajinkyachavan4829/', icon: 'in' },
  { label: 'GitHub', href: 'https://github.com/FrozenFalcon-Byte', icon: 'gh' },
  { label: 'Download résumé', href: '/resume.pdf', icon: '↓', download: 'Ajinkya-Chavan-Resume.pdf' },
  { label: 'Email', href: 'mailto:frozenfalcon8494@gmail.com', icon: '@' },
];
const MARK = ['01110', '00001', '01111', '10001', '01111'];

export default function Footer() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 10000); return () => clearInterval(t); }, []);
  return (
    <footer className="ft">
      <div className="ft-top wrap">
        <div>
          <p className="ft-name">Ajinkya<br />Chavan</p>
          <div className="ft-chips">
            {CHIPS.map((c) => <a key={c.label} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" download={c.download} className="ft-chip"><i>{c.icon}</i>{c.label}</a>)}
          </div>
        </div>
        <nav className="ft-nav" aria-label="Footer">
          <Link to="/">Home</Link>
          {NAV.map((p) => <Link key={p.path} to={p.path}>{p.label}</Link>)}
        </nav>
        <ul className="ft-clocks">
          {CITIES.map(([c, tz, off, ic], i) => (
            <li key={c} className={i === 0 ? 'here' : ''}><span className="ft-ic">{ic}</span><span>{c}</span><b>{fmt(tz, now)}</b><span className="ft-off">{off}</span></li>
          ))}
        </ul>
      </div>
      <svg className="ft-mark" viewBox="0 0 5 5" aria-hidden="true">
        <defs>
          <pattern id="ft-hatch" width="0.06" height="0.06" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="0.022" height="0.06" fill="#77ccff" />
          </pattern>
        </defs>
        {MARK.flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}${y}`} x={x} y={y} width="1.002" height="1.002" fill="url(#ft-hatch)" /> : null)))}
      </svg>
      <div className="ft-legal wrap"><span>© 2026 Ajinkya Chavan</span><span className="ft-m"><Mark size={14} /> Built from scratch in Pune</span></div>
    </footer>
  );
}
