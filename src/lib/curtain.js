/* The curtain between pages: seven tall panels, one for each room of the name,
   rise like its walls in the colour of the page you are going to. They keep
   rising to uncover the new page. */
import { gsap, reduced } from './motion';

const PANELS = 7;
const LAG = 0.055;                       // how far each panel trails its neighbour, in screens
const ease = (t) => { const u = Math.min(1, Math.max(0, t)); return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };

export function createCurtain(canvas) {
  const ctx = canvas.getContext('2d');
  // p: 0 clear, 1 covered, 2 clear again above the screen
  const s = { p: 0, main: '#c4f041' };
  let W = 0, H = 0, dpr = 1;

  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  };

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const shown = s.p > 0 && s.p < 2;
    canvas.style.visibility = shown ? 'visible' : 'hidden';
    if (!shown) return;
    const out = s.p > 1, t = out ? s.p - 1 : s.p, span = 1 - LAG * (PANELS - 1), w = W / PANELS;
    ctx.lineWidth = 1.25; ctx.strokeStyle = '#141414';
    for (let i = 0; i < PANELS; i++) {
      const e = ease((t - i * LAG) / span);
      const top = out ? -2 : H * (1 - e) - 2 * e, bottom = out ? H * (1 - e) - 2 * e : H + 2;
      if (bottom - top < 1) continue;
      ctx.fillStyle = s.main;
      ctx.fillRect(i * w - 0.5, top, w + 1, bottom - top);
      ctx.beginPath();
      ctx.moveTo(i * w, bottom); ctx.lineTo(i * w, top); ctx.lineTo((i + 1) * w, top); ctx.lineTo((i + 1) * w, bottom);
      if (out) ctx.closePath();
      ctx.stroke();
    }
  }

  const to = (p, duration) => new Promise((done) => {
    gsap.killTweensOf(s, 'p');
    if (reduced()) { s.p = p % 2; draw(); done(); return; }
    // the timer covers a tween that never finishes: a stalled ticker must not leave the page covered
    const late = setTimeout(() => { if (document.hidden) return; gsap.killTweensOf(s, 'p'); s.p = p % 2; draw(); }, duration * 1000 + 2500);
    const end = () => { clearTimeout(late); done(); };
    gsap.to(s, { p, duration, ease: 'none', onUpdate: draw, onComplete: () => { s.p = p % 2; draw(); end(); }, onInterrupt: end });
  });

  size();
  window.addEventListener('resize', size);
  return {
    paint(main) { s.main = main; },
    /* From clear, or back down if it was still leaving. */
    close(duration = 0.62) {
      if (s.p > 1) { const at = 2 - s.p; return to(1, duration * (1 - at) + 0.05); }
      return to(1, duration);
    },
    open(duration = 0.62) { if (s.p < 1) s.p = Math.max(s.p, 0.999); return to(2, duration); },
    destroy() { gsap.killTweensOf(s); window.removeEventListener('resize', size); },
  };
}
