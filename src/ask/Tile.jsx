import { Link } from 'react-router-dom';
import { Arrow } from '../components/Btn';
import { openContact } from '../components/Contact';

/* Where an answer comes from, or where a question can go. */
export default function Tile({ tag, title, note, color, to, href, contact, className = '', children, ...rest }) {
  const inside = (
    <>
      <i className="ak-tile-fill" aria-hidden="true" />
      <span className="ak-tag" aria-hidden="true">{tag}</span>
      <span className="ak-tile-text"><b>{title}</b>{note && <span>{note}</span>}</span>
      {children}
      {(to || href || contact) && <span className="ak-go"><Arrow /></span>}
    </>
  );
  const props = { className: `ak-tile ${className}`, style: { '--c': `var(--${color})` }, ...rest };
  if (to) return <Link to={to} {...props}>{inside}</Link>;
  if (contact) return <button type="button" onClick={openContact} {...props}>{inside}</button>;
  if (href) return <a href={href} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })} {...props}>{inside}</a>;
  return <div {...props}>{inside}</div>;
}
