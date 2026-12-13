/* Button hover effects, wired once for the whole site by delegation, so
   every .pill / .round (and the footer and nav chips) gets them for free:

   - a pixel flood: cells flip from the cursor's entry point outward, in
     the page's blues (or red / green on themed pages), and drain back out
     toward where the cursor leaves
   - a magnetic pull toward the cursor, springing back on leave
   - a text scramble through pixel glyphs that resolves left to right
   - the arrow flies out and comes back in from the other side
   - on click, a burst of pixel squares from the cursor */
const SEL = [
  '.pill', '.round', '.ft-chips a', '.nav-cv',
  '.nav-pill a:not(.nav-mark)', '.nav-bare a', '.nav-bare button', '.ft-nav a',
  '.sh-acts button', '.sh-cur', '.sh-all', '.tk-q', '.cs-back', '.ct-link',
].join(', ');
const GLYPHS = '▖▗▘▙▚▛▜▝▞▟█▓▒░';
const CELL = 6;

const state = new WeakMap();

function themeOf(el) {
  const css = getComputedStyle(el);
  return { c: css.getPropertyValue('--blue').trim() || '#0af', l: css.getPropertyValue('--blue-l').trim() || '#7cf' };
}

function setup(el) {
  let s = state.get(el);
  if (s) return s;
  const cs = getComputedStyle(el);
  if (cs.position === 'static') el.style.position = 'relative';
  el.classList.add('fx');
  el.style.isolation = 'isolate';
  el.style.overflow = 'hidden';
  const cv = document.createElement('canvas');
  cv.className = 'fx-px';
  cv.setAttribute('aria-hidden', 'true');
  el.prepend(cv);
  // the first non-empty text node is the one we scramble
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? 1 : 3) });
  const text = walker.nextNode();
  s = { cv, ctx: cv.getContext('2d'), p: 0, target: 0, raf: 0, origin: [0, 0], text, label: text?.nodeValue, scr: 0, mx: 0, my: 0 };
  state.set(el, s);
  return s;
}

function draw(el, s) {
  const r = el.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = Math.ceil(r.width), H = Math.ceil(r.height);
  if (s.cv.width !== W * dpr || s.cv.height !== H * dpr) { s.cv.width = W * dpr; s.cv.height = H * dpr; s.seed = null; }
  const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
  if (!s.seed) s.seed = Array.from({ length: cols * rows }, () => Math.random());
  const { c, l } = s.theme;
  const ctx = s.ctx;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const [ox, oy] = s.origin, maxD = Math.hypot(W, H);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d = Math.hypot(x * CELL + CELL / 2 - ox, y * CELL + CELL / 2 - oy) / maxD;
    const t = s.p * 1.7 - (d * 0.9 + s.seed[y * cols + x] * 0.45);
    if (t <= 0) continue;
    ctx.fillStyle = t > 0.5 ? c : l;
    if (t < 0.18) { ctx.fillRect(x * CELL, y * CELL, CELL / 2, CELL / 2); ctx.fillRect(x * CELL + CELL / 2, y * CELL + CELL / 2, CELL / 2, CELL / 2); }
    else ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
  }
}

function animate(el, s) {
  if (s.raf) return;
  const step = () => {
    s.p += (s.target - s.p) * 0.16;
    if (Math.abs(s.target - s.p) < 0.004) s.p = s.target;
    draw(el, s);
    s.raf = s.p === s.target ? 0 : requestAnimationFrame(step);
  };
  s.raf = requestAnimationFrame(step);
}

function scramble(s) {
  if (!s.text || !s.text.isConnected) return;
  // re-read the label unless a scramble is mid-flight (React may have changed it)
  if (!s.scrambling) s.label = s.text.nodeValue;
  cancelAnimationFrame(s.scr);
  s.scrambling = true;
  const label = s.label, t0 = performance.now(), dur = 380;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur);
    const done = Math.floor(k * label.length);
    s.text.nodeValue = label.split('').map((ch, i) => (i < done || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    if (k < 1) s.scr = requestAnimationFrame(step); else { s.text.nodeValue = label; s.scrambling = false; }
  };
  s.scr = requestAnimationFrame(step);
}

function local(el, e) {
  const r = el.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top, r];
}

function burst(x, y, color) {
  for (let i = 0; i < 14; i++) {
    const d = document.createElement('i');
    d.className = 'fx-bit';
    const size = 4 + ((Math.random() * 3) | 0) * 2;
    d.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${i % 3 ? color : '#000'}`;
    document.body.appendChild(d);
    const a = Math.random() * Math.PI * 2, dist = 26 + Math.random() * 46;
    const anim = d.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(.4)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    anim.onfinish = () => d.remove();
  }
}

export function initButtonFx() {
  if (window.matchMedia('(hover: none)').matches) return () => {};
  const over = (e) => {
    const el = e.target.closest?.(SEL);
    if (!el || el.contains(e.relatedTarget)) return;
    const s = setup(el);
    s.theme = themeOf(el);
    const [x, y] = local(el, e);
    s.origin = [x, y];
    s.target = 1;
    el.classList.add('fx-on');
    animate(el, s);
    scramble(s);
  };
  const out = (e) => {
    const el = e.target.closest?.(SEL);
    if (!el || el.contains(e.relatedTarget)) return;
    const s = state.get(el); if (!s) return;
    const [x, y] = local(el, e);
    s.origin = [x, y];
    s.target = 0;
    el.classList.remove('fx-on');
    el.style.setProperty('--fx-x', '0px'); el.style.setProperty('--fx-y', '0px');
    animate(el, s);
  };
  const move = (e) => {
    const el = e.target.closest?.(SEL);
    if (!el || el.classList.contains('sh-read')) return;
    const [x, y, r] = local(el, e);
    el.style.setProperty('--fx-x', `${((x / r.width) - 0.5) * 10}px`);
    el.style.setProperty('--fx-y', `${((y / r.height) - 0.5) * 8}px`);
  };
  const click = (e) => {
    const el = e.target.closest?.(SEL);
    if (!el) return;
    burst(e.clientX, e.clientY, themeOf(el).c);
  };
  document.addEventListener('pointerover', over);
  document.addEventListener('pointerout', out);
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerdown', click);
  return () => {
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointerout', out);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerdown', click);
  };
}
