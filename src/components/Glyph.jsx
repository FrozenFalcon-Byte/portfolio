import React from 'react';

/* Small illustrated icons in the character's drawing style: thick ink
   outline, flat fills from the palette. */
const S = { stroke: 'var(--ink)', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ART = {
  face: (
    <>
      <circle cx="24" cy="25" r="17" fill="#c98a64" {...S} />
      <path d="M8 22 q -2 -16 16 -17 q 18 0 17 14 q -6 -6 -12 -6 q -10 4 -21 9 z" fill="var(--ink)" {...S} />
      <circle cx="19" cy="26" r="2" fill="var(--ink)" /><circle cx="29" cy="26" r="2" fill="var(--ink)" />
      <path d="M18 33 q 6 5 12 0" fill="none" {...S} strokeWidth={3} />
    </>
  ),
  graph: (
    <>
      <path d="M12 14 L36 14 M12 14 L24 36 M36 14 L24 36" fill="none" {...S} />
      <circle cx="12" cy="14" r="7" fill="var(--lime)" {...S} />
      <circle cx="36" cy="14" r="7" fill="var(--cyan)" {...S} />
      <circle cx="24" cy="36" r="7" fill="var(--white)" {...S} />
    </>
  ),
  search: (
    <>
      <circle cx="21" cy="21" r="12" fill="var(--white)" {...S} />
      <path d="M30 30 l 10 10" {...S} strokeWidth={6} />
      <path d="M15 20 q 2 -5 7 -6" fill="none" {...S} strokeWidth={3} />
    </>
  ),
  window: (
    <>
      <rect x="6" y="9" width="36" height="30" rx="6" fill="var(--white)" {...S} />
      <path d="M6 18 h 36" {...S} />
      <circle cx="12" cy="13.5" r="1.6" fill="var(--ink)" /><circle cx="17" cy="13.5" r="1.6" fill="var(--ink)" />
      <rect x="12" y="24" width="12" height="9" rx="2" fill="var(--pink)" {...S} strokeWidth={3} />
      <path d="M29 26 h 7 M29 31 h 5" {...S} strokeWidth={3} />
    </>
  ),
  rocket: (
    <>
      <path d="M24 4 q 12 10 10 28 h -20 q -2 -18 10 -28 z" fill="var(--white)" {...S} />
      <circle cx="24" cy="19" r="4.5" fill="var(--cyan)" {...S} strokeWidth={3} />
      <path d="M14 26 l -6 9 h 7 M34 26 l 6 9 h -7" fill="var(--violet)" {...S} />
      <path d="M19 36 q 5 10 10 0" fill="var(--lime)" {...S} />
    </>
  ),
};

const Glyph = ({ kind, className }) => (
  <svg className={className} viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">{ART[kind]}</svg>
);

export default Glyph;
