/* How each project is shown: one site colour, one tall window, extra shots.
   `cuts` are the clean lines, in px down a 620px wide screenshot, where the panel's
   bottom edge may cross it without slicing a word or a button.
   FinMCP, Trailhead and Swarm are captures of the live apps. Risk, Billing and
   Image Processor are redrawn at 2x from their screenshots, same words and data. */
import { PROJECTS } from '../content/site';
import finmcp from './art/finmcp.webp';
import finmcp2 from './art/finmcp-2.webp';
import finmcp3 from './art/finmcp-3.webp';
import finmcp4 from './art/finmcp-4.webp';
import trailhead from './art/trailhead.webp';
import trailhead2 from './art/trailhead-2.webp';
import trailhead3 from './art/trailhead-3.webp';
import swarm from './art/swarm.webp';
import swarm2 from './art/swarm-2.webp';
import swarm3 from './art/swarm-3.webp';
import risk from './art/risk.webp';
import billing from './art/billing.webp';
import imageproc from './art/imageproc.webp';
import nature from './art/nature.svg';

const LOOK = {
  finmcp: { color: '#bce6fa', win: finmcp, cuts: [[349, 371], [441, 468], [655, 664], [754, 762]], ground: '#e0ebff', pair: [finmcp2, finmcp3], wide: { src: finmcp4, ratio: '1240 / 536', alt: 'FinMCP home page: Most finance apps keep your money behind their own screens.' } },
  trailhead: { color: '#f3bd77', win: trailhead, cuts: [[738, 4000]], ground: '#e9e6ff', pair: [trailhead2, trailhead3] },
  swarm: { color: '#c4f041', win: swarm, cuts: [[444, 540], [595, 601], [692, 4000]], ground: '#fff', pair: [swarm2, swarm3] },
  risk: { color: '#fa8e66', win: risk, cuts: [[587, 593], [662, 682], [705, 716], [772, 4000]], ground: '#050507', wide: { src: '/work/risk.webp', ratio: '1400 / 792', alt: 'Construction Risk Predictor: the project form beside its empty results panel.' } },
  billing: { color: '#9ec3d5', win: billing, cuts: [[473, 500], [532, 541], [637, 643], [738, 745], [842, 4000]], ground: '#fafbfd', wide: { src: '/work/fleet.webp', ratio: '1400 / 790', at: '50% 100%', alt: 'Business Billing dashboard with revenue, payments, quick actions and recent invoices.' } },
  imageproc: { color: '#e0f661', win: imageproc, cuts: [[334, 395], [446, 462], [606, 4000]], ground: '#0e1117', wide: { src: '/work/signal.webp', ratio: '1376 / 768', alt: 'Image Processor: the Text Extractor tab with its upload box.' } },
  nature: { color: '#aac2aa', mark: nature },
};

export const WORKS = PROJECTS.map((p) => ({ ...p, look: LOOK[p.id] }));
export const N = WORKS.length;
export const indexOf = (id) => WORKS.findIndex((p) => p.id === id);
export const preload = () => Promise.all(WORKS.map((p) => { const i = new Image(); i.src = p.look.win || p.look.mark; return i.decode().catch(() => {}); }));

/* Where the screenshot stands in a W x H panel when it may not start above `from`:
   the size and top that need least change for its bottom to land on a clean line. */
export function fitWin(look, W, H, from) {
  if (look.mark) {
    const w = Math.min(W * 0.72, ((H - from) * 0.84) / 0.844);
    return { w, top: from + (H - from - w * 0.844) / 2 - (H - from) * 0.02 };
  }
  const base = W * 0.76;
  let best = { w: base, top: from }, cost = Infinity;
  for (let s = 1.05; s > 0.7; s -= 0.01) {
    const w = base * s, u = w / 620, y = (H - from) / u;
    for (const [a, b] of look.cuts) {
      if (y < a) continue;
      const down = Math.max(0, y - b) * u;
      const c = Math.abs(1 - s) * H * 0.5 + down;
      if (down < H * 0.07 && c < cost) { cost = c; best = { w, top: from + down }; }
    }
  }
  return best;
}
