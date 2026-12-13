/* The book shelf (after stripe.press): three cloth-bound books standing on
   a paper floor. The chosen one turns face-on and comes forward, the
   others show their spines; "open" swings its cover onto a page with the
   project summary. Everything is drawn into canvas textures, no assets. */
import * as THREE from 'three';
import { gsap } from '../lib/motion';
import { hash } from '../lib/pixels';

const W = 1.42, H = 2.02, D = 0.36, T = 0.035; // cover width, height, thickness, board

/* ---------- textures ---------- */
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

function cloth(x, w, h, color) {
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  // woven grain
  for (let i = 0; i < w * h / 90; i++) {
    const px = Math.random() * w, py = Math.random() * h;
    x.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)';
    x.fillRect(px, py, 2 + Math.random() * 3, 1);
  }
}

function pixelOrnament(x, cx, cy, size, color, seed) {
  // a dithered pixel cluster, our stand-in for each book's cover art
  const cell = size / 14;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
    const dx = i - 6.5, dy = j - 6.5;
    const r = Math.hypot(dx, dy) / 7 + (hash(i, j, seed) - 0.5) * 0.55;
    if (r > 1) continue;
    x.globalAlpha = r < 0.45 ? 1 : r < 0.75 ? 0.55 : 0.25;
    x.fillStyle = color;
    x.fillRect(cx - size / 2 + i * cell, cy - size / 2 + j * cell, cell - 2, cell - 2);
  }
  x.globalAlpha = 1;
}

function coverTex(p, look) {
  const [c, x] = canvas(1024, 1456);
  cloth(x, 1024, 1456, look.cloth);
  x.fillStyle = look.ink;
  x.font = '500 30px "Geist Mono Variable", monospace';
  x.fillText(p.n, 84, 120);
  x.textAlign = 'right'; x.fillText('AC', 940, 120); x.textAlign = 'left';
  x.font = 'italic 600 148px "Cormorant Garamond", serif';
  x.fillText(p.title, 80, 330);
  x.font = '400 34px "Geist Variable", sans-serif';
  x.globalAlpha = 0.8; x.fillText(p.kind, 84, 400); x.globalAlpha = 1;
  pixelOrnament(x, 512, 900, 560, look.ink, p.title.length * 7);
  x.font = '500 26px "Geist Mono Variable", monospace';
  x.fillText('AJINKYA CHAVAN', 84, 1370);
  return tex(c);
}

function spineTex(p, look) {
  const [c, x] = canvas(256, 1456);
  cloth(x, 256, 1456, look.cloth);
  x.fillStyle = look.ink;
  x.save(); x.translate(128, 140); x.rotate(Math.PI / 2);
  x.font = 'italic 600 96px "Cormorant Garamond", serif';
  x.fillText(p.title, 0, 30);
  x.restore();
  x.font = '500 34px "Geist Mono Variable", monospace'; x.textAlign = 'center';
  x.fillText(p.n, 128, 1380);
  return tex(c);
}

function edgeTex(look, horizontal) {
  const [c, x] = canvas(256, 256);
  x.fillStyle = look.edge; x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(0,0,0,.07)';
  for (let i = 0; i < 256; i += 3) horizontal ? x.fillRect(0, i, 256, 1) : x.fillRect(i, 0, 1, 256);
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
  wrapText(x, p.tech.join('  ·  ').toUpperCase(), 90, Math.min(y, 1300), 840, 38);
  return tex(c);
}

function insideTex(p, look) {
  const [c, x] = canvas(1024, 1456);
  x.fillStyle = '#efeadf'; x.fillRect(0, 0, 1024, 1456);
  pixelOrnament(x, 512, 640, 420, look.cloth, p.title.length * 3);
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
  const clothM = new THREE.MeshStandardMaterial({ color: look.cloth, roughness: 0.85 });
  const edgeV = new THREE.MeshStandardMaterial({ map: edgeTex(look, false), roughness: 0.95 });
  const edgeH = new THREE.MeshStandardMaterial({ map: edgeTex(look, true), roughness: 0.95 });
  const page = new THREE.MeshStandardMaterial({ map: pageTex(p, look), roughness: 0.9 });

  // page block: +x fore-edge, +-y top/bottom, +z first page
  const block = new THREE.Mesh(new THREE.BoxGeometry(W - 0.05, H - 0.05, D - T * 2), [edgeV, clothM, edgeH, edgeH, page, clothM]);
  block.position.set(0.0, H / 2, 0);
  block.castShadow = true;
  g.add(block);

  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), clothM);
  back.position.set(0.02, H / 2, -D / 2 + T / 2);
  back.castShadow = true;
  g.add(back);

  const spineM = new THREE.MeshStandardMaterial({ map: spineTex(p, look), roughness: 0.85 });
  const spine = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), [clothM, spineM, clothM, clothM, clothM, clothM]);
  spine.position.set(-W / 2 + T / 2, H / 2, 0);
  spine.castShadow = true;
  g.add(spine);

  const hinge = new THREE.Group();
  hinge.position.set(-W / 2 + T, 0, D / 2 - T / 2);
  const coverM = new THREE.MeshStandardMaterial({ map: coverTex(p, look), roughness: 0.8 });
  const insideM = new THREE.MeshStandardMaterial({ map: insideTex(p, look), roughness: 0.9 });
  const cover = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [clothM, clothM, clothM, clothM, coverM, insideM]);
  cover.position.set(W / 2 - T / 2 + 0.02, H / 2, 0);
  cover.castShadow = true;
  hinge.add(cover);
  g.add(hinge);

  g.userData = { id: p.id, hinge };
  g.traverse((o) => { o.userData.book = g; });
  return g;
}

/* ---------- the scene ---------- */
export async function createShelf(el, projects, looks, { onChange } = {}) {
  await Promise.all([
    document.fonts?.load('italic 600 100px "Cormorant Garamond"'),
    document.fonts?.load('400 30px "Geist Variable"'),
    document.fonts?.load('500 26px "Geist Mono Variable"'),
  ].filter(Boolean)).catch(() => {});

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 1.25, 8.2);
  const look = new THREE.Vector3(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d6cc, 1.6));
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
  let sel = 0, open = false, hover = null;

  /* stripe.press layout: spines in a row, the chosen book face-on in the gap */
  function layout(instant) {
    const GAP = 0.1;
    const widths = books.map((_, i) => (i === sel ? W : D));
    const xs = []; let cur = 0;
    widths.forEach((w, i) => { xs.push(cur + w / 2); cur += w + (i === sel || i + 1 === sel ? 0.42 : GAP); });
    const shift = xs[sel];
    books.forEach((b, i) => {
      const face = i === sel;
      const x = xs[i] - shift + (face && open ? W / 2 : 0);
      const dur = instant ? 0 : 1.0;
      gsap.to(b.position, { x, z: face ? 0.55 : 0, y: !face && hover === b ? 0.09 : 0, duration: dur, ease: 'expo.out' });
      gsap.to(b.rotation, { y: face ? (open ? 0 : -0.05) : Math.PI / 2, duration: dur * 1.1, ease: 'expo.out' });
      gsap.to(b.scale, { x: face ? 1.12 : 1, y: face ? 1.12 : 1, z: face ? 1.12 : 1, duration: dur, ease: 'expo.out' });
      gsap.to(b.userData.hinge.rotation, { y: face && open ? -Math.PI * 0.97 : 0, duration: face && open ? 1.4 : 0.9, ease: 'power3.inOut' });
    });
    gsap.to(camera.position, { z: open ? 6.6 : 8.2, y: open ? 1.35 : 1.25, duration: 1.2, ease: 'expo.out' });
    onChange?.({ sel, open });
  }

  const resize = () => {
    const r = el.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = r.width < 700 ? 38 : 26;
    camera.updateProjectionMatrix();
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
    if (i === sel) { open = !open; } else { sel = i; open = false; }
    layout();
  };
  renderer.domElement.addEventListener('pointermove', onMove);
  renderer.domElement.addEventListener('click', onClick);

  let raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); });
  io.observe(el);
  const loop = () => {
    raf = 0; if (!visible) return;
    camera.lookAt(look);
    renderer.render(scene, camera);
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
