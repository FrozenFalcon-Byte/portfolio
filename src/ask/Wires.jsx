import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const same = (a, b) => a.length === b.length && a.every((x, i) => x.key === b[i].key && x.d === b[i].d && x.hot === b[i].hot);

/* Right-angled lines between things on the page, drawn over it and measured from it.
   `read(box)` returns [{ key, from: [x, y], to: [x, y], lane: 0..1, hot, late }] in the parent's space. */
export default function Wires({ read, watch, idle = true }) {
  const svg = useRef(null);
  const [wires, setWires] = useState([]);
  const latest = useRef(read);
  latest.current = read;

  const measure = useCallback(() => {
    const host = svg.current?.parentElement;
    if (!host) return;
    const box = host.getBoundingClientRect();
    const next = (latest.current(box) || []).map((w) => {
      const [x0, y0] = w.from.map(Math.round), [x1, y1] = w.to.map(Math.round);
      const lane = Math.round(x0 + (x1 - x0) * w.lane);
      return { ...w, x: x0, y: y0, d: Math.abs(y1 - y0) < 3 ? `M${x0} ${y0}H${x1}` : `M${x0} ${y0}H${lane}V${y1}H${x1}` };
    });
    setWires((old) => (same(old, next) ? old : next));
  }, []);

  useLayoutEffect(measure, [measure, ...watch]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(svg.current.parentElement);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <>
      <svg ref={svg} className="ak-wires" aria-hidden="true">
        {wires.map((w) => <path key={w.key} d={w.d} pathLength="1" className={w.hot ? 'is-hot' : ''} style={{ '--late': `${w.late || 0}s` }} />)}
      </svg>
      {wires.map((w, i) => (
        <span key={w.key} aria-hidden="true">
          {w.node !== false && <i className="ak-node" style={{ transform: `translate(${w.x}px, ${w.y}px)` }} />}
          {idle && <i className={`ak-bit${w.back ? ' is-back' : ''}${w.fast ? ' is-fast' : ''}`} style={{ offsetPath: `path("${w.d}")`, '--i': i }} />}
        </span>
      ))}
    </>
  );
}
