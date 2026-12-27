import { useEffect, useRef } from 'react';
import { EMERSON } from '../content/site';
import Btn from '../components/Btn';
import Rise from '../industry/Rise';
import Question from '../industry/Question.jsx';
import Machine from '../industry/Machine.jsx';
import '../styles/industry.css';

/* What the two Emerson systems do, shown working: one question that becomes its
   own answer, one line that sends bad work back, and what they taught. */
const MINI = ['retry', 'sort', 'gate'];

export default function Emerson() {
  const [command, agent] = EMERSON.systems, learnt = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.target.classList.toggle('is-seen', e.isIntersecting));
    io.observe(learnt.current);
    return () => io.disconnect();
  }, []);
  return (
    <section className="em" aria-label="Emerson">
      <div className="em-head wrap">
        <div><Rise lines={['Built to', 'answer']} /><p className="em-role">{EMERSON.role}</p></div>
        <p className="em-say">{EMERSON.lead}</p>
      </div>
      <Question system={agent} />
      <Machine system={command} />
      <ul className="em-learnt" ref={learnt}>
        {EMERSON.learnt.map(([t, d], i) => (
          <li key={t}>
            <i className="sq" /><div className={`mini mini--${MINI[i]}`} aria-hidden="true"><b /><b /><b /><b /></div>
            <h3>{t}</h3><p>{d}</p>
          </li>
        ))}
      </ul>
      <div className="em-end wrap"><Btn to="/industry">Where I’ve worked</Btn></div>
    </section>
  );
}
