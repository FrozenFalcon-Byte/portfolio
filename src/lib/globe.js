/* The pixel globe (after andreas.vision's map section): Natural Earth land
   rasterised once to an equirectangular tone map, then every frame each
   screen cell is inverse-projected (orthographic) to a lat/lon and takes
   that tone. White land, blue ocean, a dithered shelf near the coasts. */
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import { fills, fitCanvas, fbm } from './pixels';

const MW = 720, MH = 360; // 0.5 degree tone map
const D2R = Math.PI / 180;

function buildToneMap() {
  const c = document.createElement('canvas');
  c.width = MW; c.height = MH;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, MW, MH);
  x.fillStyle = '#fff';
  const geo = feature(land110, land110.objects.land);
  const P = (lon, lat) => [((lon + 180) / 360) * MW, ((90 - lat) / 180) * MH];
  for (const f of geo.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      x.beginPath();
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => {
          const [px, py] = P(lon, lat);
          // break rings that jump across the antimeridian
          if (i && Math.abs(lon - ring[i - 1][0]) > 180) x.moveTo(px, py); else if (i) x.lineTo(px, py); else x.moveTo(px, py);
        });
        x.closePath();
      }
      x.fill('evenodd');
    }
  }
  const data = x.getImageData(0, 0, MW, MH).data;
  const land = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) land[i] = data[i * 4] > 127 ? 1 : 0;

  // distance (in map cells) from each ocean cell to land, capped
  const dist = new Uint8Array(MW * MH).fill(255);
  let q = [];
  for (let i = 0; i < MW * MH; i++) if (land[i]) { dist[i] = 0; q.push(i); }
  for (let d = 1; d <= 12 && q.length; d++) {
    const nq = [];
    for (const i of q) {
      const xx = i % MW, yy = (i / MW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = (xx + dx + MW) % MW, ny = yy + dy;
        if (ny < 0 || ny >= MH) continue;
        const j = ny * MW + nx;
        if (dist[j] > d) { dist[j] = d; nq.push(j); }
      }
    }
    q = nq;
  }
  // tone: 0 land, 1 white/light checker, 2 light, 3 light/blue checker, 4 ocean
  const tone = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) {
    if (land[i]) { tone[i] = 0; continue; }
    const xx = i % MW, yy = (i / MW) | 0;
    const n = fbm(xx * 0.045, yy * 0.045, 17); // open-ocean shallows, like the reference
    const d = dist[i] - (n - 0.5) * 9;
    tone[i] = d <= 1.2 ? 1 : d <= 3 ? 2 : d <= 6 ? 3 : 4;
  }
  return tone;
}

let TONES = null;
const toneAt = (lat, lon) => {
  let u = ((lon + 180) / 360) % 1; if (u < 0) u += 1;
  const v = (90 - lat) / 180;
  return TONES[Math.min(MH - 1, Math.max(0, (v * MH) | 0)) * MW + ((u * MW) | 0)];
};

/* view(): { lat, lon, R, cx, cy, cell, bg } where bg is the colour around
   the globe. Returns project(lat, lon) for placing markers. */
export function createGlobe(canvas) {
  if (!TONES) TONES = buildToneMap();
  const ctx = canvas.getContext('2d');
  let size = fitCanvas(canvas);
  let F = fills(ctx, size.dpr);
  const refit = () => { size = fitCanvas(canvas); F = fills(ctx, size.dpr); };
  const ro = new ResizeObserver(refit);
  window.addEventListener('themechange', refit);
  ro.observe(canvas);

  function draw(v) {
    const { dpr, w, h } = size;
    const { lat: la0, lon: lo0, R, cx, cy, cell, bg } = v;
    const sl = Math.sin(la0 * D2R), cl = Math.cos(la0 * D2R);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx * dpr, cy * dpr, R * dpr, 0, Math.PI * 2); ctx.clip();
    const x0 = Math.max(0, Math.floor((cx - R) / cell)), x1 = Math.min(Math.ceil(w / cell), Math.ceil((cx + R) / cell));
    const y0 = Math.max(0, Math.floor((cy - R) / cell)), y1 = Math.min(Math.ceil(h / cell), Math.ceil((cy + R) / cell));
    const cp = cell * dpr;
    // batch by tone: five fills per frame instead of one per cell
    const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = ((i + 0.5) * cell - cx) / R, dy = (cy - (j + 0.5) * cell) / R;
        const rho = Math.hypot(dx, dy);
        let k = 4;
        if (rho < 1) {
          const c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
          const lat = rho ? Math.asin(cc * sl + (dy * sc * cl) / rho) / D2R : la0;
          const lon = lo0 + Math.atan2(dx * sc, rho * cc * cl - dy * sc * sl) / D2R;
          k = toneAt(lat, lon);
        }
        paths[k].rect(Math.round(i * cp), Math.round(j * cp), Math.ceil(cp), Math.ceil(cp));
      }
    }
    paths.forEach((pa, k) => { ctx.fillStyle = F[k]; ctx.fill(pa); });
    ctx.restore();
  }

  const project = (v, lat, lon) => {
    const sl = Math.sin(v.lat * D2R), cl = Math.cos(v.lat * D2R);
    const p = lat * D2R, l = (lon - v.lon) * D2R;
    const cosc = sl * Math.sin(p) + cl * Math.cos(p) * Math.cos(l);
    return { x: v.cx + v.R * Math.cos(p) * Math.sin(l), y: v.cy - v.R * (cl * Math.sin(p) - sl * Math.cos(p) * Math.cos(l)), front: cosc > 0 };
  };

  return { draw, project, destroy: () => { ro.disconnect(); window.removeEventListener('themechange', refit); } };
}
