import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROJECTS } from '../content/projects';
import { Button, Display } from '../ds';
import { gsap, reduced } from '../lib/motion';

/* ------------------------------------------------------------------
   Pick your stack.

   A mixing desk of every tool I use, grouped by layer. Switch any of
   them on and the builds that actually use them come forward, ranked
   by how much of your pick they cover, with the matching tools lit.
   Nothing here is written for the section: it is read from the same
   project data the case sheets use, plus the Emerson work, so every
   match is a real one.
   ------------------------------------------------------------------ */
const norm = (t) => t.replace(/ \d+$/, '');

const EMERSON = {
  id: 'emerson', title: 'Emerson · PMO + S&OP', kind: 'Agent systems in production', acc: 'violet',
  tech: ['LangGraph', 'LangChain', 'Azure OpenAI', 'Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Azure', 'TimeGPT'],
};
const BUILDS = [EMERSON, ...PROJECTS.map((p) => ({ ...p, tech: [...new Set(p.tech.map(norm))] }))];

const GROUPS = [
  { t: 'Agents & AI', items: ['LangGraph', 'LangChain', 'MCP', 'A2A', 'Azure OpenAI', 'Gemini', 'Groq', 'TimeGPT'] },
  { t: 'ML', items: ['TensorFlow', 'Keras', 'CNN', 'Tesseract', 'ChromaDB'] },
  { t: 'Product', items: ['React', 'TypeScript', 'Python', 'FastAPI', 'Streamlit', 'Motion'] },
  { t: 'Data', items: ['PostgreSQL', 'Supabase', 'SQLite', 'Firebase'] },
  { t: 'Ship', items: ['Docker', 'GitHub Actions', 'Vercel', 'Render', 'Azure'] },
];

const PRESETS = [
  { t: 'Agents', pick: ['MCP', 'A2A', 'LangGraph'] },
  { t: 'Retrieval', pick: ['LangChain', 'ChromaDB', 'Gemini'] },
  { t: 'Full-stack', pick: ['React', 'FastAPI', 'PostgreSQL'] },
  { t: 'Shipping', pick: ['Docker', 'Vercel', 'Render'] },
];

const uses = () => Object.fromEntries(GROUPS.flatMap((g) => g.items).map((s) => [s, BUILDS.filter((x) => x.tech.includes(s)).length]));

const Skills = () => {
  const navigate = useNavigate();
  const [pick, setPick] = useState(['MCP', 'React']);
  const listRef = useRef(null);
  const count = useMemo(uses, []);

  const ranked = useMemo(() => {
    if (!pick.length) return [];
    return BUILDS
      .map((b) => ({ b, hit: pick.filter((s) => b.tech.includes(s)) }))
      .filter((r) => r.hit.length)
      .sort((a, z) => z.hit.length - a.hit.length);
  }, [pick]);

  const all = ranked.filter((r) => r.hit.length === pick.length).length;

  useEffect(() => {
    if (reduced() || !listRef.current) return;
    gsap.fromTo(listRef.current.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out', overwrite: true });
  }, [ranked]);

  const toggle = (s) => setPick((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));
  const open = (b) => (b.id === 'emerson' ? navigate('/experience') : navigate(`/work/${b.id}`, { state: { over: true } }));

  return (
    <section className="sk" aria-labelledby="sk-h">
      <div className="sec-head sk-head">
        <div>
          <span className="ds-label sec-cap">Interactive · real data</span>
          <Display id="sk-h" size="l" duo lines={['Pick your', 'stack']} />
        </div>
        <p className="sk-intro">Switch on any tools and see what I’ve actually shipped with them. Every match comes from the builds themselves.</p>
      </div>

      <div className="sk-grid">
        <div className="sk-desk">
          <div className="sk-presets" role="group" aria-label="Presets">
            <span className="ds-label">Try</span>
            {PRESETS.map((p) => (
              <button key={p.t} type="button" className={pick.join() === p.pick.join() ? 'is-on' : ''} onClick={() => setPick(p.pick)}>{p.t}</button>
            ))}
            <button type="button" className="sk-clear" onClick={() => setPick([])} disabled={!pick.length}>Clear</button>
          </div>
          {GROUPS.map((g) => (
            <div key={g.t} className="sk-group">
              <span className="ds-label">{g.t}</span>
              <div className="sk-keys">
                {g.items.map((s) => (
                  <button key={s} type="button" className={`sk-key ${pick.includes(s) ? 'is-on' : ''}`} aria-pressed={pick.includes(s)} onClick={() => toggle(s)}>
                    <i aria-hidden="true" />{s}<small>{count[s]}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="sk-out">
          <div className="sk-sum" aria-live="polite">
            {pick.length ? (
              <>
                <b>{ranked.length}</b>
                <span>{ranked.length === 1 ? 'build uses' : 'builds use'} {pick.length === 1 ? pick[0] : 'some of your pick'}{pick.length > 1 && <em>{all ? ` · ${all} use${all === 1 ? 's' : ''} all ${pick.length}` : ' · none use all of it yet'}</em>}</span>
              </>
            ) : <span>Switch on a tool, or try a preset.</span>}
          </div>
          <ol ref={listRef} className="sk-list">
            {ranked.map(({ b, hit }) => (
              <li key={b.id} className={`sk-build sk-build--${b.acc || 'violet'}`}>
                <div className="sk-build-top">
                  <div>
                    <h3>{b.title}</h3>
                    <span>{b.kind}</span>
                  </div>
                  <span className="sk-meter" aria-label={`${hit.length} of ${pick.length} picked tools`}>
                    {pick.map((s) => <i key={s} className={hit.includes(s) ? 'is-on' : ''} />)}
                  </span>
                </div>
                <ul className="sk-tech">
                  {b.tech.map((t) => <li key={t} className={hit.includes(t) ? 'is-on' : ''}>{t}</li>)}
                </ul>
                <Button size="sm" arrow onClick={() => open(b)}>{b.id === 'emerson' ? 'See the architecture' : 'Open the case'}</Button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Skills;
