import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DEFS, ITEMS, CATEGORIES, IKEA_COUNT, buildItem, ikeaUrl } from './catalog.js';
import { WALL_T, rng } from './builders.js';
import { PRESETS, FLOORS, WALL_COLORS } from './presets.js';
import { ICONS } from './icons.js';

/* ================================================================== */
/* State                                                               */
/* ================================================================== */
const S = {
  room: { w: 500, d: 420, h: 250, floor: 'oak', wall: '#f4f2ee' },
  items: [],
  sel: null,
  view: '3d',
  wallMode: 'auto', // auto | all | low
  snap: true,
};
let uid = 1;
const objs = new Map(); // id -> { root, def, y, t, v, outline }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isSmall = () => matchMedia('(max-width: 760px)').matches;
const fmtM = cm => (cm / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;

/* ================================================================== */
/* Renderer / scene  (world units: centimetres)                        */
/* ================================================================== */
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8e4dd');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

const hemi = new THREE.HemisphereLight('#ffffff', '#cbbfae', 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3e2', 2.1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 1.2;
scene.add(sun, sun.target);

const persp = new THREE.PerspectiveCamera(42, 1, 5, 20000);
const ortho = new THREE.OrthographicCamera(-100, 100, 100, -100, 1, 5000);
let cam = persp;

const roomG = new THREE.Group(); scene.add(roomG);
const itemsG = new THREE.Group(); scene.add(itemsG);

/* --------- pointer handling must be registered before OrbitControls --------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let drag = null, down = null; const activePointers = new Set();
canvas.addEventListener('pointerdown', onPointerDown, { capture: true });
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointercancel', onPointerUp);

const controls = new OrbitControls(persp, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.maxPolarAngle = rad(86); controls.minDistance = 80; controls.maxDistance = 4000;
controls.screenSpacePanning = true;

/* ================================================================== */
/* Floor textures                                                      */
/* ================================================================== */
const floorTexCache = {};
function floorTexture(id) {
  if (floorTexCache[id]) return floorTexCache[id];
  const size = 1024; // texture covers 200 x 200 cm
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const f = FLOORS.find(x => x.id === id) || FLOORS[0];
  const r = rng(id.length * 977 + 13);
  const base = new THREE.Color(f.base);
  const col = (k) => { const cc = base.clone().offsetHSL((r() - 0.5) * 0.01, (r() - 0.5) * 0.05, (r() - 0.5) * k); return '#' + cc.getHexString(); };
  if (['oak', 'ash', 'greyoak', 'walnut'].includes(id)) {
    const rowH = size / 10; // 20 cm boards
    for (let row = 0; row < 10; row++) {
      const start = -r() * size; let x = start;
      while (x < start + size) {
        const len = Math.min(size * (0.4 + r() * 0.5), start + size - x);
        const fill = col(0.07);
        const grains = Array.from({ length: 14 }, (_, i) => ({ y: row * rowH + r() * rowH, a: 0.04 + r() * 0.06, lw: 0.6 + r() * 1.6, i }));
        for (const ox of [0, size]) { // draw twice for seamless wrap
          const px = x + ox;
          g.fillStyle = fill; g.fillRect(px, row * rowH, len, rowH);
          for (const gr of grains) {
            g.strokeStyle = `rgba(60,40,20,${gr.a})`; g.lineWidth = gr.lw;
            g.beginPath(); for (let xx = 0; xx <= len; xx += 16) g.lineTo(px + xx, gr.y + Math.sin(xx / 60 + gr.i) * 2.2); g.stroke();
          }
          g.fillStyle = 'rgba(40,28,18,0.45)'; g.fillRect(px, row * rowH, 2, rowH);
        }
        x += len;
      }
      g.fillStyle = 'rgba(40,28,18,0.35)'; g.fillRect(0, row * rowH, size, 2);
    }
  } else if (id.startsWith('tiles')) {
    const n = 4; const s = size / n; // 50 cm tiles
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = col(0.025); g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = id === 'tiles' ? 'rgba(120,115,108,0.55)' : 'rgba(25,25,25,0.6)'; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, size); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(size, i * s); g.stroke(); }
  } else {
    g.fillStyle = f.base; g.fillRect(0, 0, size, size);
    const img = g.getImageData(0, 0, size, size); const amt = id === 'carpet' ? 26 : 14;
    for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * amt; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    g.putImageData(img, 0, 0);
    if (id === 'concrete') for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,90,90,${r() * 0.05})`; g.beginPath(); g.arc(r() * size, r() * size, 20 + r() * 120, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return floorTexCache[id] = t;
}

/* ================================================================== */
/* Room geometry                                                       */
/* ================================================================== */
let walls = [];
const wallMat = new THREE.MeshStandardMaterial({ color: S.room.wall, roughness: 0.92 });
const capMat = new THREE.MeshStandardMaterial({ color: '#45484b', roughness: 0.8 });
const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
const baseMat = new THREE.MeshStandardMaterial({ color: '#d4cfc6', roughness: 1 });

function sides() {
  const { w, d } = S.room;
  return [
    { side: 'N', L: w + 2 * WALL_T, px: 0, pz: -d / 2, rotY: 0, ax: [1, 0], n: [0, 1] },
    { side: 'S', L: w + 2 * WALL_T, px: 0, pz: d / 2, rotY: Math.PI, ax: [-1, 0], n: [0, -1] },
    { side: 'W', L: d, px: -w / 2, pz: 0, rotY: Math.PI / 2, ax: [0, -1], n: [1, 0] },
    { side: 'E', L: d, px: w / 2, pz: 0, rotY: -Math.PI / 2, ax: [0, 1], n: [-1, 0] },
  ];
}

function disposeGroup(g) {
  g.traverse(o => { if (o.isMesh && o.geometry && o.userData.own) o.geometry.dispose(); });
  g.clear();
}

function buildRoom() {
  disposeGroup(roomG);
  const { w, d } = S.room;
  floorMat.map = floorTexture(S.room.floor);
  floorMat.map.repeat.set(w / 200, d / 200);
  floorMat.roughness = S.room.floor.startsWith('tiles') ? 0.35 : S.room.floor === 'carpet' ? 1 : 0.62;
  floorMat.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.own = true; floor.userData.floor = true;
  roomG.add(floor);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * WALL_T, 24, d + 2 * WALL_T), baseMat);
  base.position.y = -12.2; base.userData.own = true; base.receiveShadow = true; roomG.add(base);
  wallMat.color.set(S.room.wall);
  buildWalls();
  // lighting fit
  const m = Math.max(w, d);
  sun.position.set(w * 0.35 + 150, 700, d * 0.55 + 250);
  sun.target.position.set(0, 0, 0);
  const sc = sun.shadow.camera; sc.left = -m * 0.85; sc.right = m * 0.85; sc.top = m * 0.85; sc.bottom = -m * 0.85; sc.near = 50; sc.far = 2000; sc.updateProjectionMatrix();
  updateOrtho();
  updateRoomLabel();
}

function buildWalls() {
  for (const wl of walls) { roomG.remove(wl.g); disposeGroup(wl.g); }
  walls = [];
  const H = S.room.h, T = WALL_T;
  for (const s of sides()) {
    const holes = [];
    for (const it of S.items) {
      const def = DEFS[it.t]; if (!def || def.mount !== 'opening' || it.side !== s.side) continue;
      const u = (it.x - s.px) * s.ax[0] + (it.z - s.pz) * s.ax[1];
      const y0 = clamp(it.elev ?? def.elev ?? 0, 0, H - 5);
      holes.push({ u0: u - def.w / 2, u1: u + def.w / 2, y0, y1: Math.min(H - 2, y0 + def.h) });
    }
    holes.sort((a, b) => a.u0 - b.u0);
    const parts = []; let cur = -s.L / 2;
    const box = (u0, u1, y0, y1) => { if (u1 - u0 < 0.1 || y1 - y0 < 0.1) return; const g = new THREE.BoxGeometry(u1 - u0, y1 - y0, T); g.translate((u0 + u1) / 2, (y0 + y1) / 2, -T / 2); parts.push(g); };
    for (const h of holes) {
      const u0 = Math.max(h.u0, cur), u1 = Math.min(h.u1, s.L / 2);
      if (u1 <= u0) continue;
      box(cur, u0, 0, H); box(u0, u1, h.y1, H); box(u0, u1, 0, h.y0);
      cur = u1;
    }
    box(cur, s.L / 2, 0, H);
    const g = new THREE.Group(); g.position.set(s.px, 0, s.pz); g.rotation.y = s.rotY;
    const full = new THREE.Mesh(mergeGeometries(parts), wallMat); full.castShadow = true; full.receiveShadow = true; full.userData.own = true;
    const capG = new THREE.BoxGeometry(s.L, 0.6, T); capG.translate(0, H + 0.3, -T / 2);
    const cap = new THREE.Mesh(capG, capMat); cap.userData.own = true; full.add(cap);
    const stubParts = [];
    { let c2 = -s.L / 2; for (const h of holes) { if (h.y0 < 1) { const u0 = Math.max(h.u0, c2); if (u0 > c2) { const bg = new THREE.BoxGeometry(u0 - c2, 10, T); bg.translate((c2 + u0) / 2, 5, -T / 2); stubParts.push(bg); } c2 = Math.max(c2, h.u1); } } if (s.L / 2 > c2) { const bg = new THREE.BoxGeometry(s.L / 2 - c2, 10, T); bg.translate((c2 + s.L / 2) / 2, 5, -T / 2); stubParts.push(bg); } }
    const stub = new THREE.Mesh(mergeGeometries(stubParts), wallMat); stub.userData.own = true; stub.receiveShadow = true;
    const scapG = new THREE.BoxGeometry(s.L, 0.6, T); scapG.translate(0, 10.3, -T / 2);
    const scap = new THREE.Mesh(scapG, capMat); scap.userData.own = true; stub.add(scap);
    g.add(full, stub);
    roomG.add(g);
    walls.push({ ...s, g, full, stub, hidden: false });
  }
  updateWallVisibility();
}

function updateWallVisibility() {
  for (const wl of walls) {
    let hide;
    if (S.view === '2d' || S.wallMode === 'all') hide = false;
    else if (S.wallMode === 'low') hide = true;
    else hide = (cam.position.x - wl.px) * wl.n[0] + (cam.position.z - wl.pz) * wl.n[1] < 0;
    wl.hidden = hide; wl.full.visible = !hide; wl.stub.visible = hide;
  }
  for (const it of S.items) {
    const o = objs.get(it.id); if (!o) continue;
    if (o.def.mount === 'wall' || o.def.mount === 'opening') {
      const wl = walls.find(w => w.side === it.side);
      o.root.visible = !(wl && wl.hidden);
    }
  }
}

/* ================================================================== */
/* Item placement & collision                                          */
/* ================================================================== */
function halfExt(def, rot) {
  const c = Math.abs(Math.cos(rad(rot))), s = Math.abs(Math.sin(rad(rot)));
  return [c * def.w / 2 + s * def.d / 2, s * def.w / 2 + c * def.d / 2];
}
function nearestSide(x, z) {
  const { w, d } = S.room;
  const ds = { N: z + d / 2, S: d / 2 - z, W: x + w / 2, E: w / 2 - x };
  return Object.entries(ds).sort((a, b) => a[1] - b[1])[0][0];
}
const SIDE_ROT = { N: 0, S: 180, W: 90, E: 270 };
function setOnWall(it, side, u, inward) {
  const { w, d } = S.room;
  if (side === 'N') { it.x = u; it.z = -d / 2 + inward; }
  if (side === 'S') { it.x = u; it.z = d / 2 - inward; }
  if (side === 'W') { it.z = u; it.x = -w / 2 + inward; }
  if (side === 'E') { it.z = u; it.x = w / 2 - inward; }
  it.rot = SIDE_ROT[side];
}
const snapV = v => S.snap ? Math.round(v / 5) * 5 : Math.round(v * 2) / 2;

function placeItem(it) {
  const def = DEFS[it.t]; const { w: W, d: D, h: H } = S.room;
  if (def.mount === 'wall' || def.mount === 'opening') {
    const side = nearestSide(it.x, it.z); it.side = side;
    const half = (side === 'N' || side === 'S' ? W : D) / 2;
    let u = side === 'N' || side === 'S' ? it.x : it.z;
    u = clamp(snapV(u), -half + def.w / 2, half - def.w / 2);
    setOnWall(it, side, u, def.mount === 'opening' ? -WALL_T / 2 : def.d / 2);
    it.elev = clamp(Math.round(it.elev ?? def.elev ?? 0), 0, Math.max(0, H - def.h - (def.mount === 'opening' ? 2 : 0)));
    return it.elev;
  }
  delete it.side;
  it.rot = ((it.rot % 360) + 360) % 360;
  const [hx, hz] = halfExt(def, it.rot);
  let x = snapV(it.x), z = snapV(it.z);
  x = hx * 2 > W ? 0 : clamp(x, -W / 2 + hx, W / 2 - hx);
  z = hz * 2 > D ? 0 : clamp(z, -D / 2 + hz, D / 2 - hz);
  const SN = 8; // magnetic wall snap
  if (x - hx < -W / 2 + SN) x = -W / 2 + hx; if (x + hx > W / 2 - SN) x = W / 2 - hx;
  if (z - hz < -D / 2 + SN) z = -D / 2 + hz; if (z + hz > D / 2 - SN) z = D / 2 - hz;
  it.x = Math.round(x * 2) / 2; it.z = Math.round(z * 2) / 2;
  if (def.mount === 'ceiling') return H - def.h;
  if (def.onTop) return supportHeight(it);
  return 0;
}

function supportHeight(it) {
  let best = 0;
  for (const o of S.items) {
    if (o.id === it.id) continue; const od = DEFS[o.t];
    if (od.onTop || od.ground || od.mount === 'ceiling' || od.mount === 'opening') continue;
    if (od.mount === 'wall' && od.d < 20) continue;
    const r = rects(o)[0];
    if (pointInRect(it.x, it.z, r)) { const oo = objs.get(o.id); const top = (oo ? oo.y : 0) + od.h; if (top > best && top < 200) best = top; }
  }
  return best;
}

function rects(it) {
  const def = DEFS[it.t]; const a = rad(it.rot);
  const loc = [];
  if (def.mount === 'opening') {
    if (def.swing) { const lw = def.w - 14; loc.push({ cx: -0, cz: WALL_T / 2 + lw / 2, hw: lw / 2, hd: lw / 2, y0: 0, y1: def.h }); }
    else loc.push({ cx: 0, cz: WALL_T / 2, hw: def.w / 2, hd: 3, y0: it.elev ?? def.elev, y1: (it.elev ?? def.elev) + def.h });
  } else if (def.hit) loc.push({ cx: def.hit.x || 0, cz: def.hit.z || 0, hw: def.hit.w / 2, hd: def.hit.d / 2 });
  else loc.push({ cx: 0, cz: 0, hw: def.w / 2, hd: def.d / 2 });
  const cs = Math.cos(a), sn = Math.sin(a);
  return loc.map(l => ({ x: it.x + l.cx * cs + l.cz * sn, z: it.z - l.cx * sn + l.cz * cs, hw: l.hw, hd: l.hd, a, y0: l.y0, y1: l.y1 }));
}
function pointInRect(px, pz, r) {
  const dx = px - r.x, dz = pz - r.z; const cs = Math.cos(r.a), sn = Math.sin(r.a);
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  return Math.abs(lx) <= r.hw && Math.abs(lz) <= r.hd;
}
function rectOverlap(A, B) {
  const axes = [[Math.cos(A.a), -Math.sin(A.a)], [Math.sin(A.a), Math.cos(A.a)], [Math.cos(B.a), -Math.sin(B.a)], [Math.sin(B.a), Math.cos(B.a)]];
  const corners = r => { const ux = [Math.cos(r.a), -Math.sin(r.a)], uz = [Math.sin(r.a), Math.cos(r.a)]; const out = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push([r.x + ux[0] * r.hw * sx + uz[0] * r.hd * sz, r.z + ux[1] * r.hw * sx + uz[1] * r.hd * sz]); return out; };
  const ca = corners(A), cb = corners(B);
  for (const ax of axes) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const c of ca) { const p = c[0] * ax[0] + c[1] * ax[1]; a0 = Math.min(a0, p); a1 = Math.max(a1, p); }
    for (const c of cb) { const p = c[0] * ax[0] + c[1] * ax[1]; b0 = Math.min(b0, p); b1 = Math.max(b1, p); }
    if (a1 - 0.8 <= b0 || b1 - 0.8 <= a0) return false;
  }
  return true;
}
function yRange(it, r) {
  const def = DEFS[it.t]; const o = objs.get(it.id); const y = o ? o.y : 0;
  if (r && r.y0 !== undefined) return [r.y0, r.y1];
  return [y, y + def.h];
}
function collides(a, b) {
  const da = DEFS[a.t], db = DEFS[b.t];
  if (da.ground || db.ground) return false;
  if (da.mount === 'opening' && db.mount === 'opening') return false;
  if ((da.tuck && db.isTable) || (db.tuck && da.isTable)) return false; // chairs may slide under tables
  for (const ra of rects(a)) for (const rb of rects(b)) {
    const [a0, a1] = yRange(a, ra), [b0, b1] = yRange(b, rb);
    if (Math.min(a1, b1) - Math.max(a0, b0) <= 1) continue;
    if (rectOverlap(ra, rb)) return true;
  }
  return false;
}
let collisions = new Map();
function updateCollisions() {
  collisions = new Map();
  const list = S.items;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    if (collides(list[i], list[j])) {
      if (!collisions.has(list[i].id)) collisions.set(list[i].id, []); if (!collisions.has(list[j].id)) collisions.set(list[j].id, []);
      collisions.get(list[i].id).push(list[j].id); collisions.get(list[j].id).push(list[i].id);
    }
  }
  for (const [id, o] of objs) if (o.outline) o.outline.material = collisions.has(id) ? outlineBad : outlineOk;
}

/* ================================================================== */
/* Item objects                                                        */
/* ================================================================== */
const outlineOk = new THREE.LineBasicMaterial({ color: '#2f6b5a', depthTest: false, transparent: true, opacity: 0.95 });
const outlineBad = new THREE.LineBasicMaterial({ color: '#d0452f', depthTest: false, transparent: true, opacity: 0.95 });
const outlineGeoCache = new Map();
function outlineFor(def) {
  const k = def.id; if (!outlineGeoCache.has(k)) { const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(def.w + 2, def.h + 2, def.d + 2)); g.translate(0, def.h / 2, 0); outlineGeoCache.set(k, g); }
  return outlineGeoCache.get(k);
}
function createObj(it) {
  const def = DEFS[it.t];
  const root = new THREE.Group(); root.userData.itemId = it.id;
  const inner = buildItem(def, it.v || 0);
  inner.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o.userData.noShadow) o.castShadow = false; } });
  root.add(inner);
  itemsG.add(root);
  const o = { root, def, y: 0, t: it.t, v: it.v || 0, outline: null };
  objs.set(it.id, o);
  return o;
}
function removeObj(id) { const o = objs.get(id); if (!o) return; itemsG.remove(o.root); objs.delete(id); }
function applyTransform(it) {
  const o = objs.get(it.id); if (!o) return;
  o.root.position.set(it.x, o.y, it.z); o.root.rotation.y = rad(it.rot);
}
function syncObjects() {
  const ids = new Set(S.items.map(i => i.id));
  for (const id of [...objs.keys()]) if (!ids.has(id)) removeObj(id);
  for (const it of S.items) {
    const o = objs.get(it.id);
    if (o && (o.t !== it.t || o.v !== (it.v || 0))) removeObj(it.id);
    if (!objs.get(it.id)) createObj(it);
  }
}
function placeAll() {
  // pass 1: everything except stacked items, pass 2: stacked items
  for (const pass of [0, 1]) for (const it of S.items) {
    const def = DEFS[it.t]; if (!!def.onTop !== !!pass) continue;
    const y = placeItem(it); const o = objs.get(it.id); if (o) { o.y = y; applyTransform(it); }
  }
}
function refreshAll() {
  S.items = S.items.filter(i => DEFS[i.t]);
  syncObjects(); placeAll(); buildWalls(); updateCollisions(); setSelectionVisual(); req();
}
function moveItem(it) {
  const def = DEFS[it.t];
  const y = placeItem(it); const o = objs.get(it.id); o.y = y; applyTransform(it);
  // re-stack items that sit on this one
  for (const s of S.items) if (DEFS[s.t].onTop && s.id !== it.id) { const so = objs.get(s.id); so.y = placeItem(s); applyTransform(s); }
  if (def.mount === 'opening') buildWalls(); else updateWallVisibility();
  updateCollisions(); req();
}

/* ================================================================== */
/* Selection                                                           */
/* ================================================================== */
function select(id) {
  S.sel = id; setSelectionVisual(); renderInspector(); req();
}
function setSelectionVisual() {
  for (const [id, o] of objs) {
    if (id === S.sel) {
      if (!o.outline) { o.outline = new THREE.LineSegments(outlineFor(o.def), outlineOk); o.outline.renderOrder = 999; o.root.add(o.outline); }
      o.outline.material = collisions.has(id) ? outlineBad : outlineOk;
    } else if (o.outline) { o.root.remove(o.outline); o.outline = null; }
  }
  if (S.sel && !objs.has(S.sel)) S.sel = null;
}
const selItem = () => S.items.find(i => i.id === S.sel);

/* ================================================================== */
/* Pointer interaction                                                 */
/* ================================================================== */
function setRay(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, cam);
}
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(e) {
  setRay(e);
  const hits = raycaster.intersectObjects(itemsG.children, true);
  for (const h of hits) {
    if (h.object.isLineSegments || !visibleChain(h.object)) continue;
    let o = h.object; while (o && !o.userData.itemId) o = o.parent;
    if (o) return { id: o.userData.itemId, point: h.point };
  }
  return null;
}
function onPointerDown(e) {
  activePointers.add(e.pointerId);
  if (activePointers.size > 1) { if (drag) endDrag(); down = null; return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  const hit = pick(e);
  if (!hit) return;
  const it = S.items.find(i => i.id === hit.id); if (!it) return;
  if (S.sel !== it.id) select(it.id);
  const def = DEFS[it.t];
  const planeY = def.mount === 'floor' && !def.onTop ? Math.min(hit.point.y, def.h) : hit.point.y;
  drag = { id: it.id, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY), ox: it.x - hit.point.x, oz: it.z - hit.point.z, moved: false, pid: e.pointerId, sx: e.clientX, sy: e.clientY };
  controls.enabled = false;
  try { canvas.setPointerCapture(e.pointerId); } catch { }
}
const tmpV = new THREE.Vector3();
function onPointerMove(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
  setRay(e);
  const p = raycaster.ray.intersectPlane(drag.plane, tmpV); if (!p) return;
  const it = S.items.find(i => i.id === drag.id); if (!it) return;
  it.x = p.x + drag.ox; it.z = p.z + drag.oz; drag.moved = true; document.body.classList.add('dragging');
  moveItem(it);
  renderInspectorLive();
}
function endDrag() {
  controls.enabled = true; document.body.classList.remove('dragging');
  if (drag && drag.moved) commit();
  drag = null;
}
function onPointerUp(e) {
  activePointers.delete(e.pointerId);
  if (drag && e.pointerId === drag.pid) { endDrag(); down = null; return; }
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 600) {
    if (!pick(e) && S.sel) select(null);
  }
  down = null;
}

/* ================================================================== */
/* Adding / editing items                                              */
/* ================================================================== */
function viewWall() {
  if (S.view === '2d') return 'N';
  let best = 'N', bv = -Infinity;
  for (const s of sides()) { const v = (cam.position.x - controls.target.x) * s.n[0] + (cam.position.z - controls.target.z) * s.n[1]; if (v > bv) { bv = v; best = s.side; } }
  return best;
}
function freeOf(it) { return !S.items.some(o => o.id !== it.id && collides(it, o)); }
function addItem(t, opts = {}) {
  const def = DEFS[t]; if (!def) return;
  const it = { id: 'i' + (uid++), t, x: 0, z: 0, rot: 0, v: opts.v || 0 };
  if (def.mount === 'wall' || def.mount === 'opening') it.elev = def.elev;
  S.items.push(it); const o = createObj(it);
  const W = S.room.w, D = S.room.d;
  const tryPos = () => { o.y = placeItem(it); applyTransform(it); return freeOf(it); };
  let ok = false;
  if (def.mount === 'wall' || def.mount === 'opening' || def.wall) {
    const order = [viewWall(), ...['N', 'E', 'W', 'S'].filter(s => s !== viewWall())];
    outer: for (const side of order) {
      const half = (side === 'N' || side === 'S' ? W : D) / 2;
      for (let k = 0; k <= half * 2; k += 10) for (const sg of [1, -1]) {
        const u = sg * k; if (Math.abs(u) > half) continue;
        setOnWall(it, side, u, def.mount === 'opening' ? -WALL_T / 2 : def.d / 2);
        if (def.mount === 'floor') it.rot = SIDE_ROT[side];
        if (tryPos()) { ok = true; break outer; }
      }
    }
  }
  if (!ok) {
    const cx = clamp(controls.target.x, -W / 2, W / 2), cz = clamp(controls.target.z, -D / 2, D / 2);
    outer2: for (let r = 0; r < Math.max(W, D); r += 20) {
      const steps = Math.max(1, Math.round(r / 10));
      for (let i = 0; i < steps; i++) { const a = i / steps * Math.PI * 2; it.x = cx + Math.cos(a) * r; it.z = cz + Math.sin(a) * r; if (tryPos()) { ok = true; break outer2; } }
    }
    if (!ok) { it.x = cx; it.z = cz; tryPos(); }
  }
  if (def.mount === 'opening') buildWalls(); else updateWallVisibility();
  updateCollisions(); select(it.id); commit();
  toast(`${def.name} hinzugefügt`);
}
function rotateSel(delta) {
  const it = selItem(); if (!it) return; const def = DEFS[it.t];
  if (def.mount === 'wall' || def.mount === 'opening') { toast('Wandelemente richten sich automatisch an der Wand aus'); return; }
  it.rot = ((it.rot + delta) % 360 + 360) % 360; moveItem(it); renderInspector(); commit();
}
function deleteSel() {
  const it = selItem(); if (!it) return;
  S.items = S.items.filter(i => i.id !== it.id); removeObj(it.id); S.sel = null;
  if (DEFS[it.t].mount === 'opening') buildWalls();
  placeAll(); updateCollisions(); renderInspector(); commit(); req();
}
function duplicateSel() {
  const it = selItem(); if (!it) return; const def = DEFS[it.t];
  const n = { ...it, id: 'i' + (uid++) };
  const off = Math.max(20, Math.min(def.w, def.d) + 10);
  S.items.push(n); createObj(n);
  if (def.mount === 'wall' || def.mount === 'opening' || def.wall) {
    const horiz = n.side === 'N' || n.side === 'S' || (n.rot % 180 === 0);
    if (n.side === 'N' || n.side === 'S' || (!n.side && horiz)) n.x += def.w; else n.z += def.w;
  } else { n.x += off; n.z += off * 0.3; }
  moveItem(n); if (!freeOf(n)) { n.x -= 2 * (n.x - it.x); n.z -= 2 * (n.z - it.z); moveItem(n); }
  select(n.id); commit();
}
function setVariant(i) {
  const it = selItem(); if (!it) return; it.v = i; syncObjects(); placeAll(); updateWallVisibility(); setSelectionVisual(); updateCollisions(); renderInspector(); commit(); req();
}

/* ================================================================== */
/* History, persistence, sharing                                        */
/* ================================================================== */
const hist = []; let hi = -1;
const snapshot = () => JSON.stringify({ room: S.room, items: S.items.map(({ id, t, x, z, rot, v, elev }) => ({ id, t, x, z, rot, v, elev })) });
function commit() {
  const s = snapshot(); if (hist[hi] === s) return;
  hist.splice(hi + 1); hist.push(s); if (hist.length > 100) hist.shift(); hi = hist.length - 1;
  save(); updateUndo();
}
function restore(s) {
  const o = JSON.parse(s); S.room = o.room; S.items = o.items;
  for (const it of S.items) { const n = parseInt(String(it.id).slice(1)); if (n >= uid) uid = n + 1; }
  if (!S.items.some(i => i.id === S.sel)) S.sel = null;
  buildRoom(); refreshAll(); renderInspector(); updateRoomLabel(); save();
}
function undo() { if (hi > 0) { hi--; restore(hist[hi]); updateUndo(); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi]); updateUndo(); } }
function updateUndo() { $('#btn-undo').disabled = hi <= 0; $('#btn-redo').disabled = hi >= hist.length - 1; }
function save() { try { localStorage.setItem('roomdesigner.v1', snapshot()); } catch { } }

function encodeShare() {
  const r = S.room;
  const data = { r: [r.w, r.d, r.h, r.floor, r.wall], i: S.items.map(it => { const a = [it.t, Math.round(it.x), Math.round(it.z), Math.round(it.rot), it.v || 0]; if (it.elev !== undefined && DEFS[it.t].mount !== 'floor') a.push(Math.round(it.elev)); return a; }) };
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return location.href.split('#')[0] + '#r=' + b;
}
function decodeShare(hash) {
  try {
    const b = hash.replace(/^#r=/, '').replace(/-/g, '+').replace(/_/g, '/');
    const data = JSON.parse(decodeURIComponent(escape(atob(b))));
    const [w, d, h, floor, wall] = data.r;
    return { room: { w, d, h, floor, wall }, items: data.i.filter(a => DEFS[a[0]]).map((a, k) => ({ id: 'i' + (k + 1), t: a[0], x: a[1], z: a[2], rot: a[3], v: a[4], elev: a[5] })) };
  } catch { return null; }
}
function loadPreset(id, silent) {
  const p = PRESETS.find(x => x.id === id); if (!p) return;
  S.room = { ...p.room }; S.items = []; S.sel = null; uid = 1;
  for (const e of p.items) {
    const def = DEFS[e.t]; if (!def) continue;
    const it = { id: 'i' + (uid++), t: e.t, x: e.x ?? 0, z: e.z ?? 0, rot: e.rot ?? 0, v: e.v || 0 };
    if (def.mount === 'wall' || def.mount === 'opening') it.elev = e.elev ?? def.elev;
    if (e.side) setOnWall(it, e.side, e.u || 0, def.mount === 'opening' ? -WALL_T / 2 : def.d / 2);
    if (e.side && def.mount !== 'floor') { /* rotation handled by placement */ }
    S.items.push(it);
  }
  for (const o of [...objs.keys()]) removeObj(o);
  buildRoom(); refreshAll(); resetCamera(); renderInspector(); commit();
  if (!silent) toast(`„${p.name}“ geladen – mit Rückgängig zurück`);
}

/* ================================================================== */
/* Cameras                                                             */
/* ================================================================== */
function leftInset() { return !isSmall() && !document.body.classList.contains('cat-collapsed') ? 356 : 0; }
function applyViewOffset() {
  const r = canvas.getBoundingClientRect(); const W = r.width, H = r.height;
  const dx = leftInset() / 2, dy = isSmall() ? -12 : -20;
  for (const c of [persp, ortho]) { if (dx || dy) c.setViewOffset(W, H, -dx, dy, W, H); else c.clearViewOffset(); }
}
function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  persp.aspect = r.width / r.height; persp.updateProjectionMatrix();
  updateOrtho(); applyViewOffset(); req();
}
function updateOrtho() {
  const r = canvas.getBoundingClientRect(); const fullW = r.width || 1, H = (r.height || 1);
  const availW = Math.max(100, fullW - leftInset()), availH = Math.max(100, H - (isSmall() ? 150 : 110));
  const asp = availW / availH;
  const pad = isSmall() ? 1.18 : 1.12;
  let hh = (S.room.d + 2 * WALL_T + 40) / 2 * pad, hw = hh * asp;
  if (hw < (S.room.w + 2 * WALL_T + 40) / 2 * pad) { hw = (S.room.w + 2 * WALL_T + 40) / 2 * pad; hh = hw / asp; }
  // scale the visible half-extents up to the full canvas
  hw *= fullW / availW; hh *= H / availH;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
}
function resetCamera() {
  const { w, d, h } = S.room; const m = Math.max(w, d);
  void m;
  if (S.view === '3d') {
    const r = canvas.getBoundingClientRect(); const availW = Math.max(200, r.width - leftInset()); const asp = availW / Math.max(1, r.height - 70);
    const portrait = asp < 0.9;
    const dir = new THREE.Vector3(0.42, portrait ? 1.15 : 0.82, 1).normalize();
    const R = Math.hypot(w, d) / 2 + 20 + h * 0.15;
    const vf = rad(persp.fov) / 2, hf = Math.atan(Math.tan(vf) * asp);
    const dist = R / Math.sin(Math.min(vf, hf)) * (portrait ? 0.98 : 0.9);
    controls.target.set(0, h * 0.12, portrait ? 10 : 0);
    persp.position.copy(controls.target).addScaledVector(dir, dist);
  } else {
    ortho.position.set(0, 2000, 0.01); ortho.zoom = 1; ortho.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
  }
  controls.update(); updateWallVisibility(); req();
}
function setView(v) {
  if (S.view === v) return;
  S.view = v;
  $$('#view-seg button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === '2d') {
    cam = ortho; controls.object = ortho; controls.enableRotate = false;
    controls.mouseButtons.LEFT = THREE.MOUSE.PAN; controls.touches.ONE = THREE.TOUCH.PAN; controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    controls.minPolarAngle = 0; controls.maxPolarAngle = 0;
    updateOrtho();
  } else {
    cam = persp; controls.object = persp; controls.enableRotate = true;
    controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE; controls.touches.ONE = THREE.TOUCH.ROTATE; controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    controls.minPolarAngle = 0; controls.maxPolarAngle = rad(86);
  }
  resetCamera();
  document.body.classList.toggle('plan', v === '2d');
}

/* ================================================================== */
/* Render loop & labels                                                */
/* ================================================================== */
let needs = true; const req = () => { needs = true; };
function loop() {
  requestAnimationFrame(loop);
  if (controls.update()) { updateWallVisibility(); needs = true; }
  if (!needs) return; needs = false;
  renderer.render(scene, cam);
  updateLabels();
}
const lblSel = $('#lbl-sel'), lblW = $('#lbl-w'), lblD = $('#lbl-d');
const proj = new THREE.Vector3();
function placeLabel(el, x, y, z) {
  proj.set(x, y, z).project(cam);
  const r = canvas.getBoundingClientRect();
  if (proj.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.style.transform = `translate(${(proj.x + 1) / 2 * r.width}px, ${(1 - proj.y) / 2 * r.height}px) translate(-50%, -50%)`;
}
function updateLabels() {
  const it = selItem();
  if (it && objs.get(it.id) && !drag) {
    const o = objs.get(it.id); const def = DEFS[it.t];
    lblSel.textContent = `${def.w} × ${def.d} × ${def.h} cm`;
    placeLabel(lblSel, it.x, o.y + def.h + (S.view === '2d' ? 0 : 18), it.z + (S.view === '2d' ? -Math.max(def.d, def.w) / 2 - 14 : 0));
  } else if (it && drag) {
    const o = objs.get(it.id); const def = DEFS[it.t];
    const [hx, hz] = def.mount === 'floor' ? halfExt(def, it.rot) : [0, 0];
    const W = S.room.w, D = S.room.d;
    lblSel.textContent = def.mount === 'floor' ? `← ${Math.round(it.x - hx + W / 2)}  ·  ${Math.round(W / 2 - it.x - hx)} →  cm` : `${def.w} × ${def.h} cm`;
    placeLabel(lblSel, it.x, o.y + def.h + 18, it.z);
  } else lblSel.style.display = 'none';
  if (S.view === '2d') {
    lblW.textContent = fmtM(S.room.w) + ' m'; lblD.textContent = fmtM(S.room.d) + ' m';
    placeLabel(lblW, 0, 0, -S.room.d / 2 - WALL_T - 14); placeLabel(lblD, -S.room.w / 2 - WALL_T - 16, 0, 0);
  } else { lblW.style.display = 'none'; lblD.style.display = 'none'; }
}

/* ================================================================== */
/* Thumbnails                                                          */
/* ================================================================== */
const thumbs = new Map(); const thumbQueue = []; let thumbR = null, thumbScene, thumbCam;
function initThumbs() {
  try {
    thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch { thumbR = null; return; }
  thumbR.setSize(220, 220); thumbR.setPixelRatio(1);
  thumbR.toneMapping = THREE.ACESFilmicToneMapping; thumbR.toneMappingExposure = 0.9;
  thumbScene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(thumbR); thumbScene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; thumbScene.environmentIntensity = 0.6;
  thumbScene.add(new THREE.HemisphereLight('#ffffff', '#b9ad9b', 0.75));
  const dl = new THREE.DirectionalLight('#fff', 1.6); dl.position.set(3, 6, 4); thumbScene.add(dl);
  thumbCam = new THREE.PerspectiveCamera(28, 1, 1, 10000);
}
function makeThumb(def) {
  const o = buildItem(def, 0); thumbScene.add(o);
  const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(new THREE.Vector3()); const sphere = box.getBoundingSphere(new THREE.Sphere());
  let dir = new THREE.Vector3(0.75, 0.55, 1.25);
  if (def.ground) dir.set(0.25, 1.6, 0.9);
  if (def.mount === 'wall' || def.mount === 'opening') dir.set(0.45, 0.25, 1.4);
  if (def.mount === 'ceiling') dir.set(0.6, 0.15, 1.3);
  dir.normalize();
  const dist = sphere.radius / Math.sin(rad(thumbCam.fov / 2)) * 0.98;
  thumbCam.position.copy(c).addScaledVector(dir, dist); thumbCam.lookAt(c); thumbCam.near = dist / 20; thumbCam.far = dist * 4; thumbCam.updateProjectionMatrix();
  thumbR.render(thumbScene, thumbCam);
  const url = thumbR.domElement.toDataURL('image/png');
  thumbScene.remove(o);
  return url;
}
function queueThumbs(defs) {
  for (const d of defs) if (!thumbs.has(d.id) && !thumbQueue.includes(d)) thumbQueue.push(d);
  pumpThumbs();
}
let pumping = false;
function pumpThumbs() {
  if (pumping || !thumbR) return; pumping = true;
  const step = () => {
    const t0 = performance.now();
    while (thumbQueue.length && performance.now() - t0 < 24) {
      const d = thumbQueue.shift(); if (thumbs.has(d.id)) continue;
      try { thumbs.set(d.id, makeThumb(d)); } catch (err) { console.warn('thumb', d.id, err); thumbs.set(d.id, ''); }
      $$(`img[data-thumb="${d.id}"]`).forEach(img => { img.src = thumbs.get(d.id); img.classList.add('ready'); });
    }
    if (thumbQueue.length) setTimeout(step, 16); else pumping = false;
  };
  step();
}

/* ================================================================== */
/* UI: catalog                                                         */
/* ================================================================== */
let catFilter = 'all', search = '';
function swatchColor(v) {
  const c = v.c || {}; const k = c.fabric || c.body || c.front || c.frame || c.top || c.a || c.shade || c.pot || c.leaf || '#cccccc';
  return k === 'steel' ? '#c9ccce' : k;
}
function renderCatalogChips() {
  const el = $('#cat-chips');
  el.innerHTML = `<button class="chip ${catFilter === 'all' ? 'on' : ''}" data-cat="all">Alle <span>${ITEMS.length}</span></button>` +
    CATEGORIES.map(c => `<button class="chip ${catFilter === c.id ? 'on' : ''}" data-cat="${c.id}">${c.name} <span>${ITEMS.filter(i => i.cat === c.id).length}</span></button>`).join('');
}
function renderCatalog() {
  const q = search.trim().toLowerCase();
  const list = ITEMS.filter(i => (catFilter === 'all' || i.cat === catFilter) && (!q || (i.name + ' ' + i.type + ' ' + (CATEGORIES.find(c => c.id === i.cat)?.name || '')).toLowerCase().includes(q)));
  const grid = $('#cat-grid');
  const groups = catFilter === 'all' && !q ? CATEGORIES.map(c => ({ c, items: list.filter(i => i.cat === c.id) })) : [{ c: null, items: list }];
  grid.innerHTML = groups.filter(g => g.items.length).map(g => `${g.c ? `<h4 class="cat-h">${g.c.name}</h4>` : ''}<div class="cards">${g.items.map(i => `
    <button class="card" data-add="${i.id}" title="${i.name} – ${i.type}">
      <div class="thumb"><img data-thumb="${i.id}" alt="" ${thumbs.get(i.id) ? `src="${thumbs.get(i.id)}" class="ready"` : ''}></div>
      <div class="card-name">${i.name}</div>
      <div class="card-type">${i.type}</div>
      <div class="card-dims">${i.mount === 'opening' || i.mount === 'wall' && i.d < 6 ? `${i.w} × ${i.h}` : `${i.w} × ${i.d} × ${i.h}`} cm</div>
      <div class="dots">${i.variants.slice(0, 5).map(v => `<i style="background:${swatchColor(v)}"></i>`).join('')}${i.variants.length > 5 ? '<em>+</em>' : ''}</div>
    </button>`).join('')}</div>`).join('') || `<p class="empty">Nichts gefunden für „${search}“.</p>`;
  queueThumbs(list);
}

/* ================================================================== */
/* UI: inspector                                                       */
/* ================================================================== */
function wallDistances(it) {
  const def = DEFS[it.t]; const [hx, hz] = halfExt(def, it.rot); const W = S.room.w, D = S.room.d;
  return { W: it.x - hx + W / 2, E: W / 2 - it.x - hx, N: it.z - hz + D / 2, S: D / 2 - it.z - hz };
}
function renderInspector() {
  const el = $('#inspector'); const it = selItem();
  document.body.classList.toggle('has-sel', !!it);
  if (!it) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  const def = DEFS[it.t]; const v = def.variants[it.v || 0] || def.variants[0];
  const isWall = def.mount === 'wall' || def.mount === 'opening';
  const coll = (collisions.get(it.id) || []).map(id => { const o = S.items.find(x => x.id === id); return o ? DEFS[o.t].name : ''; });
  const catName = CATEGORIES.find(c => c.id === def.cat)?.name || '';
  el.innerHTML = `
    <div class="insp-head">
      <div class="insp-title"><div class="insp-name">${def.name}</div><div class="insp-type">${def.type}${def.ikea ? '' : ' · kein IKEA-Artikel'}</div></div>
      <button class="icon-btn ghost" data-act="close" aria-label="Schließen">${ICONS.x}</button>
    </div>
    <div class="insp-meta"><span class="pill">${catName}</span><span class="dims">${def.w} × ${def.d} × ${def.h} cm</span></div>
    <div class="warn ${coll.length ? '' : 'hidden'}">${ICONS.alert}<span>Überschneidung mit ${[...new Set(coll)].join(', ')}</span></div>
    ${def.variants.length > 1 ? `<div class="sec"><div class="sec-l">Ausführung <b>${v.n}</b></div><div class="swatches">${def.variants.map((vv, i) => `<button class="sw ${i === (it.v || 0) ? 'on' : ''}" data-variant="${i}" title="${vv.n}" style="--c:${swatchColor(vv)}"></button>`).join('')}</div></div>` : `<div class="sec"><div class="sec-l">Ausführung <b>${v.n}</b></div></div>`}
    ${!isWall ? `<div class="sec"><div class="sec-l">Drehen <b id="rot-val">${Math.round(it.rot)}°</b></div>
      <div class="btn-row">
        <button class="btn" data-act="rot" data-d="-90" title="90° links">${ICONS.rotL}<span>90°</span></button>
        <button class="btn" data-act="rot" data-d="-15" title="15° links">−15°</button>
        <button class="btn" data-act="rot" data-d="15" title="15° rechts">+15°</button>
        <button class="btn" data-act="rot" data-d="90" title="90° rechts"><span>90°</span>${ICONS.rotR}</button>
      </div></div>` : ''}
    ${isWall && def.mount !== 'opening' || (def.mount === 'opening' && (def.elev || 0) > 0) ? `<div class="sec"><div class="sec-l">Höhe über Boden <b id="elev-val">${Math.round(it.elev ?? def.elev)} cm</b></div>
      <input type="range" id="elev" min="0" max="${Math.max(0, S.room.h - def.h)}" step="1" value="${Math.round(it.elev ?? def.elev)}"></div>` : ''}
    ${!isWall && def.mount === 'floor' ? `<div class="sec dist"><div class="sec-l">Abstand zu den Wänden</div><div class="dist-grid" id="dist-grid"></div></div>` : ''}
    <div class="btn-row actions">
      <button class="btn" data-act="dup">${ICONS.copy}<span>Duplizieren</span></button>
      <button class="btn danger" data-act="del">${ICONS.trash}<span>Löschen</span></button>
    </div>
    ${def.ikea ? `<a class="ikea-link" href="${ikeaUrl(def)}" target="_blank" rel="noopener">Bei IKEA ansehen ${ICONS.ext}</a>` : ''}
  `;
  renderInspectorLive();
}
function renderInspectorLive() {
  const it = selItem(); if (!it) return;
  const g = $('#dist-grid');
  if (g) { const d = wallDistances(it); g.innerHTML = [['N', 'Nord ↑'], ['S', 'Süd ↓'], ['W', 'West ←'], ['E', 'Ost →']].map(([k, l]) => `<div><span>${l}</span><b>${Math.max(0, Math.round(d[k]))} cm</b></div>`).join(''); }
  const coll = (collisions.get(it.id) || []).map(id => { const o = S.items.find(x => x.id === id); return o ? DEFS[o.t].name : ''; });
  const w = $('#inspector .warn'); if (w) { w.classList.toggle('hidden', !coll.length); w.querySelector('span').textContent = 'Überschneidung mit ' + [...new Set(coll)].join(', '); }
}

/* ================================================================== */
/* UI: modals                                                          */
/* ================================================================== */
function openModal(title, html, cls = '') {
  const m = $('#modal'); m.className = 'modal ' + cls;
  $('#modal-title').textContent = title; $('#modal-body').innerHTML = html; m.classList.remove('hidden');
}
function closeModal() { $('#modal').classList.add('hidden'); }

function openRoomModal() {
  const r = S.room;
  openModal('Raum', `
    <div class="form-grid">
      <label>Breite (West–Ost)<div class="num"><input type="number" id="r-w" min="150" max="2000" step="5" value="${r.w}"><span>cm</span></div></label>
      <label>Tiefe (Nord–Süd)<div class="num"><input type="number" id="r-d" min="150" max="2000" step="5" value="${r.d}"><span>cm</span></div></label>
      <label>Raumhöhe<div class="num"><input type="number" id="r-h" min="200" max="400" step="5" value="${r.h}"><span>cm</span></div></label>
    </div>
    <p class="hint" id="r-area">${fmtM(r.w)} × ${fmtM(r.d)} m · ${(r.w * r.d / 10000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} m²</p>
    <h5>Boden</h5>
    <div class="floor-pick">${FLOORS.map(f => `<button class="floor-sw ${f.id === r.floor ? 'on' : ''}" data-floor="${f.id}"><i style="background-image:url(${floorTexture(f.id).image.toDataURL('image/jpeg', 0.6)})"></i><span>${f.name}</span></button>`).join('')}</div>
    <h5>Wandfarbe</h5>
    <div class="swatches big">${WALL_COLORS.map(w => `<button class="sw ${w.c === r.wall ? 'on' : ''}" data-wall="${w.c}" title="${w.name}" style="--c:${w.c}"></button>`).join('')}</div>
    <h5>Beispielräume</h5>
    <div class="presets">${PRESETS.map(p => `<button class="preset" data-preset="${p.id}"><b>${p.name}</b><span>${p.desc}</span><em>${fmtM(p.room.w)} × ${fmtM(p.room.d)} m</em></button>`).join('')}</div>
  `, 'room-modal');
  const apply = () => {
    const w = clamp(+$('#r-w').value || r.w, 150, 2000), d = clamp(+$('#r-d').value || r.d, 150, 2000), h = clamp(+$('#r-h').value || r.h, 200, 400);
    if (w === S.room.w && d === S.room.d && h === S.room.h) return;
    S.room = { ...S.room, w, d, h }; buildRoom(); refreshAll(); renderInspector(); commit(); resetCamera();
    $('#r-area').textContent = `${fmtM(w)} × ${fmtM(d)} m · ${(w * d / 10000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} m²`;
  };
  ['#r-w', '#r-d', '#r-h'].forEach(s => { $(s).addEventListener('change', apply); $(s).addEventListener('keydown', e => { if (e.key === 'Enter') { apply(); e.target.blur(); } }); });
}

function openShoppingList() {
  const groups = new Map();
  for (const it of S.items) { const k = it.t + '|' + (it.v || 0); groups.set(k, (groups.get(k) || 0) + 1); }
  const rows = [...groups.entries()].map(([k, n]) => { const [t, v] = k.split('|'); const def = DEFS[t]; return { def, v: def.variants[+v] || def.variants[0], n }; })
    .sort((a, b) => (b.def.ikea - a.def.ikea) || CATEGORIES.findIndex(c => c.id === a.def.cat) - CATEGORIES.findIndex(c => c.id === b.def.cat));
  const ikea = rows.filter(r => r.def.ikea && r.def.mount !== 'opening');
  const other = rows.filter(r => !r.def.ikea && r.def.mount !== 'opening');
  const row = r => `<li><span class="qty">${r.n}×</span><div><b>${r.def.name}</b> ${r.def.type}<small>${r.v.n} · ${r.def.w} × ${r.def.d} × ${r.def.h} cm</small></div>${r.def.ikea ? `<a href="${ikeaUrl(r.def)}" target="_blank" rel="noopener" class="icon-btn ghost" title="Bei IKEA suchen">${ICONS.ext}</a>` : ''}</li>`;
  openModal('Einkaufsliste', `
    ${ikea.length ? `<h5>IKEA-Artikel (${ikea.reduce((a, r) => a + r.n, 0)})</h5><ul class="shop">${ikea.map(row).join('')}</ul>` : '<p class="hint">Noch keine IKEA-Möbel im Raum.</p>'}
    ${other.length ? `<h5>Sonstiges</h5><ul class="shop">${other.map(row).join('')}</ul>` : ''}
    <p class="hint">Preise und Verfügbarkeit ändern sich laufend – der Link öffnet die aktuelle IKEA-Suche.</p>
    <button class="btn primary wide" id="copy-list">${ICONS.copy}<span>Liste kopieren</span></button>
  `);
  $('#copy-list').onclick = () => copyText(rows.filter(r => r.def.mount !== 'opening').map(r => `${r.n}× ${r.def.name} ${r.def.type} (${r.v.n})`).join('\n'), 'Liste kopiert');
}

function openShare() {
  const url = encodeShare();
  openModal('Raum teilen', `
    <p>Mit diesem Link öffnet jede:r genau diese Einrichtung – ohne Anmeldung.</p>
    <textarea id="share-url" readonly rows="3">${url}</textarea>
    <div class="btn-row">
      <button class="btn primary" id="share-copy">${ICONS.copy}<span>Link kopieren</span></button>
      ${navigator.share ? `<button class="btn" id="share-native">${ICONS.share}<span>Teilen …</span></button>` : ''}
    </div>
    <h5>Datei</h5>
    <div class="btn-row">
      <button class="btn" id="exp-json">${ICONS.download}<span>Als Datei speichern</span></button>
      <label class="btn">${ICONS.upload}<span>Datei öffnen</span><input type="file" id="imp-json" accept=".json,application/json" hidden></label>
      <button class="btn" id="exp-png">${ICONS.image}<span>Bild speichern</span></button>
    </div>
  `);
  $('#share-copy').onclick = () => copyText(url, 'Link kopiert');
  if ($('#share-native')) $('#share-native').onclick = () => navigator.share({ title: 'Mein Raum – Room Designer', url }).catch(() => { });
  $('#share-url').onclick = e => e.target.select();
  $('#exp-json').onclick = () => download(new Blob([snapshot()], { type: 'application/json' }), 'raum.json');
  $('#imp-json').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const txt = await f.text(); JSON.parse(txt); restore(txt); commit(); closeModal(); toast('Raum geladen'); } catch { toast('Datei konnte nicht gelesen werden'); } };
  $('#exp-png').onclick = () => { setSelectionVisualNone(); renderer.render(scene, cam); canvas.toBlob(b => { download(b, 'raum.png'); setSelectionVisual(); req(); }); };
}
function setSelectionVisualNone() { for (const [, o] of objs) if (o.outline) o.outline.visible = false; }
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
async function copyText(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg); }
  catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg); } catch { toast('Bitte manuell kopieren'); } ta.remove(); }
}

function openHelp() {
  openModal('So funktioniert’s', `
    <div class="help">
      <div><h5>${ICONS.plus} Möbel hinzufügen</h5><p>Im Katalog antippen – das Möbel landet an einem freien Platz. Schränke, Betten und Regale stellen sich automatisch an eine Wand.</p></div>
      <div><h5>${ICONS.move} Verschieben</h5><p>Möbel anfassen und ziehen. An Wänden rastet es ein. Türen, Fenster und Wandregale wandern an der Wand entlang.</p></div>
      <div><h5>${ICONS.rotR} Drehen & Farbe</h5><p>Möbel antippen: rechts bzw. unten erscheinen Drehen, Ausführungen, Duplizieren und Löschen.</p></div>
      <div><h5>${ICONS.cube} Ansicht</h5><p><b>Maus:</b> links ziehen = drehen, rechts = verschieben, Rad = zoomen.<br><b>Touch:</b> ein Finger = drehen, zwei Finger = zoomen/verschieben.<br><b>2D</b> zeigt den Grundriss mit Maßen.</p></div>
      <div><h5>${ICONS.alert} Kollisionen</h5><p>Überschneiden sich Möbel – oder blockieren sie den Schwenkbereich einer Tür –, wird der Rahmen rot.</p></div>
      <div><h5>⌨︎ Tastatur</h5><p><kbd>R</kbd> drehen (mit <kbd>⇧</kbd> 15°), <kbd>Entf</kbd> löschen, <kbd>Strg</kbd>+<kbd>D</kbd> duplizieren, <kbd>Strg</kbd>+<kbd>Z</kbd> rückgängig, Pfeiltasten verschieben.</p></div>
    </div>
    <p class="fine">Room Designer ist ein unabhängiges Projekt und nicht mit IKEA verbunden. Produktnamen dienen nur der Orientierung. Alle 3D-Modelle sind vereinfachte Eigenkonstruktionen nach öffentlich angegebenen Maßen – Abweichungen sind möglich, vor dem Kauf bitte die Maße auf ikea.de prüfen. ${ITEMS.length} Modelle, davon ${IKEA_COUNT} nach IKEA-Vorbild.</p>
  `);
}

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
function updateRoomLabel() { $('#room-size').textContent = `${fmtM(S.room.w)} × ${fmtM(S.room.d)} m`; }

/* ================================================================== */
/* UI wiring                                                           */
/* ================================================================== */
function wire() {
  // icons
  $$('[data-icon]').forEach(el => { el.insertAdjacentHTML('afterbegin', ICONS[el.dataset.icon] || ''); });
  $('#btn-room').onclick = openRoomModal;
  $$('#view-seg button').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('#btn-undo').onclick = undo; $('#btn-redo').onclick = redo;
  const wallModes = { auto: 'Wände: automatisch', all: 'Wände: alle zeigen', low: 'Wände: niedrig' };
  const cycleWalls = () => { S.wallMode = { auto: 'all', all: 'low', low: 'auto' }[S.wallMode]; updateWallVisibility(); req(); toast(wallModes[S.wallMode]); };
  $('#btn-walls').onclick = cycleWalls;
  $('#btn-cam').onclick = resetCamera;
  $('#btn-list').onclick = openShoppingList;
  $('#btn-share').onclick = openShare;
  $('#btn-help').onclick = openHelp;
  const menu = $('#menu');
  $('#btn-menu').onclick = e => { e.stopPropagation(); menu.classList.toggle('hidden'); };
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.classList.add('hidden'); });
  menu.onclick = e => {
    const b = e.target.closest('[data-m]'); if (!b) return; menu.classList.add('hidden');
    const m = b.dataset.m;
    if (m === 'room') openRoomModal(); if (m === 'list') openShoppingList(); if (m === 'share') openShare(); if (m === 'help') openHelp();
    if (m === 'walls') cycleWalls(); if (m === 'cam') resetCamera();
    if (m === 'snap') { S.snap = !S.snap; toast(S.snap ? 'Raster 5 cm an' : 'Raster aus'); b.querySelector('b').textContent = S.snap ? 'an' : 'aus'; }
    if (m === 'clear') { S.items = S.items.filter(i => DEFS[i.t].mount === 'opening'); S.sel = null; refreshAll(); renderInspector(); commit(); toast('Möbel entfernt – Rückgängig möglich'); }
  };
  // catalog
  $('#cat-chips').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; catFilter = b.dataset.cat; renderCatalogChips(); renderCatalog(); $('#cat-grid').scrollTop = 0; b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  $('#cat-search').oninput = e => { search = e.target.value; renderCatalog(); };
  $('#cat-grid').onclick = e => { const b = e.target.closest('[data-add]'); if (!b) return; addItem(b.dataset.add); if (isSmall()) closeCatalog(); };
  $('#fab-add').onclick = () => { if (isSmall()) openCatalog(); else { document.body.classList.remove('cat-collapsed'); resize(); } };
  $('#cat-close').onclick = closeCatalog;
  $('#cat-toggle').onclick = () => { document.body.classList.toggle('cat-collapsed'); resize(); };
  // inspector
  $('#inspector').onclick = e => {
    const b = e.target.closest('[data-act],[data-variant]'); if (!b) return;
    if (b.dataset.variant !== undefined) return setVariant(+b.dataset.variant);
    const a = b.dataset.act;
    if (a === 'close') select(null); if (a === 'rot') rotateSel(+b.dataset.d); if (a === 'del') deleteSel(); if (a === 'dup') duplicateSel();
  };
  $('#inspector').oninput = e => {
    if (e.target.id !== 'elev') return; const it = selItem(); if (!it) return;
    it.elev = +e.target.value; moveItem(it); $('#elev-val').textContent = it.elev + ' cm'; renderInspectorLive();
  };
  $('#inspector').onchange = e => { if (e.target.id === 'elev') commit(); };
  // modal
  $('#modal-close').onclick = closeModal;
  $('#modal').onclick = e => {
    if (e.target.id === 'modal') return closeModal();
    const f = e.target.closest('[data-floor]'); if (f) { S.room.floor = f.dataset.floor; buildRoom(); refreshAll(); commit(); $$('[data-floor]').forEach(x => x.classList.toggle('on', x === f)); }
    const w = e.target.closest('[data-wall]'); if (w) { S.room.wall = w.dataset.wall; wallMat.color.set(S.room.wall); commit(); req(); $$('[data-wall]').forEach(x => x.classList.toggle('on', x === w)); }
    const p = e.target.closest('[data-preset]'); if (p) { loadPreset(p.dataset.preset); closeModal(); }
  };
  // keyboard
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    const it = selItem(); const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (e.key === 'Escape') { closeModal(); select(null); return; }
    if (!it) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSel(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
    if (e.key.toLowerCase() === 'r') { rotateSel(e.shiftKey ? 15 : 90); return; }
    const st = e.shiftKey ? 10 : 1; const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (mv) { e.preventDefault(); const snap = S.snap; S.snap = false; it.x += mv[0]; it.z += mv[1]; moveItem(it); S.snap = snap; renderInspectorLive(); clearTimeout(arrowT); arrowT = setTimeout(commit, 400); }
  });
  new ResizeObserver(resize).observe(canvas.parentElement);
}
let arrowT;
function openCatalog() { document.body.classList.add('cat-open'); }
function closeCatalog() { document.body.classList.remove('cat-open'); }

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */
function boot() {
  wire();
  initThumbs();
  renderCatalogChips(); renderCatalog();
  resize();
  let loaded = false;
  if (location.hash.startsWith('#r=')) {
    const s = decodeShare(location.hash);
    if (s) { S.room = s.room; S.items = s.items; uid = s.items.length + 1; buildRoom(); refreshAll(); resetCamera(); commit(); loaded = true; history.replaceState(null, '', location.pathname + location.search); toast('Geteilter Raum geöffnet'); }
  }
  if (!loaded) {
    let saved = null; try { saved = localStorage.getItem('roomdesigner.v1'); } catch { }
    if (saved) { try { restore(saved); resetCamera(); commit(); loaded = true; } catch { loaded = false; } }
  }
  if (!loaded) { loadPreset('wohnzimmer', true); setTimeout(() => toast('Tipp: Möbel antippen und ziehen'), 900); }
  updateUndo();
  loop();
  requestAnimationFrame(() => document.body.classList.add('ready'));
}
boot();

// debug hook for tests
window.__rd = { cam: () => cam, thumbs, S, DEFS, addItem, select, setView, loadPreset, req, collisions: () => collisions, objs };
