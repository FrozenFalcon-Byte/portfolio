import { useEffect, useRef } from 'react';
import { drawSeam } from '../lib/pixels';

/* The ragged pixel edge into (or out of) a blue section. */
export default function Seam({ flip = false, seed = 2 }) {
  const ref = useRef(null);
  useEffect(() => {
    const draw = () => drawSeam(ref.current, { flip, seed });
    draw();
    const ro = new ResizeObserver(draw); ro.observe(ref.current);
    addEventListener('themechange', draw);
    return () => { ro.disconnect(); removeEventListener('themechange', draw); };
  }, [flip, seed]);
  return <canvas ref={ref} className={`seam${flip ? ' seam--flip' : ''}`} aria-hidden="true" />;
}
