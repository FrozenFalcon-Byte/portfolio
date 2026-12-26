/* The curtain: two halves of flat colour whose edges are cut from the
   site's tile shapes. It meets in the middle to hide a page change and
   tears open from the middle to show the new page. */
import { gsap, reduced } from './motion';

const SHAPES = ['flat', 'half', 'left', 'right', 'triL', 'triR', 'flat', 'leaf'];

export function createCurtain(canvas) {
  const ctx = canvas.getContext('2d');
  const s = { p: 0, main: '#c4f041', accents: ['#e0f661'], cols: [] };
  let W = 0, H = 0, cell = 0, dpr = 1;

  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cell = W / (W < 700 ? 9 : 22);
    draw();
  };

  // each half gets its own cut: how far a column lags, its tip shape, its tip colour
  const cut = () => {
    const pick = (a) => a[(Math.random() * a.length) | 0];
    s.cols = [0, 1].map(() => Array.from({ length: 24 }, () => ({
      lag: Math.random() * 2.6, tip: pick(SHAPES), color: Math.random() < 0.34 ? pick(s.accents) : null,
    })));
  };

  // a tip fills one cell below the column's end, drawn pointing down
  const tip = (shape, c) => {
    ctx.beginPath();
    if (shape === 'half') ctx.ellipse(c / 2, 0, c / 2, c, 0, 0, Math.PI);
    else if (shape === 'left') { ctx.moveTo(0, 0); ctx.lineTo(c, 0); ctx.arc(0, 0, c, 0, Math.PI / 2); }
    else if (shape === 'right') { ctx.moveTo(c, 0); ctx.arc(c, 0, c, Math.PI / 2, Math.PI); }
    else if (shape === 'triL') { ctx.moveTo(0, 0); ctx.lineTo(c, 0); ctx.lineTo(0, c); }
    else if (shape === 'triR') { ctx.moveTo(0, 0); ctx.lineTo(c, 0); ctx.lineTo(c, c); }
    else if (shape === 'leaf') { ctx.moveTo(0, 0); ctx.arc(0, c, c, -Math.PI / 2, 0); ctx.arc(c, 0, c, Math.PI / 2, Math.PI); }
    else ctx.rect(0, 0, c, c);
    ctx.closePath(); ctx.fill();
  };

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    canvas.style.visibility = s.p > 0 ? 'visible' : 'hidden';
    if (s.p <= 0) return;
    if (s.p >= 1) { ctx.fillStyle = s.main; ctx.fillRect(0, 0, W, H); return; }
    const reach = H / 2 + cell * 4.2;
    s.cols.forEach((cols, half) => {
      ctx.save();
      if (half) { ctx.translate(W, H); ctx.rotate(Math.PI); }
      for (let i = 0; i * cell < W; i++) {
        const c = cols[i % cols.length];
        const end = s.p * reach - c.lag * cell;
        if (end <= -cell) continue;
        ctx.fillStyle = s.main;
        if (end > 0) ctx.fillRect(i * cell - 0.5, -1, cell + 1, end + 1.5);
        ctx.save(); ctx.translate(i * cell, end);
        if (c.color) ctx.fillStyle = c.color;
        tip(c.tip, cell);
        ctx.restore();
      }
      ctx.restore();
    });
  }

  const to = (p, duration, ease) => new Promise((done) => {
    gsap.killTweensOf(s, 'p');
    if (reduced()) { s.p = p; draw(); done(); return; }
    gsap.to(s, { p, duration, ease, onUpdate: draw, onComplete: done, onInterrupt: done });
  });

  size();
  window.addEventListener('resize', size);
  return {
    paint(main, accents) { s.main = main; s.accents = accents; },
    close(duration = 0.7) { if (s.p <= 0) cut(); return to(1, duration, 'loop'); },
    open(duration = 1) { cut(); if (s.p >= 1) s.p = 0.9999; return to(0, duration, 'loop'); },
    fill() { s.p = 1; draw(); },
    destroy() { gsap.killTweensOf(s); window.removeEventListener('resize', size); },
  };
}
