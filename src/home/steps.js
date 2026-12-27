/* Going from room to room by wheel, swipe or arrow keys, while the page behind
   stays put. `u` runs from 1 to `count` and always settles on a whole room.
   Pushing on past either end, in a new gesture, calls onEnd(1 or -1). */
const ROOM = 640;                        // px of wheel from one room to the next
const PUSH = 0.12;                       // this much of a room is enough to mean it: one notch of a wheel
const REST = 180;                        // ms without input that ends a gesture
const HELD = 1800;                       // pushing at an end this long also means it
const STIFF = 8;                         // of the critically damped spring that u follows

const busy = () => document.querySelector('dialog[open]');   // the contact card is on top

export function createSteps({ el, count, calm, onMove, onEnd }) {
  let on = false, u = 1, v = 0, to = 1, base = 1, raf = 0, last = 0, timer = 0;
  let g = null, touch = null;

  const frame = (now) => {
    raf = 0;
    if (!on) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (calm()) { u = Math.round(to); v = 0; } else {
      const a = u - to, k = Math.exp(-STIFF * dt), c = v + STIFF * a;
      u = to + (a + c * dt) * k; v = (v - STIFF * c * dt) * k;
      if (Math.abs(u - to) < 5e-4 && Math.abs(v) < 5e-3) { u = to; v = 0; }
    }
    onMove(u);
    if (u !== to && !calm()) raf = requestAnimationFrame(frame); else last = 0;
  };
  const wake = () => { if (!raf && on) raf = requestAnimationFrame(frame); };
  const settle = () => {
    clearTimeout(timer); g = null;
    base = Math.min(count, Math.max(1, to > base ? Math.ceil(to - PUSH) : Math.floor(to + PUSH)));
    to = base; wake();
  };

  const push = (d, now) => {
    if (!g) g = { over: 0, since: 0, end: base === count ? 1 : base === 1 ? -1 : 0 };
    const n = to + d, dir = n > count ? 1 : n < 1 ? -1 : 0;
    if (dir) {
      if (Math.abs(u - (dir > 0 ? count : 1)) < 0.05) g.since ||= now;   // counted from arriving there
      g.over = g.end === dir ? g.over + Math.abs(d) : 0;
      if (g.over > PUSH || (g.since && now - g.since > HELD)) { onEnd(dir); return; }
    } else g.since = 0;
    // never more than a room and a bit ahead of the camera, so a hard flick cannot skip the lot
    to = Math.min(count, u + 1.4, Math.max(1, u - 1.4, n));
    wake();
  };

  const wheel = (e) => {
    if (e.ctrlKey || busy()) return;
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!d) return;
    clearTimeout(timer); timer = setTimeout(settle, REST);
    push(Math.max(-160, Math.min(160, d * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1))) / ROOM, e.timeStamp);
  };
  const down = (e) => { if (busy()) return; clearTimeout(timer); g = null; touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
  const move = (e) => {
    if (busy() || e.touches.length > 1) return;
    if (e.cancelable) e.preventDefault();
    if (!touch) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = touch.x - x, dy = touch.y - y;
    touch = { x, y };
    push((Math.abs(dy) >= Math.abs(dx) ? dy : dx) / Math.min(380, window.innerHeight * 0.45), e.timeStamp);
  };
  const up = () => { if (touch) { touch = null; if (on) settle(); } };
  const key = (e) => {
    if (busy() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && e.target.closest?.('a, button')) return;
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -count, End: count }[e.key];
    if (!by) return;
    e.preventDefault();
    if (e.repeat && Math.abs(to - u) > 0.6) return;
    if (Math.abs(by) === 1 && (base + by > count || base + by < 1)) { if (!e.repeat) onEnd(by); return; }
    api.go(base + by);
  };

  const api = {
    /** Listen, resting at room i. */
    start(i) {
      if (!on) {
        window.addEventListener('wheel', wheel, { passive: false });
        window.addEventListener('keydown', key);
        el.addEventListener('touchstart', down, { passive: true });
        el.addEventListener('touchmove', move, { passive: false });
        el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
      }
      on = true; u = to = base = i; v = 0; last = 0; g = null;
    },
    go(i) { if (!on) return; clearTimeout(timer); g = null; to = base = Math.min(count, Math.max(1, i)); wake(); },
    stop() {
      if (!on) return;
      on = false; clearTimeout(timer); cancelAnimationFrame(raf); raf = 0; g = touch = null;
      window.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key);
      el.removeEventListener('touchstart', down); el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', up); el.removeEventListener('touchcancel', up);
    },
  };
  return api;
}
