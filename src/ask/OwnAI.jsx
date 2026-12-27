import { useCallback, useRef, useState } from 'react';
import { AGENT_PROMPT, ASK_AI } from '../content/site';
import { CLAUDE, GEMINI } from './logos';
import Tile from './Tile';
import Wires from './Wires';

const enc = encodeURIComponent(AGENT_PROMPT);
const AIS = [
  { name: 'Claude', href: `https://claude.ai/new?q=${enc}`, logo: CLAUDE, color: 'coral' },
  { name: 'ChatGPT', href: `https://chatgpt.com/?q=${enc}`, color: 'lime' },
  // no way to fill in a question by link, so the prompt goes to the clipboard first
  { name: 'Gemini', href: 'https://gemini.google.com/app', logo: GEMINI, color: 'sky', copy: true },
];

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older way */ }
  const t = document.createElement('textarea');
  t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* reported below */ }
  t.remove(); return ok;
}

export default function OwnAI({ onSay, live, wide }) {
  const root = useRef(null), timer = useRef(0);
  const [copied, setCopied] = useState('');      // which control copied last
  const [hot, setHot] = useState('');
  const copy = async (who) => {
    const back = document.activeElement;
    const ok = await copyText(AGENT_PROMPT);
    back?.focus?.({ preventScroll: true });
    setCopied(ok ? who : 'failed');
    onSay(ok ? 'Prompt copied' : 'The prompt could not be copied');
    clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(''), 4000);
  };
  const read = useCallback((box) => {
    if (!wide || !live) return [];
    const from = root.current.querySelector('.ak-own-mid').getBoundingClientRect();
    const y0 = root.current.querySelector('.ak-copy').getBoundingClientRect();
    return [...root.current.querySelectorAll('.ak-tile')].map((el, i) => {
      const r = el.getBoundingClientRect();
      return { key: AIS[i].name, from: [from.right - box.left, y0.top + y0.height / 2 - box.top], to: [r.left - box.left, r.top + r.height / 2 - box.top], lane: 0.5, hot: hot === AIS[i].name, late: i * 0.08 };
    });
  }, [wide, live, hot]);

  return (
    <div ref={root} className="ak-own">
      <h3 className="h2 ak-own-title">{ASK_AI.title}</h3>
      <div className="ak-own-mid">
        <p className="lead">{ASK_AI.text}</p>
        <button type="button" className="ak-chip ak-copy" onClick={() => copy('chip')}>{copied === 'chip' ? 'Copied' : copied === 'failed' ? 'Couldn’t copy' : 'Copy the prompt'}</button>
      </div>
      <ul className="ak-ais">
        {AIS.map((a) => (
          <li key={a.name}>
            <Tile title={a.name} color={a.color} href={a.href} className="ak-ai" note={a.copy ? (copied === a.name ? 'Copied, now paste it' : 'Copies the prompt first') : null}
              onClick={a.copy ? () => copy(a.name) : undefined} onPointerEnter={() => setHot(a.name)} onPointerLeave={() => setHot('')} onFocus={() => setHot(a.name)} onBlur={() => setHot('')}
              tag={a.logo ? <svg viewBox="0 0 24 24" fill="currentColor"><path d={a.logo} /></svg> : <i className="ak-dot" />} />
          </li>
        ))}
      </ul>
      <Wires read={read} watch={[wide, live, hot]} />
    </div>
  );
}
