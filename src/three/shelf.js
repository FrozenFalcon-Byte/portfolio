/* The book shelf (after stripe.press): three cloth-bound books standing on
   a paper floor. The chosen one turns face-on and comes forward, the
   others show their spines; "open" swings its cover onto a page with the
   project summary. Everything is drawn into canvas textures, no assets. */
import * as THREE from 'three';
import { gsap } from '../lib/motion';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { hash, fbm } from '../lib/pixels';

const W = 1.42, H = 2.02, D = 0.36, T = 0.035; // cover width, height, thickness, board

/* ---------- textures ---------- */
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

/* Book cloth, after stripe.press: a fine linen weave (warp and weft
   threads alternating over and under), slubs along single threads, a slow
   mottle in the dye, and lighter wear along the edges. The same weave is
   written into a bump map so light catches it. Foil lettering is drawn
   into all three maps at once: colour, bump (pressed in) and metalness. */
function makeSheets(w, h) {
  const [c, x] = canvas(w, h), [bc, bx] = canvas(w, h), [mc, mx] = canvas(w, h);
  return { c, x, bc, bx, mc, mx, w, h };
}
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

function weave(S, color, seed, { wear = 1 } = {}) {
  const { w, h, x, bx, mx } = S;
  const img = x.createImageData(w, h), bump = bx.createImageData(w, h);
  const [r0, g0, b0] = rgb(color);
  const lum = (r0 * 0.3 + g0 * 0.59 + b0 * 0.11) / 255;
  const P = 4; // thread pitch in px
  for (let y = 0; y < h; y++) {
    const rowSlub = (hash(0, Math.floor(y / P), seed) - 0.5) * 0.10;
    for (let X = 0; X < w; X++) {
      const cx = Math.floor(X / P), cy = Math.floor(y / P);
      const over = (cx + cy) & 1; // which thread is on top here
      const fx = (X % P) / P, fy = (y % P) / P;
      const prof = over ? Math.sin(fx * Math.PI) : Math.sin(fy * Math.PI); // rounded thread
      const slub = over ? (hash(cx, 1, seed) - 0.5) * 0.10 : rowSlub;
      const mott = (fbm(X / 160, y / 160, seed) - 0.5) * 0.16 + (hash(X, y, seed) - 0.5) * 0.05;
      const ex = Math.min(X, w - 1 - X) / w, ey = Math.min(y, h - 1 - y) / h;
      const edge = Math.max(0, 1 - Math.min(ex, ey) * 40) * 0.16 * wear;
      let k = 0.84 + prof * 0.2 + slub + mott;
      const i = (y * w + X) * 4;
      const lift = edge * (lum < 0.5 ? 1 : 0.35);
      img.data[i] = Math.min(255, r0 * k + 255 * lift);
      img.data[i + 1] = Math.min(255, g0 * k + 255 * lift);
      img.data[i + 2] = Math.min(255, b0 * k + 255 * lift);
      img.data[i + 3] = 255;
      const bv = 120 + prof * 70 + slub * 200;
      bump.data[i] = bump.data[i + 1] = bump.data[i + 2] = bv; bump.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0); bx.putImageData(bump, 0, 0);
  mx.fillStyle = '#000'; mx.fillRect(0, 0, w, h);
}

/* draw(ctx) paints shapes with the current fillStyle; foil puts them in all maps */
function foil(S, ink, draw, { deboss = true } = {}) {
  const { x, bx, mx, w, h } = S;
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, ink); g.addColorStop(0.5, shade(ink, 0.82)); g.addColorStop(1, ink);
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2; x.shadowOffsetY = 1.5; x.fillStyle = g; x.strokeStyle = g; draw(x); x.restore();
  bx.save(); bx.fillStyle = deboss ? '#3a3a3a' : '#e0e0e0'; bx.strokeStyle = bx.fillStyle; bx.shadowColor = '#000'; bx.shadowBlur = 3; draw(bx); bx.restore();
  mx.save(); mx.fillStyle = '#505050'; mx.strokeStyle = '#505050'; draw(mx); mx.restore();
}
function shade(hex, k) { const [r, g, b] = rgb(hex); return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; }

/* Each flagship gets its own pixel engraving: a swarm of agents, a rising
   ledger, a ridge with a trail. Drawn as dithered cells. */
const MOTIF = {
  swarm(u, v) {
    const nodes = [[0.5, 0.18], [0.18, 0.5], [0.82, 0.5], [0.5, 0.82], [0.5, 0.5]];
    let f = 0;
    nodes.forEach(([a, b], i) => { const d = Math.hypot(u - a, v - b); f = Math.max(f, d < (i === 4 ? 0.13 : 0.09) ? 1 : 0); });
    for (let i = 0; i < 4; i++) { // spokes to the centre
      const [a, b] = nodes[i], t = Math.max(0, Math.min(1, ((u - a) * (0.5 - a) + (v - b) * (0.5 - b)) / ((0.5 - a) ** 2 + (0.5 - b) ** 2)));
      if (Math.hypot(u - (a + (0.5 - a) * t), v - (b + (0.5 - b) * t)) < 0.022) f = Math.max(f, 0.6);
    }
    const ring = Math.abs(Math.hypot(u - 0.5, v - 0.5) - 0.32);
    if (ring < 0.012) f = Math.max(f, 0.35);
    return f;
  },
  finmcp(u, v) {
    let f = 0;
    const bars = [0.28, 0.42, 0.36, 0.55, 0.5, 0.72, 0.86];
    bars.forEach((hgt, i) => { const x0 = 0.1 + i * 0.115; if (u > x0 && u < x0 + 0.08 && v > 0.92 - hgt * 0.8 && v < 0.92) f = i === bars.length - 1 ? 1 : 0.6; });
    // the trend line
    const ty = 0.92 - (0.25 + u * 0.62) * 0.8 - 0.06;
    if (Math.abs(v - ty) < 0.016 && u > 0.08 && u < 0.92) f = 1;
    if (Math.abs(v - 0.93) < 0.008) f = Math.max(f, 0.35);
    return f;
  },
  trailhead(u, v) {
    const ridge = 0.62 - Math.max(0, 0.42 - Math.abs(u - 0.42) * 1.1) - Math.max(0, 0.22 - Math.abs(u - 0.78) * 0.9) + (hash(Math.floor(u * 40), 3, 9) - 0.5) * 0.02;
    let f = v > ridge ? 0.6 : 0;
    if (v > ridge && v < ridge + 0.05) f = 1; // snow line
    if (Math.hypot(u - 0.8, v - 0.2) < 0.08) f = 1; // sun
    // switchback trail
    const tx = 0.42 + Math.sin(v * 26) * 0.07 * (v - 0.3);
    if (v > 0.45 && Math.abs(u - tx) < 0.014) f = 0.25;
    return v > 0.95 ? 0 : f;
  },
};
function engraving(S, cx, cy, size, ink, id) {
  const N = 40, cell = size / N, fn = MOTIF[id] || MOTIF.swarm;
  foil(S, ink, (c) => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const f = fn((i + 0.5) / N, (j + 0.5) / N);
      if (!f) continue;
      // dither: full cells for solid, checkerboard for mid, sparse for light
      if (f < 0.99 && f >= 0.5 && (i + j) & 1) continue;
      if (f < 0.5 && (i % 2 || j % 2)) continue;
      c.fillRect(cx - size / 2 + i * cell + 1, cy - size / 2 + j * cell + 1, cell - 2, cell - 2);
    }
  });
}
function rules(S, ink, inset) {
  const { w, h } = S;
  foil(S, ink, (c) => {
    c.lineWidth = 3; c.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
    c.lineWidth = 1.5; c.strokeRect(inset + 12, inset + 12, w - inset * 2 - 24, h - inset * 2 - 24);
  });
}
const maps = (S) => {
  const t = tex(S.c);
  const b = new THREE.CanvasTexture(S.bc), m = new THREE.CanvasTexture(S.mc);
  [b, m].forEach((q) => { q.anisotropy = 8; });
  return { map: t, bumpMap: b, metalnessMap: m };
};

function coverTex(p, look) {
  const S = makeSheets(1024, 1456);
  weave(S, look.cloth, p.title.length * 13);
  rules(S, look.ink, 54);
  foil(S, look.ink, (c) => {
    c.font = '500 26px "Geist Mono Variable", monospace';
    c.fillText(p.n, 104, 140);
    c.textAlign = 'right'; c.fillText('AC', 920, 140); c.textAlign = 'left';
    c.font = 'italic 600 150px "Cormorant Garamond", serif';
    c.fillText(p.title, 100, 330);
    c.font = '400 32px "Geist Variable", sans-serif';
    c.fillText(p.kind, 104, 395);
    c.font = '500 24px "Geist Mono Variable", monospace';
    c.fillText('AJINKYA CHAVAN', 104, 1350);
    c.textAlign = 'right'; c.fillText('PUNE · 2026', 920, 1350);
  });
  engraving(S, 512, 860, 560, look.ink, p.id);
  return maps(S);
}

function spineTex(p, look) {
  const S = makeSheets(256, 1456);
  weave(S, look.cloth, p.title.length * 13 + 1);
  foil(S, look.ink, (c) => {
    // raised bands top and bottom, title, number, publisher mark
    [70, 84, 1372, 1386].forEach((y) => c.fillRect(30, y, 196, 4));
    c.save(); c.translate(150, 170); c.rotate(Math.PI / 2);
    c.font = 'italic 600 92px "Cormorant Garamond", serif';
    c.fillText(p.title, 0, 0);
    c.restore();
    c.font = '500 30px "Geist Mono Variable", monospace'; c.textAlign = 'center';
    c.fillText(p.n, 128, 1250);
    ['01110', '00001', '01111', '10001', '01111'].forEach((row, j) => [...row].forEach((q, i) => { if (q === '1') c.fillRect(103 + i * 10, 1290 + j * 10, 9, 9); }));
  });
  return maps(S);
}

function backTex(p, look) {
  const S = makeSheets(512, 728);
  weave(S, look.cloth, p.title.length * 13 + 2);
  return maps(S);
}

function edgeTex(look, horizontal) {
  // the page block: hundreds of leaves, slightly uneven, darker where they press together
  const [c, x] = canvas(512, 512);
  x.fillStyle = look.edge; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 2) {
    x.fillStyle = `rgba(60,50,30,${0.04 + hash(i, 7, 3) * 0.08})`;
    horizontal ? x.fillRect(0, i, 512, 1) : x.fillRect(i, 0, 1, 512);
  }
  const g = horizontal ? x.createLinearGradient(0, 0, 0, 512) : x.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(0.08, 'rgba(0,0,0,0)'); g.addColorStop(0.92, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return tex(c);
}

function wrapText(x, text, left, top, width, lh) {
  const words = text.split(' ');
  let line = '', y = top;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (x.measureText(test).width > width && line) { x.fillText(line, left, y); line = w; y += lh; } else line = test;
  }
  if (line) x.fillText(line, left, y);
  return y + lh;
}

function pageTex(p, look) {
  const [c, x] = canvas(1024, 1456);
  x.fillStyle = '#f7f4ec'; x.fillRect(0, 0, 1024, 1456);
  x.fillStyle = '#111';
  x.font = '500 26px "Geist Mono Variable", monospace';
  x.fillText(`${p.n} · ${p.meta.toUpperCase()}`, 90, 130);
  x.font = 'italic 600 110px "Cormorant Garamond", serif';
  x.fillText(p.title, 86, 270);
  x.font = '400 38px "Geist Variable", sans-serif';
  let y = wrapText(x, p.desc, 90, 370, 840, 54) + 30;
  x.fillStyle = '#444'; x.font = '400 30px "Geist Variable", sans-serif';
  y = wrapText(x, p.lead, 90, y, 840, 44) + 40;
  x.fillStyle = look.cloth; x.font = '500 24px "Geist Mono Variable", monospace';
  wrapText(x, p.tech.join('  ·  ').toUpperCase(), 90, Math.min(y, 1240), 840, 38);
  x.fillStyle = '#000'; x.fillRect(90, 1316, 844, 2);
  x.font = '500 30px "Geist Mono Variable", monospace';
  x.fillText('CLICK TO SEE MORE', 90, 1376);
  x.textAlign = 'right'; x.font = '400 44px "Geist Variable", sans-serif'; x.fillText('→', 934, 1380);
  return tex(c);
}

function insideTex(p, look) {
  const [c, x] = canvas(1024, 1456);
  x.fillStyle = '#efeadf'; x.fillRect(0, 0, 1024, 1456);
  const S = { x, bx: canvas(1024, 1456)[1], mx: canvas(1024, 1456)[1], w: 1024, h: 1456 };
  engraving(S, 512, 640, 420, look.cloth === '#111111' ? '#111111' : look.cloth, p.id);
  x.fillStyle = look.cloth; x.textAlign = 'center';
  x.font = 'italic 600 90px "Cormorant Garamond", serif';
  x.fillText(p.title, 512, 1060);
  x.font = '500 24px "Geist Mono Variable", monospace';
  x.fillText('FROM THE SHELF OF AJINKYA CHAVAN', 512, 1130);
  return tex(c);
}

/* ---------- a book ---------- */
function makeBook(p, look) {
  const g = new THREE.Group();
  const clothMat = (m) => new THREE.MeshStandardMaterial({ ...m, roughness: 0.92, metalness: 1, bumpScale: 1.4 });
  const backMaps = backTex(p, look);
  const clothM = clothMat(backMaps);
  const plainM = new THREE.MeshStandardMaterial({ color: look.cloth, roughness: 0.9 });
  const edgeV = new THREE.MeshStandardMaterial({ map: edgeTex(look, false), roughness: 0.95 });
  const edgeH = new THREE.MeshStandardMaterial({ map: edgeTex(look, true), roughness: 0.95 });
  const page = new THREE.MeshStandardMaterial({ map: pageTex(p, look), roughness: 0.9 });

  // page block: +x fore-edge, +-y top/bottom, +z first page (sits inside the boards)
  const block = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, H - 0.06, D - T * 2), [edgeV, plainM, edgeH, edgeH, page, plainM]);
  block.position.set(0.0, H / 2, 0);
  block.castShadow = true;
  g.add(block);

  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [plainM, plainM, plainM, plainM, plainM, clothM]);
  back.position.set(0.02, H / 2, -D / 2 + T / 2);
  back.castShadow = true;
  g.add(back);

  // a rounded spine: half a squashed cylinder, cloth all the way round
  const spineM = clothMat(spineTex(p, look));
  const spineGeo = new THREE.CylinderGeometry(D / 2, D / 2, H, 32, 1, true, Math.PI, Math.PI);
  const spine = new THREE.Mesh(spineGeo, spineM);
  spine.scale.set(0.32, 1, 1);
  spine.position.set(-W / 2 + T, H / 2, 0);
  spine.castShadow = true;
  g.add(spine);
  // headbands peeking out top and bottom
  const bandM = new THREE.MeshStandardMaterial({ color: look.ink, roughness: 0.6 });
  [0.028, H - 0.028].forEach((y) => { const hb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, D - T * 2), bandM); hb.position.set(-W / 2 + T + 0.015, y, 0); g.add(hb); });

  const hinge = new THREE.Group();
  hinge.position.set(-W / 2 + T, 0, D / 2 - T / 2);
  const coverM = clothMat(coverTex(p, look));
  const insideM = new THREE.MeshStandardMaterial({ map: insideTex(p, look), roughness: 0.9 });
  const cover = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [plainM, plainM, plainM, plainM, coverM, insideM]);
  cover.position.set(W / 2 - T / 2 + 0.02, H / 2, 0);
  cover.castShadow = true;
  hinge.add(cover);
  g.add(hinge);

  g.userData = { id: p.id, hinge };
  g.traverse((o) => { o.userData.book = g; });
  return g;
}

/* ---------- the scene ---------- */
export async function createShelf(el, projects, looks, { onChange, onRead } = {}) {
  await Promise.all([
    document.fonts?.load('italic 600 100px "Cormorant Garamond"'),
    document.fonts?.load('400 30px "Geist Variable"'),
    document.fonts?.load('500 26px "Geist Mono Variable"'),
  ].filter(Boolean)).catch(() => {});

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 1.25, 8.2);
  const look = new THREE.Vector3(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d6cc, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-3.5, 6, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 9;
  sun.shadow.blurSamples = 20;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2, near: 1, far: 20 });
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const books = projects.map((p) => { const b = makeBook(p, looks[p.id]); scene.add(b); return b; });
  let sel = 0, open = false, hover = null, lastSig = NaN;

  /* stripe.press layout: spines in a row, the chosen book face-on in the gap */
  function layout(instant) {
    const GAP = 0.1, S = 1.12;
    // an open book is two covers wide; its neighbours make room for both
    const widths = books.map((_, i) => (i === sel ? W * S * (open ? 2 : 1) : D));
    const xs = []; let cur = 0;
    widths.forEach((w, i) => { xs.push(cur + w / 2); cur += w + (i === sel || i + 1 === sel ? 0.42 : GAP); });
    const shift = xs[sel];
    books.forEach((b, i) => {
      const face = i === sel;
      // the group origin is the spine side of the front cover: when open the
      // spread runs from -1.5W to +0.5W around it, so centre the spread
      const x = xs[i] - shift + (face && open ? (W * S) / 2 : 0);
      const dur = instant ? 0 : 1.0;
      gsap.to(b.position, { x, z: face ? 0.55 : 0, y: !face && hover === b ? 0.09 : 0, duration: dur, ease: 'expo.out', overwrite: 'auto' });
      gsap.to(b.rotation, { y: face ? (open ? 0 : -0.05) : Math.PI / 2, duration: dur * 1.1, ease: 'expo.out', overwrite: 'auto' });
      gsap.to(b.scale, { x: face ? S : 1, y: face ? S : 1, z: face ? S : 1, duration: dur, ease: 'expo.out', overwrite: 'auto' });
      gsap.to(b.userData.hinge.rotation, { y: face && open ? -Math.PI * 0.97 : 0, duration: face && open ? 1.4 : 0.9, ease: 'power3.inOut', overwrite: 'auto' });
    });
    // open: come in close enough that the spread fills the stage and reads
    const S2 = 1.12, t = Math.tan((camera.fov / 2) * Math.PI / 180);
    const fitW = (W * S2 * 2 * 1.12) / (2 * t * camera.aspect), fitH = (H * S2 * 1.1) / (2 * t);
    const zOpen = 0.55 + Math.max(fitW, fitH);
    gsap.to(camera.position, { z: open ? zOpen : 8.2, y: open ? H * S2 / 2 + 0.05 : 1.25, duration: 1.3, ease: 'expo.inOut', overwrite: 'auto' });
    gsap.to(look, { y: open ? H * S2 / 2 : 1.0, duration: 1.3, ease: 'expo.inOut', overwrite: 'auto' });
    onChange?.({ sel, open });
  }

  const resize = () => {
    const r = el.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = r.width < 700 ? 38 : 26;
    camera.updateProjectionMatrix();
    lastSig = NaN;
  };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    return ray.intersectObjects(books, true)[0]?.object.userData.book || null;
  };
  const onMove = (e) => {
    const b = pick(e);
    renderer.domElement.style.cursor = b ? 'pointer' : '';
    if (b !== hover) {
      const prev = hover; hover = b;
      [prev, b].forEach((x) => { if (x && books.indexOf(x) !== sel) gsap.to(x.position, { y: x === hover ? 0.09 : 0, duration: 0.35, ease: 'expo.out' }); });
    }
  };
  const onClick = (e) => {
    const b = pick(e); if (!b) return;
    const i = books.indexOf(b);
    if (i === sel && open) { onRead?.(projects[i].id); return; } // the open page links on
    if (i === sel) { open = true; } else { sel = i; open = false; }
    layout();
  };
  renderer.domElement.addEventListener('pointermove', onMove);
  // a press and release in (nearly) the same spot counts as a click, so a
  // smooth-scroll or a tiny drag never swallows it
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) onClick(e); down = null; };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  let raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); });
  io.observe(el);
  const loop = () => {
    raf = 0; if (!visible) return;
    // only draw when something moved: camera, look target or any book part
    let sig = camera.position.x + camera.position.y * 3 + camera.position.z * 7 + look.y * 11 + camera.aspect * 13;
    books.forEach((b, k) => { sig += (b.position.x + b.position.y * 2 + b.position.z * 3 + b.rotation.y * 5 + b.scale.x * 7 + b.userData.hinge.rotation.y * 11) * (k + 1) * 17; });
    if (sig !== lastSig) { lastSig = sig; camera.lookAt(look); renderer.render(scene, camera); }
    raf = requestAnimationFrame(loop);
  };
  layout(true);
  loop();

  return {
    select(i) { sel = (i + books.length) % books.length; open = false; layout(); },
    toggle() { open = !open; layout(); },
    get state() { return { sel, open }; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      renderer.domElement.remove(); renderer.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    },
  };
}
