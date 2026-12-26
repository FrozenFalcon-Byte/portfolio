import { useLayoutEffect, useRef } from 'react';
import { gsap, reduced } from '../lib/motion';
import { stage } from '../lib/stage';
import Chars from './Chars';

/* A page heading that rises letter by letter as the curtain opens. */
export default function Title({ text, as: Tag = 'h1', className = 'h1', delay = 0.35 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ch = ref.current.querySelectorAll('.ch');
    gsap.set(ch, { yPercent: 115 });
    let tw;
    const off = stage.onOpen(() => { tw = gsap.to(ch, { yPercent: 0, duration: 0.9, stagger: 0.014, delay }); });
    return () => { off(); tw?.kill(); };
  }, [text, delay]);
  return <Tag ref={ref} className={className} aria-label={text}><span aria-hidden="true"><Chars text={text} /></span></Tag>;
}
