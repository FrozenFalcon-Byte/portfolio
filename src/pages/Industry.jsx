import { useEffect, useRef } from 'react';
import { INDUSTRY_INTRO } from '../content/site';
import { ScrollTrigger, reduced } from '../lib/motion';
import { glideTo } from '../lib/scroll';
import Calendar from '../industry/Calendar.jsx';
import Job from '../industry/Job.jsx';
import { JOBS } from '../industry/months';
import { clamp } from '../industry/shapes';
import '../styles/industry.css';

/* Three jobs on one calendar. The calendar opens the page, folds into a strip
   at the bottom, and stays there to say when you are and take you elsewhere. */
export default function Industry() {
  const root = useRef(null), cal = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    let tops = [], vh = 1;
    const read = () => { vh = window.innerHeight; tops = [...root.current.querySelectorAll('.job')].map((el) => [el.getBoundingClientRect().top + window.scrollY, el.offsetHeight]); };
    const at = (y) => {
      cal.current?.fold(clamp(y / (vh * 0.42)));
      const eye = y + vh * 0.55; let i = -1;
      tops.forEach(([t], n) => { if (eye >= t) i = n; });
      cal.current?.place(i, i < 0 ? 0 : (eye - tops[i][0]) / tops[i][1]);
    };
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => at(s.scroll()), onRefresh: (s) => { read(); at(s.scroll()); } });
    read(); at(window.scrollY);
    return () => st.kill();
  }, []);
  const pick = (i) => {
    const el = root.current.querySelector(`#${JOBS[i].id}`);
    glideTo(el, { duration: 1.5, onComplete: () => el.focus({ preventScroll: true }) });
    if (reduced()) el.focus({ preventScroll: true });
  };
  return (
    <div className="in" ref={root}>
      <Calendar ref={cal} lead={INDUSTRY_INTRO} onPick={pick} />
      <div className="in-jobs">{JOBS.map((j) => <Job key={j.id} job={j} />)}</div>
    </div>
  );
}
