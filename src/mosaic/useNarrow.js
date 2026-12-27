import { useEffect, useState } from 'react';

export default function useNarrow(px) {
  const [on, set] = useState(() => window.innerWidth <= px);
  useEffect(() => {
    const m = window.matchMedia(`(max-width: ${px}px)`), f = () => set(m.matches);
    f(); m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [px]);
  return on;
}
