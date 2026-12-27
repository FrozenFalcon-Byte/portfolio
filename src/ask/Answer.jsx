import { memo, useMemo } from 'react';
import { PERSON } from '../content/site';
import { split } from './sources';
import Tile from './Tile';

const Said = memo(function Said({ item, hot, setHot }) {
  const writing = item.status === 'writing';
  const parts = useMemo(() => split(item.a, item.src, writing), [item.a, item.src, writing]);
  return (
    <p className="ak-said">
      {parts.map((p, i) => (p.marks ? (
        <span key={i} className="ak-tied">
          {p.word}
          {p.marks.map((n) => (
            <span key={n} className={`ak-mark${hot === n ? ' is-hot' : ''}`} data-n={n} onPointerEnter={() => setHot(n)} onPointerLeave={() => setHot(0)}>
              <span className="ak-sr"> (source </span>{n}<span className="ak-sr">)</span>
            </span>
          ))}
          {p.tail}
        </span>
      ) : <span key={i}>{p.text}</span>))}
      {writing && <i className="ak-caret" aria-hidden="true" />}
    </p>
  );
});

export default function Answer({ item, hot, setHot, again, busy }) {
  const { status, src } = item;
  const cited = useMemo(() => new Set([...item.a.matchAll(/\[([\d,\s]+)\]/g)].flatMap((m) => m[1].split(',').map(Number))), [item.a]);
  const over = status === 'done' || status === 'stopped' || status === 'error';
  return (
    <>
      <div className="ak-answer" aria-busy={!over}>
        {status === 'finding' && <p className="ak-said ak-finding">Looking through the site<i className="ak-caret" aria-hidden="true" /></p>}
        {item.a && <Said item={item} hot={hot} setHot={setHot} />}
        {item.note && (
          <div className="ak-note">
            <p className={item.a ? '' : 'ak-said'}>{item.note}{status === 'error' && <> Email works too: <a className="ak-link" href={`mailto:${PERSON.email}`}>{PERSON.email}</a></>}</p>
            <button type="button" className="ak-chip" onClick={() => again(item)} disabled={busy}>Try again</button>
          </div>
        )}
      </div>
      <div className="ak-src">
        {src.length > 0 && (
          <ul aria-label="Sources">
            {src.map((s, i) => {
              const off = status === 'done' && !cited.has(s.n);
              return (
                <li key={s.n} style={{ '--i': i }}>
                  <Tile {...s} score={undefined} n={undefined} tag={s.n} className={`${off ? 'is-off' : ''}${hot === s.n ? ' is-hot' : ''}`} data-src={s.n}
                    note={off ? `${s.note} · not used` : s.note}
                    onPointerEnter={() => setHot(s.n)} onPointerLeave={() => setHot(0)} onFocus={() => setHot(s.n)} onBlur={() => setHot(0)} />
                </li>
              );
            })}
          </ul>
        )}
        {status === 'finding' && !src.length && <ul aria-hidden="true">{[0, 1, 2, 3].map((i) => <li key={i} className="ak-slot" style={{ '--i': i }} />)}</ul>}
      </div>
    </>
  );
}
