import { useEffect, useLayoutEffect, useRef } from 'react';
import { reduced } from '../lib/motion';
import { any, place, shape, slides } from './shapes';

const TONE = { l: 'lime', p: 'pale', c: 'coral', a: 'apricot', b: 'sky', t: 'steel', g: 'sage' };

/* A plain mosaic with no words in it. `map` gives each cell its outline,
   `fill` its colour at the start (a dot is a gap). Pieces step into the gaps:
   on `beat`, and out of the way of the pointer. */
export default function Columns({ map, fill, className = '', beat }) {
  const root = useRef(null);
  const w = map.split(' ')[0].length, h = map.split(' ').length;
  const cells = map.replace(/ /g, ''), start = [...fill.replace(/ /g, '')];
  const at = useRef(start.flatMap((c, i) => (c === '.' ? [] : [i]))).current;
  const last = useRef(-1);
  const colors = start.filter((c) => c !== '.');

  const put = (i, d = 0) => {
    const el = root.current.children[i], c = at[i];
    place(el, c % w, Math.floor(c / w), 1, d);
    shape(el, cells[c]);
  };
  useLayoutEffect(() => { at.forEach((_, i) => put(i)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const step = (n = 2) => {
    for (let k = 0; k < n; k += 1) {
      const can = slides(at, w, h).filter((m) => m.i !== last.current);
      if (!can.length) return;
      const m = any(can);
      at[m.i] = m.to; last.current = m.i; put(m.i, k * 0.12);
    }
  };
  useEffect(() => { if (beat) beat.current = step; });

  const flee = (e, i) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const can = slides(at, w, h).filter((m) => m.i === i);
    if (can.length) { at[i] = any(can).to; last.current = i; put(i); } else shape(root.current.children[i], cells[at[i]] === 'o' ? 's' : 'o');
  };
  return (
    <div ref={root} className={`mz ${className}`} style={{ '--w': w, '--h': h }} aria-hidden="true">
      {colors.map((c, i) => <i key={i} className={`mz-t mz-${TONE[c]}`} onPointerEnter={(e) => flee(e, i)} onPointerLeave={() => put(i)} />)}
    </div>
  );
}
