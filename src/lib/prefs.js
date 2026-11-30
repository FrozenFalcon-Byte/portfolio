import { useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { DEFAULTS, normalize } from '../../api/_prefs.js';

/* ------------------------------------------------------------------
   Reader settings, kept from v1.

   One small store outside React: components read it with usePrefs(),
   plain modules (motion, the loader, Lenis) with getPrefs(). Every
   change is cleaned by the same schema the API validates against,
   saved on this device, and written onto <html> as data attributes.
   ------------------------------------------------------------------ */
const KEY = 'ac-prefs';

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
};

let state = typeof window === 'undefined' ? { ...DEFAULTS } : load();
const subs = new Set();

const apply = () => {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.dataset.motion = state.motion;
  html.dataset.pointer = state.cursor;
  if (window.lenis) window.lenis.options.smoothWheel = state.smooth === 'on';
  // Calm: everything still moves, but gets where it is going sooner.
  gsap.globalTimeline.timeScale(state.motion === 'calm' ? 1.7 : 1);
};
apply();

export const getPrefs = () => state;

export const setPrefs = (patch) => {
  state = normalize({ ...state, ...patch });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  apply();
  subs.forEach((f) => f());
  window.dispatchEvent(new CustomEvent('prefschange', { detail: state }));
};

export const resetPrefs = () => setPrefs(DEFAULTS);

/* The loader: always, once per visit, or never. */
export const loaderWanted = () => {
  const v = state.loader;
  if (v === 'never') return false;
  if (v === 'once') {
    try {
      if (sessionStorage.getItem('ac-seen')) return false;
      sessionStorage.setItem('ac-seen', '1');
    } catch { /* fall through and play it */ }
  }
  return true;
};

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const usePrefs = () => useSyncExternalStore(subscribe, getPrefs, getPrefs);
