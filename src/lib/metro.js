import * as THREE from 'three';

/* ------------------------------------------------------------------
   The Lab's bullet train, drawn the way madegood.space draws its
   house: pale faces, ink outlines, one soft shadow, an orthographic
   camera.

   Every car is lofted from superellipse cross-sections, so the body
   has the rounded, boxy-soft section of a high-speed train; the lead
   car's sections shrink and drop over its last few metres into a long
   duck-bill nose. Each car is painted with its own livery texture
   (window band, violet stripe, the build's colour as a pinstripe,
   doors, and on the lead car the cab windscreen and headlights). An
   inverted hull, pushed out along the normals, draws the ink outline.
   The roof is a separate cap, so it can lift off a car to show the
   seats inside.

   Scroll couples the train together: each build is a car that drops
   onto the rails while the camera glides to it. After the last car a
   dashed ghost of a tail car waits at the end of the train.

   createMetro(canvas, { builds: [{ acc, n }] }) → { set(p), jump(), resize(), dispose() }
   p runs 0 … builds.length + 1.
   ------------------------------------------------------------------ */
const INK = 0x120042;
const FACE = 0xf2effa;
const FACE_2 = 0xe4def4;
const ACC = { violet: '#9b7cff', lime: '#7fe35f', cyan: '#2fd3ea', pink: '#ff7cf6', ink: '#5d4f96' };
const SEAT = { violet: 0xb7a2ff, lime: 0xb6f5a2, cyan: 0x9eeef9, pink: 0xffb1fa, ink: 0x8f82b8 };

const W = 1.42;        // body width
const H = 1.5;         // body height
const YB = 0.6;        // body floor (bottom of the skirt)
const GAP = 0.34;
const L_MID = 4.2;
const L_NOSE = 5.8;
const NOSE = 2.5;      // how much of the lead car is nose
const M = 64;          // points around a section
const CAP = 11;        // half-width, in points, of the roof cap around the top
const E = 0.5;         // superellipse exponent (2 / n with n = 4)

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - (1 - t) ** 3;
const sgnPow = (v) => Math.sign(v) * Math.abs(v) ** E;

// height (0 bottom … 1 top) of the point at texture row v, for painting
const yOfV = (v) => 0.5 + 0.5 * sgnPow(Math.sin(-Math.PI / 2 + 2 * Math.PI * v));

/* section size along a car: u is 0 … 1 from the car's start to its end;
   a nose car tapers towards u = 0 */
const sectionAt = (u, len, nose) => {
  if (!nose) return { w: W, h: H, yb: YB };
  const f = NOSE / len;
  if (u >= f) return { w: W, h: H, yb: YB };
  const t = 1 - u / f; // 1 at the tip
  return { w: W * (1 - 0.5 * t ** 2.3), h: H * (1 - 0.8 * t ** 1.35), yb: YB + 0.04 * t };
};

/* loft the ring points j0 … j1 (indices may run past M; they wrap) along x */
const loft = (len, nose, j0, j1, { capStart = false, capEnd = false } = {}) => {
  const us = [];
  if (nose) {
    const f = NOSE / len;
    for (let i = 0; i <= 44; i += 1) us.push(f * (1 - (1 - i / 44) ** 1.6));
    for (let i = 1; i <= 6; i += 1) us.push(f + (1 - f) * (i / 6));
  } else {
    for (let i = 0; i <= 6; i += 1) us.push(i / 6);
  }
  const pos = []; const uv = []; const idx = [];
  const K = j1 - j0;
  const ring = (u) => {
    const { w, h, yb } = sectionAt(u, len, nose);
    const x = -len / 2 + u * len;
    const pts = [];
    for (let j = j0; j <= j1; j += 1) {
      const th = -Math.PI / 2 + (2 * Math.PI * j) / M;
      pts.push([x, yb + h / 2 + (h / 2) * sgnPow(Math.sin(th)), (w / 2) * sgnPow(Math.cos(th)), j / M]);
    }
    return pts;
  };
  const rings = us.map(ring);
  rings.forEach((r, i) => r.forEach(([x, y, z, v]) => { pos.push(x, y, z); uv.push(us[i], v); }));
  for (let i = 0; i < rings.length - 1; i += 1) {
    for (let k = 0; k < K; k += 1) {
      const a = i * (K + 1) + k; const b = a + K + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  // close an end with a fan to the middle of its ring
  const fan = (ri, flip) => {
    const r = rings[ri];
    const c = r.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((s) => s / r.length);
    const ci = pos.length / 3;
    pos.push(...c); uv.push(us[ri], 0.98);
    const base = ri * (K + 1);
    for (let k = 0; k < K; k += 1) flip ? idx.push(ci, base + k + 1, base + k) : idx.push(ci, base + k, base + k + 1);
  };
  const sides = idx.length;
  if (capStart) fan(0, false);
  if (capEnd) fan(rings.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(0, sides, 0);
  if (idx.length > sides) g.addGroup(sides, idx.length - sides, 1);
  g.computeVertexNormals();
  return g;
};

/* the livery: painted once per car on a canvas, mapped by (length, around) */
const livery = (len, nose, acc) => {
  const cw = 1024; const ch = 512;
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const x = c.getContext('2d');
  const px = cw / len;
  const f = nose ? NOSE / len : 0;
  const inNose = (col) => col / cw < f;
  for (let r = 0; r < ch; r += 1) {
    const y = yOfV(r / ch);
    let col = '#fbfaff';
    if (y < 0.15) col = '#d6cfee';
    else if (y < 0.2) col = '#fbfaff';
    else if (y < 0.29) col = '#6630ff';
    else if (y < 0.315) col = '#fbfaff';
    else if (y < 0.34) col = ACC[acc] || ACC.violet;
    else if (y > 0.93) col = '#e7e2f6';
    x.fillStyle = col; x.fillRect(0, r, cw, 1);
    // ink pencil lines along the stripe and the skirt
    if (Math.abs(y - 0.15) < 0.004 || Math.abs(y - 0.2) < 0.004 || Math.abs(y - 0.29) < 0.004) { x.fillStyle = 'rgba(18,0,66,0.55)'; x.fillRect(0, r, cw, 1); }
    // window band with pillars, kept off the nose and the doors
    if (y > 0.5 && y < 0.66) {
      const step = 0.62 * px; const win = 0.44 * px;
      const start = nose ? f * cw + 0.95 * px : 0.95 * px;
      const end = cw - 0.95 * px;
      x.fillStyle = '#271a5e';
      for (let s = start; s + win <= end; s += step) x.fillRect(s, r, win, 1);
    }
    // doors near each end
    if (y > 0.18 && y < 0.72) {
      const doors = nose ? [f * cw + 0.2 * px, cw - 0.75 * px] : [0.2 * px, cw - 0.75 * px];
      doors.forEach((d) => {
        x.fillStyle = '#ece8f8'; x.fillRect(d, r, 0.52 * px, 1);
        x.fillStyle = 'rgba(18,0,66,0.7)'; x.fillRect(d, r, 2, 1); x.fillRect(d + 0.52 * px - 2, r, 2, 1);
        if (y > 0.5 && y < 0.64) { x.fillStyle = '#271a5e'; x.fillRect(d + 0.12 * px, r, 0.28 * px, 1); }
      });
      if (Math.abs(y - 0.18) < 0.004 || Math.abs(y - 0.72) < 0.004) doors.forEach((d) => { x.fillStyle = 'rgba(18,0,66,0.7)'; x.fillRect(d, r, 0.52 * px, 1); });
    }
    if (nose) {
      // the cab: a wrap-around windscreen on the upper nose, and a side window
      const a = f * 0.3 * cw; const b = f * 0.62 * cw;
      if (y > 0.66) { x.fillStyle = '#1d1450'; x.fillRect(a, r, b - a, 1); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(a + (b - a) * 0.15, r, (b - a) * 0.12, 1); }
      if (y > 0.52 && y < 0.66) { x.fillStyle = '#271a5e'; x.fillRect(b + 0.1 * px, r, 0.45 * px, 1); }
      // headlights near the tip
      if (y > 0.34 && y < 0.42) { x.fillStyle = '#fff6c9'; x.fillRect(f * 0.06 * cw, r, f * 0.12 * cw, 1); x.fillStyle = 'rgba(18,0,66,0.6)'; x.fillRect(f * 0.06 * cw, r, 1, 1); x.fillRect(f * 0.18 * cw, r, 1, 1); }
    }
  }
  if (!nose) { x.fillStyle = 'rgba(18,0,66,0.6)'; x.fillRect(0, 0, 2, ch); x.fillRect(cw - 2, 0, 2, ch); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  t.flipY = false;
  t.anisotropy = 4;
  return t;
};

export function createMetro(canvas, { builds }) {
  const N = builds.length;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const DIR = new THREE.Vector3(0.62, 0.72, 1).normalize();

  scene.add(new THREE.AmbientLight(0xffffff, 2.0));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 12, bottom: -12, near: 1, far: 60 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const lineMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.85 });
  const hullMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  hullMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.022;');
  };
  const endMat = new THREE.MeshLambertMaterial({ color: 0xe9e4f7, side: THREE.DoubleSide });
  const mats = new Map();
  const mat = (c) => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c })); return mats.get(c); };

  const box = (parent, w, h, d, x, y, z, color = FACE, { edges = true, shadow = true, material } = {}) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, material || mat(color));
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineMat));
    parent.add(m);
    return m;
  };
  const cyl = (parent, r, len, x, y, z, color) => {
    const g = new THREE.CylinderGeometry(r, r, len, 20);
    const m = new THREE.Mesh(g, mat(color));
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), lineMat));
    parent.add(m);
    return m;
  };
  // a painted surface plus its ink hull
  const skin = (parent, geo, map) => {
    const m = new THREE.Mesh(geo, [new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }), endMat]);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    parent.add(new THREE.Mesh(geo, hullMat));
    return m;
  };

  /* ---------- the train's layout ---------- */
  const lens = builds.map((_, i) => (i === 0 ? L_NOSE : L_MID)).concat(L_NOSE);
  const total = lens.reduce((s, l) => s + l, 0) + GAP * (lens.length - 1);
  const xs = [];
  lens.reduce((x, l) => { xs.push(x + l / 2); return x + l + GAP; }, -total / 2);

  /* ---------- the station ---------- */
  const span = total + 8;
  box(scene, span, 0.3, 8, 0, -0.15, -0.9, FACE_2, { shadow: false });
  box(scene, span - 1.5, 0.14, 2.3, 0, 0.07, 0, 0xdcd5ee, { shadow: false });
  for (let x = -span / 2 + 1.2; x < span / 2 - 1; x += 0.6) box(scene, 0.18, 0.06, 1.6, x, 0.17, 0, 0xcfc6e8, { shadow: false, edges: false });
  [-0.46, 0.46].forEach((z) => box(scene, span - 1.6, 0.09, 0.09, 0, 0.245, z, 0xbdb3dc, { shadow: false }));
  box(scene, span - 1, 0.95, 2.4, 0, 0.475, -2.15, FACE);
  box(scene, span - 1, 0.02, 0.14, 0, 0.96, -1.06, 0x62f740, { edges: false, shadow: false });
  for (let x = -span / 2 + 2; x < span / 2 - 1; x += 6.4) box(scene, 0.16, 3.0, 0.16, x, 2.45, -2.95, FACE);
  box(scene, span - 1, 0.14, 2.2, 0, 4.0, -2.6, FACE);
  box(scene, span - 1, 2.4, 0.14, 0, 2.15, -3.3, FACE_2, { shadow: false });

  /* ---------- one car ---------- */
  const numberTex = (n) => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 64);
    x.strokeStyle = '#120042'; x.lineWidth = 4; x.strokeRect(2, 2, 124, 60);
    x.fillStyle = '#120042'; x.font = '700 40px "Bricolage Grotesque Variable", Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 35);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const makeCar = (len, nose, acc, n, pantograph) => {
    const g = new THREE.Group();
    const map = livery(len, nose, acc);
    // lower body: everything but the roof cap, open on top
    const lower = loft(len, nose, M / 2 + CAP, M + M / 2 - CAP, { capStart: true, capEnd: true });
    skin(g, lower, map);
    // the roof cap, in its own group so it can lift
    const roof = new THREE.Group();
    skin(roof, loft(len, nose, M / 2 - CAP, M / 2 + CAP, { capStart: true, capEnd: true }), map);
    if (pantograph) {
      const px = nose ? len / 2 - 1.1 : 0.9;
      box(roof, 0.7, 0.08, 0.5, px, YB + H + 0.04, 0, FACE_2);
      const pts = [[-0.3, 0], [0, 0.5], [0.3, 0], [0, 0.5], [0.05, 0.5]].map(([a, b]) => new THREE.Vector3(px + a, YB + H + 0.1 + b, 0));
      const arm = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      roof.add(arm);
      box(roof, 0.12, 0.03, 0.9, px, YB + H + 0.62, 0, INK, { edges: false });
    }
    g.add(roof);
    // inside: a floor and two rows of seats, 2 + 2 across the aisle
    const seat = new THREE.MeshLambertMaterial({ color: FACE_2 });
    box(g, len - (nose ? NOSE : 0.3), 0.05, W - 0.2, nose ? NOSE / 2 : 0, YB + 0.18, 0, FACE_2, { edges: false });
    const from = -len / 2 + (nose ? NOSE + 0.2 : 0.8); const to = len / 2 - 0.8;
    for (let sx = from; sx <= to; sx += 0.42) {
      [-0.42, -0.18, 0.18, 0.42].forEach((z) => box(g, 0.28, 0.34, 0.2, sx, YB + 0.38, z, 0, { material: seat }));
    }
    // underneath: two bogies with their wheels, and the number plate
    const bx = len / 2 - 0.85;
    [-bx + (nose ? 0.9 : 0), bx].forEach((b) => {
      box(g, 1.2, 0.16, 1.0, b, 0.5, 0, 0x8f84b5);
      [-0.38, 0.38].forEach((o) => [-0.48, 0.48].forEach((z) => cyl(g, 0.19, 0.08, b + o, 0.48, z, 0x5d5287)));
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: numberTex(n) }));
    plate.position.set(len / 2 - 1.15, YB + 0.95, W / 2 + 0.012);
    g.add(plate);
    return { g, roof, seat, map };
  };

  const cars = builds.map((b, i) => {
    const car = makeCar(lens[i], i === 0, b.acc, b.n, i === 2 || i === 5);
    car.g.position.x = xs[i];
    if (i > 0) box(car.g, GAP + 0.12, 1.2, 1.1, -lens[i] / 2 - GAP / 2, YB + 0.7, 0, 0x3d3170); // gangway bellows
    car.g.visible = false;
    scene.add(car.g);
    return { ...car, acc: new THREE.Color(SEAT[b.acc] || SEAT.violet) };
  });

  // the ghost: a dashed tail car, nose pointing away, nobody's build yet
  const ghost = new THREE.Group();
  ghost.position.x = xs[N];
  ghost.scale.x = -1;
  const dash = new THREE.LineDashedMaterial({ color: 0x6630ff, dashSize: 0.12, gapSize: 0.09, transparent: true, opacity: 0 });
  const veil = new THREE.MeshBasicMaterial({ color: 0x6630ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  ghost.add(new THREE.Mesh(loft(L_NOSE, true, 0, M, { capStart: true, capEnd: true }), veil));
  const ringLine = (u) => {
    const { w, h, yb } = sectionAt(u, L_NOSE, true);
    const pts = [];
    for (let j = 0; j <= M; j += 1) {
      const th = -Math.PI / 2 + (2 * Math.PI * j) / M;
      pts.push(new THREE.Vector3(-L_NOSE / 2 + u * L_NOSE, yb + h / 2 + (h / 2) * sgnPow(Math.sin(th)), (w / 2) * sgnPow(Math.cos(th))));
    }
    return pts;
  };
  [0.02, 0.12, 0.25, 0.43, 0.7, 1].forEach((u) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringLine(u)), dash); l.computeLineDistances(); ghost.add(l); });
  [M / 2, M / 4, M / 2 - 6, M / 4 + 6].forEach((j) => {
    const pts = [];
    for (let i = 0; i <= 40; i += 1) pts.push(ringLine(i / 40)[j]);
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), dash); l.computeLineDistances(); ghost.add(l);
  });
  scene.add(ghost);

  /* ---------- camera ---------- */
  const anchors = [{ x: 0, h: 30 }, ...builds.map((_, i) => ({ x: xs[i], h: 9.5 })), { x: xs[N] - L_MID, h: 15 }];
  const want = { x: 0, h: 30 };
  const cam = { x: 0, h: 30 };
  let frame = { fx: 0.64, fy: 0.5 };
  let size = { w: 1, h: 1 };
  let p = 0;
  let dirty = true;
  const target = new THREE.Vector3();

  const place = () => {
    const ww = cam.h * (size.w / size.h);
    camera.left = -ww * frame.fx; camera.right = ww * (1 - frame.fx);
    camera.top = cam.h * frame.fy; camera.bottom = -cam.h * (1 - frame.fy);
    camera.updateProjectionMatrix();
    target.set(cam.x, 1.2, -0.4);
    camera.position.copy(target).addScaledVector(DIR, 60);
    camera.lookAt(target);
  };

  const pose = () => {
    const k = Math.min(anchors.length - 2, Math.max(0, Math.floor(p)));
    const f = smooth(0.7, 1.15, p - k);
    const A = anchors[k]; const B = anchors[Math.min(anchors.length - 1, k + 1)];
    want.x = A.x + (B.x - A.x) * f;
    want.h = A.h + (B.h - A.h) * f;

    cars.forEach((c, i) => {
      const k1 = i + 1;
      const drop = easeOut(clamp01((p - k1 + 0.3) / 0.4));
      c.g.visible = drop > 0;
      c.g.position.y = (1 - drop) * 7;
      const u = p - k1;
      const lift = smooth(0.15, 0.4, u) * (1 - smooth(0.65, 0.85, u));
      c.roof.position.y = lift * 1.8;
      c.seat.color.setHex(FACE_2).lerp(c.acc, smooth(0.1, 0.35, u));
    });
    const gIn = smooth(N + 0.8, N + 1.2, p);
    dash.opacity = gIn;
    veil.opacity = gIn * 0.07;
    ghost.position.y = (1 - gIn) * 1.2;
    dirty = true;
  };

  const tick = () => {
    const dx = want.x - cam.x; const dh = want.h - cam.h;
    if (Math.abs(dx) > 0.001 || Math.abs(dh) > 0.001) { cam.x += dx * 0.1; cam.h += dh * 0.1; dirty = true; }
    if (!dirty) return;
    place();
    renderer.render(scene, camera);
    dirty = false;
  };

  let raf = 0;
  let running = false;
  const loop = () => { tick(); raf = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; loop(); }
    if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(canvas);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    size = { w: Math.max(1, r.width), h: Math.max(1, r.height) };
    frame = size.w < 900 ? { fx: 0.5, fy: 0.34 } : { fx: 0.64, fy: 0.5 };
    renderer.setSize(size.w, size.h, false);
    dirty = true;
  };
  resize();
  pose();
  cam.x = want.x; cam.h = want.h;
  tick();

  return {
    set(v) { p = v; pose(); },
    jump() { cam.x = want.x; cam.h = want.h; dirty = true; tick(); },
    resize,
    dispose() {
      io.disconnect(); cancelAnimationFrame(raf);
      scene.traverse((o) => {
        o.geometry?.dispose();
        [].concat(o.material || []).forEach((m) => { m.map?.dispose(); if (m !== hullMat) m.dispose(); });
      });
      hullMat.dispose();
      renderer.dispose();
    },
  };
}
