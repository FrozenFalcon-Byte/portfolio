/* The word "ajinkya" as a line-drawn building.
 *
 * Plain three.js, no React. Geometry comes from blender/build.py.
 * Faces are painted in the page colour so they hide the lines behind them;
 * every line is an instanced screen-space quad. Edges on curved walls are
 * "conditional": drawn only while they are on the silhouette.
 *
 * Rooms are numbered 1 to 7 everywhere in this API. */

import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearSRGBColorSpace, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';

export const PALETTE = {
  background: '#F0F0F0',
  ink: '#141414',
  lime: '#C4F042',
  paleLime: '#DFF55F',
  coral: '#FB8F67',
  amber: '#F3BD78',
  sky: '#BDE6FA',
  sage: '#A9C1AA',
};

/* Where setProgress reaches each view: overview, rooms 1 to 7, plan. */
export const STOPS = [0, 0.13, 0.245, 0.36, 0.475, 0.59, 0.705, 0.82, 1];

const DOT_COLOR = { 2: 'sky', 3: 'amber' };
const FOV = 24;
const LINE = 1.25;                       // CSS px
const CREASE = Math.cos(33 * Math.PI / 180);
const RAD = Math.PI / 180;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const outCubic = (t) => 1 - (1 - t) ** 3;
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const span = (v, a, b) => clamp((v - a) / (b - a));
const raw = (c) => new Color().setStyle(c, LinearSRGBColorSpace);   // keep sRGB values as written

/* ------------------------------------------------------------------ */
/* Model file                                                          */

/** Reads our own GLB: named nodes with a translation, bare positions and indices.
 *  Saves shipping GLTFLoader. Not a general glTF reader. */
function readGlb(buffer) {
  const head = new DataView(buffer);
  if (head.getUint32(0, true) !== 0x46546c67) throw new Error('ajinkya.glb is not a GLB file');
  const len = head.getUint32(12, true), start = 20 + len + 8;
  const g = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, len)));
  const array = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView];
    const Type = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
    return new Type(buffer, start + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * (a.type === 'VEC3' ? 3 : 1));
  };
  return g.nodes.filter((n) => n.mesh !== undefined).map((n) => {
    const { attributes, indices } = g.meshes[n.mesh].primitives[0];
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(array(attributes.POSITION), 3));
    geometry.setIndex(new BufferAttribute(array(indices), 1));
    return { name: n.name, geometry, position: new Vector3(...(n.translation || [0, 0, 0])) };
  });
}

/* ------------------------------------------------------------------ */
/* Linework                                                            */

/** Feature edges of an indexed mesh, as instance attributes. */
function linework(geometry, chain) {
  const P = geometry.attributes.position;
  const I = geometry.index;
  const edges = new Map();
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let i = 0; i < I.count; i += 3) {
    const t = [I.getX(i), I.getX(i + 1), I.getX(i + 2)];
    a.fromBufferAttribute(P, t[0]); b.fromBufferAttribute(P, t[1]); c.fromBufferAttribute(P, t[2]);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-14) continue;
    n.normalize();
    for (let k = 0; k < 3; k++) {
      const u = t[k], v = t[(k + 1) % 3];
      const key = u < v ? u * 1e6 + v : v * 1e6 + u;
      const e = edges.get(key);
      if (e) e.n.push(n); else edges.set(key, { u, v, n: [n] });
    }
  }
  const out = [];
  for (const e of edges.values()) {
    const d = e.n.length === 2 ? e.n[0].dot(e.n[1]) : -1;
    if (d > 0.99995) continue;
    out.push({ u: e.u, v: e.v, soft: d > CREASE ? e.n : null, t0: 0, t1: 1e-3 });
  }
  if (chain) penOrder(out, P);

  const N = out.length;
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3);
  const NA = new Float32Array(N * 3), NB = new Float32Array(N * 3), T = new Float32Array(N * 2);
  out.forEach((e, i) => {
    a.fromBufferAttribute(P, e.u).toArray(A, i * 3);
    b.fromBufferAttribute(P, e.v).toArray(B, i * 3);
    if (e.soft) { e.soft[0].toArray(NA, i * 3); e.soft[1].toArray(NB, i * 3); }
    T[i * 2] = e.t0; T[i * 2 + 1] = e.t1;
  });
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, arr, s] of [['pA', A, 3], ['pB', B, 3], ['nA', NA, 3], ['nB', NB, 3], ['pen', T, 2]]) {
    g.setAttribute(name, new InstancedBufferAttribute(arr, s));
  }
  g.instanceCount = N;
  return g;
}

/** Order level edges into strokes so a contour is drawn by one moving pen. */
function penOrder(list, P) {
  const at = new Map();
  const level = list.filter((e) => !e.soft && Math.abs(P.getY(e.u) - P.getY(e.v)) < 1e-4);
  for (const e of level) for (const k of [e.u, e.v]) at.set(k, [...(at.get(k) || []), e]);
  const seen = new Set();
  const len = (e) => Math.hypot(P.getX(e.u) - P.getX(e.v), P.getZ(e.u) - P.getZ(e.v));
  // start strokes at open ends first
  const starts = [...level].sort((p, q) => Math.min(at.get(p.u).length, at.get(p.v).length) - Math.min(at.get(q.u).length, at.get(q.v).length));
  for (const s of starts) {
    if (seen.has(s)) continue;
    let node = at.get(s.v).length === 1 ? s.v : s.u;
    let e = s, total = 0;
    const stroke = [];
    while (e) {
      seen.add(e);
      if (e.u !== node) [e.u, e.v] = [e.v, e.u];
      stroke.push([e, total]);
      total += len(e);
      node = e.v;
      e = at.get(node).find((x) => !seen.has(x));
    }
    for (const [x, d] of stroke) { x.t0 = d / total; x.t1 = Math.max(x.t0 + 1e-4, (d + len(x)) / total); }
  }
}

const LINE_VERT = /* glsl */`
attribute vec3 pA, pB, nA, nB;
attribute vec2 pen;
uniform vec2 uRes;
uniform float uWidth, uPull, uDraw;
varying float vD;
void main() {
  gl_Position = vec4(2., 2., 2., 1.);
  vD = 0.;
  float k = clamp((uDraw - pen.x) / (pen.y - pen.x), 0., 1.);
  if (uDraw <= 0. || k <= 0.) return;
  vec3 a = (modelMatrix * vec4(pA, 1.)).xyz;
  vec3 b = (modelMatrix * vec4(pB, 1.)).xyz;
  float pull = uPull;
  if (dot(nA, nA) > .5) {
    mat3 m = mat3(modelMatrix);
    vec3 v = cameraPosition - a;
    if (dot(m * nA, v) * dot(m * nB, v) > 0.) return;
    pull = 1. - (1. - uPull) * 4.;   // silhouettes sit on steep faces
  }
  b = mix(a, b, k);
  // Sliding towards the eye keeps the projection and lifts the line off its own faces.
  vec4 va = viewMatrix * vec4(a, 1.); va.xyz *= pull;
  vec4 vb = viewMatrix * vec4(b, 1.); vb.xyz *= pull;
  float near = -1.;
  if (va.z > near && vb.z > near) return;
  if (va.z > near) va.xyz = mix(va.xyz, vb.xyz, (near - va.z) / (vb.z - va.z));
  if (vb.z > near) vb.xyz = mix(vb.xyz, va.xyz, (near - vb.z) / (va.z - vb.z));
  vec4 ca = projectionMatrix * va, cb = projectionMatrix * vb;
  vec2 sa = ca.xy / ca.w * uRes * .5, sb = cb.xy / cb.w * uRes * .5;
  vec2 d = sb - sa;
  float len = length(d);
  if (len < .02) return;
  d /= len;
  float h = uWidth * .5 + 1.;
  vec4 c = position.x < .5 ? ca : cb;
  vec2 off = d * (position.x < .5 ? -1. : 1.) * uWidth * .4 + vec2(-d.y, d.x) * position.y * h;
  vD = position.y * h;
  gl_Position = vec4(c.xy + off / uRes * 2. * c.w, c.zw);
}`;
const LINE_FRAG = /* glsl */`
uniform vec3 uInk;
uniform float uWidth, uAlpha;
varying float vD;
void main() {
  float a = clamp(uWidth * .5 + .5 - abs(vD), 0., 1.) * uAlpha;
  if (a < .004) discard;
  gl_FragColor = vec4(uInk, a);
}`;
const FACE_VERT = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FACE_FRAG = 'uniform vec3 uBg; void main() { gl_FragColor = vec4(uBg, 1.); }';
const WORLD_VERT = `varying vec2 vP;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FLOOR_FRAG = /* glsl */`
uniform vec3 uColor; uniform vec2 uFrom; uniform float uRadius;
varying vec2 vP;
void main() {
  float d = length(vP - uFrom);
  float a = clamp((uRadius - d) / max(fwidth(d), 1e-5) + .5, 0., 1.);
  if (uRadius <= 0. || a <= 0.) discard;
  gl_FragColor = vec4(uColor, a);
}`;
const GRID_FRAG = /* glsl */`
uniform vec3 uInk; uniform vec2 uHalf, uMid; uniform float uPx, uAlpha;
varying vec2 vP;
void main() {
  vec2 q = vP / 2.;
  vec2 w = fwidth(q);
  vec2 g = abs(fract(q - .5) - .5) / w;
  vec2 l = clamp(uPx * .5 + .5 - g, 0., 1.) * (1. - smoothstep(.08, .32, w * uPx));
  vec2 e = max(abs(vP - uMid) - uHalf, 0.);
  float fade = 1. - smoothstep(0., 1., length(e) / 24.);
  float a = max(l.x, l.y) * fade * fade * uAlpha;
  if (a < .003) discard;
  gl_FragColor = vec4(uInk, a);
}`;

/* ------------------------------------------------------------------ */
/* Moving parts. o: object, r: rest position, t: seconds, k: 0..1       */

const cycle = (t, period) => 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2);
const NODES = [-18, 52, 118, 180].map((d) => [Math.cos(d * RAD) * 1.25, -Math.sin(d * RAD) * 1.25]);

const MOTION = {
  // the shape holding the message stands up; it sinks again once it has passed it on
  solid(o, r, t, k, n) {
    const s = t / 0.85, i = Math.floor(s), u = smooth(clamp((s - i) * 1.35));
    const up = (i + 1) % 4 === n - 1 ? u : i % 4 === n - 1 ? 1 - u : 0;
    o.position.y = r.y + k * 0.7 * up;
  },
  message(o, r, t, k) {
    const s = t / 0.85, i = Math.floor(s), u = smooth(clamp((s - i) * 1.35));
    const a = NODES[i % 4], b = NODES[(i + 1) % 4];
    o.position.set(r.x + k * mix(a[0], b[0], u), r.y + k * 0.75 * Math.sin(Math.PI * u), r.z + k * mix(a[1], b[1], u));
  },
  book(o, r, t, k) { o.position.x = r.x + 0.34 + k * 0.42 * cycle(t, 2.6); o.position.y = r.y + k * 0.3 * cycle(t, 2.6); },
  ladder(o, r, t, k) { o.position.z = r.z + k * 1.15 * Math.sin(t * 1.3); },
  plug(o, r, t, k, n) { o.position.x = r.x + (n === 2 ? mix(0.42, 0.42 * (1 - cycle(t, 2.4)), k) : k * 0.42 * smooth(cycle(t + n * 0.4, 2.4))); },
  stamp(o, r, t, k) { o.position.y = r.y + k * 0.6 * Math.max(0, Math.sin(t * 3.2)) ** 0.7; },
  screen(o, r, t, k, n) { o.rotation.y = k * 0.38 * Math.sin(t * 1.7 + n * 1.3); },
  drawer(o, r, t, k) { o.position.z = r.z + 0.12 + k * 0.42 * cycle(t, 2.8); },
  light(o, r, t, k, n) { o.scale.setScalar(mix(1, Math.sin(t * 7 + n * 2.1) > 0 ? 1.5 : 0.35, k)); },
  container(o, r, t, k) { o.position.y = r.y + k * 1.5 * smooth(cycle(t, 3.6)); o.rotation.y = k * 0.12 * Math.sin(t * 1.75); },
  bar(o, r, t, k, n) { o.scale.y = 1 - k * 0.6 * cycle(t - n * 0.22, 2.2); },
  paper(o, r, t, k) { o.rotation.z = k * 0.07 * Math.sin(t * 2.4); },
  lid(o, r, t, k) { o.rotation.x = k * 0.9 * smooth(cycle(t, 3)); },
  flag(o, r, t, k) { o.rotation.x = (1 - k) * 1.5 + k * 0.1 * Math.sin(t * 5); },
  letter(o, r, t, k) { o.position.z = r.z - k * 1.25 * smooth(clamp(((t / 2.6) % 1) * 1.6)); },
};

/* ------------------------------------------------------------------ */

export function createBuilding(canvas, options = {}) {
  const opt = {
    model: '/models/ajinkya.glb',
    data: '/models/ajinkya.json',
    palette: PALETTE,
    transparent: false,       // true leaves the page showing through behind the ground
    grid: 0.13,               // grid strength
    draw: 1,                  // initial setDraw value
    progress: 0,
    smoothing: 0.11,          // seconds the camera trails setProgress; 0 locks it to the scroll
    autoFill: true,           // rooms fill as setProgress passes them
    interactive: true,
    parallax: 1,
    insets: null,             // { top, right, bottom, left } in CSS px kept clear of the model
    maxDpr: 2,
    ...options,
  };
  const pal = Object.fromEntries(Object.entries({ ...PALETTE, ...opt.palette }).map(([k, v]) => [k, raw(v)]));

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: opt.transparent, powerPreference: 'high-performance' });
  renderer.sortObjects = true;
  renderer.setClearColor(new Color(({ ...PALETTE, ...opt.palette }).background), opt.transparent ? 0 : 1);
  const scene = new Scene();
  scene.matrixWorldAutoUpdate = true;
  const camera = new PerspectiveCamera(FOV, 1, 1, 1000);
  const ray = new Raycaster();

  const U = {
    uRes: { value: new Vector2(1, 1) }, uWidth: { value: LINE }, uPull: { value: 0.999 },
    uInk: { value: pal.ink }, uBg: { value: pal.background }, uPx: { value: 1 },
    solid: { value: 1 }, props: { value: 1 },
  };
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };
  const faceMat = keep(new ShaderMaterial({
    vertexShader: FACE_VERT, fragmentShader: FACE_FRAG, uniforms: { uBg: U.uBg },
    side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }));
  const lineMat = (uDraw, uAlpha) => keep(new ShaderMaterial({
    vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { uRes: U.uRes, uWidth: U.uWidth, uPull: U.uPull, uInk: U.uInk, uDraw, uAlpha },
  }));

  const S = {
    ready: false, dead: false, active: true, raf: 0, last: 0,
    w: 0, h: 0, dirty: true, draw: opt.draw,
    pTarget: clamp(opt.progress), p: clamp(opt.progress),
    fly: null, focus: null, hover: null, tapUntil: 0,
    pointer: null, par: new Vector2(), parT: new Vector2(), pick: false, frame: 0,
    reduced: false,
  };
  let info = null, keys = null, wordBox = null;
  let rooms = [];                          // rooms[1..7]
  const hoverFns = new Set(), pickFns = new Set(), frameFns = new Set();
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMq = () => { S.reduced = opt.reducedMotion ?? mq.matches; wake(); };
  onMq();

  /* ---------------- scene ---------------- */

  function addLines(parent, geometry, mat, chain) {
    const m = new Mesh(keep(linework(geometry, chain)), mat);
    m.frustumCulled = false;
    m.renderOrder = 10;
    m.raycast = () => {};
    parent.add(m);
  }

  /** Bake several meshes into one indexed geometry. */
  function merged(list) {
    let nv = 0, ni = 0;
    for (const m of list) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
    const pos = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    let o = 0, q = 0;
    const v = new Vector3();
    for (const m of list) {
      const P = m.geometry.attributes.position, I = m.geometry.index;
      for (let i = 0; i < I.count; i++) idx[q++] = I.getX(i) + o;
      for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).add(m.position).toArray(pos, (o++) * 3);
    }
    const g = keep(new InstancedBufferGeometry().copy(new PlaneGeometry()));
    g.deleteAttribute('uv'); g.deleteAttribute('normal');
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setIndex(new BufferAttribute(idx, 1));
    g.instanceCount = 1;
    g.computeBoundingSphere();
    return g;
  }

  function build(model) {
    const parts = {};
    for (const m of model) {
      const k = /^room_(\d)_(dot_)?(walls|floor|link|prop|move)_?(.*)$/.exec(m.name);
      if (!k) continue;
      ((parts[k[1]] ||= {})[k[3]] ||= []).push({ m, dot: !!k[2], name: k[4] });
    }

    const b = info.bounds;
    wordBox = [];
    for (const x of [b.min[0], b.max[0]]) for (const z of [b.min[2], b.max[2]]) for (const y of [0, b.max[1]]) wordBox.push(new Vector3(x, y, z));
    const mid = new Vector2((b.min[0] + b.max[0]) / 2, (b.min[2] + b.max[2]) / 2);

    const ground = new Mesh(keep(new PlaneGeometry(200, 140)), keep(new ShaderMaterial({
      vertexShader: WORLD_VERT, fragmentShader: GRID_FRAG, transparent: true, depthWrite: false,
      uniforms: {
        uInk: U.uInk, uPx: U.uPx, uAlpha: { value: opt.grid }, uMid: { value: mid },
        uHalf: { value: new Vector2((b.max[0] - b.min[0]) / 2 - 2, (b.max[2] - b.min[2]) / 2 - 2) },
      },
    })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(mid.x, 0, mid.y);
    ground.renderOrder = -2;
    ground.raycast = () => {};
    scene.add(ground);

    for (const r of info.rooms) {
      const p = parts[r.index];
      const shellG = new Group(), propG = new Group();
      scene.add(shellG, propG);
      const uDraw = { value: 0 }, one = { value: 1 };
      const wallLine = lineMat(uDraw, U.solid), propLine = lineMat(one, U.props);
      const solids = [...p.walls, ...(p.link || []), ...p.prop.filter((x) => x.name === 'counter')].map((x) => x.m);
      const props = p.prop.filter((x) => x.name !== 'counter').map((x) => x.m);
      const pickable = [];
      for (const [group, list, mat, chain] of [[shellG, solids, wallLine, true], [propG, props, propLine, false]]) {
        const g = merged(list);
        const face = new Mesh(g, faceMat);
        group.add(face);
        if (group === shellG) { face.userData.room = r.index; pickable.push(face); }
        addLines(group, g, mat, chain);
      }
      const floors = p.floor.map(({ m, dot }) => {
        const g = merged([m]);
        g.computeBoundingBox();
        const { min, max } = g.boundingBox;
        const from = new Vector2((min.x + max.x) / 2, (min.z + max.z) / 2);
        const mat = keep(new ShaderMaterial({
          vertexShader: WORLD_VERT, fragmentShader: FLOOR_FRAG, transparent: true, depthWrite: false, side: DoubleSide,
          uniforms: { uColor: { value: pal[(dot && DOT_COLOR[r.index]) || r.color] }, uFrom: { value: from }, uRadius: { value: 0 } },
        }));
        const f = new Mesh(g, mat);
        f.renderOrder = -1;
        f.userData.room = r.index;
        scene.add(f);
        pickable.push(f);
        return { mat, min, max, home: from.clone(), mesh: f };
      });
      const movers = (p.move || []).map(({ m, name }) => {
        const [, kind, n] = /^([a-z]+)_?(\d*)$/.exec(name);
        const o = new Group(), rest = m.position;
        o.position.copy(rest);
        const g = merged([{ geometry: m.geometry, position: new Vector3() }]);
        o.add(new Mesh(g, faceMat));
        addLines(o, g, propLine, false);
        propG.add(o);
        return { o, rest, run: MOTION[kind], n: +n || 1 };
      });
      rooms[r.index] = {
        info: r, shellG, propG, uDraw, floors, movers, pickable,
        order: (r.center[0] - b.min[0]) / (b.max[0] - b.min[0]),
        fill: 0, manual: 0, lit: 0, clock: 0,
      };
    }
    applyDraw();
    for (const r of rooms.slice(1)) poseMovers(r);
  }

  function poseMovers(r) {
    const k = smooth(r.lit), t = S.reduced ? 0.7 : r.clock;
    for (const m of r.movers) m.run?.(m.o, m.rest, t, k, m.n);
  }

  /* ---------------- draw-in ---------------- */

  function applyDraw() {
    const d = S.draw;
    for (const r of rooms.slice(1)) {
      const s = r.order;
      r.uDraw.value = d <= 0 ? 0 : d >= 1 ? 1.01 : smooth(span(d, 0.16 * s, 0.34 + 0.16 * s)) * 1.01;
      const up = inOut(span(d, 0.34 + 0.2 * s, 0.64 + 0.2 * s));
      const pr = outCubic(span(d, 0.64 + 0.18 * s, 0.82 + 0.18 * s));
      r.shellG.scale.y = Math.max(up, 1e-4);
      r.propG.scale.y = Math.max(pr, 1e-4);
      r.propG.visible = pr > 0.001;
    }
  }

  /* ---------------- camera ---------------- */

  const right = new Vector3(), up = new Vector3(), fwd = new Vector3(), basis = new Matrix4();
  function axes(az, el) {
    // azimuth 0 looks north (up the page), positive swings the eye to the east
    const a = az * RAD, e = el * RAD;
    right.set(Math.cos(a), 0, -Math.sin(a));
    fwd.set(-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e));
    up.crossVectors(right, fwd);
  }

  function inner() {
    const i = { top: 0, right: 0, bottom: 0, left: 0, ...opt.insets };
    return { i, w: Math.max(40, S.w - i.left - i.right), h: Math.max(40, S.h - i.top - i.bottom) };
  }

  /** Closest pose at this angle that keeps every point in frame. */
  function fit(points, az, el, margin) {
    axes(az, el);
    const { w, h } = inner();
    const t = Math.tan(FOV * RAD / 2) / margin;
    const ty = t * h / S.h, tx = t * w / S.h;
    let a = -1e9, b = -1e9, c = -1e9, d = -1e9;
    for (const p of points) {
      const x = p.dot(right), y = p.dot(up), z = p.dot(fwd);
      a = Math.max(a, x - z * tx); b = Math.max(b, -x - z * tx);
      c = Math.max(c, y - z * ty); d = Math.max(d, -y - z * ty);
    }
    let D = Math.max((a + b) / (2 * tx), (c + d) / (2 * ty));
    const T = right.clone().multiplyScalar((a - b) / 2).addScaledVector(up, (c - d) / 2);
    const s = -T.y / fwd.y;                // slide the target onto the floor
    T.addScaledVector(fwd, s);
    D += s;
    return { x: T.x, z: T.z, az, el, d: Math.log(D) };
  }

  function layout() {
    const { w, h } = inner();
    const tall = span(h / w, 0.9, 1.7);    // 0 on landscape, 1 on a phone
    const box = (r) => {
      const pts = r.outline.map(([x, z]) => new Vector3(x, 0, z));
      if (r.dot) for (const [i, j] of [[-1, 0], [1, 0], [0, -1]]) pts.push(new Vector3(r.dot[0] + i * r.dot[2], 0, r.dot[1] + j * r.dot[2]));
      return pts.concat(pts.map((p) => p.clone().setY(info.wallHeight)));
    };
    const word = info.rooms.flatMap(box);
    keys = [
      fit(word, mix(-24, -52, tall), mix(52, 50, tall), 1.06),
      ...info.rooms.map((r) => fit(box(r), r.camera.azimuth, r.camera.elevation, mix(1.12, 1.1, tall))),
      fit(word, mix(0, -90, tall), 90, 1.1),
    ];
  }

  const CH = ['x', 'z', 'az', 'el', 'd'];
  /** Monotone cubic through the stops: slows at each room, never overshoots. */
  function path(p) {
    const n = STOPS.length - 1;
    let i = 0;
    while (i < n - 1 && p > STOPS[i + 1]) i++;
    const h = STOPS[i + 1] - STOPS[i], t = (p - STOPS[i]) / h, out = {};
    const t2 = t * t, t3 = t2 * t;
    for (const c of CH) {
      const slope = (j) => (keys[j + 1][c] - keys[j][c]) / (STOPS[j + 1] - STOPS[j]);
      const tan = (j) => {
        if (j === 0 || j === n) return 0;
        const a = slope(j - 1), b = slope(j);
        return a * b <= 0 ? 0 : 0.55 * (2 * a * b) / (a + b);
      };
      out[c] = (2 * t3 - 3 * t2 + 1) * keys[i][c] + (t3 - 2 * t2 + t) * h * tan(i)
        + (3 * t2 - 2 * t3) * keys[i + 1][c] + (t3 - t2) * h * tan(i + 1);
    }
    return out;
  }

  const goal = () => (S.focus ? keys[S.focus] : path(S.p));
  function pose() {
    const g = goal();
    if (!S.fly) return g;
    const { from, k } = S.fly, e = inOut(k), out = {};
    for (const c of CH) out[c] = mix(from[c], g[c], e);
    // pull back a little on long hops so the building stays readable
    const hop = Math.hypot(g.x - from.x, g.z - from.z);
    out.d += Math.sin(Math.PI * e) * Math.min(0.55, hop / 70);
    return out;
  }

  let current = null;
  function placeCamera() {
    const q = pose();
    current = q;
    const sway = opt.parallax * (1 - smooth(span(q.el, 70, 90)));   // the plan view stays square
    const az = q.az + S.par.x * 2.6 * sway;
    const el = q.el - S.par.y * 1.8 * sway;
    const D = Math.exp(q.d);
    axes(az, el);
    camera.position.set(q.x, 0, q.z).addScaledVector(fwd, -D);
    basis.makeBasis(right, up, fwd.clone().negate());
    camera.quaternion.setFromRotationMatrix(basis);
    camera.near = Math.max(1, D * 0.3 - 4);
    camera.far = D * 2 + 120;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // furniture recedes while letters are small on screen, so the word reads first
    const ppu = S.h / (2 * Math.tan(FOV * RAD / 2) * D);      // CSS px per unit
    U.props.value = mix(0.3, 1, span(ppu, 10, 32));
    U.uWidth.value = LINE * mix(0.8, 1, span(ppu, 9, 15)) * U.uPx.value;
  }

  /* ---------------- frame ---------------- */

  const damp = (v, to, dt, tau) => {
    if (S.reduced || tau <= 0) return to;
    const n = to + (v - to) * Math.exp(-dt / tau);
    return Math.abs(n - to) < 4e-4 ? to : n;
  };

  function atRoom() {
    if (S.focus) return S.focus;
    if (S.fly) return null;
    for (let i = 1; i <= 7; i++) if (Math.abs(S.p - STOPS[i]) < 0.045) return i;
    return null;
  }

  function step(dt) {
    let busy = false;
    const seek = (o, key, to, tau) => { const v = damp(o[key], to, dt, tau); if (v !== o[key]) { o[key] = v; busy = true; } };
    if (S.reduced) {
      // no flying: snap to the nearest stop
      S.p = STOPS.reduce((a, b) => (Math.abs(b - S.pTarget) < Math.abs(a - S.pTarget) ? b : a));
    } else if (S.p !== S.pTarget) {
      const v = damp(S.p, S.pTarget, dt, opt.smoothing);
      S.p = Math.abs(v - S.pTarget) < 2e-5 ? S.pTarget : v;
      busy = true;
    }
    if (S.fly) {
      S.fly.k = S.reduced ? 1 : S.fly.k + dt / S.fly.time;
      if (S.fly.k >= 1) { const f = S.fly.done; S.fly = null; f?.(); }
      busy = true;
    }
    seek(S.par, 'x', S.reduced ? 0 : S.parT.x, 0.25);
    seek(S.par, 'y', S.reduced ? 0 : S.parT.y, 0.25);
    if (S.tapUntil && performance.now() > S.tapUntil) { S.tapUntil = 0; setHover(null); }
    if (S.tapUntil) busy = true;

    const here = atRoom();
    for (let i = 1; i <= 7; i++) {
      const r = rooms[i];
      const auto = opt.autoFill && !S.focus && !S.fly ? smooth(span(S.p, STOPS[i] - 0.065, STOPS[i] - 0.005)) : (opt.autoFill ? r.auto || 0 : 0);
      r.auto = auto;
      const want = Math.max(r.manual, auto, S.hover === i || S.focus === i ? 1 : 0);
      if (r.fill < 0.01 && want > 0) {
        for (const f of r.floors) {
          const o = S.hover === i && S.hit ? S.hit : f.home;
          f.mat.uniforms.uFrom.value.set(clamp(o.x, f.min.x, f.max.x), clamp(o.y, f.min.z, f.max.z));
        }
      }
      seek(r, 'fill', want, 0.16);
      for (const f of r.floors) {
        const o = f.mat.uniforms.uFrom.value;
        const R = Math.hypot(Math.max(o.x - f.min.x, f.max.x - o.x), Math.max(o.y - f.min.z, f.max.z - o.y));
        f.mat.uniforms.uRadius.value = r.fill * (R + 0.1);
        f.mesh.visible = r.fill > 0;
      }
      seek(r, 'lit', S.draw >= 1 && (S.hover === i || (here === i && S.hover === null)) ? 1 : 0, 0.18);
      if (r.lit > 0) { r.clock += dt; if (!S.reduced) busy = true; }
      else r.clock = 0;
      if (r.lit > 0 || r.was) poseMovers(r);
      r.was = r.lit > 0;
    }
    return busy;
  }

  function loop(now) {
    S.raf = 0;
    if (S.dead || !S.active || !S.ready || !S.w) return;
    const dt = S.last ? Math.min(0.05, (now - S.last) / 1000) : 1 / 60;
    S.last = now;
    const busy = step(dt);
    placeCamera();
    if (S.pick || (busy && S.pointer && ++S.frame % 6 === 0)) { S.pick = false; hoverTest(); }
    renderer.render(scene, camera);
    for (const f of frameFns) f(api);
    if (busy || S.dirty) { S.dirty = false; S.raf = requestAnimationFrame(loop); } else S.last = 0;
  }
  function wake() {
    if (!S.raf && S.active && S.ready && !S.dead) S.raf = requestAnimationFrame(loop);
  }

  /* ---------------- pointer ---------------- */

  const ndc = new Vector2();
  function roomAt(clientX, clientY) {
    if (!S.ready) return null;
    const b = canvas.getBoundingClientRect();
    ndc.set(((clientX - b.left) / b.width) * 2 - 1, 1 - ((clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(rooms.slice(1).flatMap((r) => r.pickable), false)[0];
    if (!hit) return null;
    S.hit = { x: hit.point.x, y: hit.point.z };
    return hit.object.userData.room;
  }
  function setHover(i) {
    if (i === S.hover) return;
    S.hover = i;
    canvas.style.cursor = i && pickFns.size ? 'pointer' : '';
    for (const f of hoverFns) f(i);
    wake();
  }
  function hoverTest() {
    if (S.pointer) setHover(S.draw >= 0.95 ? roomAt(S.pointer.x, S.pointer.y) : null);
  }
  function onMove(e) {
    if (e.pointerType === 'touch') return;
    const b = canvas.getBoundingClientRect();
    if (e.clientY < b.top || e.clientY > b.bottom) return;
    S.parT.set(clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1), clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1));
    if (e.target === canvas) { S.pointer = { x: e.clientX, y: e.clientY }; S.pick = true; }
    else if (S.pointer) { S.pointer = null; setHover(null); }
    wake();
  }
  function onLeave() { S.pointer = null; S.parT.set(0, 0); setHover(null); wake(); }
  function onClick(e) {
    const i = roomAt(e.clientX, e.clientY);
    if (e.pointerType === 'touch') { setHover(i); S.tapUntil = i ? performance.now() + 2600 : 0; }
    if (i) for (const f of pickFns) f(i);
    wake();
  }
  if (opt.interactive) {
    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
  }
  mq.addEventListener('change', onMq);
  const onRestore = () => { S.dirty = true; wake(); };
  canvas.addEventListener('webglcontextrestored', onRestore);
  const ro = new ResizeObserver(() => resize());

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || S.dead) return;
    S.w = w; S.h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, opt.maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    U.uRes.value.set(w * dpr, h * dpr);
    U.uPx.value = dpr;
    U.uPull.value = 1 - 2 * dpr * (2 * Math.tan(FOV * RAD / 2)) / (h * dpr);
    camera.aspect = w / h;
    const { i } = inner();
    camera.setViewOffset(w, h, (i.right - i.left) / 2, (i.bottom - i.top) / 2, w, h);
    if (info) {
      layout();
      // draw now, or the cleared canvas would flash
      if (S.ready && S.active) { placeCamera(); renderer.render(scene, camera); for (const f of frameFns) f(api); }
    }
    S.dirty = true;
    wake();
  }

  const load = (url, as) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[as](); });
  const ready = Promise.all([load(opt.model, 'arrayBuffer'), load(opt.data, 'json')]).then(([glb, json]) => {
    if (S.dead) return api;
    info = json;
    build(readGlb(glb));
    S.ready = true;
    ro.observe(canvas);
    resize();
    return api;
  });

  /* ---------------- API ---------------- */

  const listen = (set) => (fn) => { set.add(fn); return () => set.delete(fn); };
  const api = {
    ready,
    canvas,
    stops: STOPS,
    get rooms() { return info?.rooms ?? []; },
    /** Camera path. instant skips the trailing. */
    setProgress(p, { instant = false } = {}) {
      p = clamp(+p || 0);
      if (p === S.pTarget && !instant) return;
      S.pTarget = p;
      if (instant) S.p = p;
      S.dirty = true;
      wake();
    },
    /** Fly to a room, or null to rejoin the path. Resolves on arrival (false if interrupted). */
    focusRoom(index, { duration, instant = false } = {}) {
      const next = index >= 1 && index <= 7 ? index : null;
      if (next === S.focus && !S.fly) return Promise.resolve(true);
      if (!S.ready) return ready.then(() => api.focusRoom(index, { duration, instant }));
      S.fly?.done?.(false);
      const from = current || goal();
      S.focus = next;
      S.fly = null;
      wake();
      if (instant || S.reduced) { S.dirty = true; return Promise.resolve(true); }
      const to = goal(), hop = Math.hypot(to.x - from.x, to.z - from.z);
      const time = duration ?? clamp(0.9 + hop / 60 + Math.abs(to.d - from.d) * 0.25, 0.9, 1.9);
      return new Promise((res) => { S.fly = { from, k: 0, time, done: (ok = true) => res(ok) }; });
    },
    /** Hold a room's floor at an amount, on top of hover and autoFill. */
    setFill(index, v) { if (rooms[index]) { rooms[index].manual = clamp(v); wake(); } else ready.then(() => rooms[index] && api.setFill(index, v)); },
    setDraw(v) { S.draw = clamp(v); if (S.ready) applyDraw(); S.dirty = true; wake(); },
    onHover: listen(hoverFns),
    onPick: listen(pickFns),
    /** Runs after each rendered frame; use with project() to pin DOM labels. */
    onFrame: listen(frameFns),
    /** Screen position (CSS px in the canvas) of a point above a room's centre. */
    project(index, height = info?.wallHeight ?? 0) {
      const r = rooms[index];
      if (!r) return null;
      const v = new Vector3(r.info.center[0], height, r.info.center[2]).project(camera);
      return { x: (v.x + 1) / 2 * S.w, y: (1 - v.y) / 2 * S.h, visible: Math.abs(v.x) < 1 && Math.abs(v.y) < 1 };
    },
    setInsets(insets) { opt.insets = insets; resize(); },
    resize,
    setActive(on) {
      S.active = !!on;
      S.last = 0;
      if (on) { S.dirty = true; wake(); } else { cancelAnimationFrame(S.raf); S.raf = 0; }
    },
    destroy() {
      if (S.dead) return;
      S.dead = true;
      cancelAnimationFrame(S.raf);
      S.fly?.done?.(false);
      ro.disconnect();
      mq.removeEventListener('change', onMq);
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('webglcontextrestored', onRestore);
      canvas.style.cursor = '';
      for (const d of disposables) d.dispose();
      scene.clear();
      renderer.dispose();
      hoverFns.clear(); pickFns.clear(); frameFns.clear();
      rooms = [];
    },
    /** For tests. */
    get stats() { return { ...renderer.info.render, ...renderer.info.memory, running: !!S.raf, progress: S.p, focus: S.focus, hover: S.hover, pose: current }; },
  };
  return api;
}
