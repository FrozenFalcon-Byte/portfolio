import { useSyncExternalStore } from 'react';

/* A tiny shared store for the site's overlays: the Let's Talk overlay
   and the loader state. Any component can open the overlay without a
   provider in between. */
const state = { talk: false, loaded: false };
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export const ui = {
  get: () => state,
  openTalk: () => { state.talk = true; emit(); },
  closeTalk: () => { state.talk = false; emit(); },
  setLoaded: () => { state.loaded = true; emit(); window.dispatchEvent(new Event('site:loaded')); },
};

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useUI = (pick) => useSyncExternalStore(subscribe, () => pick(state));
