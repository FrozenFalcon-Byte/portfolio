import { INDUSTRY } from '../content/site';

/* The calendar is worked out from the dates in site.js; nothing here is typed in twice. */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = new Date(), days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
const NOW = today.getFullYear() * 12 + today.getMonth() + today.getDate() / days;
const read = (s) => { const [m, y] = s.trim().split(' '); return +y * 12 + MON.indexOf(m); };
const spans = INDUSTRY.map((j) => {
  const [a, b] = j.when.split('–'), from = read(a);
  return { ...j, from, to: !b ? from + 1 : b.trim() === 'now' ? Math.max(NOW, from + 1) : read(b) + 1, open: b?.trim() === 'now' };
});
const first = Math.min(...spans.map((s) => s.from));
export const N = Math.ceil(Math.max(...spans.map((s) => s.to))) - first;
const HUE = { emerson: 'lime', simplesight: 'apricot', tcs: 'coral' };
export const JOBS = spans.map((s) => ({ ...s, a: (s.from - first) / N, b: (s.to - first) / N, hue: HUE[s.id] || 'white' }));
export const MONTHS = Array.from({ length: N }, (_, i) => { const m = first + i; return { m: MON[m % 12], y: i === 0 || m % 12 === 0 ? Math.floor(m / 12) : null, year: Math.floor(m / 12) }; });
