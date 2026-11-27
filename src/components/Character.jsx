import React, { useEffect, useId, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Ajinkya, drawn. two26's people are rotoscoped, hand-drawn loops with
   lines that never sit still and a printed grain in the fills. This is
   the same idea built live in SVG:

   - the pose is sampled "on twos", 12 times a second, so the walk has
     the stepped rhythm of hand animation instead of tweened smoothness;
   - a turbulence displacement re-seeds every ~110ms, so every line
     boils the way redrawn frames do;
   - a fine noise is multiplied into the fills, for the riso grain.

   Limbs are tubes (an ink stroke under a coloured stroke) recomputed
   from joint angles each frame, so the same rig walks, holds a sign
   over his head, or waves.
   ------------------------------------------------------------------ */

const INK = '#120042';
const OUT = 5;

/* The shared boil + grain filter. Each drawing gets its own id. */
export const useBoil = (fps = 9, grain = true) => {
  const id = useId().replace(/:/g, '');
  const turb = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    let seed = 1;
    const t = setInterval(() => { seed = (seed % 5) + 1; turb.current?.setAttribute('seed', String(seed)); }, 1000 / fps);
    return () => clearInterval(t);
  }, [fps]);
  const defs = (
    <defs>
      <filter id={`b${id}`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="1" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={grain ? 5 : 3} xChannelSelector="R" yChannelSelector="G" result="d" />
        {grain && <>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="7" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.07  0 0 0 0 0  0 0 0 0 0.26  0 0 0 -5 2.15" result="gs" />
        <feComposite in="gs" in2="d" operator="in" result="gm" />
        <feComposite in="gm" in2="d" operator="over" />
        </>}
      </filter>
    </defs>
  );
  return { defs, filter: `url(#b${id})` };
};

const rad = (d) => (d * Math.PI) / 180;
const limb = (x, y, a1, l1, a2, l2) => {
  // a1 from straight down, a2 relative bend.
  const ex = x + Math.sin(rad(a1)) * l1;
  const ey = y + Math.cos(rad(a1)) * l1;
  const hx = ex + Math.sin(rad(a1 + a2)) * l2;
  const hy = ey + Math.cos(rad(a1 + a2)) * l2;
  return { d: `M${x} ${y} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`, ex, ey, hx, hy };
};

const Tube = ({ r, w, color }) => (
  <>
    <path ref={r[0]} fill="none" stroke={INK} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
    <path ref={r[1]} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const S = { stroke: INK, strokeWidth: OUT, strokeLinejoin: 'round', strokeLinecap: 'round' };

const Shoe = React.forwardRef((_p, ref) => (
  <g ref={ref}>
    <path d="M-16 -8 q 0 -10 12 -10 h 6 q 12 0 22 10 q 6 7 0 13 h -36 q -4 0 -4 -6 z" fill="var(--lime)" {...S} />
    <path d="M-18 3 h 40" {...S} strokeWidth={4} fill="none" />
    <path d="M0 -12 l 6 6 M5 -14 l 6 6" {...S} strokeWidth={3} />
  </g>
));
const Hand = React.forwardRef(({ watch }, ref) => (
  <g ref={ref}>
    {watch && <rect x="-12" y="-20" width="24" height="10" rx="4" fill="#5b6470" {...S} strokeWidth={3} />}
    <circle r="11" fill="var(--skin)" {...S} />
    <path d="M-4 -3 q 4 -3 8 0" fill="none" {...S} strokeWidth={3} />
  </g>
));

/* Drawn from Ajinkya's photos: round thin-rim glasses, short dark hair
   pushed up at the front, a trimmed beard and moustache, a big grin
   with teeth, warm brown skin. */
const HAIR = '#1c1416';
const BEARD = '#2b1f1c';
const RIM = '#2b1d18';
const GOLD = '#b8925a';
const FACE = 'M62 34 C 62 4, 82 -4, 102 -4 C 122 -4, 142 4, 142 34 C 142 64, 138 86, 124 100 C 116 108, 108 112, 102 112 C 96 112, 88 108, 80 100 C 66 86, 62 64, 62 34 Z';
const Head = ({ blink, sleepy }) => (
  <g>
    <rect x="88" y="98" width="28" height="26" rx="8" fill="var(--skin-2)" {...S} />
    {/* ears */}
    <path d="M64 40 q -13 -3 -12 12 q 1 13 13 12" fill="var(--skin)" {...S} strokeWidth={4} />
    <path d="M140 40 q 13 -3 12 12 q -1 13 -13 12" fill="var(--skin)" {...S} strokeWidth={4} />
    {/* an oval face, longer than it is wide */}
    <path d={FACE} fill="var(--skin)" {...S} />
    {/* short boxed beard: sideburns down the jaw to the chin, cheeks bare */}
    <path d="M64 42 C 64 70, 69 88, 80 100 C 88 108, 96 112, 102 112 C 108 112, 116 108, 124 100 C 135 88, 140 70, 140 42 L 135 46 C 133 62, 129 71, 121 76 C 114 92, 90 92, 83 76 C 75 71, 71 62, 69 46 Z" fill={BEARD} opacity="0.62" />
    <path d="M70 60 l 2 4 M74 76 l 3 4 M84 94 l 2 4 M96 100 l 1 4 M108 100 l -1 4 M120 94 l -2 4 M130 76 l -3 4 M134 60 l -2 4" stroke={BEARD} strokeWidth={2.5} strokeLinecap="round" />
    <path d={FACE} fill="none" {...S} />
    {/* hair: short sides, volume pushed up at the front in messy tufts */}
    <path d="M62 40 C 57 14, 64 -6, 80 -14 C 78 -24, 92 -30, 100 -22 C 104 -32, 122 -32, 124 -20 C 136 -24, 148 -12, 142 -2 C 150 10, 147 28, 142 40 C 140 26, 134 16, 124 12 C 114 6, 100 14, 90 8 C 80 14, 70 24, 64 40 Z" fill={HAIR} {...S} />
    <path d="M88 -6 q 6 -10 16 -8 M108 -10 q 8 -8 18 -2 M80 4 q 8 -8 18 -4" fill="none" stroke="#3d2f38" strokeWidth={2.5} strokeLinecap="round" />
    {/* thick, nearly straight brows */}
    <path d="M71 31 Q 82 25 95 29 M109 29 Q 122 25 133 31" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
    {/* eyes, narrowed by the smile */}
    {sleepy ? (
      <path d="M78 49 q 6 4 12 0 M114 49 q 6 4 12 0" fill="none" {...S} strokeWidth={3.5} />
    ) : (
      <g ref={blink} style={{ transformOrigin: '102px 48px', transformBox: 'view-box' }}>
        <ellipse cx="84" cy="48.5" rx="4.2" ry="3.8" fill="#2a1712" />
        <ellipse cx="120" cy="48.5" rx="4.2" ry="3.8" fill="#2a1712" />
        <circle cx="85.3" cy="47.3" r="1.2" fill="#fff" /><circle cx="121.3" cy="47.3" r="1.2" fill="#fff" />
        <path d="M77 46 q 7 -5 14 0 M113 46 q 7 -5 14 0" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    )}
    <path d="M76 56 q 8 4 16 0 M112 56 q 8 4 16 0" fill="none" stroke="var(--skin-2)" strokeWidth={2.2} strokeLinecap="round" />
    {/* glasses: big round thin dark rims, a gold bridge, temples to the ears */}
    <circle cx="84" cy="48" r="15" fill="rgba(255,255,255,0.14)" stroke={RIM} strokeWidth={2.8} />
    <circle cx="120" cy="48" r="15" fill="rgba(255,255,255,0.14)" stroke={RIM} strokeWidth={2.8} />
    <path d="M98.5 45 q 3.5 -4 7 0" fill="none" stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M69 45 L 63 43 M135 45 L 141 43" stroke={RIM} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M75 41 l 4 -3 M111 41 l 4 -3" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity="0.85" />
    {/* nose */}
    <path d="M101 52 Q 99 62 94 66 Q 101 71 109 66" fill="none" stroke="var(--skin-2)" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    {/* sparse moustache and the wide grin, upper teeth showing */}
    <path d="M84 74 Q 102 68 120 74" fill="none" stroke={BEARD} strokeWidth={3} strokeLinecap="round" opacity="0.8" />
    {sleepy ? (
      <ellipse cx="102" cy="83" rx="5" ry="3.5" fill={INK} />
    ) : (
      <g>
        <path d="M80 77 Q 102 102 124 77 Q 102 82 80 77 Z" fill="#fff" {...S} strokeWidth={3} />
        <path d="M86 81 Q 102 86 118 81" fill="none" stroke="#e2d6cb" strokeWidth={1.6} />
        <path d="M94 80.5 v 5 M102 81 v 6 M110 80.5 v 5" stroke="#d6c9bd" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    )}
    <path d="M78 74 q -4 4 -2 9 M126 74 q 4 4 2 9" fill="none" stroke="var(--skin-2)" strokeWidth={2.5} strokeLinecap="round" />
  </g>
);

/* A striped collared shirt, like the photos, in the site's violet. */
const SHIRT = '#f1eeff';
const Body = () => (
  <g>
    <defs>
      <clipPath id="shirt-clip"><path d="M58 150 q 0 -36 42 -38 q 42 2 42 38 l 6 94 q -48 18 -96 0 z" /></clipPath>
    </defs>
    <path d="M58 150 q 0 -36 42 -38 q 42 2 42 38 l 6 94 q -48 18 -96 0 z" fill={SHIRT} {...S} />
    <g clipPath="url(#shirt-clip)" stroke="var(--violet-2)" strokeWidth={3.5} opacity="0.75">
      {[62, 74, 86, 98, 110, 122, 134, 146].map((x) => <path key={x} d={`M${x} 100 L${x + 4} 270`} />)}
    </g>
    {/* collar */}
    <path d="M80 118 l 20 22 l -10 14 l -16 -26 z M124 118 l -20 22 l 10 14 l 16 -26 z" fill={SHIRT} {...S} strokeWidth={4} />
    {/* placket + buttons */}
    <path d="M102 140 v 110" stroke={INK} strokeWidth={3} />
    {[160, 184, 208, 232].map((y) => <circle key={y} cx="107" cy={y} r="3" fill="#fff" stroke={INK} strokeWidth={2} />)}
    {/* pocket with a pen */}
    <path d="M114 172 h 22 v 22 q -11 6 -22 0 z" fill="none" {...S} strokeWidth={3.5} />
    <path d="M120 164 v 14" stroke="var(--lime)" strokeWidth={5} strokeLinecap="round" />
    <path d="M70 230 q 30 10 62 0" fill="none" stroke={INK} strokeWidth={3} opacity="0.4" />
  </g>
);

/* ---------- Character ----------
   two26's walkers: tall, long-legged figures in profile, a thin even
   ink line, flat fills of one accent plus white, small heads, a board
   carried under the arm, long strides in chunky sneakers. Ours is a
   plain figure in that style: a violet jacket over white trousers. He walks on the spot.
   pose: 'sign' (board under the arm) or 'walk' (both arms swinging). */
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const Tube2 = ({ r, w, color }) => (
  <>
    <path ref={r[0]} fill="none" stroke={INK} strokeWidth={w + 5} strokeLinecap="butt" strokeLinejoin="round" />
    <path ref={r[1]} fill="none" stroke={color} strokeWidth={w} strokeLinecap="butt" strokeLinejoin="round" />
  </>
);
const Sneaker = React.forwardRef((_p, ref) => (
  <g ref={ref}>
    <path d="M-20 -14 q 4 -10 18 -8 l 10 4 q 24 4 30 16 v 8 h -58 z" fill={INK} {...LINE} />
    <path d="M-20 6 h 58" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <path d="M-4 -12 l 6 6 M4 -10 l 6 6" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
  </g>
));
const Palm = React.forwardRef(({ watch }, ref) => (
  <g ref={ref}>
    {watch && <rect x="-10" y="-22" width="20" height="9" rx="3" fill="#fff" {...LINE} />}
    <path d="M-9 -10 q -2 14 6 18 q 10 2 12 -8 q 2 -8 -4 -12 z" fill="#fff" {...LINE} />
    <path d="M-2 0 q 4 2 8 0" fill="none" {...LINE} strokeWidth={2} />
  </g>
));
/* Line-art like the reference: white fills, one thin ink line, only
   the jacket in colour. The head is a clean profile with a tall
   outlined quiff, an ear, a straight nose and a smile. */
const W = '#fff';
const ProfileHead = () => (
  <g>
    {/* neck */}
    <path d="M206 196 C 206 214, 205 230, 203 246 L 229 246 C 226 232, 225 214, 226 200" fill={W} {...LINE} />
    {/* face: back of the head, brow, nose, lips, chin, jaw */}
    <path d="M194 196 C 182 180, 182 150, 196 138 C 212 126, 240 128, 248 146 C 250 152, 250 158, 251 162 L 260 178 C 261 181, 258 183, 254 183 L 254 190 C 255 193, 253 194, 251 195 C 253 198, 252 202, 249 204 C 247 208, 243 212, 236 214 C 226 216, 214 214, 206 208 C 200 204, 196 200, 194 196 Z" fill={W} {...LINE} />
    {/* tall quiff, white with strand lines */}
    <path d="M190 172 C 180 150, 184 124, 200 112 C 206 96, 226 88, 244 94 C 258 98, 264 112, 256 124 C 252 132, 246 136, 240 138 C 228 136, 218 140, 212 148 C 206 156, 202 164, 198 176 Z" fill={W} {...LINE} />
    <path d="M204 118 C 214 104, 232 98, 248 104 M200 132 C 210 120, 228 114, 244 118 M212 146 C 220 136, 232 132, 244 132" fill="none" {...LINE} strokeWidth={2} />
    {/* ear */}
    <path d="M210 166 C 200 162, 198 178, 204 184 C 208 188, 214 186, 214 182" fill={W} {...LINE} />
    <path d="M207 172 q 3 3 1 7" fill="none" {...LINE} strokeWidth={2} />
    {/* eye and brow */}
    <path d="M241 163 q 5 -4 10 0" fill="none" {...LINE} strokeWidth={2.5} />
    <path d="M236 148 l 15 3" {...LINE} />
    {/* smile */}
    <path d="M240 198 q 6 4 11 -1" fill="none" {...LINE} strokeWidth={2.5} />
  </g>
);
const Jacket = () => (
  <g>
    {/* body of the jacket, a little boxy, hem at the hips */}
    <path d="M188 246 C 206 236, 236 238, 248 252 C 256 262, 258 300, 260 340 L 264 430 C 240 444, 196 446, 172 434 L 174 300 C 174 270, 178 254, 188 246 Z" fill="var(--violet)" {...LINE} />
    {/* high funnel collar */}
    <path d="M196 252 C 196 236, 200 228, 206 226 L 232 228 C 238 232, 240 240, 238 254 C 226 262, 206 262, 196 252 Z" fill="var(--violet)" {...LINE} />
    <path d="M206 234 C 214 240, 226 240, 232 234" fill="none" {...LINE} strokeWidth={2} />
    {/* zip and a seam */}
    <path d="M240 262 L 248 428" {...LINE} strokeWidth={2} />
    <path d="M176 410 C 200 418, 236 418, 262 410" fill="none" {...LINE} strokeWidth={2} />
  </g>
);
const Character = ({ pose = 'sign', sign = ['AI/ML', 'eng.'], className, style, label = 'Ajinkya, illustrated, walking', speedRef, onClick }) => {
  const { defs, filter } = useBoil(8, false);
  const R = () => [useRef(null), useRef(null)];
  const refs = { bl: R(), fl: R(), ba: R(), fa: R() };
  const bs = useRef(null); const fs = useRef(null);
  const bh = useRef(null); const fh = useRef(null);
  const upper = useRef(null);
  const upper2 = useRef(null);
  const holding = pose === 'sign';

  useEffect(() => {
    let phase = 0;
    let acc = 0;
    const draw = () => {
      const p = phase;
      const bob = -9 * Math.abs(Math.cos(p));
      const leg = (ph) => limb(210, 424 + bob, 30 * Math.sin(ph), 172, -52 * Math.max(0, Math.sin(ph - 0.9)), 168);
      const B = leg(p + Math.PI);
      const F = leg(p);
      [[refs.bl, B, bs], [refs.fl, F, fs]].forEach(([r, k, f]) => {
        r[0].current?.setAttribute('d', k.d); r[1].current?.setAttribute('d', k.d);
        // the sneaker stays level on the ground, toes forward, tipping a little with the shin
        const tip = Math.max(-18, Math.min(18, (Math.atan2(k.hx - k.ex, k.hy - k.ey) * 57.3) * 0.5));
        f.current?.setAttribute('transform', `translate(${(k.hx + 6).toFixed(1)} ${(k.hy + 8).toFixed(1)}) rotate(${(-tip).toFixed(1)})`);
      });
      const BA = limb(204, 262, -26 * Math.sin(p), 96, -20, 88);
      const FA = holding ? limb(216, 262, -10, 100, 72, 96) : limb(216, 262, 26 * Math.sin(p), 96, -24, 88);
      [[refs.ba, BA, bh], [refs.fa, FA, fh]].forEach(([r, k, h]) => {
        r[0].current?.setAttribute('d', k.d); r[1].current?.setAttribute('d', k.d);
        h.current?.setAttribute('transform', `translate(${k.hx.toFixed(1)} ${k.hy.toFixed(1)})`);
      });
      [upper, upper2].forEach((u) => u.current?.setAttribute('transform', `translate(0 ${bob.toFixed(1)})`));
    };
    draw();
    if (reduced()) return undefined;
    const tick = (_t, dt) => {
      acc += dt;
      if (acc < 1000 / 12) return;
      phase += (acc / 1000) * 5.2 * (speedRef?.current ?? 1);
      acc = 0;
      draw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [pose, speedRef]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg className={className} style={style} viewBox="40 96 330 720" role="img" aria-label={label} onClick={onClick}>
      {defs}
      <g filter={filter}>
        <g ref={upper}><Tube2 r={refs.ba} w={30} color="var(--violet-ink)" /><Palm ref={bh} /></g>
        <Tube2 r={refs.bl} w={50} color="#fff" />
        <Sneaker ref={bs} />
        <Tube2 r={refs.fl} w={50} color="#fff" />
        <Sneaker ref={fs} />
        <UpperBody gRef={upper2} holding={holding} sign={sign} refs={refs} fh={fh} />
      </g>
    </svg>
  );
};

/* The torso and everything above it, sharing the bob. */
const UpperBody = ({ gRef, holding, sign, refs, fh }) => (
  <g ref={gRef}>
    <Jacket />
    <ProfileHead />
    {holding && (
      <g transform="rotate(-3 210 400)">
        <rect x="92" y="336" width="240" height="150" rx="4" fill="#fff" {...LINE} />
        <text x="200" y="474" textAnchor="middle" fill="var(--violet)" style={{ font: '900 70px var(--font-display)', textTransform: 'uppercase' }}>{sign[0]}</text>
      </g>
    )}
    <Tube2 r={refs.fa} w={30} color="var(--violet)" />
    <Palm ref={fh} watch />
  </g>
);

/* ---------- HandSign: two26's Let's Talk hand, as ours ----------
   A forearm in the violet hoodie comes up from the bottom edge holding
   a card that says "Let's talk" with a smiley. */
export const HandSign = ({ className, text = ["Let's", 'talk'] }) => {
  const { defs, filter } = useBoil();
  return (
    <svg className={className} viewBox="0 0 360 560" aria-hidden="true">
      {defs}
      <g filter={filter}>
        <g transform="rotate(-8 180 300)">
          <rect x="28" y="40" width="300" height="190" rx="14" fill="#fff" {...S} strokeWidth={6} />
          <text x="178" y="128" textAnchor="middle" fill="var(--violet)" style={{ font: '900 76px var(--font-display)', textTransform: 'uppercase' }}>{text[0]} {text[1]}</text>
          <circle cx="250" cy="182" r="24" fill="none" {...S} strokeWidth={5} />
          <circle cx="242" cy="176" r="3" fill={INK} /><circle cx="258" cy="176" r="3" fill={INK} />
          <path d="M240 188 q 10 9 20 0" fill="none" {...S} strokeWidth={4} />
        </g>
        {/* sleeve */}
        <path d="M118 560 L 130 372 q 44 -18 96 0 L 238 560 z" fill={SHIRT} {...S} strokeWidth={6} />
        <path d="M126 398 q 52 16 104 -2" fill="none" {...S} strokeWidth={5} />
        <path d="M150 400 L 146 560 M172 396 L 172 560 M194 396 L 198 560 M216 398 L 222 560" stroke="var(--violet-2)" strokeWidth={4} opacity="0.75" />
        <rect x="140" y="352" width="76" height="22" rx="8" fill="#5b6470" {...S} strokeWidth={5} />
        {/* wrist */}
        <path d="M140 380 q 0 -40 6 -64 h 66 q 6 24 6 64 z" fill="var(--skin)" {...S} strokeWidth={6} />
        {/* fist gripping the card's bottom edge: four curled fingers in front */}
        <rect x="118" y="214" width="124" height="112" rx="40" fill="var(--skin)" {...S} strokeWidth={6} />
        <path d="M124 244 q 56 10 112 -2 M122 272 q 58 10 116 -2 M124 300 q 54 8 108 -2" fill="none" stroke="var(--skin-2)" strokeWidth={5} strokeLinecap="round" />
        <path d="M236 232 q 10 4 8 16 M238 262 q 10 4 6 16 M234 290 q 8 4 4 14" fill="none" {...S} strokeWidth={4} />
        {/* thumb pressed over the front of the card */}
        <path d="M132 232 q -20 -28 -2 -52 q 14 -16 30 -2 q 10 14 6 40 z" fill="var(--skin)" {...S} strokeWidth={6} />
        <path d="M134 196 q 8 -6 16 0" fill="none" stroke="var(--skin-2)" strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ---------- Napper: the FAQ's sleeping figure ----------
   Ajinkya asleep on his laptop, the Z's drifting up. */
export const Napper = ({ className }) => {
  const { defs, filter } = useBoil(7);
  const zz = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const zs = zz.current.querySelectorAll('text');
    const tl = gsap.timeline({ repeat: -1 });
    zs.forEach((z, i) => {
      tl.fromTo(z, { opacity: 0, y: 20, x: 0, scale: 0.6 }, { opacity: 1, y: -30, x: 14, scale: 1, duration: 1.2, ease: 'sine.out' }, i * 0.55)
        .to(z, { opacity: 0, y: -60, x: 24, duration: 0.8, ease: 'sine.in' }, i * 0.55 + 1.2);
    });
    return () => tl.kill();
  }, []);
  return (
    <svg className={className} viewBox="0 0 420 380" role="img" aria-label="Ajinkya asleep on his laptop">
      {defs}
      <g filter={filter}>
        <ellipse cx="210" cy="352" rx="180" ry="14" fill={INK} opacity="0.1" />
        {/* laptop */}
        <path d="M60 340 h 300 l -24 -18 h -252 z" fill="var(--paper-3)" {...S} />
        <path d="M96 322 l 26 -130 h 196 l -26 130 z" fill="var(--ink)" {...S} />
        <circle cx="212" cy="256" r="12" fill="var(--violet)" />
        {/* arms folded on the laptop */}
        <path d="M118 318 q 40 -38 120 -24 q 36 8 40 26 z" fill={SHIRT} {...S} />
        <ellipse cx="248" cy="314" rx="16" ry="10" fill="var(--skin)" {...S} />
        {/* head down on arms */}
        <g transform="translate(70 168) rotate(-14 100 60) scale(0.92)">
          <Head sleepy />
        </g>
        <path d="M270 330 q 40 -60 70 -96 q 20 18 26 106 z" fill={SHIRT} {...S} />
      </g>
      <g ref={zz} fill="var(--violet)" style={{ font: '900 46px var(--font-display)' }}>
        <text x="300" y="150">Z</text><text x="330" y="110" style={{ fontSize: 36 }}>Z</text><text x="356" y="76" style={{ fontSize: 28 }}>Z</text>
      </g>
    </svg>
  );
};

export default Character;
