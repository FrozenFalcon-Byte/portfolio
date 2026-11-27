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
/* The walker's colours and line are CSS variables, so the drawing can
   change style mid-walk the way the reference does (see .guy looks in
   site.css): line-art, full colour, sketch and a flat pale tint. */
const GL = 'var(--g-line, #120042)';
const LINE = { stroke: GL, strokeWidth: 'var(--g-lw, 3)', strokeLinejoin: 'round', strokeLinecap: 'round' };
const Tube2 = ({ r, w, color }) => (
  <>
    <path ref={r[0]} fill="none" stroke={GL} strokeWidth={w + 5} strokeLinecap="butt" strokeLinejoin="round" />
    <path ref={r[1]} fill="none" stroke={color} strokeWidth={w} strokeLinecap="butt" strokeLinejoin="round" />
  </>
);
const Sneaker = React.forwardRef((_p, ref) => (
  <g ref={ref}>
    <path d="M-20 -14 q 4 -10 18 -8 l 10 4 q 24 4 30 16 v 8 h -58 z" fill="var(--g-shoe, #120042)" {...LINE} />
    <path d="M-20 6 h 58" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <path d="M-4 -12 l 6 6 M4 -10 l 6 6" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
  </g>
));
const Palm = React.forwardRef(({ watch }, ref) => (
  <g ref={ref}><g transform="scale(1.35)">
    {watch && <rect x="-10" y="-22" width="20" height="9" rx="3" fill="#fff" {...LINE} />}
    <path d="M-9 -10 q -2 14 6 18 q 10 2 12 -8 q 2 -8 -4 -12 z" fill={W} {...LINE} />
    <path d="M-2 0 q 4 2 8 0" fill="none" {...LINE} strokeWidth={2} />
  </g></g>
));
/* Line-art like the reference: white fills, one thin ink line, only
   the jacket in colour. The head is a clean profile with a tall
   outlined quiff, an ear, a straight nose and a smile. */
const W = 'var(--g-skin, #fff)';
const HAIRF = 'var(--g-hair, #fff)';
const ProfileHead = () => (
  <g transform="translate(216 246) scale(0.84) translate(-216 -246)">
    {/* neck: thick, from under the jaw and the nape down into the collar */}
    <path d="M200 196 C 201 214, 199 232, 196 248 L 236 248 C 231 232, 228 218, 230 206" fill={W} {...LINE} />
    {/* head in profile: round skull, sloped forehead, brow ridge, a
        proper nose, lips, a firm chin and a jaw that turns back to the ear */}
    <path d="M198 206 C 184 192, 180 152, 196 132 C 210 116, 240 118, 248 136 C 251 144, 252 152, 252 158 C 255 161, 255 164, 254 166 L 263 181 C 265 185, 261 187, 256 187 C 257 189, 258 191, 255 193 C 252 194, 252 195, 255 197 C 258 200, 256 206, 252 210 C 248 214, 240 216, 232 214 C 224 212, 218 209, 214 205 C 208 210, 202 210, 198 206 Z" fill={W} {...LINE} />
    {/* jaw line under the cheek */}
    <path d="M214 205 C 216 196, 220 190, 226 188" fill="none" {...LINE} strokeWidth={2} />
    {/* hair: a short wavy quiff, pushed up and a little forward, waves
        on top, sides kept short */}
    <path d="M192 176 C 182 158, 182 132, 194 120 C 202 112, 210 108, 218 108 C 222 100, 232 98, 238 104 C 244 96, 256 98, 258 106 C 268 106, 272 116, 264 124 C 258 128, 252 130, 248 136 C 238 132, 224 136, 216 148 L 217 166 C 208 165, 200 170, 197 178 Z" fill={HAIRF} {...LINE} />
    <path d="M224 114 q 8 -5 15 1 M241 113 q 8 -5 15 1 M204 124 q 10 -7 19 -1 M198 140 q 6 -6 14 -6" fill="none" {...LINE} strokeWidth={2} />
    {/* faded side: a few short strokes above the ear */}
    <path d="M204 156 l 6 -4 M202 164 l 7 -4 M207 150 l 5 -3" fill="none" {...LINE} strokeWidth={1.8} />
    {/* ear */}
    <path d="M214 168 C 204 164, 202 182, 208 188 C 212 192, 218 189, 218 184" fill={W} {...LINE} />
    <path d="M211 174 q 3 3 1 7" fill="none" {...LINE} strokeWidth={2} />
    {/* shades: dark wayfarers, the front lens squared off, the arm
        running back to the ear */}
    {/* the eye, only seen when the shades slide down */}
    <path d="M243 159 q 5 -4 10 0" fill="none" {...LINE} strokeWidth={2.6} />
    <circle cx="249" cy="160" r="2.4" fill={INK} />
    <g className="guy-shades">
      <path d="M216 163 L 238 159" fill="none" {...LINE} strokeWidth={3.5} />
      <path d="M235 156 L 261 154 L 259 167 C 254 171, 244 171, 239 168 Z" fill={INK} {...LINE} />
      <path className="guy-glint" d="M243 160 l 9 -1" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </g>
    {/* brow */}
    <path className="guy-brow" d="M238 153 C 244 150, 250 151, 254 154" fill="none" {...LINE} strokeWidth={3.5} />
    {/* nostril and a small smile */}
    <path d="M256 183 q -3 -2 -5 0" fill="none" {...LINE} strokeWidth={2} />
    <path d="M246 195 q 5 3 9 0" fill="none" {...LINE} strokeWidth={2.5} />
  </g>
);
/* The second walker: long wavy hair falling past the shoulders, no
   shades, eye and lashes, a soft mouth. Same profile and construction. */
const ProfileHeadB = () => (
  <g transform="translate(216 246) scale(0.84) translate(-216 -246)">
    {/* hair behind the head and down the back */}
    <path d="M200 120 C 170 130, 160 170, 168 206 C 172 228, 160 246, 168 266 C 180 276, 200 270, 206 254 C 214 236, 208 214, 214 196 Z" fill="var(--g-hair, #fff)" {...LINE} />
    <path d="M176 180 q -6 20 2 40 M186 210 q -6 20 0 40" fill="none" {...LINE} strokeWidth={2} />
    <path d="M200 196 C 201 214, 199 232, 196 248 L 236 248 C 231 232, 228 218, 230 206" fill={W} {...LINE} />
    <path d="M198 206 C 184 192, 180 152, 196 132 C 210 116, 240 118, 248 136 C 251 144, 252 152, 252 158 C 255 161, 255 164, 254 166 L 262 180 C 264 184, 260 186, 256 186 C 257 189, 258 191, 255 193 C 252 194, 252 195, 255 197 C 257 201, 255 206, 251 209 C 246 213, 238 214, 230 212 C 222 210, 216 207, 212 203 C 206 208, 202 209, 198 206 Z" fill={W} {...LINE} />
    {/* top of the hair: waves off the forehead, swept back */}
    <path d="M196 170 C 184 150, 186 122, 202 110 C 216 98, 238 98, 250 108 C 262 114, 264 128, 256 138 C 248 132, 238 134, 230 142 C 222 136, 212 140, 208 150 C 204 158, 202 166, 196 170 Z" fill="var(--g-hair, #fff)" {...LINE} />
    <path d="M214 112 q 10 -6 20 0 M234 116 q 8 -4 16 2 M204 130 q 8 -8 18 -4" fill="none" {...LINE} strokeWidth={2} />
    <path d="M241 160 q 5 -3 10 0" fill="none" {...LINE} strokeWidth={2.6} />
    <path d="M248 158 l 3 -4 M244 157 l 1 -4" fill="none" {...LINE} strokeWidth={1.8} />
    <path d="M238 150 C 243 147, 249 148, 253 151" fill="none" {...LINE} strokeWidth={2.6} />
    <path d="M247 196 q 4 2 8 0" fill="none" {...LINE} strokeWidth={2.6} />
  </g>
);
const Jacket = () => (
  <g>
    {/* body of the jacket, a little boxy, hem at the hips */}
    <path d="M180 244 C 204 230, 242 232, 258 250 C 270 262, 274 300, 276 340 L 284 474 C 254 490, 186 492, 152 478 L 160 300 C 160 268, 168 252, 180 244 Z" fill="var(--g-jacket, var(--violet))" {...LINE} />
    {/* high funnel collar */}
    <path d="M190 254 C 190 236, 196 226, 204 224 L 236 226 C 244 230, 246 240, 244 256 C 230 266, 204 266, 190 254 Z" fill="var(--g-jacket, var(--violet))" {...LINE} />
    <path d="M202 234 C 212 242, 228 242, 236 234" fill="none" {...LINE} strokeWidth={2} />
    {/* zip and a seam */}
    <path d="M252 266 L 262 476" {...LINE} strokeWidth={2} />
    <path d="M156 452 C 192 464, 246 464, 282 452" fill="none" {...LINE} strokeWidth={2} />
  </g>
);
const Character = ({ pose = 'sign', sign = ['AI/ML', 'eng.'], variant = 'a', className, style, label = 'An illustrated figure walking', speedRef, onClick }) => {
  const { defs, filter } = useBoil(8, false);
  const R = () => [useRef(null), useRef(null)];
  const refs = { bl: R(), fl: R(), ba: R(), fa: R() };
  const bs = useRef(null); const fs = useRef(null);
  const bh = useRef(null); const fh = useRef(null);
  const upper = useRef(null);
  const upper2 = useRef(null);
  const holding = pose === 'sign';

  useEffect(() => {
    let phase = variant === 'b' ? 1.7 : 0;
    let acc = 0;
    const draw = () => {
      const p = phase;
      const bob = -9 * Math.abs(Math.cos(p));
      const leg = (ph) => limb(214, 420 + bob, 30 * Math.sin(ph), 172, -52 * Math.max(0, Math.sin(ph - 0.9)), 168);
      const B = leg(p + Math.PI);
      const F = leg(p);
      [[refs.bl, B, bs], [refs.fl, F, fs]].forEach(([r, k, f]) => {
        r[0].current?.setAttribute('d', k.d); r[1].current?.setAttribute('d', k.d);
        // the sneaker stays level on the ground, toes forward, tipping a little with the shin
        const tip = Math.max(-18, Math.min(18, (Math.atan2(k.hx - k.ex, k.hy - k.ey) * 57.3) * 0.5));
        f.current?.setAttribute('transform', `translate(${(k.hx + 6).toFixed(1)} ${(k.hy + 8).toFixed(1)}) rotate(${(-tip).toFixed(1)})`);
      });
      const BA = limb(198, 266, -26 * Math.sin(p), 96, -20, 88);
      const FA = holding ? limb(222, 266, -10, 100, 72, 96) : limb(222, 266, 26 * Math.sin(p), 96, -24, 88);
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
    // Every ~1.2s the drawing changes style, like the reference's walker.
    const LOOKS = ['line', 'color', 'sketch', 'tint'];
    let li = variant === 'b' ? 2 : 0;
    const svgEl = upper.current?.ownerSVGElement;
    svgEl?.setAttribute('data-look', LOOKS[li]);
    const lt = setInterval(() => { li = (li + 1) % LOOKS.length; svgEl?.setAttribute('data-look', LOOKS[li]); }, 1200);
    return () => { gsap.ticker.remove(tick); clearInterval(lt); };
  }, [pose, speedRef, variant]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg className={`guy guy--${variant} ${className || ''}`} data-look="line" style={style} viewBox="40 96 330 720" role="img" aria-label={label} onClick={onClick}>
      {defs}
      <g filter={filter}>
        <g ref={upper}><Tube2 r={refs.ba} w={42} color="var(--g-jacket2, var(--violet-ink))" /><Palm ref={bh} /></g>
        <Tube2 r={refs.bl} w={64} color="var(--g-pants2, #fff)" />
        <Sneaker ref={bs} />
        <Tube2 r={refs.fl} w={64} color="var(--g-pants, #fff)" />
        <Sneaker ref={fs} />
        <UpperBody gRef={upper2} holding={holding} sign={sign} refs={refs} fh={fh} variant={variant} />
      </g>
    </svg>
  );
};

/* The torso and everything above it, sharing the bob. */
const UpperBody = ({ gRef, holding, sign, refs, fh, variant }) => (
  <g ref={gRef}>
    <Jacket />
    {variant === 'b' ? <ProfileHeadB /> : <ProfileHead />}
    {holding && (
      <g transform={variant === 'b' ? 'translate(14 -64) rotate(4 210 400)' : 'rotate(-3 210 400)'}>
        <rect x="92" y="336" width="240" height="150" rx="4" fill="var(--g-board, #fff)" {...LINE} />
        <text x={variant === 'b' ? 160 : 200} y="474" textAnchor="middle" fill="var(--g-sign, var(--violet))" style={{ font: '900 70px var(--font-display)', textTransform: 'uppercase' }}>{sign[0]}</text>
      </g>
    )}
    <Tube2 r={refs.fa} w={42} color="var(--g-jacket, var(--violet))" />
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
    <svg className={className} viewBox="0 0 420 380" role="img" aria-label="Someone asleep on a laptop">
      {defs}
      <g filter={filter}>
        <ellipse cx="210" cy="352" rx="180" ry="14" fill={INK} opacity="0.08" />
        {/* laptop: screen behind, base in front */}
        <path d="M110 324 l 22 -124 h 190 l -22 124 z" fill="var(--ink)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <circle cx="216" cy="262" r="11" fill="var(--violet)" />
        <path d="M60 340 h 300 l -24 -18 h -252 z" fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {/* shoulders and back, in the violet jacket */}
        <path d="M126 326 C 128 262, 196 236, 262 246 C 312 254, 330 290, 326 326 Z" fill="var(--violet)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M196 252 C 214 268, 240 270, 262 258" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        {/* head down, cheek on the folded arms: plain line-art face,
            eyes shut, mouth a little open, wavy quiff */}
        <g transform="translate(104 196) rotate(-16 60 62)">
          <path d="M12 64 C 10 30, 34 12, 62 12 C 92 12, 112 32, 110 64 C 108 94, 90 112, 62 112 C 34 112, 14 96, 12 64 Z" fill="#fff" stroke={INK} strokeWidth={3.5} />
          <path d="M108 60 q 14 -2 13 12 q -1 12 -14 10" fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M8 58 C 4 30, 22 4, 50 0 C 58 -10, 74 -10, 80 -2 C 92 -8, 108 0, 108 12 C 120 18, 120 34, 112 44 C 104 34, 96 30, 86 32 C 74 22, 58 24, 48 32 C 34 30, 20 40, 14 58 Z" fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M40 14 q 10 -8 20 -2 M66 10 q 10 -8 22 -1 M28 30 q 10 -8 20 -4" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M36 66 q 8 6 16 0 M70 66 q 8 6 16 0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M34 54 q 8 -4 16 -1 M70 53 q 8 -3 16 1" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M60 70 q -4 10 2 14" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <ellipse cx="62" cy="96" rx="5" ry="4" fill={INK} />
        </g>
        {/* folded arms on the laptop, hand peeking out */}
        <path d="M104 334 C 98 304, 132 292, 168 296 L 292 302 C 326 304, 334 330, 314 336 Z" fill="var(--violet)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M170 300 C 176 314, 176 326, 170 334" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <ellipse cx="292" cy="320" rx="15" ry="10" fill="#fff" stroke={INK} strokeWidth={3.5} />
      </g>
      <g ref={zz} fill="var(--violet)" style={{ font: '900 46px var(--font-display)' }}>
        <text x="300" y="150">Z</text><text x="330" y="110" style={{ fontSize: 36 }}>Z</text><text x="356" y="76" style={{ fontSize: 28 }}>Z</text>
      </g>
    </svg>
  );
};

export default Character;
