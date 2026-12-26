import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV, PERSON, SOCIALS } from '../content/site';
import Btn from './Btn';
import { openContact } from './Contact';

export default function Footer() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const t = () => setTime(f.format(new Date()));
    t(); const id = setInterval(t, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="ft">
      <div className="ft-stick">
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
