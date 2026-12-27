/* One letter per outline. Every outline is a box with four corner radii, so any
   shape can turn into any other. Neighbouring quarters join into discs. */
const R = {
  s: [0, 0, 0, 0], o: [50, 50, 50, 50], a: [50, 50, 0, 0], u: [0, 0, 50, 50],
  1: [100, 0, 0, 0], 2: [0, 100, 0, 0], 3: [0, 0, 100, 0], 4: [0, 0, 0, 100],
  l: [100, 0, 100, 0], k: [0, 100, 0, 100],
};
/* where a label sits best inside each outline, in % of the tile */
const MID = { 1: [6, 6], 2: [-6, 6], 3: [-7, -11], 4: [7, -11], a: [0, 5], u: [0, -8] };

export function shape(el, k) {
  if (el.dataset.k === k) return;
  const m = MID[k] || [0, 0];
  el.dataset.k = k;
  el.style.setProperty('--rad', (R[k] || R.s).map((v) => `${v}%`).join(' '));
  el.style.setProperty('--mx', `${m[0]}%`);
  el.style.setProperty('--my', `${m[1]}%`);
}

/* Moves a tile. All values are in cells; the CSS transition does the travelling. */
export function place(el, x, y, s = 1, delay = 0) {
  el.style.setProperty('--x', `${x * 100}%`);
  el.style.setProperty('--y', `${y * 100}%`);
  el.style.setProperty('--s', s);
  el.style.setProperty('--d', `${delay}s`);
}

export const any = (list) => list[Math.floor(Math.random() * list.length)];

/* Every way one tile can slide into a gap: `at` lists the taken cells of a
   w by h board. One step sideways, up to two steps up or down. */
export function slides(at, w, h) {
  const taken = new Set(at), out = [];
  at.forEach((c, i) => {
    const x = c % w, y = Math.floor(c / w);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      let last = null;
      for (let n = 1; n <= (dy ? 2 : 1); n += 1) {
        const nx = x + dx * n, ny = y + dy * n;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || taken.has(ny * w + nx)) break;
        last = ny * w + nx;
      }
      if (last !== null) out.push({ i, to: last });
    });
  });
  return out;
}
