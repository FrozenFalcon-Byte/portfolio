import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Your call.

   Seven problems I actually hit, one at a time. Pick a fix from three;
   the card then says what each choice would have done and what I
   shipped, with a way into that build. It is a game in the way the old
   put-the-agent-in-order puzzle was, but it shows judgement rather than
   a diagram: every right answer is a decision sitting in real code.
   ------------------------------------------------------------------ */
const ROUNDS = [
  {
    build: 'Construction Risk Predictor', to: '/work/risk', tag: 'Retrieval',
    q: 'Someone asks the risk model about a project unlike anything in its records.',
    opts: [
      { t: 'Let the model answer from what it generally knows', r: 'It would, confidently, and it would be made up. For a safety tool that is the worst outcome.' },
      { t: 'Score the retrieval, and decline when nothing is close enough', r: 'What shipped: a confidence filter on normalised vector distance switches to a low-confidence mode and the model declines.', ok: true },
      { t: 'Add more examples to the prompt', r: 'Better formatting, same problem: it still has nothing real to stand on.' },
    ],
  },
  {
    build: 'Swarm', to: '/work/swarm', tag: 'Agents',
    q: 'Four agents found a flaky test, fixed it and proved the fix. Who merges the pull request?',
    opts: [
      { t: 'The Reviewer agent, once the tests pass', r: 'Fast, until the day the tests and the Reviewer are wrong together.' },
      { t: 'Auto-merge when CI is green', r: 'CI only checks what someone wrote a test for.' },
      { t: 'A human, and the task board is the only way to a merge', r: 'What shipped: agents open the pull request; the browser cannot even move a task on its own.', ok: true },
    ],
  },
  {
    build: 'Emerson · S&OP', to: '/experience', tag: 'Text to SQL',
    q: 'Planners type questions in plain words and a model writes the SQL.',
    opts: [
      { t: 'Parse it to a syntax tree and check it before it runs', r: 'What shipped: the query is checked at its tree, so nothing unexpected ever reaches the database.', ok: true },
      { t: 'Run it straight away, it is only a SELECT', r: 'Until a SELECT scans every table in the warehouse, or is not a SELECT at all.' },
      { t: 'Ask the model to double-check its own query', r: 'It will happily agree with itself.' },
    ],
  },
  {
    build: 'FinMCP', to: '/work/finmcp', tag: 'MCP',
    q: 'The web app, an in-app agent, Claude Desktop and Cursor all need the same finance features.',
    opts: [
      { t: 'A REST API, plus a plugin written for each client', r: 'Five copies of the same logic, drifting apart one release at a time.' },
      { t: 'Let each client’s model query the database', r: 'And trust every model with every row of everyone’s money.' },
      { t: 'Put the logic in one MCP server and make every app a client', r: 'What shipped: 34 tools, 13 resources and 4 prompts, with Postgres row-level security underneath.', ok: true },
    ],
  },
  {
    build: 'Trailhead', to: '/work/trailhead', tag: 'Security',
    q: 'Strangers point the app at any public repository. Their code is now in your pipeline.',
    opts: [
      { t: 'Run its tests to understand what it does', r: 'That is running a stranger’s code on your server.' },
      { t: 'Only ever read it, and redact secrets before a model sees any text', r: 'What shipped: repository code is never executed, and secrets never reach a prompt.', ok: true },
      { t: 'Run it, but inside a container', r: 'Safer, and still more than an onboarding tool needs to do.' },
    ],
  },
  {
    build: 'Emerson · PMO', to: '/experience', tag: 'Agents',
    q: 'Midway through the nightly report run, a validation check fails.',
    opts: [
      { t: 'Fail the run and email someone', r: 'Someone fixes the same query by hand at 9am, every week.' },
      { t: 'Loop back, fix the query and carry on', r: 'What shipped: the run goes back a step, repairs the query and finishes the report.', ok: true },
      { t: 'Skip that section of the report', r: 'A report with a quiet hole in it is worse than no report.' },
    ],
  },
  {
    build: 'Nature Scene Classifier', to: '/work/nature', tag: 'ML',
    q: 'The CNN is near perfect on training images and weak on landscapes it has not seen.',
    opts: [
      { t: 'Train for more epochs', r: 'It would only memorise the training set harder.' },
      { t: 'Heavy augmentation on the training data', r: 'What shipped: augmentation stopped it memorising a narrow set of scenes; 94% on validation.', ok: true },
      { t: 'A deeper network', r: 'More capacity to overfit with.' },
    ],
  },
];

const VERDICT = [
  [7, 'Ship it. We should build something together.'],
  [5, 'Strong calls. Most of these took me a bad first try.'],
  [3, 'Half the battle. The other half is in the case sheets.'],
  [0, 'Every one of these was a lesson for me too.'],
];

const Skills = () => {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const cardRef = useRef(null);
  const done = i >= ROUNDS.length;
  const r = ROUNDS[i];

  useEffect(() => {
    if (reduced() || !cardRef.current) return;
    gsap.fromTo(cardRef.current, { xPercent: 8, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.55, ease: 'power3.out' });
    gsap.fromTo(cardRef.current.querySelectorAll('.yc-opt'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, delay: 0.15, ease: 'power3.out' });
  }, [i]);

  useEffect(() => {
    if (pick === null || reduced() || !cardRef.current) return;
    gsap.fromTo(cardRef.current.querySelectorAll('.yc-opt small'), { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' });
    gsap.fromTo(cardRef.current.querySelector('.yc-stamp'), { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.4)' });
  }, [pick]);

  const choose = (k) => {
    if (pick !== null) return;
    setPick(k);
    if (r.opts[k].ok) setScore((s) => s + 1);
  };
  const next = () => {
    const go = () => { setPick(null); setI((n) => n + 1); };
    if (reduced() || !cardRef.current) return go();
    gsap.to(cardRef.current, { xPercent: -8, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: go });
  };
  const restart = () => { setI(0); setPick(null); setScore(0); };
  const right = pick !== null && r?.opts[pick].ok;

  return (
    <section className="yc" aria-labelledby="yc-h">
      <div className="sec-head yc-head">
        <div>
          <span className="ds-label sec-cap">A game · seven real problems</span>
          <Display id="yc-h" size="l" duo lines={['Your', 'call']} />
        </div>
        <p className="yc-intro">You’re the engineer. Each card is a problem I hit while building. Pick a fix, then see what I shipped and why.</p>
      </div>

      <div className="yc-board">
        <ol className="yc-steps" aria-label={`Round ${Math.min(i + 1, ROUNDS.length)} of ${ROUNDS.length}`}>
          {ROUNDS.map((x, k) => <li key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''}>{x.tag}</li>)}
        </ol>

        {!done ? (
          <div ref={cardRef} className="yc-card" key={i}>
            <div className="yc-top">
              <span className="yc-n">{String(i + 1).padStart(2, '0')}<small>/{String(ROUNDS.length).padStart(2, '0')}</small></span>
              <span className="yc-score">Score {score}</span>
            </div>
            <h3 className="yc-q">{r.q}</h3>
            <div className="yc-opts" role="group" aria-label="Your fix">
              {r.opts.map((o, k) => {
                const state = pick === null ? '' : o.ok ? 'is-ok' : k === pick ? 'is-no' : 'is-off';
                return (
                  <button key={k} type="button" className={`yc-opt ${state}`} onClick={() => choose(k)} disabled={pick !== null} aria-pressed={pick === k}>
                    <b>{'ABC'[k]}</b>
                    <span>{o.t}{pick !== null && <small>{o.r}</small>}</span>
                  </button>
                );
              })}
            </div>
            <div className="yc-foot" aria-live="polite">
              {pick !== null ? (
                <>
                  <span className={`yc-stamp ${right ? 'is-ok' : 'is-no'}`}>{right ? 'Same call' : 'Not quite'}</span>
                  <button type="button" className="yc-link" onClick={() => navigate(r.to, r.to.startsWith('/work') ? { state: { over: true } } : undefined)}>From {r.build} →</button>
                  <Button size="sm" variant="violet" arrow onClick={next}>{i === ROUNDS.length - 1 ? 'See the score' : 'Next problem'}</Button>
                </>
              ) : <span className="yc-hint">Pick one. There is a story behind every option.</span>}
            </div>
          </div>
        ) : (
          <div ref={cardRef} className="yc-card yc-card--end">
            <span className="yc-big">{score}<small>/{ROUNDS.length}</small></span>
            <h3 className="yc-q">{VERDICT.find(([n]) => score >= n)[1]}</h3>
            <div className="yc-foot">
              <Button to="/work" variant="violet" arrow>See the builds</Button>
              <Button variant="white" onClick={restart}>Play again</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Skills;
