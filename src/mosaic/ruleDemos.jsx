import { gsap } from '../lib/motion';

/* One small machine per rule, in the order of RULES. Each has a drawing on a
   640 by 420 field and `run(q)`, which returns a looping timeline. `done` is
   the moment to show when motion is off. Colours never repeat the band's own. */
const Q4 = ['M0 0H-100A100 100 0 0 1 0 -100Z', 'M0 0V-100A100 100 0 0 1 100 0Z', 'M0 0H100A100 100 0 0 1 0 100Z', 'M0 0V100A100 100 0 0 1 -100 0Z'];

/* 1. A plain line of three steps. What goes in as a dot comes out whole. */
const pipeline = {
  done: 0.9,
  art: (
    <>
      <path d="M0 210H640" stroke="#000" strokeWidth="3" />
      <circle className="d-p" cy="210" r="18" />
      <path className="d-p" d="M-48 258A96 96 0 0 1 48 162V258Z" fill="#fa8e66" />
      <path className="d-p" d="M-52 236A52 52 0 0 1 52 236Z" fill="#fa8e66" />
      <circle className="d-p" cy="210" r="52" fill="#fa8e66" />
      {[50, 265, 480].map((x) => <rect key={x} className="d-b" x={x} y="80" width="110" height="260" fill="#fff" />)}
    </>
  ),
  run: (q) => {
    const at = [-60, 105, 320, 535, 750], tl = gsap.timeline({ repeat: -1, defaults: { ease: 'none' } });
    q('.d-p').forEach((el, i) => tl.fromTo(el, { x: at[i] }, { x: at[i + 1], duration: 2 }, 0));
    tl.fromTo(q('.d-b'), { scaleY: 1, svgOrigin: '320 340' }, { keyframes: [{ scaleY: 0.86, duration: 0.22, ease: 'power2.out' }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut' }], stagger: 0.12 }, 0);
    return tl;
  },
};

/* 2. The answer opens up and shows what it was made of. */
const working = {
  done: 1.8,
  art: (
    <g transform="translate(320 210)">
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => <line key={i} className="d-l" x2={x * 130} y2={y * 95} stroke="#000" strokeWidth="4" />)}
      {Q4.map((d, i) => <path key={d} className="d-q" d={d} fill={['#fa8e66', '#c4f041', '#f3bd77', '#fff'][i]} />)}
      <circle className="d-c" r="101" />
    </g>
  ),
  run: (q) => gsap.timeline({ repeat: -1, repeatDelay: 0.7, yoyo: true, defaults: { ease: 'loop', duration: 1 } })
    .fromTo(q('.d-c'), { scale: 1 }, { scale: 0.14, transformOrigin: '50% 50%' }, 0.2)
    .fromTo(q('.d-q'), { x: 0, y: 0 }, { x: (i) => [-1, 1, 1, -1][i] * 130, y: (i) => [-1, -1, 1, 1][i] * 95, stagger: 0.07 }, 0.4)
    .fromTo(q('.d-l'), { attr: { x2: 0, y2: 0 } }, { attr: { x2: (i) => [-1, 1, 1, -1][i] * 130, y2: (i) => [-1, -1, 1, 1][i] * 95 }, stagger: 0.07 }, 0.4)
    .to({}, { duration: 1.4 }),
};

/* 4. Each try is held against the best so far. Better ones move the line. */
const H = [130, 90, 210, 160, 320];
const evals = {
  done: 'end',
  art: (
    <>
      {H.map((h, i) => <rect key={h} className="d-v" x={50 + i * 112} y={390 - h} width="92" height={h} fill="#fff" />)}
      <path d="M0 390H640" stroke="#000" strokeWidth="3" />
      <g className="d-m"><path d="M20 390H620" stroke="#000" strokeWidth="5" /><rect x="8" y="378" width="24" height="24" /></g>
    </>
  ),
  run: (q) => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.2 }), v = q('.d-v');
    let best = 0;
    tl.set(v, { scaleY: 0, transformOrigin: '50% 100%', fill: '#fff' }, 0).set(q('.d-m'), { y: 0 }, 0);
    H.forEach((h, i) => {
      const t = 0.2 + i * 1.15;
      tl.to(v[i], { scaleY: 1, duration: 0.7, ease: 'loop' }, t);
      if (h > best) {
        best = h;
        tl.to(q('.d-m'), { y: -h, duration: 0.7, ease: 'loop' }, t).to(v[i], { fill: '#c4f041', duration: 0.15, ease: 'none' }, t + 0.7);
      } else tl.to(v[i], { scaleY: 12 / h, duration: 0.45, ease: 'power3.in' }, t + 0.75);
    });
    return tl.addLabel('end').to({}, { duration: 1.5 }).to(v, { scaleY: 0, duration: 0.6, stagger: 0.04, ease: 'loop' }).to(q('.d-m'), { y: 0, duration: 0.7, ease: 'loop' }, '<');
  },
};

/* 5. A mess, put away one row at a time. */
const T = [
  ['M0 100A100 100 0 0 1 100 0V100Z', '#fa8e66', -190, 40], ['M0 0A100 100 0 0 1 100 100H0Z', '#f3bd77', 40, 210], ['M0 0H100V100H0Z', '#fff', 200, -30],
  ['M0 0H100V100A100 100 0 0 1 0 0Z', '#bce6fa', 150, 130], ['M0 0H100A100 100 0 0 1 0 100Z', '#c4f041', -200, 60], ['M0 0H100V50A50 50 0 0 1 0 50Z', '#fa8e66', 90, -110],
  ['M0 0H100V100H0Z', '#c4f041', -140, -60], ['M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z', '#fff', -190, 20], ['M0 100V0A100 100 0 0 1 100 100Z', '#f3bd77', 160, -10],
];
const tidy = {
  done: 'end',
  art: <g>{T.map(([d, c], i) => <g key={i} transform={`translate(${170 + (i % 3) * 100} ${60 + Math.floor(i / 3) * 100})`}><path className="d-t" d={d} fill={c} /></g>)}</g>,
  run: (q) => {
    const t = q('.d-t'), tl = gsap.timeline({ repeat: -1 });
    t.forEach((el, i) => tl.fromTo(el, { x: T[i][2], y: T[i][3] }, { x: 0, y: 0, duration: 0.9, ease: 'loop' }, 0.3 + Math.floor(i / 3) * 0.75 + (i % 3) * 0.08));
    tl.addLabel('end').to({}, { duration: 1.7 });
    t.forEach((el, i) => tl.to(el, { x: T[i][2], y: T[i][3], duration: 0.8, ease: 'loop' }, `end+=${1.7 + i * 0.03}`));
    return tl;
  },
};

/* 3. Work queues at the gate. Only a person can open it: see Gate.jsx. */
export const DEMOS = [pipeline, working, null, evals, tidy];
