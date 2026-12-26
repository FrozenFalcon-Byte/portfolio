import { lazy } from 'react';
import { PROJECTS } from '../content/site';

const page = (load) => { const C = lazy(load); C.load = load; return C; };

export const Home = page(() => import('../pages/Home'));
export const Work = page(() => import('../pages/Work'));
export const Industry = page(() => import('../pages/Industry'));
export const About = page(() => import('../pages/About'));
export const NotFound = page(() => import('../pages/NotFound'));

/* What the curtain says and wears on the way into each page. */
export const PLACES = {
  '/': { page: Home, name: 'Home', color: 'lime', doc: 'Ajinkya Chavan, AI engineer' },
  '/work': { page: Work, name: 'Work', color: 'coral', doc: 'Work, Ajinkya Chavan' },
  '/industry': { page: Industry, name: 'Industry', color: 'sky', doc: 'Industry, Ajinkya Chavan' },
  '/about': { page: About, name: 'About', color: 'apricot', doc: 'About, Ajinkya Chavan' },
};
const LOST = { page: NotFound, name: 'Lost', color: 'sage', doc: 'Page not found, Ajinkya Chavan' };

export function placeOf(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (PLACES[path]) return { key: path, ...PLACES[path] };
  const p = path.startsWith('/work/') && PROJECTS.find((x) => x.id === path.slice(6));
  // projects open inside the work page, so moving between them needs no curtain
  if (p) return { key: '/work', ...PLACES['/work'], name: p.title, doc: `${p.title}, Ajinkya Chavan` };
  return { key: 'lost', ...LOST };
}

export const COLORS = {
  lime: ['#c4f041', ['#e0f661', '#aac2aa', '#fa8e66']],
  coral: ['#fa8e66', ['#f3bd77', '#c4f041', '#bce6fa']],
  sky: ['#bce6fa', ['#9ec3d5', '#c4f041', '#fa8e66']],
  apricot: ['#f3bd77', ['#fa8e66', '#e0f661', '#9ec3d5']],
  sage: ['#aac2aa', ['#c4f041', '#bce6fa', '#f3bd77']],
};
