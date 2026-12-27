import { STACK } from '../content/site';

/* The board for each screen size. A zone is one group's patch: x, y, w, h in
   cells, `map` the outline each cell gives to the tile standing on it, `at`
   the cells taken at rest. HEAD is the height of a title, in cells. */
export const HEAD = 0.52;
const zone = (x, y, map, fill) => {
  const rows = map.split(' '), w = rows[0].length;
  return { x, y, w, h: rows.length, map: rows.join(''), at: [...fill.replace(/ /g, '')].flatMap((c, i) => (c === 'x' ? [i] : [])) };
};

const wide = {
  cols: 12, rows: 4 + HEAD,
  zones: [
    zone(0, HEAD, '12 ss as 43', 'xx xx .x x.'),
    zone(2, HEAD, 's12 s43 1ss 4so', 'xxx xxx xx. .xx'),
    zone(5, HEAD, 'os 12 43 sa', '.x xx x. .x'),
    zone(7, HEAD, '12s s43 a1s so3', 'xx. .xx xxx x..'),
    zone(10, HEAD, 's2 os 12 ss', 'x. .x x. .x'),
  ],
};
const mid = {
  cols: 7, rows: 8 + HEAD * 2 + 0.3,
  zones: [
    ...wide.zones.slice(0, 3),
    zone(0, 4.3 + HEAD * 2, '12ss s4os a3s1 so2s', 'xx.. .xx. x.xx ..x.'),
    zone(4, 4.3 + HEAD * 2, 's12 o43 as1 so4', 'x.. .x. ..x x..'),
  ],
};
const G = 0.24;
const tall = (() => {
  const maps = [
    ['12sa 43os', 'xxx. x.xx'], ['s12s o43a 1ss2', 'xxxx .xxx xx.x'], ['12so 43as', 'xx.. .xxx'],
    ['1s12 4o43 sas2', 'xx.x .xxx x.x.'], ['s12o a43s', 'x.x. .x.x'],
  ];
  let y = 0;
  const zones = maps.map(([m, f]) => { const z = zone(0, y + HEAD, m, f); y += HEAD + z.h + G; return z; });
  return { cols: 4, rows: y - G, zones };
})();
export const BOARDS = { wide, mid, tall };

export const TILES = STACK.flatMap((g, i) => g.items.map((name, k) => ({ name, g: i, k })));

/* Before the board sorts itself: all the groups mixed on one 12 by 4 mosaic. */
const MIX = 's12os1as4s3s s43s12sa12sk os1s43os43ss 12sa1ssk1sos'.replace(/ /g, '');
const holes = new Set([3, 7, 10, 12, 17, 22, 24, 27, 30, 33, 35, 37, 41, 44, 46]);
const free = [...Array(48).keys()].filter((i) => !holes.has(i));
export const mixed = () => TILES.map((_, i) => {
  const c = free[(i * 13 + 5) % 33];
  return { x: c % 12, y: HEAD + Math.floor(c / 12), s: 1, k: MIX[c] };
});

/* One group chosen: its tiles double in size and form a block under their own
   title. The others lose their names and wait at the sides as small stacks. */
const BIG = {
  2: ['12 43', 'as so', 's2 4s'], 3: ['12s 43o', 's12 a43', 'as1 4o3'],
  4: ['12sa s43o', 'os12 1s43', '1a2s 4so3'], 5: ['12s12 43os3', 's12oa a43s2', '1s12s 4o43a'],
};
const COLS = [3, 5, 3, 4, 2], LEFT = [0, 1, 3, 3, 8];
const SIDE = [[0, 7.25, 8.5, 9.75, 11], null, [0, 1.5, 0, 9.5, 11], [0, 1, 2, 0, 11], [0.5, 2.5, 4.5, 6.5, 0]];
const SMALL = 'ls1ko2sa3s4l';

export function chosen(g, turn = 0) {
  const w = COLS[g], map = BIG[w][turn % 3].replace(' ', '');
  const count = STACK.map((s) => s.items.length);
  return TILES.map(({ g: gi, k }) => {
    if (gi === g) return { x: LEFT[g] + (k % w) * 2, y: HEAD + Math.floor(k / w) * 2, s: 2, k: map[k], big: true };
    const tight = g === 1, per = tight ? 3 : 2, s = tight ? 1 / 3 : 0.5;
    const x0 = tight ? (gi === 0 ? 0 : 11) : SIDE[g][gi];
    // with ten big tiles on the board, the three groups on the right share one column
    let up = 0;
    if (tight) for (let j = 4; j > gi && gi > 0; j -= 1) up += Math.ceil(count[j] / 3) + 1;
    return { x: x0 + (k % per) * s, y: HEAD + 4 - (up + Math.floor(k / per) + 1) * s, s, k: SMALL[(k * 5 + gi * 3 + turn) % SMALL.length], plain: true };
  });
}
