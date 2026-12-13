/* A 13-inch MacBook Air (M4), built in code to its published size:
   30.41 x 21.5 x 1.13 cm, 13.6" 2560x1664 display with a notch.
   1 unit = 10 cm. Driven by a 0..1 progress from the scroll. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 3.041, DEP = 2.15, BASE = 0.058, LID = 0.05, R = 0.13;
const ALU = { sky: '#c8d3db', midnight: '#2e3642' };

function rounded(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* A slab lying flat: footprint w x d in XZ, thickness t in Y, bottom at y=0. */
function slab(w, d, t, r, bevel, mat) {
  const g = new THREE.ExtrudeGeometry(rounded(w - bevel * 2, d - bevel * 2, Math.max(0.01, r - bevel)), {
    depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 12,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return new THREE.Mesh(g, mat);
}

function screenTexture(src) {
  return new Promise((resolve) => {
    const c = document.createElement('canvas');
    c.width = 2560; c.height = 1664;
    const x = c.getContext('2d');
    const img = new Image();
    img.onload = () => {
      x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, c.width, c.height);
      // menu bar + window chrome, then the build's screenshot
      x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, c.width, 64);
      const pad = 90, top = 130, ww = c.width - pad * 2, wh = c.height - top - 70;
      x.fillStyle = '#f2f2f2'; x.beginPath(); x.roundRect(pad, top, ww, wh, 26); x.fill();
      x.save(); x.beginPath(); x.roundRect(pad, top + 56, ww, wh - 56, [0, 0, 26, 26]); x.clip();
      const s = Math.max(ww / img.width, (wh - 56) / img.height);
      x.drawImage(img, pad + (ww - img.width * s) / 2, top + 56, img.width * s, img.height * s);
      x.restore();
      ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(pad + 34 + i * 30, top + 28, 9, 0, Math.PI * 2); x.fill(); });
      x.fillStyle = '#888'; x.font = '500 26px "Geist Variable", sans-serif'; x.textAlign = 'center';
      x.fillText('fin-mcp-eight.vercel.app', c.width / 2, top + 37);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      resolve(t);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function createMac(el, { shotSrc = '/work/finmcp.webp', finish = 'sky' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3.2, 7.4);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(2.5, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 12; key.shadow.blurSamples = 24;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true;
  scene.add(floor);

  const alu = new THREE.MeshPhysicalMaterial({ color: ALU[finish], metalness: 1, roughness: 0.36, clearcoat: 0.15, clearcoatRoughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.55, metalness: 0.1 });
  const keyM = new THREE.MeshStandardMaterial({ color: '#1c1c1f', roughness: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#050506', roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 });

  const mac = new THREE.Group();
  scene.add(mac);

  /* ---- base ---- */
  const base = slab(W, DEP, BASE, R, 0.012, alu);
  base.castShadow = true;
  mac.add(base);
  const deckY = BASE + 0.0005;

  // keyboard well, 78 keys on an 18.5 mm pitch
  const well = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.13), dark);
  well.rotation.x = -Math.PI / 2; well.position.set(0, deckY, -DEP / 2 + 0.2 + 1.13 / 2);
  mac.add(well);
  const keyGeo = new THREE.BoxGeometry(1, 0.012, 1);
  const keys = new THREE.InstancedMesh(keyGeo, keyM, 90);
  const m4 = new THREE.Matrix4();
  let n = 0;
  const P = 0.185, kz0 = -DEP / 2 + 0.25;
  const rows = [
    { y: 0, h: 0.09, keys: Array(14).fill(1) },
    { y: 1, h: 0.165, keys: [...Array(13).fill(1), 1.5] },
    { y: 2, h: 0.165, keys: [1.5, ...Array(13).fill(1)] },
    { y: 3, h: 0.165, keys: [1.8, ...Array(11).fill(1), 1.8] },
    { y: 4, h: 0.165, keys: [2.35, ...Array(10).fill(1), 2.35] },
    { y: 5, h: 0.165, keys: [1, 1, 1, 1.25, 5.1, 1.25, 1, 1, 1] },
  ];
  rows.forEach((row, ri) => {
    const total = row.keys.reduce((a, b) => a + b, 0);
    const scale = 2.62 / (total * P);
    let x = -1.31;
    const z = ri === 0 ? kz0 : kz0 + 0.13 + (ri - 1) * P;
    row.keys.forEach((u) => {
      const w = u * P * scale - 0.02;
      m4.compose(new THREE.Vector3(x + w / 2, deckY - 0.004, z), new THREE.Quaternion(), new THREE.Vector3(w, 1, row.h));
      keys.setMatrixAt(n++, m4);
      x += w + 0.02;
    });
  });
  keys.count = n;
  mac.add(keys);

  // trackpad: 12 x 8 cm, a slightly smoother patch of the deck
  const pad = new THREE.Mesh(new THREE.ShapeGeometry(rounded(1.2, 0.78, 0.04)), new THREE.MeshPhysicalMaterial({ color: ALU[finish], metalness: 1, roughness: 0.22 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, deckY + 0.0004, DEP / 2 - 0.12 - 0.39);
  mac.add(pad);

  // hinge barrel
  const hingeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 24), new THREE.MeshStandardMaterial({ color: '#2a2b2e', metalness: 0.6, roughness: 0.4 }));
  hingeBar.rotation.z = Math.PI / 2; hingeBar.position.set(0, BASE + 0.008, -DEP / 2 + 0.035);
  mac.add(hingeBar);

  /* ---- lid ---- */
  const lid = new THREE.Group();
  lid.position.set(0, BASE + 0.002, -DEP / 2 + 0.02);
  mac.add(lid);
  const LD = DEP - 0.03;
  const shell = slab(W, LD, LID, R, 0.012, alu);
  shell.castShadow = true;
  // shell is built flat; offset so its back edge sits on the hinge axis, opening around X
  shell.position.set(0, 0, LD / 2);
  lid.add(shell);

  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(rounded(W - 0.05, LD - 0.05, R - 0.02)), glass);
  bezel.rotation.x = Math.PI / 2; bezel.position.set(0, -0.0008, LD / 2);
  lid.add(bezel);

  const SW = 2.89, SH = 1.88;
  const screenMat = new THREE.MeshBasicMaterial({ color: '#000' });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, -0.0012, LD - 0.07 - SH / 2);
  lid.add(screen);
  const notch = new THREE.Mesh(new THREE.ShapeGeometry(rounded(0.32, 0.07, 0.02)), new THREE.MeshBasicMaterial({ color: '#000' }));
  notch.rotation.x = Math.PI / 2; notch.position.set(0, -0.0016, LD - 0.07 - 0.03);
  lid.add(notch);

  const shot = await screenTexture(shotSrc);
  if (shot) { screenMat.map = shot; screenMat.color.set('#000'); screenMat.needsUpdate = true; }

  /* ---- progress ---- */
  let p = 0;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - (1 - t) ** 3;
  function apply() {
    const turn = ease(clamp01(p / 0.4));
    const opn = ease(clamp01((p - 0.28) / 0.45));
    const glow = clamp01((p - 0.5) / 0.25);
    const push = ease(clamp01((p - 0.72) / 0.28));
    mac.rotation.y = lerp(-0.95, -0.12, turn);
    mac.rotation.x = lerp(0.18, 0, turn);
    mac.position.y = lerp(0.35, 0, turn);
    lid.rotation.x = -opn * THREE.MathUtils.degToRad(112);
    screenMat.color.setScalar(glow);
    camera.position.set(0, lerp(3.2, 2.5, push), lerp(7.4, 6.3, push));
    camera.lookAt(0, lerp(0.35, 0.72, opn), 0);
  }

  const resize = () => {
    const r = el.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = r.width < 700 ? 44 : 30;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();

  let raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); });
  io.observe(el);
  const loop = () => { raf = 0; if (!visible) return; apply(); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
  loop();

  return {
    set progress(v) { p = v; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); pmrem.dispose();
      renderer.domElement.remove(); renderer.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    },
  };
}
