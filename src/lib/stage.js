/* Who is on stage. Pages mount behind the curtain; their entrances wait
   until it starts to open. */
let open = false;
const waiting = new Set();

export const stage = {
  /* The hero's 3D scene, while it is mounted: { ready, take(rect) }.
     The loader's flat drawing hands over to it. */
  scene: null,
  get open() { return open; },
  close() { open = false; },
  reveal() { open = true; const fns = [...waiting]; waiting.clear(); fns.forEach((f) => f()); },
  /* Runs fn when the curtain opens, or now if it is already open. Returns a canceller. */
  onOpen(fn) {
    if (open) { fn(); return () => {}; }
    waiting.add(fn);
    return () => waiting.delete(fn);
  },
};
