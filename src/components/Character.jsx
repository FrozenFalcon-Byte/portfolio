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
export const useBoil = (fps = 9) => {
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
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="7" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.07  0 0 0 0 0  0 0 0 0 0.26  0 0 0 -4 1.75" result="gs" />
        <feComposite in="gs" in2="d" operator="in" result="gm" />
        <feComposite in="gm" in2="d" operator="over" />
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
const HAIR = '#1b1220';
const BEARD = '#2a1c26';
const RIM = '#3b2a22';
const Head = ({ blink, sleepy }) => (
  <g>
    <rect x="89" y="94" width="26" height="30" rx="8" fill="var(--skin-2)" {...S} />
    {/* ears */}
    <path d="M60 54 q -14 -4 -13 12 q 1 14 14 13" fill="var(--skin)" {...S} />
    <path d="M144 54 q 14 -4 13 12 q -1 14 -14 13" fill="var(--skin)" {...S} />
    {/* face: a little fuller at the jaw */}
    <path d="M58 46 q 0 -44 44 -46 q 44 2 44 46 q 0 34 -12 48 q -12 14 -32 15 q -20 -1 -32 -15 q -12 -14 -12 -48 z" fill="var(--skin)" {...S} />
    {/* beard: short and trimmed along the jaw and chin, cheeks bare */}
    <path d="M62 60 q 2 28 14 40 q 12 12 26 12 q 14 0 26 -12 q 12 -12 14 -40 q -4 16 -12 22 q -8 -6 -28 -6 q -20 0 -28 6 q -8 -6 -12 -22 z" fill={BEARD} opacity="0.72" />
    <path d="M66 74 l 2 5 M72 88 l 3 4 M84 100 l 2 4 M102 104 v 4 M120 100 l -2 4 M132 88 l -3 4 M138 74 l -2 5" stroke={BEARD} strokeWidth={3} strokeLinecap="round" />
    {/* hair: short sides, a modest messy lift at the front */}
    <path d="M58 50 q -6 -34 18 -48 q 14 -10 32 -8 q 22 -2 34 12 q 12 14 6 44 q -4 -14 -12 -22 q -14 -6 -34 -4 q -18 0 -30 10 q -8 6 -14 16 z" fill={HAIR} {...S} />
    <path d="M86 -4 q 6 -14 20 -12 M104 -6 q 10 -12 22 -4 M122 -2 q 10 -6 16 4" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
    {/* brows */}
    <path d="M72 34 q 10 -6 22 -2 M110 32 q 12 -4 22 2" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
    {/* eyes */}
    {sleepy ? (
      <path d="M77 50 q 6 5 12 0 M115 50 q 6 5 12 0" fill="none" {...S} strokeWidth={4} />
    ) : (
      <g ref={blink} style={{ transformOrigin: '102px 49px', transformBox: 'view-box' }}>
        <ellipse cx="83" cy="49" rx="4.4" ry="5" fill={INK} />
        <ellipse cx="121" cy="49" rx="4.4" ry="5" fill={INK} />
        <circle cx="84.5" cy="47.5" r="1.4" fill="#fff" /><circle cx="122.5" cy="47.5" r="1.4" fill="#fff" />
      </g>
    )}
    {/* glasses: round, thin metal rims, a bridge and temples to the ears */}
    <circle cx="83" cy="49" r="15" fill="rgba(255,255,255,0.18)" stroke={RIM} strokeWidth={3.5} />
    <circle cx="121" cy="49" r="15" fill="rgba(255,255,255,0.18)" stroke={RIM} strokeWidth={3.5} />
    <path d="M98 47 q 4 -4 8 0 M68 46 l -10 -2 M136 46 l 10 -2" fill="none" stroke={RIM} strokeWidth={3} strokeLinecap="round" />
    <path d="M74 42 l 5 -4 M112 42 l 5 -4" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity="0.8" />
    {/* nose */}
    <path d="M102 54 q -3 10 -6 14 q 6 4 12 0" fill="none" stroke="var(--skin-2)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    {/* moustache + the big toothy grin */}
    <path d="M82 76 q 20 -8 40 0" fill="none" stroke={BEARD} strokeWidth={5} strokeLinecap="round" />
    {sleepy ? (
      <ellipse cx="102" cy="86" rx="6" ry="4" fill={INK} />
    ) : (
      <g>
        <path d="M80 79 q 22 22 44 0 q -22 5 -44 0 z" fill="#fff" {...S} strokeWidth={3.5} />
        <path d="M84 81 q 18 4 36 0" fill="none" stroke="#e6dcd2" strokeWidth={2} />
        <path d="M92 80 v 6 M102 81 v 7 M112 80 v 6" stroke="#d9cfc6" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    )}
    <ellipse cx="70" cy="66" rx="6" ry="3.5" fill="var(--pink)" opacity="0.3" />
    <ellipse cx="134" cy="66" rx="6" ry="3.5" fill="var(--pink)" opacity="0.3" />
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
   pose: 'walk' (walking in place, arms swinging), 'sign' (walking in
   place holding a sign overhead, two26's hero), 'wave'. */
const Character = ({ pose = 'sign', sign = ['Will ship', 'agents'], className, style, label = 'Ajinkya, illustrated', speedRef, onClick }) => {
  const { defs, filter } = useBoil();
  const refs = {
    la: [useRef(null), useRef(null)], ra: [useRef(null), useRef(null)],
    ll: [useRef(null), useRef(null)], rl: [useRef(null), useRef(null)],
  };
  const lh = useRef(null); const rh = useRef(null);
  const lf = useRef(null); const rf = useRef(null);
  const body = useRef(null); const head = useRef(null); const blink = useRef(null);
  const signRef = useRef(null);

  useEffect(() => {
    const still = reduced();
    let phase = 0;
    let t = 0;
    let acc = 0;
    const draw = () => {
      const p = phase;
      const walking = pose !== 'wave';
      const amp = walking ? 1 : 0;
      const bob = walking ? -7 * Math.abs(Math.cos(p)) : 0;
      // legs
      const L = limb(88, 248 + bob, 24 * amp * Math.sin(p), 74, -40 * amp * Math.max(0, Math.sin(p - 1.2)), 70);
      const R = limb(114, 248 + bob, 24 * amp * Math.sin(p + Math.PI), 74, -40 * amp * Math.max(0, Math.sin(p + Math.PI - 1.2)), 70);
      // feet stay on the ground line when planted: offset the body by the bob
      [[refs.ll, L, lf], [refs.rl, R, rf]].forEach(([r, k, f]) => {
        r[0].current?.setAttribute('d', k.d); r[1].current?.setAttribute('d', k.d);
        f.current?.setAttribute('transform', `translate(${k.hx.toFixed(1)} ${(k.hy + 4).toFixed(1)})`);
      });
      // arms
      let A; let B;
      if (pose === 'sign') {
        const sway = 4 * Math.sin(p * 2);
        A = limb(66, 142, -150 + sway, 54, -20, 52);
        B = limb(134, 142, 150 + sway, 54, 20, 52);
        if (signRef.current) signRef.current.setAttribute('transform', `translate(${(sway * 0.8).toFixed(1)} ${(bob * 0.4).toFixed(1)}) rotate(${(sway * 0.5).toFixed(2)} 100 -80)`);
      } else if (pose === 'wave') {
        A = limb(66, 142, 10 + 2 * Math.sin(t * 2), 54, -12, 50);
        B = limb(134, 142, 150, 54, -20 - 28 * Math.sin(t * 9), 50);
      } else {
        A = limb(66, 142, 22 * Math.sin(p + Math.PI) + 8, 54, 26, 50);
        B = limb(134, 142, 22 * Math.sin(p) - 8, 54, 26, 50);
      }
      [[refs.la, A, lh], [refs.ra, B, rh]].forEach(([r, k, h]) => {
        r[0].current?.setAttribute('d', k.d); r[1].current?.setAttribute('d', k.d);
        h.current?.setAttribute('transform', `translate(${k.hx.toFixed(1)} ${k.hy.toFixed(1)})`);
      });
      body.current?.setAttribute('transform', `translate(0 ${bob.toFixed(1)})`);
      head.current?.setAttribute('transform', `rotate(${(walking ? 3 * Math.sin(p * 2) : 4 * Math.sin(t * 4)).toFixed(2)} 100 118)`);
      if (blink.current) blink.current.style.transform = `scaleY(${(t % 3.4) < 0.14 ? 0.1 : 1})`;
    };
    draw();
    if (still) return undefined;
    // On twos: advance the clock smoothly, but redraw only 12 times a second.
    const tick = (_time, dt) => {
      const s = speedRef?.current ?? 1;
      t += dt / 1000;
      acc += dt;
      if (acc < 1000 / 12) return;
      phase += (acc / 1000) * 6.4 * s;
      acc = 0;
      draw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [pose, speedRef]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg className={className} style={style} viewBox="-60 -190 320 610" role="img" aria-label={label} onClick={onClick}>
      {defs}
      <g filter={filter}>
        <ellipse cx="102" cy="404" rx="86" ry="12" fill={INK} opacity="0.12" />
        <g>
          <Tube r={refs.ll} w={30} color="#1d0a5c" />
          <Tube r={refs.rl} w={30} color={INK} />
          <Shoe ref={lf} /><Shoe ref={rf} />
        </g>
        <g ref={body}>
          <Body />
          <g ref={head}><Head blink={blink} /></g>
          {pose === 'sign' && (
            <g ref={signRef}>
              <path d="M28 -40 v 80 M172 -40 v 80" {...S} strokeWidth={10} />
              <path d="M28 -40 v 80 M172 -40 v 80" stroke="#d8b08a" strokeWidth={4} strokeLinecap="round" />
              <rect x="-34" y="-176" width="268" height="140" rx="18" fill="#fff" {...S} />
              <path d="M-20 -60 l 10 -8 M-20 -48 l 18 -14" stroke="var(--paper-3)" strokeWidth={4} strokeLinecap="round" />
              <text x="100" y="-114" textAnchor="middle" fill="var(--violet)" style={{ font: '900 52px var(--font-display)', textTransform: 'uppercase' }}>{sign[0]}</text>
              <text x="100" y="-62" textAnchor="middle" fill={INK} style={{ font: '900 52px var(--font-display)', textTransform: 'uppercase' }}>{sign[1]}</text>
            </g>
          )}
          <Tube r={refs.la} w={26} color={SHIRT} />
          <Tube r={refs.ra} w={26} color={SHIRT} />
          <Hand ref={lh} watch /><Hand ref={rh} />
        </g>
      </g>
    </svg>
  );
};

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
