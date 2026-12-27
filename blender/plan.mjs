/* Flattens the walls of public/models/ajinkya.glb into src/home/plan.js: the
   line drawing the loader shows before three.js is here. Run after build.py:
   node blender/plan.mjs */
import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const buf = fs.readFileSync(`${root}public/models/ajinkya.glb`), b = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
const len = new DataView(b).getUint32(12, true), start = 20 + len + 8, g = JSON.parse(buf.subarray(20, 20 + len).toString());
const read = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView]; const T = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]; return new T(b, start + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * (a.type === 'VEC3' ? 3 : 1)); };
const rooms = Array.from({ length: 8 }, () => new Map());
const f = (n) => Math.round(n * 100) / 100;
for (const n of g.nodes) {
  const k = /^room_(\d)_(dot_)?(walls|link|prop_counter)/.exec(n.name || '');
  if (!k) continue;
  const pr = g.meshes[n.mesh].primitives[0], P = read(pr.attributes.POSITION), I = read(pr.indices), t = n.translation || [0, 0, 0];
  const E = new Map(), pt = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
  for (let i = 0; i < I.length; i += 3) {
    const v = [I[i], I[i + 1], I[i + 2]], [p, q, r] = v.map(pt);
    const a = q.map((x, j) => x - p[j]), c = r.map((x, j) => x - p[j]);
    let m = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; const l = Math.hypot(...m);
    if (l < 1e-7) continue; m = m.map((x) => x / l);
    for (let j = 0; j < 3; j++) { const u = v[j], w = v[(j + 1) % 3], key = u < w ? `${u},${w}` : `${w},${u}`; (E.get(key) || E.set(key, { u, w, n: [] }).get(key)).n.push(m); }
  }
  for (const e of E.values()) {
    const d = e.n.length === 2 ? e.n[0].reduce((s, x, j) => s + x * e.n[1][j], 0) : -1;
    if (d > Math.cos(33 * Math.PI / 180)) continue;           // same rule as the 3D lines: only true corners
    const A = pt(e.u), B = pt(e.w), a = [f(A[0] + t[0]), f(A[2] + t[2])], c = [f(B[0] + t[0]), f(B[2] + t[2])];
    if (a.join() === c.join()) continue;
    const key = [a.join(), c.join()].sort().join(' ');
    rooms[k[1]].set(key, [a, c]);
  }
}
const out = rooms.slice(1).map((segs) => {
  const at = new Map(), left = new Set(segs.values());
  for (const s of left) for (const p of s) at.set(p.join(), [...(at.get(p.join()) || []), s]);
  const strokes = [];
  const next = (p) => at.get(p.join()).find((s) => left.has(s));
  while (left.size) {
    const s = [...left].find((x) => x.some((p) => at.get(p.join()).filter((y) => left.has(y)).length === 1)) || left.values().next().value;
    let node = at.get(s[0].join()).filter((y) => left.has(y)).length === 1 ? s[0] : s[1].slice(), e = s; if (node !== s[0]) node = at.get(s[1].join()).filter((y) => left.has(y)).length === 1 ? s[1] : s[0];
    const line = [node];
    while (e) { left.delete(e); node = e[0].join() === node.join() ? e[1] : e[0]; line.push(node); e = next(node); }
    strokes.push(line);
  }
  const size = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
  // one pen: always on to the nearest end of what is left, starting at the left
  const order = [], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let pen = [Math.min(...strokes.flat().map((p) => p[0])), -5];
  while (strokes.length) {
    let best = null;
    strokes.forEach((l, i) => [l[0], l[l.length - 1]].forEach((p, end) => { const d = far(p, pen) - Math.min(4, size(l) * 0.2); if (!best || d < best.d) best = { d, i, end }; }));
    const [l] = strokes.splice(best.i, 1);
    if (best.end) l.reverse();
    order.push(l); pen = l[l.length - 1];
  }
  strokes.push(...order);
  return strokes.map((l) => {
    let d = `M${l[0].join(' ')}`, p = l[0];
    // drop points that sit on a straight run
    for (let i = 1; i < l.length; i++) { const n = l[i + 1], c = l[i]; if (n && Math.abs((c[0] - p[0]) * (n[1] - c[1]) - (c[1] - p[1]) * (n[0] - c[0])) < 1e-3) continue; d += `L${c.join(' ')}`; p = c; }
    return d;
  });
});
fs.writeFileSync(`${root}src/home/plan.js`, `/* Made by blender/plan.mjs from the building model. One list of strokes per letter, in the order a pen would take them. */\nexport const BOX = [0, -16.25, 72.5, 22.05];\nexport const PLAN = ${JSON.stringify(out)};\n`);
console.log(out.map((r) => r.length), fs.statSync(`${root}src/home/plan.js`).size);
