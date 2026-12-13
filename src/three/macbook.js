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

/* The display: a bright desktop (our pixel sky as the wallpaper, a light
   menu bar, a dock) with the build open in a browser window. */
/* The display: a bright desktop with two windows side by side. On the
   left an editor (file tree, code, and a terminal running a Claude Code
   session that is building the thing); on the right the build itself,
   live in a browser. */
const SYN = { kw: '#c586c0', fn: '#4fc1ff', str: '#ce9178', com: '#6a9955', num: '#b5cea8', txt: '#d4d4d4', ty: '#4ec9b0' };
function drawCode(x, lines, left, top, lh) {
  x.font = '400 25px "Geist Mono Variable", monospace';
  lines.forEach((ln, i) => {
    x.fillStyle = '#5a5a5a'; x.textAlign = 'right'; x.fillText(String(i + 1), left + 34, top + i * lh); x.textAlign = 'left';
    let cx = left + 64;
    ln.forEach(([t, c]) => { x.fillStyle = SYN[c] || SYN.txt; x.fillText(t, cx, top + i * lh); cx += x.measureText(t).width; });
  });
}
function screenTexture(src, sc) {
  return new Promise((resolve) => {
    const c = document.createElement('canvas');
    c.width = 2560; c.height = 1664;
    const x = c.getContext('2d');
    const img = new Image();
    img.onload = () => {
      // wallpaper: the site's five-tone pixel sky
      const cell = 64, tones = ['#ffffff', '#d6f0ff', '#77ccff', '#33b9ff', '#00aaff'];
      for (let j = 0; j < c.height / cell; j++) for (let i = 0; i < c.width / cell; i++) {
        const v = 0.5 + 0.35 * Math.sin(i * 0.23 + j * 0.11) * Math.cos(j * 0.19 - i * 0.07) + (j / (c.height / cell)) * 0.35 - 0.15;
        x.fillStyle = tones[Math.max(0, Math.min(4, Math.floor(v * 5)))];
        x.fillRect(i * cell, j * cell, cell, cell);
      }
      // menu bar
      x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(0, 0, c.width, 58);
      x.fillStyle = '#111'; x.font = '600 28px "Geist Variable", sans-serif'; x.fillText('Code', 120, 39);
      x.font = '400 28px "Geist Variable", sans-serif';
      ['File', 'Edit', 'Selection', 'View', 'Terminal'].forEach((t, i) => x.fillText(t, 230 + i * 130, 39));
      x.textAlign = 'right'; x.fillText('Mon 9:41', c.width - 80, 39); x.textAlign = 'left';

      const win = (X, Y, W, H, bg) => {
        x.save(); x.shadowColor = 'rgba(0,40,80,.35)'; x.shadowBlur = 70; x.shadowOffsetY = 26;
        x.fillStyle = bg; x.beginPath(); x.roundRect(X, Y, W, H, 24); x.fill(); x.restore();
        ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(X + 34 + i * 30, Y + 30, 10, 0, Math.PI * 2); x.fill(); });
      };

      /* editor */
      const EX = 70, EY = 100, EW = 1330, EH = 1360;
      win(EX, EY, EW, EH, '#1e1e1e');
      x.fillStyle = '#9d9d9d'; x.font = '500 22px "Geist Variable", sans-serif'; x.textAlign = 'center';
      x.fillText(`${sc.repo} — ${sc.file}`, EX + EW / 2, EY + 38); x.textAlign = 'left';
      // activity bar + explorer
      x.fillStyle = '#333333'; x.fillRect(EX, EY + 60, 64, EH - 84);
      [0, 1, 2, 3].forEach((i) => { x.fillStyle = i === 0 ? '#d4d4d4' : '#6b6b6b'; x.fillRect(EX + 20, EY + 90 + i * 70, 24, 24); });
      x.fillStyle = '#252526'; x.fillRect(EX + 64, EY + 60, 300, EH - 84);
      x.fillStyle = '#bbbbbb'; x.font = '600 20px "Geist Variable", sans-serif'; x.fillText('EXPLORER', EX + 88, EY + 100);
      x.font = '400 22px "Geist Variable", sans-serif';
      sc.tree.forEach((f, i) => {
        const on = f.trim() === sc.file;
        if (on) { x.fillStyle = '#37373d'; x.fillRect(EX + 64, EY + 120 + i * 40, 300, 38); }
        x.fillStyle = on ? '#ffffff' : '#c5c5c5'; x.fillText(f, EX + 92, EY + 146 + i * 40);
      });
      // tab
      x.fillStyle = '#2d2d2d'; x.fillRect(EX + 364, EY + 60, EW - 364, 52);
      x.fillStyle = '#1e1e1e'; x.fillRect(EX + 364, EY + 60, 280, 52);
      x.fillStyle = '#fff'; x.font = '400 22px "Geist Variable", sans-serif'; x.fillText(sc.file, EX + 392, EY + 94);
      x.fillStyle = '#00aaff'; x.fillRect(EX + 364, EY + 60, 280, 3);
      drawCode(x, sc.code, EX + 370, EY + 160, 38);
      // terminal: a Claude Code session
      const TY = EY + 760, TH = EH - 760 - 24;
      x.fillStyle = '#181818'; x.fillRect(EX + 364, TY, EW - 364, TH + 24 - 24);
      x.fillStyle = '#2b2b2b'; x.fillRect(EX + 364, TY, EW - 364, 2);
      x.fillStyle = '#e7e7e7'; x.font = '600 20px "Geist Variable", sans-serif'; x.fillText('TERMINAL', EX + 392, TY + 36);
      x.fillStyle = '#8a8a8a'; x.font = '400 20px "Geist Variable", sans-serif'; x.fillText('claude', EX + 520, TY + 36);
      // session box
      const bx = EX + 392, by = TY + 62, bw = EW - 364 - 56;
      x.strokeStyle = '#d97757'; x.lineWidth = 2; x.beginPath(); x.roundRect(bx, by, bw, 74, 10); x.stroke();
      x.fillStyle = '#d97757'; x.font = '600 24px "Geist Mono Variable", monospace'; x.fillText('✻', bx + 20, by + 46);
      x.fillStyle = '#e7e7e7'; x.font = '500 24px "Geist Mono Variable", monospace'; x.fillText('Claude Code', bx + 54, by + 46);
      x.fillStyle = '#8a8a8a'; x.font = '400 22px "Geist Mono Variable", monospace'; x.fillText(`~/${sc.repo}`, bx + 260, by + 46);
      x.font = '400 23px "Geist Mono Variable", monospace';
      let ty = by + 124;
      sc.session.forEach(([kind, t]) => {
        const col = kind === 'you' ? '#ffffff' : kind === 'tool' ? '#4fc1ff' : kind === 'ok' ? '#89d185' : '#c8c8c8';
        const pre = kind === 'you' ? '> ' : kind === 'tool' ? '⏺ ' : kind === 'ok' ? '  ✓ ' : '  ';
        x.fillStyle = kind === 'you' ? '#8a8a8a' : col; x.fillText(pre, bx, ty);
        x.fillStyle = col; x.fillText(t, bx + x.measureText(pre).width, ty);
        ty += 38;
      });
      x.fillStyle = '#e7e7e7'; x.fillText('> ', bx, ty + 6); x.fillStyle = '#d4d4d4'; x.fillRect(bx + 30, ty - 16, 13, 28);
      // status bar
      x.fillStyle = '#007acc'; x.beginPath(); x.roundRect(EX, EY + EH - 24, EW, 24, [0, 0, 24, 24]); x.fill();

      /* browser with the build */
      const BX = 1450, BY = 160, BW = 1040, BH = 1240;
      win(BX, BY, BW, BH, '#ffffff');
      x.fillStyle = '#f3f3f3'; x.beginPath(); x.roundRect(BX, BY, BW, 64, [24, 24, 0, 0]); x.fill();
      ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(BX + 34 + i * 30, BY + 32, 10, 0, Math.PI * 2); x.fill(); });
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(BX + 160, BY + 12, BW - 200, 40, 10); x.fill();
      x.fillStyle = '#555'; x.font = '500 22px "Geist Variable", sans-serif'; x.textAlign = 'center'; x.fillText(sc.url, BX + 160 + (BW - 200) / 2, BY + 40); x.textAlign = 'left';
      x.save(); x.beginPath(); x.roundRect(BX, BY + 64, BW, BH - 64, [0, 0, 24, 24]); x.clip();
      const s = Math.max(BW / img.width, (BH - 64) / img.height);
      x.drawImage(img, BX + (BW - img.width * s) / 2, BY + 64, img.width * s, img.height * s);
      x.restore();

      // dock
      const dw = 760, dx = (c.width - dw) / 2, dy = c.height - 136;
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.roundRect(dx, dy, dw, 112, 32); x.fill();
      ['#007acc', '#111', '#d97757', '#00aaff', '#44cc88', '#ff9900', '#fff', '#8800ff'].forEach((col, i) => {
        x.fillStyle = col; x.beginPath(); x.roundRect(dx + 24 + i * 92, dy + 14, 84, 84, 20); x.fill();
      });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      resolve(t);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function createMac(el, { shots = [], finish = 'sky' } = {}) {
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

  scene.environmentIntensity = 0.75;
  // key from the front left, a soft fill from the right so no edge blows out
  const fill = new THREE.DirectionalLight(0xeef4ff, 0.35);
  fill.position.set(5, 2, 2);
  scene.add(fill);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-3, 6, 4);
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
  // rounded keycaps, instanced from one unit cap (scaled per key)
  const capGeo = new THREE.ExtrudeGeometry(rounded(1, 1, 0.16), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 });
  capGeo.rotateX(-Math.PI / 2);
  const keys = new THREE.InstancedMesh(capGeo, keyM, 90);
  const m4 = new THREE.Matrix4();
  let n = 0;
  const P = 0.185, kz0 = -DEP / 2 + 0.25;
  const LEG = [
    ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', ''],
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
    ['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
    ['caps lock', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'return'],
    ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'],
    ['fn', 'control', 'option', 'command', '', 'command', 'option', '◀', '▲▼'],
  ];
  const rows = [
    { h: 0.09, keys: Array(14).fill(1) },
    { h: 0.165, keys: [...Array(13).fill(1), 1.5] },
    { h: 0.165, keys: [1.5, ...Array(13).fill(1)] },
    { h: 0.165, keys: [1.8, ...Array(11).fill(1), 1.8] },
    { h: 0.165, keys: [2.35, ...Array(10).fill(1), 2.35] },
    { h: 0.165, keys: [1, 1, 1, 1.25, 5.1, 1.25, 1, 1, 1] },
  ];
  // legends are printed on one transparent sheet laid over the caps
  const WELL_W = 2.72, WELL_D = 1.13, wellZ = -DEP / 2 + 0.2 + WELL_D / 2;
  const lc = document.createElement('canvas'); lc.width = 2720; lc.height = 1130;
  const lx = lc.getContext('2d');
  lx.fillStyle = '#d9d9dc'; lx.textBaseline = 'middle';
  const toPx = (X, Z) => [(X + WELL_W / 2) * 1000, (Z - (wellZ - WELL_D / 2)) * 1000];
  rows.forEach((row, ri) => {
    const total = row.keys.reduce((a, b) => a + b, 0);
    const scale = 2.62 / (total * P);
    let x = -1.31;
    const z = ri === 0 ? kz0 : kz0 + 0.13 + (ri - 1) * P;
    row.keys.forEach((u, ki) => {
      const w = u * P * scale - 0.02;
      m4.compose(new THREE.Vector3(x + w / 2, deckY - 0.006, z), new THREE.Quaternion(), new THREE.Vector3(w, 1, row.h));
      keys.setMatrixAt(n++, m4);
      const label = LEG[ri][ki] || '';
      const [px, pz] = toPx(x + w / 2, z);
      if (ri === 0 && ki === 13) { // Touch ID
        lx.strokeStyle = '#3a3a3e'; lx.lineWidth = 5; lx.beginPath(); lx.roundRect(px - w * 500 + 14, pz - 33, w * 1000 - 28, 66, 14); lx.stroke();
      } else if (label) {
        const word = label.length > 2;
        lx.font = `${word ? 400 : 500} ${word ? 24 : ri === 0 ? 22 : 38}px "Geist Variable", sans-serif`;
        lx.textAlign = word ? (ki === 0 ? 'left' : 'right') : 'center';
        const tx = word ? (ki === 0 ? px - w * 500 + 18 : px + w * 500 - 18) : px;
        lx.fillText(label, tx, word ? pz + row.h * 500 - 26 : pz);
      }
      x += w + 0.02;
    });
  });
  keys.count = n;
  keys.castShadow = false;
  mac.add(keys);
  const legT = new THREE.CanvasTexture(lc); legT.colorSpace = THREE.SRGBColorSpace; legT.anisotropy = 8;
  const legend = new THREE.Mesh(new THREE.PlaneGeometry(WELL_W, WELL_D), new THREE.MeshBasicMaterial({ map: legT, transparent: true, depthWrite: false }));
  legend.rotation.x = -Math.PI / 2; legend.position.set(0, deckY + 0.0045, wellZ);
  mac.add(legend);

  // ports: MagSafe and two USB-C on the left, headphone jack on the right
  const portM = new THREE.MeshStandardMaterial({ color: '#0d0d0f', roughness: 0.6 });
  const port = (len, h, z, side) => {
    const g = new THREE.Mesh(new THREE.CapsuleGeometry(h / 2, len - h, 4, 12), portM);
    g.rotation.x = Math.PI / 2; g.scale.set(1, 1, 0.5);
    g.position.set(side * (W / 2 - 0.004), BASE * 0.5, z);
    mac.add(g);
  };
  port(0.17, 0.035, 0.42, -1); port(0.09, 0.03, 0.12, -1); port(0.09, 0.03, -0.04, -1);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 20), portM);
  jack.rotation.z = Math.PI / 2; jack.position.set(W / 2 - 0.003, BASE * 0.5, 0.55); mac.add(jack);
  // rubber feet
  const footM = new THREE.MeshStandardMaterial({ color: '#2b2c30', roughness: 0.9 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 24), footM);
    f.position.set(sx * (W / 2 - 0.25), -0.003, sz * (DEP / 2 - 0.22)); mac.add(f);
  });
  // thumb scoop on the front edge
  const scoop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 48, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: ALU[finish], metalness: 1, roughness: 0.25 }));
  scoop.scale.set(1, 1, 0.12); scoop.position.set(0, BASE - 0.008, DEP / 2 - 0.001); mac.add(scoop);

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
  const screenMat = new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, -0.0012, LD - 0.07 - SH / 2);
  lid.add(screen);
  const notch = new THREE.Mesh(new THREE.ShapeGeometry(rounded(0.32, 0.07, 0.02)), new THREE.MeshBasicMaterial({ color: '#000' }));
  notch.rotation.x = Math.PI / 2; notch.position.set(0, -0.0016, LD - 0.07 - 0.03);
  lid.add(notch);

  // camera in the notch, rubber gasket along the bottom of the display
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.011, 24), new THREE.MeshPhysicalMaterial({ color: '#10131c', roughness: 0.05, clearcoat: 1 }));
  cam.rotation.x = Math.PI / 2; cam.position.set(0, -0.0022, LD - 0.07 - 0.035); lid.add(cam);
  const gasket = new THREE.Mesh(new THREE.BoxGeometry(W - 0.22, 0.004, 0.035), new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 0.8 }));
  gasket.position.set(0, -0.002, 0.07); lid.add(gasket);
  // the mark on the back of the lid, mirror-polished
  const markM = new THREE.MeshPhysicalMaterial({ color: '#eef2f5', metalness: 1, roughness: 0.04 });
  ['01110', '00001', '01111', '10001', '01111'].forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '1') return;
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), markM);
    q.rotation.x = -Math.PI / 2; q.position.set((i - 2) * 0.06, LID + 0.0006, LD / 2 + (j - 2) * 0.06); lid.add(q);
  }));

  const texs = (await Promise.all(shots.map((s) => screenTexture(s.src, s)))).filter(Boolean);
  let shown = -1;
  const show = (i) => { if (i === shown || !texs[i]) return; shown = i; screenMat.map = texs[i]; screenMat.needsUpdate = true; };
  show(0);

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
    screenMat.color.setScalar(0.08 + glow * 0.92);
    if (texs.length) show(Math.min(texs.length - 1, Math.floor(clamp01((p - 0.66) / 0.34) * texs.length)));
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
      texs.forEach((t) => t.dispose());
    },
  };
}
