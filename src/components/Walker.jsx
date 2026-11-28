import React, { useEffect, useId, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   The hero walker, drawn frame by frame after the reference.

   Proportions and construction follow it: a small head with a tall
   swept-back pompadour and wayfarers, a long neck into a high collar,
   a boxy jacket down past the hips, a board tucked under the near arm
   with the hand hooked under its bottom edge, long legs in flared
   trousers, low-top canvas sneakers.

   Everything runs on a 15fps clock, so it moves in drawn frames, not
   tweens. One loop is 72 frames (4.8s), like the reference:

     frames  0-17  line art: white fills, one ink line, jacket in colour
     frames 18-35  full colour: skin, brown hair, shaded trousers
     frames 36-53  pencil: rough wobbling line, hatched shoes
     frames 54-71  flat cut paper: no outlines, pale two-tone legs

   From frame 50 the far arm comes up, takes the shades by the corner,
   pulls them down the nose for a look over the top, pushes them back
   and drops again. The walk itself is a 16-frame cycle built from
   eight key poses (contact, down, passing, up, for each leg).
   ------------------------------------------------------------------ */

const FPS = 15;
const LOOP = 72;
const LOOKS = [[0, 'line'], [18, 'color'], [36, 'sketch'], [54, 'flat']];
const lookAt = (g) => LOOKS.reduce((a, [f, n]) => (g >= f ? n : a), 'line');

const HIP = { x: 152, y: 362 };
const THIGH = 100;
const SHIN = 104;
const GROUND = 622;

/* Walk keys for one leg: thigh angle from vertical (+ is forward),
   knee bend (+ folds the shin back), foot pitch (+ is toe up). */
const KEYS = [
  [28, 2, 18], // contact, heel down, toe up
  [20, 18, 2], // down, weight taken
  [6, 8, 0], // passing, straight under the hip
  [-10, 4, 0], // up, pushing
  [-24, 8, -12], // back, heel lifting
  [-20, 30, -40], // toe off
  [4, 50, -16], // swinging through
  [24, 22, 6], // reaching forward
];
const lerp = (a, b, t) => a + (b - a) * t;
const legPose = (ph) => {
  const x = (((ph % 1) + 1) % 1) * KEYS.length;
  const i = Math.floor(x);
  const t = x - i;
  const a = KEYS[i]; const b = KEYS[(i + 1) % KEYS.length];
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
};
const R = Math.PI / 180;
const dirOf = (deg) => [Math.sin(deg * R), Math.cos(deg * R)];

/* Heel and toe of the sneaker, relative to the ankle. */
const HEEL = [-18, 18];
const TOE = [48, 18];
const rot = ([x, y], deg) => {
  const c = Math.cos(deg * R); const s = Math.sin(deg * R);
  return [x * c - y * s, x * s + y * c];
};

const solveLeg = (ph) => {
  const [th, bend, foot] = legPose(ph);
  const [dx1, dy1] = dirOf(th);
  const K = [HIP.x + dx1 * THIGH, HIP.y + dy1 * THIGH];
  const [dx2, dy2] = dirOf(th - bend);
  const A = [K[0] + dx2 * SHIN, K[1] + dy2 * SHIN];
  const footRot = -foot; // svg rotation: negative lifts the toe
  const low = Math.max(rot(HEEL, footRot)[1], rot(TOE, footRot)[1]) + A[1];
  return { K, A, d1: [dx1, dy1], d2: [dx2, dy2], footRot, low };
};

const f1 = (n) => n.toFixed(1);
/* A trouser leg: wide at the hip, narrower at the knee, flared at the hem. */
const trouser = ({ K, A, d1, d2 }) => {
  const n1 = [-d1[1], d1[0]];
  const n2 = [-d2[1], d2[0]];
  const nk = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
  const H = [HIP.x, HIP.y];
  const E = [A[0] + d2[0] * 8, A[1] + d2[1] * 8];
  const p = (P, n, w) => `${f1(P[0] + n[0] * w)} ${f1(P[1] + n[1] * w)}`;
  return `M${p(H, n1, 28)} Q${p(K, nk, 25)} ${p(K, nk, 22)} L${p(E, n2, 27)} L${p(E, n2, -27)} L${p(K, nk, -22)} Q${p(K, nk, -24)} ${p(H, n1, -28)} Z`;
};
const crease = ({ K, A, d1, d2 }) => {
  const s = [HIP.x + d1[0] * THIGH * 0.35 + 6, HIP.y + d1[1] * THIGH * 0.35];
  const e = [A[0] + d2[0] * 4 + 6, A[1] + d2[1] * 4];
  return `M${f1(s[0])} ${f1(s[1])} L${f1(K[0] + 6)} ${f1(K[1])} L${f1(e[0])} ${f1(e[1])}`;
};

/* The far arm: rest (hanging behind the body) to raised (hand at the
   shades). Upper arm angle and forearm direction, from vertical. */
const SHOULDER = [152, 152];
const UPPER = 80;
const FORE = 97;
const ARM_REST = [-4, 6];
const ARM_UP = [74, 191];
/* The shades pivot on the ear; pulled down, they drop and tip. */
const HINGE = [170, 84];
const CORNER = [205, 77];
const shadesXf = (s) => ({ dx: 1 * s, dy: 8 * s, a: 5 * s });
const applyShades = ([x, y], s) => {
  const { dx, dy, a } = shadesXf(s);
  const [rx, ry] = rot([x - HINGE[0], y - HINGE[1]], a);
  return [rx + HINGE[0] + dx, ry + HINGE[1] + dy];
};

/* The gesture, frame by frame: u raises the arm, s pulls the shades. */
const GESTURE = {
  50: [0.2, 0], 51: [0.45, 0], 52: [0.7, 0], 53: [0.9, 0], 54: [1, 0],
  55: [1, 0.35], 56: [1, 0.75], 57: [1, 1], 58: [1, 1], 59: [1, 1], 60: [1, 1],
  61: [1, 1], 62: [1, 1], 63: [1, 1], 64: [1, 0.6], 65: [1, 0.2], 66: [1, 0],
  67: [0.75, 0], 68: [0.45, 0], 69: [0.2, 0],
};

const LN = { stroke: 'var(--w-line)', strokeWidth: 'var(--w-lw)', strokeLinejoin: 'round', strokeLinecap: 'round' };
const THIN = { ...LN, strokeWidth: 'calc(var(--w-lw) * 0.7)', fill: 'none' };

const Sneaker = React.forwardRef((_p, ref) => (
  <g ref={ref}>
    {/* canvas upper, ankle collar, toe running into the cap */}
    <path d="M-16 12 C -19 2, -16 -8, -6 -9 L 6 -9 C 12 -3, 20 0, 30 2 C 40 4, 46 8, 47 13 L -16 13 Z" fill="var(--w-shoe)" {...LN} />
    <path d="M30 13 C 33 5, 40 4, 47 10 L 47 13 Z" fill="var(--w-sole)" {...LN} />
    {/* laces */}
    <path d="M8 -5 l 7 4 M15 -2 l 7 4 M22 0 l 6 4" stroke="var(--w-sole)" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    {/* rubber sole with a foxing line */}
    <path d="M-19 13 L 48 13 C 51 14, 51 19, 48 19 L -17 19 C -21 19, -21 14, -19 13 Z" fill="var(--w-sole)" {...LN} />
    <path d="M-17 16 L 47 16" {...THIN} />
    {/* pencil hatching, only seen in the sketch look */}
    <path className="wk-hatch" d="M-12 8 l 8 -14 M-4 10 l 8 -16 M4 10 l 8 -15 M12 10 l 8 -12 M20 10 l 7 -9 M28 10 l 6 -6" stroke="var(--w-line)" strokeWidth={1.4} fill="none" />
  </g>
));

const Walker = ({ sign = ['AI/ML'], className, style, label = 'An illustrated man walking with a sign', speedRef }) => {
  const uid = useId().replace(/:/g, '');
  const svg = useRef(null);
  const fig = useRef(null);
  const pants = [useRef(null), useRef(null)];
  const creases = [useRef(null), useRef(null)];
  const shoes = [useRef(null), useRef(null)];
  const armFar = useRef(null);
  const armFarU = useRef(null);
  const handFar = useRef(null);
  const shades = useRef(null);
  const brow = useRef(null);
  const nearArm = useRef(null);
  const turb = useRef(null);

  useEffect(() => {
    let g = 0; // frame in the 72-frame loop
    let w = 0; // walk phase, 0..1 over 16 frames
    let acc = 0;
    let seed = 1;
    const draw = () => {
      // Legs: one leg half a cycle behind the other.
      const legs = [solveLeg(w + 0.5), solveLeg(w)];
      const dy = GROUND - Math.max(legs[0].low, legs[1].low);
      legs.forEach((L, i) => {
        pants[i].current.setAttribute('d', trouser(L));
        creases[i].current.setAttribute('d', crease(L));
        shoes[i].current.setAttribute('transform', `translate(${f1(L.A[0])} ${f1(L.A[1])}) rotate(${f1(L.footRot)})`);
      });
      fig.current.setAttribute('transform', `translate(0 ${f1(dy)})`);

      // The near arm and board sway a touch with the stride.
      const sway = 1.6 * Math.sin(w * Math.PI * 2);
      nearArm.current.setAttribute('transform', `rotate(${f1(sway)} 168 150)`);

      // Far arm and shades.
      const [u, s] = GESTURE[g] || [0, 0];
      const a = lerp(ARM_REST[0], ARM_UP[0], u);
      const c = lerp(ARM_REST[1], ARM_UP[1], u);
      const ed = dirOf(a);
      const E = [SHOULDER[0] + ed[0] * UPPER, SHOULDER[1] + ed[1] * UPPER];
      let W; let ang;
      if (u >= 1) {
        const P = applyShades(CORNER, s);
        const v = [P[0] - E[0], P[1] - E[1]];
        const len = Math.hypot(v[0], v[1]);
        W = [P[0] - (v[0] / len) * 18, P[1] - (v[1] / len) * 18];
        ang = Math.atan2(v[0], v[1]) / R;
      } else {
        const fd = dirOf(c);
        W = [E[0] + fd[0] * FORE, E[1] + fd[1] * FORE];
        ang = c;
      }
      const up = `M${SHOULDER[0]} ${SHOULDER[1]} L${f1(E[0])} ${f1(E[1])}`;
      const fore = `M${f1(E[0])} ${f1(E[1])} L${f1(W[0])} ${f1(W[1])}`;
      armFarU.current.querySelectorAll('path').forEach((el) => el.setAttribute('d', up));
      armFar.current.querySelectorAll('path').forEach((el) => el.setAttribute('d', fore));
      armFar.current.style.visibility = u > 0 ? 'visible' : 'hidden';
      handFar.current.setAttribute('transform', `translate(${f1(W[0])} ${f1(W[1])}) rotate(${f1(-ang)})`);
      handFar.current.style.visibility = u > 0 ? 'visible' : 'hidden';
      const { dx, dy: sy, a: sa } = shadesXf(s);
      shades.current.setAttribute('transform', `translate(${f1(dx)} ${f1(sy)}) rotate(${f1(sa)} ${HINGE[0]} ${HINGE[1]})`);
      brow.current.setAttribute('transform', `translate(0 ${s > 0.6 ? -3 : 0})`);

      // Look, and the pencil wobble.
      const look = lookAt(g);
      svg.current.setAttribute('data-look', look);
      seed = (seed % 6) + 1;
      turb.current?.setAttribute('seed', String(seed));
    };
    draw();
    if (import.meta.env.DEV) {
      window.__wk = { stop: () => { window.__wkHold = true; }, go: () => { window.__wkHold = false; }, at: (gg, ww) => { g = gg; w = ww ?? w; draw(); } };
    }
    if (reduced()) return undefined;
    const tick = (_t, dt) => {
      const sp = speedRef?.current ?? 1;
      if (window.__wkHold) return;
      acc += dt * Math.max(0.2, Math.min(3, sp));
      if (acc < 1000 / FPS) return;
      acc = 0;
      g = (g + 1) % LOOP;
      w = (w + 1 / 16) % 1;
      draw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [speedRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const rough = `wk-rough-${uid}`;
  return (
    <svg ref={svg} className={`wk ${className || ''}`} data-look="line" style={style} viewBox="30 64 290 570" role="img" aria-label={label}>
      <defs>
        <filter id={rough} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
      </defs>
      <g ref={fig} className="wk-fig" style={{ '--w-rough': `url(#${rough})` }}>
        {/* far leg, then near leg */}
        <path ref={pants[0]} fill="var(--w-pants2)" {...LN} />
        <path ref={creases[0]} className="wk-crease" {...THIN} />
        <Sneaker ref={shoes[0]} />
        <path ref={pants[1]} fill="var(--w-pants)" {...LN} />
        <path ref={creases[1]} className="wk-crease" {...THIN} />
        <Sneaker ref={shoes[1]} />

        {/* far arm's upper half sits behind the jacket */}
        <g ref={armFarU}>
          <path fill="none" stroke="var(--w-line)" strokeWidth="calc(26px + var(--w-lw) * 2)" strokeLinecap="round" />
          <path fill="none" stroke="var(--w-jacket2)" strokeWidth="26" strokeLinecap="round" />
        </g>

        {/* neck */}
        <path d="M166 106 L 163 136 L 187 138 L 185 110 Z" fill="var(--w-skin)" {...LN} />

        <g transform="translate(158 0) scale(1.2 1) translate(-158 0)">
        {/* jacket: boxy, long, a high collar, placket and hem */}
        <path d="M160 134 C 144 136, 128 144, 124 164 C 120 190, 120 250, 118 300 L 116 380 C 140 388, 178 388, 201 380 L 199 300 C 199 250, 199 190, 195 160 C 193 146, 186 138, 176 136 Z" fill="var(--w-jacket)" {...LN} />
        <path d="M195 172 L 200 378 M118 366 C 142 373, 178 373, 200 366" {...THIN} />
        <path className="wk-shadow" d="M124 170 C 121 220, 121 300, 119 378 L 132 380 C 134 300, 134 220, 136 172 Z" fill="var(--w-jacket2)" />
        <path d="M156 140 C 156 128, 160 120, 168 119 L 189 123 C 193 129, 193 137, 191 144 C 177 150, 163 149, 156 142 Z" fill="var(--w-jacket)" {...LN} />
        <path d="M162 132 C 170 136, 182 137, 190 133" {...THIN} />

        </g>

        {/* far forearm, in front of the jacket when raised */}
        <g ref={armFar} style={{ visibility: 'hidden' }}>
          <path fill="none" stroke="var(--w-line)" strokeWidth="calc(19px + var(--w-lw) * 2)" strokeLinecap="round" />
          <path fill="none" stroke="var(--w-jacket2)" strokeWidth="19" strokeLinecap="round" />
        </g>

        {/* head */}
        <g className="wk-head">
          <path d="M162 118 C 150 108, 146 90, 150 74 C 154 58, 170 50, 186 54 C 196 56, 202 64, 203 74 C 204 78, 204 80, 206 82 L 213 96 C 214 99, 211 100, 207 100 C 208 102, 208 104, 205 105 C 207 107, 207 109, 204 110 C 205 114, 203 118, 198 120 C 190 122, 182 120, 176 114 L 168 118 Z" fill="var(--w-skin)" {...LN} />
          {/* thick hair, the fringe pushed forward past the forehead */}
          <path d="M180 92 L 176 92 L 174 82 L 165 83 C 161 88, 158 94, 156 102 C 148 98, 143 88, 143 76 C 142 58, 152 42, 170 37 C 186 33, 204 36, 214 44 C 222 50, 225 58, 221 66 C 219 70, 213 72, 209 70 C 207 67, 204 66, 202 68 C 196 70, 188 74, 184 80 C 182 84, 181 88, 180 92 Z" fill="var(--w-hair)" {...LN} />
          {/* ear */}
          <path d="M170 84 C 164 82, 162 94, 166 100 C 168 103, 172 102, 174 98" fill="var(--w-skin)" {...LN} />
          {/* eye and brow, seen over the shades when they come down */}
          <path d="M194 83 q 4 -3 9 0" {...THIN} />
          <circle cx="199.5" cy="83.5" r="1.8" fill="var(--w-ink)" />
          <path ref={brow} d="M189 74 C 194 71, 199 71, 204 73" fill="none" stroke="var(--w-ink)" strokeWidth={2.6} strokeLinecap="round" />
          {/* nostril and smile */}
          <path d="M209 97 q -3 -2 -5 0" {...THIN} />
          <path d="M197 107 q 4 3 8 0" {...THIN} />
          {/* wayfarers */}
          <g ref={shades}>
            <path d="M171 84 L 188 80" fill="none" stroke="var(--w-ink)" strokeWidth={3.2} strokeLinecap="round" />
            <path d="M186 76 L 207 74 L 205 87 C 200 90, 192 90, 188 87 Z" fill="var(--w-ink)" stroke="var(--w-ink)" strokeWidth={1.5} strokeLinejoin="round" />
            <path d="M191 79 l 9 -1" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity="0.8" />
          </g>
        </g>

        {/* far hand on the shades */}
        <g ref={handFar} style={{ visibility: 'hidden' }}>
          <path d="M-8 -2 C -11 8, -8 18, -1 21 C 7 22, 10 13, 9 -2 Z" fill="var(--w-skin)" {...LN} />
          <path d="M-3 12 q 4 3 8 0 M-6 6 q 2 6 7 9" {...THIN} />
        </g>

        {/* the board, and the near arm hooked under it */}
        <g ref={nearArm}>
          <g transform="rotate(-3 168 263)">
            <rect x="68" y="196" width="200" height="134" rx="2" fill="var(--w-board)" {...LN} />
            <text x="168" y="292" textAnchor="middle" fill="var(--w-sign)" style={{ font: '800 80px var(--font-display)', letterSpacing: '-0.02em', textTransform: 'uppercase' }}>{sign[0]}</text>
          </g>
          <g transform="translate(170 0) scale(1.22 1) translate(-170 0)">
          <path d="M152 148 C 150 190, 156 250, 164 312 L 191 312 C 189 254, 187 196, 187 154 C 183 140, 160 140, 152 148 Z" fill="var(--w-jacket)" {...LN} />
          <path className="wk-shadow" d="M152 150 C 150 190, 155 250, 162 310 L 170 310 C 164 250, 160 190, 162 146 Z" fill="var(--w-jacket2)" />
          <path d="M165 300 L 190 300 M170 232 q 7 4 15 0" {...THIN} />
          {/* fist round the bottom edge of the board */}
          <path d="M166 311 C 162 323, 166 337, 178 339 C 190 339, 195 327, 191 311 Z" fill="var(--w-skin)" {...LN} />
          <path d="M171 330 q 7 3 15 0 M189 316 q 6 7 1 14" {...THIN} />
          </g>
        </g>
      </g>
    </svg>
  );
};

export default Walker;
