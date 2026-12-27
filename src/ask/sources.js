import { EMERSON, FAQ, PERSON, PROJECTS, RECORDS, SOCIALS } from '../content/site';

/* A source is { n, title, note, color, to | href | contact, score? }.
   The endpoint sends n, title, section and score; the rest is worked out here. */

const PAGES = {
  Work: { to: '/work', color: 'coral' },
  Experience: { to: '/industry', color: 'sky' },
  About: { to: '/about', color: 'apricot' },
  Education: { to: '/about', color: 'apricot' },
  Leadership: { to: '/about', color: 'apricot' },
  Stack: { color: 'steel' },
  Contact: { contact: true, color: 'lime' },
};

export function fromApi(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((s) => s && Number.isFinite(s.n) && s.title).map((s) => {
    const place = PAGES[s.section] || { color: 'sage' };
    if (s.title.startsWith('Publication')) return { n: s.n, title: s.title, note: 'IEEE Xplore', score: s.score, color: 'apricot', href: RECORDS.find((r) => r.link).link.href };
    const project = s.section === 'Work' && PROJECTS.find((p) => s.title.startsWith(p.title));
    return { n: s.n, title: s.title, note: s.section, score: s.score, ...place, ...(project ? { to: `/work/${project.id}` } : null) };
  });
}

/* The ready answers point at the parts of the site that back them up.
   Each one says after which words its mark goes. */
const project = (id) => { const p = PROJECTS.find((x) => x.id === id); return { title: p.title, note: p.kind, to: `/work/${id}`, color: 'coral' }; };
const social = (label, note) => { const s = SOCIALS.find((x) => x.label === label); return { title: s.label, note, href: s.href, color: 'steel' }; };
const degree = RECORDS.find((r) => r.mark === '9.55');

const PROOF = [
  [
    ['2027', { title: degree.org, note: degree.role, to: '/about', color: 'apricot' }],
    ['AI/ML engineering roles', { ...social('Résumé', 'PDF'), color: 'lime' }],
  ],
  [['Agent graphs', project('swarm')], ['retrieval pipelines', project('risk')], ['full-stack apps', project('finmcp')]],
  EMERSON.systems.map((s) => [s.name, { title: s.name, note: s.sub, to: '/industry', color: 'sky' }]),
  [['GitHub', social('GitHub', 'Code')], ['Work page', { title: 'Work', note: 'All projects', to: '/work', color: 'coral' }]],
  [['Email', { title: 'Write an email', note: PERSON.email, href: `mailto:${PERSON.email}`, color: 'lime' }], ['Let’s talk”', { title: 'Let’s talk', note: 'Contact', contact: true, color: 'lime' }]],
];

export const READY = FAQ.map((f, i) => {
  let a = f.a;
  const src = (PROOF[i] || []).map(([after, s], k) => {
    const at = a.indexOf(after);
    a = at < 0 ? `${a} [${k + 1}]` : `${a.slice(0, at + after.length)}[${k + 1}]${a.slice(at + after.length)}`;
    return { ...s, n: k + 1 };
  });
  return { id: `faq-${i}`, q: f.q, a, plain: f.a, src, status: 'done', ready: true };
});

const CITE = /\[(\d+(?:\s*,\s*\d+)*)\]/g;

/* "Two systems [1][2]. Next" -> words, with each mark tied to the word before it. */
export function split(text, src, live) {
  const known = new Set(src.map((s) => s.n));
  const clean = live ? text.replace(/\s*\[[\d,\s]*$/, '') : text;
  const out = [];
  let last = 0;
  const say = (t) => {
    const prev = out[out.length - 1];
    let rest = t;
    if (prev?.marks) { const m = /^[.,;:!?)”’]+/.exec(rest); if (m) { prev.tail += m[0]; rest = rest.slice(m[0].length); } }
    if (rest) out.push({ text: rest });
  };
  for (const m of clean.matchAll(CITE)) {
    if (m.index > last) say(clean.slice(last, m.index));
    last = m.index + m[0].length;
    const marks = m[1].split(',').map(Number).filter((n) => known.has(n));
    if (!marks.length) continue;
    const prev = out[out.length - 1];
    if (prev?.marks && !prev.tail) { prev.marks.push(...marks.filter((n) => !prev.marks.includes(n))); continue; }
    let word = '';
    if (prev?.text) {
      const t = prev.text.trimEnd(), cut = t.search(/\S+$/);
      word = cut < 0 ? '' : t.slice(cut); prev.text = cut < 0 ? '' : t.slice(0, cut);
    }
    out.push({ word, marks, tail: '' });
  }
  if (last < clean.length) say(clean.slice(last));
  return out;
}
export const plain = (text) => text.replace(CITE, '').replace(/\s+([.,;:!?])/g, '$1').replace(/ {2,}/g, ' ').trim();
