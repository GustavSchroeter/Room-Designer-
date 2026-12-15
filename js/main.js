import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DEFS, ITEMS, CATEGORIES, buildItem } from './catalog.js';
import { WALL_T } from './builders.js';
import { Outliner, toonGrad, PALETTE, PAL, nearestPalette } from './toon.js';
import { CELL, SHAPES, PRESETS, QUESTS, CHAPTERS, CHARACTERS, FLOOR_PATTERNS, FLOOR_COLORS, WALL_COLORS, rect } from './rooms.js';
import { avatar, figure } from './characters.js';
import { generate } from './generator.js';
import { ICONS } from './icons.js';

/* ================================================================== */
/* State                                                               */
/* ================================================================== */
const S = {
  mode: 'home', // home | free | quest
  room: { grid: rect(8, 7), h: 250, floor: { p: 'planks', c: '#e8c48f' }, wall: '#fbf6ee', shape: 'rect' },
  items: [], sel: null, view: '3d', wallMode: 'auto', qi: 0,
};
let uid = 1;
const objs = new Map();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isSmall = () => matchMedia('(max-width: 760px)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
let progress = store.get('rd2.progress') || {};

/* ================================================================== */
/* Renderer                                                            */
/* ================================================================== */
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const outliner = new Outliner(renderer, { scale: devicePixelRatio > 1.5 ? 0.75 : 1 });
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#ffffff', '#c7b8a6', 1.6));
const sun = new THREE.DirectionalLight('#fff6e8', 1.9);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.5;
sun.shadow.intensity = 0.45;
scene.add(sun, sun.target);
const persp = new THREE.PerspectiveCamera(40, 1, 5, 20000); persp.layers.enable(1);
const ortho = new THREE.OrthographicCamera(-100, 100, 100, -100, 1, 5000); ortho.layers.enable(1);
let cam = persp;
const roomG = new THREE.Group(), itemsG = new THREE.Group(); scene.add(roomG, itemsG);

const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();
let drag = null, down = null; const pointers = new Set();
canvas.addEventListener('pointerdown', onDown, { capture: true });
canvas.addEventListener('pointermove', onMove);
canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
const controls = new OrbitControls(persp, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.12; controls.maxPolarAngle = rad(84); controls.minDistance = 80; controls.maxDistance = 4000; controls.screenSpacePanning = true;
controls.autoRotateSpeed = 0.6;

/* background: random hue, light → dark */
function rollBackground(h) {
  const hue = h ?? Math.floor(Math.random() * 360);
  document.documentElement.style.setProperty('--bg-top', `hsl(${hue} 80% 88%)`);
  document.documentElement.style.setProperty('--bg-bot', `hsl(${(hue + 18) % 360} 48% 42%)`);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', `hsl(${hue} 80% 88%)`);
}

/* ================================================================== */
/* Room geometry from grid                                             */
/* ================================================================== */
let R = null;
function computeRoom() {
  const g = S.room.grid, D = g.length, W = g[0].length, C = CELL;
  const x0 = -W * C / 2, z0 = -D * C / 2;
  const on = (i, j) => j >= 0 && j < D && i >= 0 && i < W && g[j][i] === '1';
  const segs = [];
  const push = (a, b, n, ax) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ id: 's' + segs.length, a, b, n, ax, L, px: (a[0] + b[0]) / 2, pz: (a[1] + b[1]) / 2, rotY: Math.atan2(n[0], n[1]) }); };
  for (let j = 0; j < D; j++) for (const top of [true, false]) {
    let i = 0; while (i < W) { if (on(i, j) && !on(i, top ? j - 1 : j + 1)) { const s = i; while (i < W && on(i, j) && !on(i, top ? j - 1 : j + 1)) i++; const z = z0 + (top ? j : j + 1) * C; if (top) push([x0 + s * C, z], [x0 + i * C, z], [0, 1], [1, 0]); else push([x0 + i * C, z], [x0 + s * C, z], [0, -1], [-1, 0]); } else i++; }
  }
  for (let i = 0; i < W; i++) for (const left of [true, false]) {
    let j = 0; while (j < D) { if (on(i, j) && !on(left ? i - 1 : i + 1, j)) { const s = j; while (j < D && on(i, j) && !on(left ? i - 1 : i + 1, j)) j++; const x = x0 + (left ? i : i + 1) * C; if (left) push([x, z0 + j * C], [x, z0 + s * C], [1, 0], [0, -1]); else push([x, z0 + s * C], [x, z0 + j * C], [-1, 0], [0, 1]); } else j++; }
  }
  let sx = 0, sz = 0, n = 0;
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) if (on(i, j)) { sx += x0 + (i + .5) * C; sz += z0 + (j + .5) * C; n++; }
  R = { W, D, x0, z0, on, segs, minX: x0, maxX: -x0, minZ: z0, maxZ: -z0, cx: sx / n, cz: sz / n,
    inside: (x, z) => on(Math.floor((x - x0) / C), Math.floor((z - z0) / C)) };
}

const floorTexCache = {};
function floorTex(p) {
  if (floorTexCache[p]) return floorTexCache[p];
  const s = 512; const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  const line = 'rgba(43,45,66,0.28)';
  if (p === 'planks') { for (let r = 0; r < 8; r++) { if (r % 2) { g.fillStyle = 'rgba(0,0,0,0.035)'; g.fillRect(0, r * s / 8, s, s / 8); } g.fillStyle = line; g.fillRect(0, r * s / 8, s, 3); const off = ((r * 3) % 8) * s / 8; g.fillRect(off % s, r * s / 8, 3, s / 8); g.fillRect((off + s / 2) % s, r * s / 8, 3, s / 8); } }
  if (p === 'tiles') { g.fillStyle = line; for (let i = 0; i < 4; i++) { g.fillRect(i * s / 4, 0, 3, s); g.fillRect(0, i * s / 4, s, 3); } }
  if (p === 'checker') { g.fillStyle = 'rgba(43,45,66,0.16)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * s / 4, j * s / 4, s / 4, s / 4); }
  if (p === 'dots') { g.fillStyle = 'rgba(43,45,66,0.1)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(((i + .5 + (j % 2) * .5) * s / 8) % s, (j + .5) * s / 8, 6, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return floorTexCache[p] = t;
}
const floorMat = new THREE.MeshToonMaterial({ gradientMap: toonGrad() });
const slabMat = new THREE.MeshToonMaterial({ gradientMap: toonGrad() });
const wallMat = new THREE.MeshToonMaterial({ gradientMap: toonGrad() });
const capMat = new THREE.MeshToonMaterial({ gradientMap: toonGrad() });
const darker = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
let walls = [], corners = [];
const SLAB = 14;

function disposeGroup(g) { g.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); g.clear(); }
function buildRoom() {
  computeRoom(); disposeGroup(roomG); walls = []; corners = [];
  floorMat.map = floorTex(S.room.floor.p); floorMat.color.set(S.room.floor.c); floorMat.needsUpdate = true;
  slabMat.color.set(darker(S.room.floor.c, 0.72));
  wallMat.color.set(S.room.wall); capMat.color.set(darker(S.room.wall, 0.62));
  const pos = [], uv = [], idx = []; const slabParts = [];
  for (let j = 0; j < R.D; j++) for (let i = 0; i < R.W; i++) if (R.on(i, j)) {
    const x = R.x0 + i * CELL, z = R.z0 + j * CELL, b = pos.length / 3;
    for (const [px, pz] of [[x, z], [x + CELL, z], [x + CELL, z + CELL], [x, z + CELL]]) { pos.push(px, 0, pz); uv.push(px / 200, -pz / 200); }
    idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
    const bg = new THREE.BoxGeometry(CELL, SLAB, CELL); bg.translate(x + CELL / 2, -SLAB / 2 - 0.05, z + CELL / 2); slabParts.push(bg);
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
  const floor = new THREE.Mesh(fg, floorMat); floor.receiveShadow = true; floor.userData.own = true; roomG.add(floor);
  const slab = new THREE.Mesh(mergeGeometries(slabParts), slabMat); slab.userData.own = true; roomG.add(slab);
  const m = Math.max(R.maxX - R.minX, R.maxZ - R.minZ);
  sun.position.set(R.cx + m * 0.35 + 150, 700, R.cz + m * 0.5 + 250); sun.target.position.set(R.cx, 0, R.cz);
  const sc = sun.shadow.camera; sc.left = -m * 0.9; sc.right = m * 0.9; sc.top = m * 0.9; sc.bottom = -m * 0.9; sc.near = 50; sc.far = 2200; sc.updateProjectionMatrix();
  updateOrtho();
}

function buildWalls() {
  for (const w of walls) { roomG.remove(w.g); disposeGroup(w.g); } for (const c of corners) { roomG.remove(c.g); disposeGroup(c.g); }
  walls = []; corners = [];
  const H = S.room.h, T = WALL_T, B = -SLAB;
  const boxG = (parts, u0, u1, y0, y1) => { if (u1 - u0 < 0.1 || y1 - y0 < 0.1) return; const g = new THREE.BoxGeometry(u1 - u0, y1 - y0, T); g.translate((u0 + u1) / 2, (y0 + y1) / 2, -T / 2); parts.push(g); };
  for (const s of R.segs) {
    const holes = [];
    for (const it of S.items) {
      const def = DEFS[it.t]; if (def.mount !== 'opening' || it.seg !== s.id) continue;
      const u = (it.x - s.px) * s.ax[0] + (it.z - s.pz) * s.ax[1]; const y0 = it.elev ?? def.elev ?? 0;
      holes.push({ u0: u - def.w / 2, u1: u + def.w / 2, y0: y0 < 1 ? B : y0, y1: Math.min(H - 3, y0 + def.h) });
    }
    holes.sort((a, b) => a.u0 - b.u0);
    const parts = [], stubParts = []; let cur = -s.L / 2;
    for (const h of holes) { const u0 = Math.max(h.u0, cur), u1 = Math.min(h.u1, s.L / 2); if (u1 <= u0) continue; boxG(parts, cur, u0, B, H); boxG(parts, u0, u1, h.y1, H); boxG(parts, u0, u1, B, h.y0); boxG(stubParts, cur, u0, B, 12); if (h.y0 > 1) boxG(stubParts, u0, u1, B, 12); cur = u1; }
    boxG(parts, cur, s.L / 2, B, H); boxG(stubParts, cur, s.L / 2, B, 12);
    const g = new THREE.Group(); g.position.set(s.px, 0, s.pz); g.rotation.y = s.rotY;
    const full = new THREE.Mesh(mergeGeometries(parts), wallMat); full.castShadow = full.receiveShadow = true; full.userData.own = true;
    const cg = new THREE.BoxGeometry(s.L, 1, T); cg.translate(0, H + 0.5, -T / 2); const cap = new THREE.Mesh(cg, capMat); cap.userData.own = true; full.add(cap);
    const stub = new THREE.Mesh(stubParts.length ? mergeGeometries(stubParts) : new THREE.BufferGeometry(), wallMat); stub.userData.own = true; stub.receiveShadow = true;
    const scg = new THREE.BoxGeometry(s.L, 1, T); scg.translate(0, 12.5, -T / 2); const scap = new THREE.Mesh(scg, capMat); scap.userData.own = true; stub.add(scap);
    g.add(full, stub); roomG.add(g);
    walls.push({ ...s, g, full, stub, hidden: false });
  }
  const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  const ends = new Map();
  for (const w of walls) for (const p of [w.a, w.b]) { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(w); }
  for (const [k, ws] of ends) {
    if (ws.length < 2) continue; const [w1, w2] = ws; const [px, pz] = k.split(',').map(Number);
    const cx = px - (w1.n[0] + w2.n[0]) * T / 2, cz = pz - (w1.n[1] + w2.n[1]) * T / 2;
    const g = new THREE.Group(); g.position.set(cx, 0, cz);
    const fg = new THREE.BoxGeometry(T, H - B, T); fg.translate(0, (H + B) / 2, 0); const full = new THREE.Mesh(fg, wallMat); full.castShadow = true; full.userData.own = true;
    const c1 = new THREE.BoxGeometry(T, 1, T); c1.translate(0, H + 0.5, 0); const cap = new THREE.Mesh(c1, capMat); cap.userData.own = true; full.add(cap);
    const sg = new THREE.BoxGeometry(T, 12 - B, T); sg.translate(0, (12 + B) / 2, 0); const stub = new THREE.Mesh(sg, wallMat); stub.userData.own = true;
    const c2 = new THREE.BoxGeometry(T, 1, T); c2.translate(0, 12.5, 0); const scap = new THREE.Mesh(c2, capMat); scap.userData.own = true; stub.add(scap);
    g.add(full, stub); roomG.add(g); corners.push({ g, full, stub, ws: [w1, w2] });
  }
  updateWallVisibility();
}
function updateWallVisibility() {
  for (const w of walls) {
    let hide;
    if (S.view === '2d' || S.wallMode === 'all') hide = false;
    else if (S.wallMode === 'low') hide = true;
    else hide = (cam.position.x - w.px) * w.n[0] + (cam.position.z - w.pz) * w.n[1] < 0;
    w.hidden = hide; w.full.visible = !hide; w.stub.visible = hide;
  }
  for (const c of corners) { const vis = !c.ws[0].hidden && !c.ws[1].hidden; c.full.visible = vis; c.stub.visible = !vis; }
  for (const it of S.items) { const o = objs.get(it.id); if (!o) continue; if (o.def.mount === 'wall' || o.def.mount === 'opening') { const w = walls.find(w => w.id === it.seg); o.root.visible = !(w && w.hidden); } }
}

/* ================================================================== */
/* Placement                                                           */
/* ================================================================== */
const snapV = v => Math.round(v / 5) * 5;
function halfExt(def, rot) { const c = Math.abs(Math.cos(rad(rot))), s = Math.abs(Math.sin(rad(rot))); return [c * def.w / 2 + s * def.d / 2, s * def.w / 2 + c * def.d / 2]; }
function fitsAt(def, x, z, rot) {
  const a = rad(rot), cs = Math.cos(a), sn = Math.sin(a);
  const hw = def.w / 2 - 0.6, hd = def.d / 2 - 0.6;
  const nx = Math.max(1, Math.ceil(def.w / 20)), nz = Math.max(1, Math.ceil(def.d / 20));
  const test = (lx, lz) => R.inside(x + lx * cs + lz * sn, z - lx * sn + lz * cs);
  for (let i = 0; i <= nx; i++) { const lx = -hw + 2 * hw * i / nx; if (!test(lx, -hd) || !test(lx, hd)) return false; }
  for (let i = 0; i <= nz; i++) { const lz = -hd + 2 * hd * i / nz; if (!test(-hw, lz) || !test(hw, lz)) return false; }
  return test(0, 0);
}
function nearestFit(def, x, z, rot, maxR = 400) {
  if (fitsAt(def, x, z, rot)) return [x, z];
  for (let r = 5; r <= maxR; r += 5) {
    const n = Math.max(8, Math.ceil(2 * Math.PI * r / 10));
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const px = snapV(x + Math.cos(a) * r), pz = snapV(z + Math.sin(a) * r); if (fitsAt(def, px, pz, rot)) return [px, pz]; }
  }
  return null;
}
function wallSnap(def, x, z, rot) {
  const [hx, hz] = halfExt(def, rot); const SN = 10;
  for (const s of R.segs) {
    let nx = x, nz = z;
    if (s.n[1] !== 0) {
      const lo = Math.min(s.a[0], s.b[0]), hi = Math.max(s.a[0], s.b[0]); if (x + hx <= lo || x - hx >= hi) continue;
      if (s.n[1] > 0 && Math.abs(z - hz - s.pz) < SN) nz = s.pz + hz; else if (s.n[1] < 0 && Math.abs(z + hz - s.pz) < SN) nz = s.pz - hz; else continue;
    } else {
      const lo = Math.min(s.a[1], s.b[1]), hi = Math.max(s.a[1], s.b[1]); if (z + hz <= lo || z - hz >= hi) continue;
      if (s.n[0] > 0 && Math.abs(x - hx - s.px) < SN) nx = s.px + hx; else if (s.n[0] < 0 && Math.abs(x + hx - s.px) < SN) nx = s.px - hx; else continue;
    }
    if (fitsAt(def, nx, nz, rot)) { x = nx; z = nz; }
  }
  return [x, z];
}
function segDist(s, x, z) {
  const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1]; const t = clamp(((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (s.L * s.L), 0, 1);
  return Math.hypot(x - (s.a[0] + dx * t), z - (s.a[1] + dz * t));
}
function setOnSeg(it, s, u, inward) {
  it.x = s.px + s.ax[0] * u + s.n[0] * inward; it.z = s.pz + s.ax[1] * u + s.n[1] * inward;
  it.rot = ((Math.round(s.rotY * 180 / Math.PI) % 360) + 360) % 360; it.seg = s.id;
}
function placeItem(it, maxR) {
  const def = DEFS[it.t]; const H = S.room.h;
  it.invalid = false;
  if (def.mount === 'wall' || def.mount === 'opening') {
    const cands = R.segs.filter(s => s.L >= def.w + 4); if (!cands.length) { it.invalid = true; return 0; }
    let best = cands[0], bd = Infinity; for (const s of cands) { const d = segDist(s, it.x, it.z); if (d < bd) { bd = d; best = s; } }
    let u = (it.x - best.px) * best.ax[0] + (it.z - best.pz) * best.ax[1];
    u = clamp(snapV(u), -best.L / 2 + def.w / 2 + 2, best.L / 2 - def.w / 2 - 2);
    setOnSeg(it, best, u, def.mount === 'opening' ? -WALL_T / 2 : def.d / 2);
    it.elev = clamp(Math.round(it.elev ?? def.elev ?? 0), 0, Math.max(0, H - def.h - (def.mount === 'opening' ? 3 : 0)));
    return it.elev;
  }
  delete it.seg;
  it.rot = ((it.rot % 360) + 360) % 360;
  const [hx, hz] = halfExt(def, it.rot);
  let x = clamp(snapV(it.x), R.minX + hx, Math.max(R.minX + hx, R.maxX - hx)), z = clamp(snapV(it.z), R.minZ + hz, Math.max(R.minZ + hz, R.maxZ - hz));
  const p = nearestFit(def, x, z, it.rot, maxR);
  if (p) { [x, z] = wallSnap(def, p[0], p[1], it.rot); } else it.invalid = true;
  it.x = Math.round(x * 2) / 2; it.z = Math.round(z * 2) / 2;
  if (def.mount === 'ceiling') return H - def.h;
  if (def.onTop) return supportHeight(it);
  return 0;
}
function supportHeight(it) {
  let best = 0;
  for (const o of S.items) {
    if (o.id === it.id) continue; const od = DEFS[o.t];
    if (od.onTop || od.ground || od.mount !== 'floor') continue;
    if (pointInRect(it.x, it.z, rects(o)[0])) { const oo = objs.get(o.id); const top = (oo ? oo.y : 0) + od.h; if (top > best && top < 200) best = top; }
  }
  return best;
}
function rects(it) {
  const def = DEFS[it.t]; const a = rad(it.rot); const loc = [];
  if (def.mount === 'opening') {
    if (def.swing) { const lw = def.w - 14; loc.push({ cx: 0, cz: WALL_T / 2 + lw / 2, hw: lw / 2, hd: lw / 2, y0: 0, y1: def.h }); }
    else loc.push({ cx: 0, cz: WALL_T / 2, hw: def.w / 2, hd: 3, y0: it.elev ?? def.elev, y1: (it.elev ?? def.elev) + def.h });
  } else if (def.hit) loc.push({ cx: def.hit.x || 0, cz: def.hit.z || 0, hw: def.hit.w / 2, hd: def.hit.d / 2 });
  else loc.push({ cx: 0, cz: 0, hw: def.w / 2, hd: def.d / 2 });
  const cs = Math.cos(a), sn = Math.sin(a);
  return loc.map(l => ({ x: it.x + l.cx * cs + l.cz * sn, z: it.z - l.cx * sn + l.cz * cs, hw: l.hw, hd: l.hd, a, y0: l.y0, y1: l.y1 }));
}
function pointInRect(px, pz, r) { const dx = px - r.x, dz = pz - r.z, cs = Math.cos(r.a), sn = Math.sin(r.a); return Math.abs(dx * cs - dz * sn) <= r.hw && Math.abs(dx * sn + dz * cs) <= r.hd; }
function rectOverlap(A, B) {
  const axes = [[Math.cos(A.a), -Math.sin(A.a)], [Math.sin(A.a), Math.cos(A.a)], [Math.cos(B.a), -Math.sin(B.a)], [Math.sin(B.a), Math.cos(B.a)]];
  const corners = r => { const ux = [Math.cos(r.a), -Math.sin(r.a)], uz = [Math.sin(r.a), Math.cos(r.a)]; const out = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push([r.x + ux[0] * r.hw * sx + uz[0] * r.hd * sz, r.z + ux[1] * r.hw * sx + uz[1] * r.hd * sz]); return out; };
  const ca = corners(A), cb = corners(B);
  for (const ax of axes) { let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; for (const c of ca) { const p = c[0] * ax[0] + c[1] * ax[1]; a0 = Math.min(a0, p); a1 = Math.max(a1, p); } for (const c of cb) { const p = c[0] * ax[0] + c[1] * ax[1]; b0 = Math.min(b0, p); b1 = Math.max(b1, p); } if (a1 - 0.8 <= b0 || b1 - 0.8 <= a0) return false; }
  return true;
}
function collides(a, b) {
  const da = DEFS[a.t], db = DEFS[b.t];
  if (da.ground || db.ground) return false;
  if (da.mount === 'opening' && db.mount === 'opening') return false;
  if ((da.tuck && db.isTable) || (db.tuck && da.isTable)) return false;
  const yr = (it, r) => { if (r.y0 !== undefined) return [r.y0, r.y1]; const o = objs.get(it.id); const y = o ? o.y : 0; return [y, y + DEFS[it.t].h]; };
  for (const ra of rects(a)) for (const rb of rects(b)) { const [a0, a1] = yr(a, ra), [b0, b1] = yr(b, rb); if (Math.min(a1, b1) - Math.max(a0, b0) <= 1) continue; if (rectOverlap(ra, rb)) return true; }
  return false;
}
let collisions = new Map(), blocked = new Map();
function clearZone(it) {
  const def = DEFS[it.t]; const c = def.clear; if (!c) return null;
  const n = c.front || c.back, sg = c.front ? 1 : -1, a = rad(it.rot), lz = sg * (def.d / 2 + n / 2);
  return { x: it.x + lz * Math.sin(a), z: it.z + lz * Math.cos(a), hw: def.w / 2 - 1, hd: n / 2 - 0.6, a };
}
function rectInside(r) {
  const cs = Math.cos(r.a), sn = Math.sin(r.a); const nx = Math.max(1, Math.ceil(r.hw / 10)), nz = Math.max(1, Math.ceil(r.hd / 10));
  const t = (lx, lz) => R.inside(r.x + lx * cs + lz * sn, r.z - lx * sn + lz * cs);
  for (let i = 0; i <= nx; i++) { const lx = -r.hw + 2 * r.hw * i / nx; if (!t(lx, -r.hd) || !t(lx, r.hd)) return false; }
  for (let i = 0; i <= nz; i++) { const lz = -r.hd + 2 * r.hd * i / nz; if (!t(-r.hw, lz) || !t(r.hw, lz)) return false; }
  return true;
}
function zoneBlockers(it) {
  const z = clearZone(it); if (!z) return null;
  const res = { wall: !rectInside(z), by: [] };
  for (const o of S.items) {
    if (o.id === it.id) continue; const d = DEFS[o.t];
    if (d.ground || d.tuck || d.onTop || d.mount === 'ceiling' || d.mount === 'opening') continue;
    const oy = objs.get(o.id)?.y || 0; if (oy >= 60 || oy + d.h <= 1) continue;
    if (rects(o).some(r => rectOverlap(z, r))) res.by.push(o.id);
  }
  return res.wall || res.by.length ? res : null;
}
function updateCollisions() {
  collisions = new Map(); blocked = new Map(); const L = S.items;
  const add = (a, b) => { if (!collisions.has(a)) collisions.set(a, []); if (b) collisions.get(a).push(b); };
  for (const it of L) if (it.invalid) add(it.id);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (collides(L[i], L[j])) { add(L[i].id, L[j].id); add(L[j].id, L[i].id); }
  for (const it of L) { const b = zoneBlockers(it); if (b) blocked.set(it.id, b); }
  for (const [id, o] of objs) { const bad = collisions.has(id) || blocked.has(id); if (o.outline) o.outline.material = bad ? outlineBad : outlineOk; if (o.zone) o.zone.material = blocked.has(id) ? zoneBad : zoneOk; }
}
const isBad = id => collisions.has(id) || blocked.has(id);

/* ================================================================== */
/* Item objects                                                        */
/* ================================================================== */
const outlineOk = new THREE.LineBasicMaterial({ color: '#2f7cf6', depthTest: false, transparent: true });
const outlineBad = new THREE.LineBasicMaterial({ color: '#ef3b2d', depthTest: false, transparent: true });
const zoneOk = new THREE.MeshBasicMaterial({ color: '#4d8fe8', transparent: true, opacity: 0.18, depthWrite: false });
const zoneBad = new THREE.MeshBasicMaterial({ color: '#ef3b2d', transparent: true, opacity: 0.3, depthWrite: false });
const colorHex = it => { const d = DEFS[it.t]; return d.colorKey ? (PAL[it.col]?.c || d.baseColor) : null; };
function defaultCol(def) { return def.colorKey ? nearestPalette(def.baseColor) : null; }
function createObj(it) {
  const def = DEFS[it.t]; const root = new THREE.Group(); root.userData.itemId = it.id;
  const inner = buildItem(def, 0, colorHex(it));
  inner.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o.userData.noShadow) o.castShadow = false; } });
  root.add(inner); itemsG.add(root);
  const o = { root, def, y: 0, key: it.t + '|' + it.col, outline: null }; objs.set(it.id, o); return o;
}
function removeObj(id) { const o = objs.get(id); if (o) { itemsG.remove(o.root); objs.delete(id); } }
function applyTransform(it) { const o = objs.get(it.id); if (o) { o.root.position.set(it.x, o.y, it.z); o.root.rotation.y = rad(it.rot); if (o.zone) o.zone.position.y = 0.8 - o.y; } }
function syncObjects() {
  const ids = new Set(S.items.map(i => i.id));
  for (const id of [...objs.keys()]) if (!ids.has(id)) removeObj(id);
  for (const it of S.items) { const o = objs.get(it.id); if (o && o.key !== it.t + '|' + it.col) removeObj(it.id); if (!objs.get(it.id)) createObj(it); }
}
function placeAll() {
  for (const pass of [0, 1]) for (const it of S.items) { const def = DEFS[it.t]; if (!!def.onTop !== !!pass) continue; const y = placeItem(it); const o = objs.get(it.id); if (o) { o.y = y; applyTransform(it); } }
}
function refreshAll() { S.items = S.items.filter(i => DEFS[i.t]); syncObjects(); placeAll(); buildWalls(); updateCollisions(); setSelVisual(); updateQuest(); req(); }
function moveItem(it, maxR) {
  const def = DEFS[it.t]; const o = objs.get(it.id); o.y = placeItem(it, maxR); applyTransform(it);
  for (const s of S.items) if (DEFS[s.t].onTop && s.id !== it.id) { const so = objs.get(s.id); so.y = placeItem(s); applyTransform(s); }
  if (def.mount === 'opening') buildWalls(); else updateWallVisibility();
  updateCollisions(); req();
}

/* ================================================================== */
/* Selection                                                           */
/* ================================================================== */
const outlineGeo = new Map();
function select(id) { S.sel = id; setSelVisual(); renderInspector(); req(); }
function setSelVisual() {
  for (const [id, o] of objs) {
    if (id === S.sel) {
      if (!o.outline) { const d = o.def; if (!outlineGeo.has(d.id)) { const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(d.w + 4, d.h + 4, d.d + 4)); g.translate(0, d.h / 2, 0); outlineGeo.set(d.id, g); } o.outline = new THREE.LineSegments(outlineGeo.get(d.id), outlineOk); o.outline.layers.set(1); o.outline.renderOrder = 999; o.root.add(o.outline); }
      o.outline.material = isBad(id) ? outlineBad : outlineOk;
      const c = o.def.clear;
      if (c && !o.zone) { const n = c.front || c.back, sg = c.front ? 1 : -1; const g = new THREE.PlaneGeometry(o.def.w - 2, n - 1); g.rotateX(-Math.PI / 2); o.zone = new THREE.Mesh(g, zoneOk); o.zone.position.set(0, 0.8 - o.y, sg * (o.def.d / 2 + n / 2)); o.zone.layers.set(1); o.zone.renderOrder = 5; o.root.add(o.zone); }
      if (o.zone) o.zone.material = blocked.has(id) ? zoneBad : zoneOk;
    } else { if (o.outline) { o.root.remove(o.outline); o.outline = null; } if (o.zone) { o.root.remove(o.zone); o.zone.geometry.dispose(); o.zone = null; } }
  }
  if (S.sel && !objs.has(S.sel)) S.sel = null;
}
const selItem = () => S.items.find(i => i.id === S.sel);
const isPuzzle = () => S.mode === 'quest' || S.mode === 'endless';
const locked = it => isPuzzle() && DEFS[it.t].mount === 'opening';
let EP = null; // current endless puzzle
const curQ = () => S.mode === 'endless' ? EP : QUESTS[S.qi];
const charOf = q => typeof q.who === 'string' ? CHARACTERS[q.who] : q.who;
function finalize(raw) {
  const inv = [];
  for (const [t, , , , col] of raw.sol) { const k = t + '|' + (col || ''); const e = inv.find(x => x.k === k); if (e) e.n++; else inv.push({ k, t, col: col || null, n: 1 }); }
  return { ...raw, inv, room: { grid: raw.grid, floor: raw.floor, wall: raw.wall } };
}

/* ================================================================== */
/* Pointer interaction                                                 */
/* ================================================================== */
function setRay(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, cam); }
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(e) {
  setRay(e);
  for (const h of raycaster.intersectObjects(itemsG.children, true)) { if (h.object.isLineSegments || !visibleChain(h.object)) continue; let o = h.object; while (o && !o.userData.itemId) o = o.parent; if (o) return { id: o.userData.itemId, point: h.point }; }
  return null;
}
function onDown(e) {
  pointers.add(e.pointerId);
  if (S.mode === 'home') return;
  if (pointers.size > 1) { if (drag) endDrag(); down = null; return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  const hit = pick(e); if (!hit) return;
  const it = S.items.find(i => i.id === hit.id); if (!it) return;
  if (S.sel !== it.id) select(it.id);
  if (locked(it)) return;
  const def = DEFS[it.t]; const py = def.mount === 'floor' && !def.onTop ? Math.min(hit.point.y, def.h) : hit.point.y;
  drag = { id: it.id, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -py), ox: it.x - hit.point.x, oz: it.z - hit.point.z, moved: false, pid: e.pointerId, sx: e.clientX, sy: e.clientY };
  controls.enabled = false; try { canvas.setPointerCapture(e.pointerId); } catch { }
}
const tmpV = new THREE.Vector3();
function onMove(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
  setRay(e); const p = raycaster.ray.intersectPlane(drag.plane, tmpV); if (!p) return;
  const it = S.items.find(i => i.id === drag.id); if (!it) return;
  it.x = p.x + drag.ox; it.z = p.z + drag.oz; drag.moved = true; document.body.classList.add('dragging');
  moveItem(it, 160); refreshWarn(); if (isPuzzle()) renderQuest();
}
function endDrag() { controls.enabled = true; document.body.classList.remove('dragging'); if (drag && drag.moved) { drag = null; commit(); } drag = null; }
function onUp(e) {
  pointers.delete(e.pointerId);
  if (drag && e.pointerId === drag.pid) { endDrag(); down = null; return; }
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 600 && !pick(e) && S.sel) select(null);
  down = null;
}

/* ================================================================== */
/* Editing                                                             */
/* ================================================================== */
function viewNormalScore(s) { return S.view === '2d' ? s.n[1] : (cam.position.x - controls.target.x) * s.n[0] + (cam.position.z - controls.target.z) * s.n[1]; }
const freeOf = it => !S.items.some(o => o.id !== it.id && collides(it, o));
function addItem(t) {
  const def = DEFS[t]; if (!def) return;
  const it = { id: 'i' + (uid++), t, x: R.cx, z: R.cz, rot: 0, col: defaultCol(def) };
  if (def.mount === 'wall' || def.mount === 'opening') it.elev = def.elev;
  S.items.push(it); const o = createObj(it);
  const tryPos = () => { o.y = placeItem(it); applyTransform(it); return !it.invalid && freeOf(it); };
  let ok = false;
  if (def.mount !== 'floor' || def.wall) {
    const segs = [...R.segs].filter(s => s.L >= def.w + 4).sort((a, b) => viewNormalScore(b) - viewNormalScore(a) || b.L - a.L);
    outer: for (const s of segs) for (let k = 0; k <= s.L / 2; k += 10) for (const sg of [1, -1]) {
      const u = sg * k; if (Math.abs(u) > s.L / 2 - def.w / 2) continue;
      setOnSeg(it, s, u, def.mount === 'opening' ? -WALL_T / 2 : def.d / 2);
      if (tryPos()) { ok = true; break outer; }
    }
  }
  if (!ok) {
    outer2: for (let r = 0; r < 800; r += 15) { const n = Math.max(1, Math.round(r / 8)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; it.x = R.cx + Math.cos(a) * r; it.z = R.cz + Math.sin(a) * r; it.rot = 0; if (tryPos()) { ok = true; break outer2; } it.rot = 90; if (tryPos()) { ok = true; break outer2; } } }
    if (!ok) { it.x = R.cx; it.z = R.cz; it.rot = 0; tryPos(); }
  }
  if (def.mount === 'opening') buildWalls(); else updateWallVisibility();
  updateCollisions(); select(it.id); commit();
  toast(ok ? `${def.label} ist da!` : `Kein freier Platz – schieb ein bisschen herum`);
}
function rotateSel(d) { const it = selItem(); if (!it || locked(it)) return; if (DEFS[it.t].mount !== 'floor') { toast('Das hängt an der Wand – einfach ziehen!'); return; } it.rot = ((it.rot + d) % 360 + 360) % 360; moveItem(it); commit(); }
function deleteSel() { const it = selItem(); if (!it) return; if (locked(it)) { toast('Türen und Fenster sind in Quests fest eingebaut'); return; } S.items = S.items.filter(i => i.id !== it.id); removeObj(it.id); S.sel = null; if (DEFS[it.t].mount === 'opening') buildWalls(); placeAll(); updateCollisions(); renderInspector(); commit(); req(); }
function duplicateSel() {
  const it = selItem(); if (!it || locked(it)) return; const def = DEFS[it.t];
  const n = { ...it, id: 'i' + (uid++) }; S.items.push(n); createObj(n);
  const a = rad(it.rot); n.x += Math.cos(a) * (def.w + 5); n.z -= Math.sin(a) * (def.w + 5); moveItem(n);
  if (!freeOf(n)) { n.x = it.x - Math.cos(a) * (def.w + 5); n.z = it.z + Math.sin(a) * (def.w + 5); moveItem(n); }
  select(n.id); commit();
}
function setColor(col) { const it = selItem(); if (!it) return; it.col = col; syncObjects(); placeAll(); updateWallVisibility(); setSelVisual(); updateCollisions(); commit(); req(); }

/* ================================================================== */
/* History & persistence                                               */
/* ================================================================== */
let hist = [], hi = -1;
const snapshot = () => JSON.stringify({ room: S.room, items: S.items.map(({ id, t, x, z, rot, col, elev }) => ({ id, t, x, z, rot, col, elev })) });
function storeKey() { return S.mode === 'quest' ? 'rd2.q.' + QUESTS[S.qi].id : S.mode === 'endless' ? 'rd2.e.cur' : 'rd2.free'; }
function commit() {
  const s = snapshot();
  if (hist[hi] !== s) { hist.splice(hi + 1); hist.push(s); if (hist.length > 100) hist.shift(); hi = hist.length - 1; if (S.mode !== 'home') lsSet(storeKey(), s); updateUndo(); }
  updateQuest(); renderInspector();
}
function resetHistory() { hist = []; hi = -1; commit(); }
function restore(s, keepCam) {
  const o = typeof s === 'string' ? JSON.parse(s) : s; S.room = o.room; S.items = o.items.filter(i => DEFS[i.t]);
  for (const it of S.items) { if (it.col === undefined || it.col === null || (it.col && !PAL[it.col])) it.col = defaultCol(DEFS[it.t]); const n = parseInt(String(it.id).slice(1)); if (n >= uid) uid = n + 1; }
  if (!S.items.some(i => i.id === S.sel)) S.sel = null;
  for (const id of [...objs.keys()]) removeObj(id);
  buildRoom(); refreshAll(); renderInspector(); if (!keepCam) resetCamera();
}
function undo() { if (hi > 0) { hi--; restore(hist[hi], true); lsSet(storeKey(), hist[hi]); updateUndo(); updateQuest(); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi], true); lsSet(storeKey(), hist[hi]); updateUndo(); updateQuest(); } }
function updateUndo() { $('#btn-undo').disabled = hi <= 0; $('#btn-redo').disabled = hi >= hist.length - 1; }

function itemsFromSpec(list) {
  computeRoom(); const out = [];
  for (const e of list) {
    const def = DEFS[e.t]; if (!def) continue;
    const it = { id: 'i' + (uid++), t: e.t, x: e.x ?? 0, z: e.z ?? 0, rot: e.rot ?? 0, col: e.col || defaultCol(def) };
    if (def.mount !== 'floor') it.elev = e.elev ?? def.elev;
    if (e.c) { it.x = R.x0 + e.c[0] * CELL; it.z = R.z0 + e.c[1] * CELL; }
    if (e.rx !== undefined) { it.x = R.x0 + e.rx; it.z = R.z0 + e.rz; }
    if (e.side) {
      const inward = def.mount === 'opening' ? -WALL_T / 2 : def.d / 2; const u = e.u || 0;
      if (e.side === 'N') { it.x = u; it.z = R.minZ + inward; it.rot = 0; } if (e.side === 'S') { it.x = u; it.z = R.maxZ - inward; it.rot = 180; }
      if (e.side === 'W') { it.z = u; it.x = R.minX + inward; it.rot = 90; } if (e.side === 'E') { it.z = u; it.x = R.maxX - inward; it.rot = 270; }
    }
    out.push(it);
  }
  return out;
}
function loadPreset(id, silent) {
  const p = PRESETS.find(x => x.id === id); if (!p) return;
  uid = 1; S.room = JSON.parse(JSON.stringify(p.room)); S.room.h = S.room.h || 250; S.room.shape = 'custom'; S.sel = null;
  S.items = itemsFromSpec(p.items);
  restore(snapshot()); resetHistory();
  if (!silent) toast(`„${p.name}“ geladen`);
}
function encodeShare() {
  const data = { g: S.room.grid, f: [S.room.floor.p, S.room.floor.c], w: S.room.wall, i: S.items.map(it => { const a = [it.t, Math.round(it.x), Math.round(it.z), Math.round(it.rot), it.col || '']; if (DEFS[it.t].mount !== 'floor') a.push(Math.round(it.elev || 0)); return a; }) };
  return location.href.split('#')[0] + '#r=' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeShare(hash) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(hash.replace(/^#r=/, '').replace(/-/g, '+').replace(/_/g, '/')))));
    return { room: { grid: d.g, h: 250, floor: { p: d.f[0], c: d.f[1] }, wall: d.w, shape: 'custom' }, items: d.i.filter(a => DEFS[a[0]]).map((a, k) => ({ id: 'i' + (k + 1), t: a[0], x: a[1], z: a[2], rot: a[3], col: a[4] || null, elev: a[5] })) };
  } catch { return null; }
}

/* ================================================================== */
/* Modes                                                               */
/* ================================================================== */
let fig = null, figAnim = 0;
function clearFigure() { if (fig) { scene.remove(fig); fig = null; } }
function goHome() {
  S.mode = 'home'; S.sel = null; clearFigure(); document.body.dataset.mode = 'home'; document.body.classList.remove('cat-open'); renderInspector(); closeModal();
  if (S.view === '2d') setView('3d');
  showHome('start'); resetCamera(); req();
}
function enterMode(mode) { S.mode = mode; document.body.dataset.mode = mode; clearFigure(); hideHome(); if (S.view === '2d') setView('3d'); }
function startFree() {
  enterMode('free');
  const saved = lsGet('rd2.free');
  try { if (saved) restore(saved); else loadPreset('wohnzimmer', true); } catch { loadPreset('wohnzimmer', true); }
  resetHistory(); rollBackground(); catFilter = 'all'; search = ''; renderTopbar(); renderCatalogChips(); renderCatalog(); resize(); resetCamera();
}
function startQuest(i) {
  const q = QUESTS[i]; enterMode('quest'); S.qi = i;
  const saved = lsGet('rd2.q.' + q.id);
  try { if (saved) restore(saved); else freshQuest(q); } catch { freshQuest(q); }
  tips = store.get('rd2.tips.' + q.id) || 0;
  resetHistory(); rollBackground(); questOpen = !isSmall();
  renderTopbar(); renderCatalogChips(); renderCatalog(); resize(); resetCamera();
  wonShown = evalQuest().every(r => r.done);
  renderQuest();
  if (wonShown) spawnFigure(false);
  if (!saved) showIntro(q);
}
function freshQuest(q) {
  uid = 1; S.room = { grid: q.room.grid, h: 250, floor: { ...q.room.floor }, wall: q.room.wall, shape: 'custom' }; S.sel = null;
  S.items = itemsFromSpec(q.open.map(([t, x, z]) => ({ t, rx: x, rz: z }))); restore(snapshot());
}
function resetQuest() { const q = curQ(); try { localStorage.removeItem(storeKey()); } catch { } tips = 0; saveTips(); clearFigure(); freshQuest(q); resetHistory(); wonShown = false; renderQuest(); renderCatalog(); toast('Level neu gestartet'); }

/* ---------------- quest logic ---------------- */
let tips = 0;
function invStatus() {
  const q = curQ(); const used = new Set();
  const order = q.inv.map((e, i) => i).sort((a, b) => (q.inv[b].col ? 1 : 0) - (q.inv[a].col ? 1 : 0));
  const res = [];
  for (const i of order) {
    const e = q.inv[i]; let have = 0, any = 0;
    for (const it of S.items) { if (it.t !== e.t || used.has(it.id)) continue; any++; if (have >= e.n) continue; if (e.col && it.col !== e.col) continue; used.add(it.id); have++; }
    res[i] = { ...e, have, placed: S.items.filter(it => it.t === e.t).length };
  }
  return res;
}
function evalQuest() {
  const inv = invStatus();
  const res = inv.map(e => ({ text: DEFS[e.t].label, done: e.have >= e.n, color: e.col, have: e.have, need: e.n, t: e.t }));
  const anyItems = S.items.some(i => DEFS[i.t].mount !== 'opening');
  res.push({ text: 'Nichts stößt aneinander', done: anyItems && collisions.size === 0, rule: true });
  res.push({ text: 'Alles lässt sich benutzen', done: anyItems && blocked.size === 0, rule: true, hint: 'Türen, Schubladen, Stühle & Co. brauchen Platz' });
  return res;
}
let questOpen = true, wonShown = false;
function updateQuest() {
  if (!isPuzzle()) return;
  const r = evalQuest(); renderQuest(); if (!drag) renderCatalog();
  const all = r.every(x => x.done);
  if (all && !wonShown && !drag) { wonShown = true; celebrate(); }
  if (!all && wonShown && !drag) { wonShown = false; clearFigure(); }
}
const starsFor = n => Math.max(1, 3 - n);
function renderQuest() {
  const el = $('#quest'); if (!isPuzzle()) { el.innerHTML = ''; el.className = 'panel quest hidden'; return; }
  const q = curQ(), ch = charOf(q); const r = evalQuest(); const endless = S.mode === 'endless';
  const done = r.filter(x => x.done).length, all = done === r.length;
  const mood = all ? 'happy' : done >= r.length - 2 ? 'neutral' : 'sad';
  const st = starsFor(tips);
  el.className = 'panel quest ' + (questOpen ? 'open' : '') + (all ? ' won' : '');
  el.innerHTML = `
    <button class="q-head" data-q="toggle" aria-expanded="${questOpen}">
      <span class="q-ava">${avatar(ch, mood)}</span>
      <span class="q-who"><b>${ch.name}</b><small>${endless ? (q.daily ? 'Tagesrätsel · ' + q.title : `Raum ${q.n} · ${q.title}`) : `Level ${S.qi + 1} · ${q.title}`}</small></span>
      <span class="q-count ${all ? 'ok' : ''}">${done}/${r.length}</span>
    </button>
    <div class="q-body">
      <div class="bubble">${all ? q.happy : q.intro}</div>
      <ul class="checks">${r.map(x => `<li class="${x.done ? 'done' : ''} ${x.rule ? 'rule' : ''}"><i>${x.done ? ICONS.check : ''}</i><span>${x.text}${x.need > 1 ? ` <em>${x.have}/${x.need}</em>` : ''}${x.hint && !x.done ? `<small>${x.hint}</small>` : ''}</span>${x.color ? `<b class="dot" style="background:${PAL[x.color].c}" title="${PAL[x.color].n}"></b>` : ''}</li>`).join('')}</ul>
      ${all ? `<div class="q-win"><div class="stars">${[0, 1, 2].map(i => `<span class="${i < st ? '' : 'off'}">${ICONS.star}</span>`).join('')}</div>${tips ? `<p class="hint">${tips} Tipp${tips > 1 ? 's' : ''} benutzt – schaffst du es auch ohne?</p>` : ''}${endless ? (q.daily ? '' : `<p class="hint">Serie: ${E.run ? E.run.streak : 0} ${(E.run && E.run.streak === 1) ? 'Raum' : 'Räume'} am Stück</p><button class="btn primary big wide" data-q="next"><span>Nächster Raum</span>${ICONS.arrow}</button>`) : S.qi < QUESTS.length - 1 ? `<button class="btn primary big wide" data-q="next"><span>Nächstes Level</span>${ICONS.arrow}</button>` : `<p class="hint">Du hast alle Level geschafft!</p>`}<button class="btn wide" data-q="levels">Übersicht</button></div>`
      : `<div class="btn-row"><button class="btn small" data-q="tip">${ICONS.bulb}<span>Tipp</span></button><button class="btn small" data-q="reset">${ICONS.undo}<span>Neu starten</span></button>${endless && !q.daily ? `<button class="btn small" data-q="skip">${ICONS.arrow}<span>Anderer Raum</span></button>` : ''}</div>`}
    </div>`;
}
function celebrate() {
  const q = curQ(); const st = starsFor(tips);
  if (S.mode === 'quest') { progress[q.id] = Math.max(+progress[q.id] || 0, st); store.set('rd2.progress', progress); }
  else if (!E.cur || !E.cur.won) {
    E.solved++; E.stars += st;
    if (q.daily) E.daily[q.dayKey] = Math.max(E.daily[q.dayKey] || 0, st);
    else if (E.run) { E.run.streak++; E.run.stars += st; E.best = Math.max(E.best, E.run.streak); }
    if (E.cur) E.cur.won = true; saveE();
  }
  questOpen = true; renderQuest(); spawnFigure(true); confetti();
  toast(`${charOf(q).name} ist glücklich!`);
}
function solWorld(e) { return { t: e[0], x: R.x0 + e[1], z: R.z0 + e[2], rot: ((e[3] % 360) + 360) % 360, col: e[4] || null }; }
function matchSolution() {
  const q = curQ(); const used = new Set(); const ok = [];
  q.sol.forEach((e, i) => { const w = solWorld(e); const def = DEFS[w.t];
    const it = S.items.find(it => !used.has(it.id) && it.t === w.t && Math.hypot(it.x - w.x, it.z - w.z) < 12 && (def.mount !== 'floor' || def.w === def.d || Math.abs(((it.rot - w.rot) % 360 + 360) % 360) < 1) && (!w.col || it.col === w.col));
    if (it) { used.add(it.id); ok[i] = it.id; } });
  return { ok, used };
}
function giveTip() {
  const q = curQ(); const { ok, used } = matchSolution();
  const i = q.sol.findIndex((e, k) => !ok[k]); if (i < 0) { toast('Alles steht schon richtig – schau nach roten Rahmen!'); return; }
  const w = solWorld(q.sol[i]); const def = DEFS[w.t];
  let it = S.items.find(o => o.t === w.t && !used.has(o.id));
  if (!it) { it = { id: 'i' + (uid++), t: w.t, x: w.x, z: w.z, rot: w.rot, col: w.col || defaultCol(def) }; if (def.mount !== 'floor') it.elev = def.elev; S.items.push(it); createObj(it); }
  it.x = w.x; it.z = w.z; it.rot = w.rot; if (w.col) it.col = w.col;
  syncObjects(); placeAll(); buildWalls(); updateCollisions(); setSelVisual();
  tips++; saveTips(); select(it.id); commit();
  toast(`Tipp: ${def.label} steht jetzt richtig`);
}
// debug / test helper: place the whole reference solution
function applySolution(i) {
  startQuest(i); closeModal(); const q = QUESTS[i];
  S.items = S.items.filter(it => DEFS[it.t].mount === 'opening');
  for (const e of q.sol) { const w = solWorld(e); const def = DEFS[w.t]; const it = { id: 'i' + (uid++), ...w, col: w.col || defaultCol(def) }; if (def.mount !== 'floor') it.elev = def.elev; S.items.push(it); }
  syncObjects(); placeAll(); buildWalls(); updateCollisions();
  const name = id => { const it = S.items.find(x => x.id === id); return it ? it.t : id; };
  const moved = S.items.filter(it => DEFS[it.t].mount === 'floor').map(it => { const e = q.sol.map(solWorld).find(w => w.t === it.t && Math.hypot(it.x - w.x, it.z - w.z) < 12); return e ? null : it.t + '@' + (it.x - R.x0) + ',' + (it.z - R.z0); }).filter(Boolean);
  return { level: i + 1, coll: [...collisions.entries()].map(([k, v]) => name(k) + '>' + v.map(name).join(',')), blocked: [...blocked.entries()].map(([k, v]) => name(k) + (v.wall ? '[wall]' : '') + '>' + v.by.map(name).join(',')), invalid: S.items.filter(i => i.invalid).map(i => i.t), moved, done: evalQuest().every(r => r.done) };
}

/* ---------------- endless mode ---------------- */
let E = store.get('rd2.endless') || {}; E = { best: 0, solved: 0, stars: 0, daily: {}, run: null, cur: null, ...E };
function saveE() { store.set('rd2.endless', E); }
function saveTips() { if (S.mode === 'quest') store.set('rd2.tips.' + QUESTS[S.qi].id, tips); else if (E.cur) { E.cur.tips = tips; saveE(); } }
const dayKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
// place the reference solution with the real engine and report problems
function checkPuzzle(q) {
  uid = 1; S.room = { grid: q.room.grid, h: 250, floor: { ...q.room.floor }, wall: q.room.wall, shape: 'custom' }; S.sel = null;
  computeRoom();
  S.items = itemsFromSpec(q.open.map(([t, x, z]) => ({ t, rx: x, rz: z })));
  for (const e of q.sol) { const w = solWorld(e); const def = DEFS[w.t]; const it = { id: 'i' + (uid++), ...w, col: w.col || defaultCol(def) }; if (def.mount !== 'floor') it.elev = def.elev; S.items.push(it); }
  syncObjects(); placeAll(); buildRoom(); buildWalls(); updateCollisions();
  const moved = S.items.filter(it => DEFS[it.t].mount === 'floor').filter(it => !q.sol.map(solWorld).some(w => w.t === it.t && Math.hypot(it.x - w.x, it.z - w.z) < 12));
  const okOpen = S.items.filter(it => DEFS[it.t].mount === 'opening').every(it => !it.invalid);
  return { ok: collisions.size === 0 && blocked.size === 0 && !moved.length && okOpen, coll: collisions.size, blocked: blocked.size, moved: moved.map(m => m.t) };
}
function makeEndless(seed, n, daily) {
  for (let k = 0; k < 8; k++) {
    const raw = generate(seed + k * 7777, n); if (!raw) continue;
    const q = finalize({ ...raw, daily: !!daily, dayKey: daily ? seed : null, n });
    const prevMode = S.mode; S.mode = 'endless'; EP = q; const chk = checkPuzzle(q); S.mode = prevMode;
    if (chk.ok) return q;
  }
  return null;
}
function startEndless(kind, now) {
  if (!now) { toast('Raum wird gebaut …'); setTimeout(() => startEndless(kind, true), 60); return; }
  if (kind === 'new' || (kind === 'continue' && !E.run)) { E.run = { seed: Math.floor(Math.random() * 1e9), n: 1, streak: 0, stars: 0 }; E.cur = null; }
  const daily = kind === 'daily';
  const seed = daily ? dayKey() : E.run.seed + (E.run.skip || 0) * 31337, n = daily ? 6 : E.run.n;
  enterMode('endless');
  const q = makeEndless(seed, n, daily);
  if (!q) { toast('Hoppla – versuch es noch einmal'); goHome(); return; }
  EP = q;
  const key = (daily ? 'd' : 'r') + seed + '_' + n;
  const resume = E.cur && E.cur.key === key;
  if (!resume) E.cur = { key, tips: 0, won: false };
  saveE();
  freshQuest(q);
  const saved = resume ? lsGet('rd2.e.cur') : null;
  if (saved) { try { restore(saved); } catch { freshQuest(q); } }
  tips = E.cur.tips || 0;
  resetHistory(); rollBackground(); questOpen = !isSmall();
  renderTopbar(); renderCatalogChips(); renderCatalog(); resize(); resetCamera();
  wonShown = evalQuest().every(r => r.done); renderQuest();
  if (wonShown) spawnFigure(false);
  if (!saved) showIntro(q);
}
function nextEndless() { if (!E.run) return; E.run.n++; E.run.skip = 0; E.cur = null; saveE(); lsSet('rd2.e.cur', ''); startEndless('continue'); }
function skipEndless() { if (!E.run) return; E.run.skip = (E.run.skip || 0) + 1; if (E.run.streak) toast('Serie beendet – neuer Raum'); E.run.streak = 0; E.cur = null; saveE(); lsSet('rd2.e.cur', ''); startEndless('continue'); }
function spawnFigure(animate) {
  clearFigure(); const q = curQ(); const ch = charOf(q);
  fig = figure(ch); const def = DEFS.pouf; const ps = { id: '__fig', t: 'pouf', x: R.cx, z: R.cz, rot: 0 };
  outer: for (let r = 0; r < 600; r += 10) { const n = Math.max(1, Math.round(r / 6)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ps.x = snapV(R.cx + Math.cos(a) * r); ps.z = snapV(R.cz + Math.sin(a) * r); if (fitsAt(def, ps.x, ps.z, 0) && !S.items.some(o => collides(ps, o))) break outer; } }
  fig.position.set(ps.x, 0, ps.z);
  fig.rotation.y = Math.atan2(persp.position.x - ps.x, persp.position.z - ps.z);
  scene.add(fig); figAnim = animate ? performance.now() : 0; req();
}
function confetti() {
  const box = $('#confetti'); box.innerHTML = '';
  const cols = PALETTE.filter(p => !['white', 'cream', 'grey', 'black', 'brown', 'wood'].includes(p.id)).map(p => p.c);
  for (let i = 0; i < 90; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * 0.6}s;animation-duration:${2.2 + Math.random() * 1.6}s;width:${7 + Math.random() * 8}px;height:${9 + Math.random() * 10}px;--r:${Math.random() * 720 - 360}deg`; box.appendChild(s); }
  setTimeout(() => box.innerHTML = '', 4600);
}
function showIntro(q) {
  const ch = charOf(q);
  openModal('', `<div class="intro"><div class="intro-ava">${avatar(ch, 'neutral')}</div><div class="intro-txt"><h3>${ch.name}</h3><p class="bubble">${q.intro}</p></div></div>
    <h5>Das muss rein</h5><div class="inv-intro">${q.inv.map(e => `<div class="inv-chip"><img alt="" ${thumbs.get(e.t) ? `src="${thumbs.get(e.t)}"` : `data-thumb="${e.t}"`}><span>${e.n > 1 ? e.n + '× ' : ''}${DEFS[e.t].label}</span>${e.col ? `<b class="dot" style="background:${PAL[e.col].c}"></b>` : ''}</div>`).join('')}</div>
    <p class="hint">Alles muss reinpassen, nichts darf aneinanderstoßen – und Schranktüren, Schubladen und Stühle brauchen Platz zum Benutzen. Es gibt eine saubere Lösung!</p>
    <button class="btn primary big wide" data-close>Los geht’s!</button>`, 'intro-modal');
  queueThumbs(q.inv.map(e => DEFS[e.t]));
}

/* ================================================================== */
/* Cameras                                                             */
/* ================================================================== */
function leftInset() { return S.mode !== 'home' && !isSmall() && !document.body.classList.contains('cat-collapsed') ? 352 : 0; }
function rightInset() { return isPuzzle() && !isSmall() ? 330 : 0; }
function applyViewOffset() {
  const r = canvas.getBoundingClientRect(); const dx = (leftInset() - rightInset()) / 2;
  const dy = S.mode === 'home' ? (isSmall() ? 90 : 60) : isSmall() ? (isPuzzle() ? -45 : -12) : -22;
  for (const c of [persp, ortho]) { if (dx || dy) c.setViewOffset(r.width, r.height, -dx, dy, r.width, r.height); else c.clearViewOffset(); }
}
function resize() { const r = canvas.parentElement.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); persp.aspect = r.width / r.height; persp.updateProjectionMatrix(); updateOrtho(); applyViewOffset(); req(); }
function updateOrtho() {
  if (!R) return; const r = canvas.getBoundingClientRect(); const fw = r.width || 1, H = r.height || 1;
  const aw = Math.max(100, fw - leftInset() - rightInset()), ah = Math.max(100, H - (isSmall() ? 200 : 110)); const asp = aw / ah;
  const rw = R.maxX - R.minX + 2 * WALL_T + 40, rd = R.maxZ - R.minZ + 2 * WALL_T + 40;
  let hh = rd / 2 * 1.08, hw = hh * asp; if (hw < rw / 2 * 1.08) { hw = rw / 2 * 1.08; hh = hw / asp; }
  hw *= fw / aw; hh *= H / ah;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.updateProjectionMatrix();
}
function resetCamera() {
  if (!R) return; const w = R.maxX - R.minX, d = R.maxZ - R.minZ, h = S.room.h;
  if (S.view === '3d') {
    const r = canvas.getBoundingClientRect(); const aw = Math.max(200, r.width - leftInset() - rightInset()); const asp = aw / Math.max(1, r.height - (isSmall() ? 180 : 70));
    const portrait = asp < 0.9; const dir = new THREE.Vector3(0.45, portrait ? 1.2 : 0.85, 1).normalize();
    const Rr = Math.hypot(w, d, h * 0.8) / 2 + 25; const vf = rad(persp.fov) / 2, hf = Math.atan(Math.tan(vf) * asp);
    const dist = Rr / Math.sin(Math.min(vf, hf)) * (S.mode === 'home' ? 1.12 : portrait ? 1.12 : 1.02);
    controls.target.set((R.minX + R.maxX) / 2, h * 0.36, (R.minZ + R.maxZ) / 2);
    persp.position.copy(controls.target).addScaledVector(dir, dist);
  } else { const cx = (R.minX + R.maxX) / 2, cz = (R.minZ + R.maxZ) / 2; ortho.position.set(cx, 2000, cz + 0.01); ortho.zoom = 1; ortho.updateProjectionMatrix(); controls.target.set(cx, 0, cz); }
  updateOrtho(); applyViewOffset(); controls.update(); updateWallVisibility(); req();
}
function setView(v) {
  if (S.view === v) return; S.view = v; $$('#view-seg button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === '2d') { cam = ortho; controls.object = ortho; controls.enableRotate = false; controls.mouseButtons.LEFT = THREE.MOUSE.PAN; controls.touches.ONE = THREE.TOUCH.PAN; controls.minPolarAngle = 0; controls.maxPolarAngle = 0; }
  else { cam = persp; controls.object = persp; controls.enableRotate = true; controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE; controls.touches.ONE = THREE.TOUCH.ROTATE; controls.minPolarAngle = 0; controls.maxPolarAngle = rad(84); }
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN; resetCamera();
}

/* ================================================================== */
/* Render loop                                                         */
/* ================================================================== */
let needs = true; const req = () => { needs = true; };
function loop(t) {
  requestAnimationFrame(loop);
  controls.autoRotate = S.mode === 'home';
  if (controls.update()) { updateWallVisibility(); needs = true; }
  if (fig && figAnim) {
    const k = (t - figAnim) / 1000;
    if (k < 3.2) { const dec = 1 - k / 3.2, b = Math.abs(Math.sin(k * 7)); fig.position.y = b * 28 * dec; fig.userData.arms[0].rotation.z = -0.35 - b * 1.8 * dec; fig.userData.arms[1].rotation.z = 0.35 + b * 1.8 * dec; needs = true; }
    else { fig.position.y = 0; fig.userData.arms[0].rotation.z = -0.35; fig.userData.arms[1].rotation.z = 0.35; figAnim = 0; needs = true; }
  }
  if (!needs) return; needs = false;
  outliner.render(scene, cam);
}

/* ================================================================== */
/* Thumbnails (toon + outline)                                         */
/* ================================================================== */
const thumbs = new Map(); const thumbQ = []; let tR = null, tScene, tCam, tOut;
function initThumbs() {
  try { tR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return; }
  tR.setSize(200, 200); tR.setPixelRatio(1); tR.setClearColor(0, 0);
  tScene = new THREE.Scene(); tScene.add(new THREE.HemisphereLight('#ffffff', '#c7b8a6', 1.7)); const dl = new THREE.DirectionalLight('#fff', 1.6); dl.position.set(3, 6, 4); tScene.add(dl);
  tCam = new THREE.PerspectiveCamera(28, 1, 1, 10000); tOut = new Outliner(tR, { strength: 1 });
}
function makeThumb(def) {
  const o = buildItem(def, 0, def.colorKey ? PAL[defaultCol(def)].c : null); tScene.add(o);
  o.traverse(m => { if (m.layers && m.layers.mask === 2) m.visible = false; });
  const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(new THREE.Vector3()); const sp = box.getBoundingSphere(new THREE.Sphere());
  const dir = new THREE.Vector3(0.75, 0.55, 1.25); if (def.ground) dir.set(0.25, 1.6, 0.9); if (def.mount === 'wall' || def.mount === 'opening') dir.set(0.45, 0.25, 1.4); if (def.mount === 'ceiling') dir.set(0.6, 0.15, 1.3);
  dir.normalize(); const dist = sp.radius / Math.sin(rad(tCam.fov / 2)) * 0.98;
  tCam.position.copy(c).addScaledVector(dir, dist); tCam.lookAt(c); tCam.near = dist / 20; tCam.far = dist * 4; tCam.updateProjectionMatrix();
  tOut.mat.uniforms.uFar.value = dist * 4; tOut.render(tScene, tCam);
  const url = tR.domElement.toDataURL('image/png'); tScene.remove(o); return url;
}
let pumping = false;
function queueThumbs(defs) { for (const d of defs) if (!thumbs.has(d.id) && !thumbQ.includes(d)) thumbQ.push(d); if (!pumping && tR) pump(); }
function pump() {
  pumping = true; const t0 = performance.now();
  while (thumbQ.length && performance.now() - t0 < 24) { const d = thumbQ.shift(); if (thumbs.has(d.id)) continue; try { thumbs.set(d.id, makeThumb(d)); } catch (e) { console.warn(d.id, e); thumbs.set(d.id, ''); } $$(`img[data-thumb="${d.id}"]`).forEach(i => { i.src = thumbs.get(d.id); i.classList.add('ready'); }); }
  if (thumbQ.length) setTimeout(pump, 16); else pumping = false;
}

/* ================================================================== */
/* UI: catalog                                                         */
/* ================================================================== */
let catFilter = 'all', search = '';
function renderCatalogChips() {
  if (isPuzzle()) { $('#cat-chips').innerHTML = ''; return; }
  const chips = [`<button class="chip ${catFilter === 'all' ? 'on' : ''}" data-cat="all">Alle</button>`];
  for (const c of CATEGORIES) if (ITEMS.some(i => i.cat === c.id)) chips.push(`<button class="chip ${catFilter === c.id ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`);
  $('#cat-chips').innerHTML = chips.join('');
}
function renderCatalog() {
  document.body.classList.toggle('inv-mode', isPuzzle());
  $('#cat-title').textContent = isPuzzle() ? 'Inventar' : 'Möbel';
  const grid = $('#cat-grid');
  if (isPuzzle()) {
    const inv = invStatus();
    grid.innerHTML = `<div class="cards">${inv.map(e => { const left = Math.max(0, e.n - e.placed); const d = DEFS[e.t];
      return `<button class="card ${left ? '' : 'used'}" data-add="${e.t}" ${left ? '' : 'disabled'} title="${d.label}">
        <div class="thumb"><img data-thumb="${e.t}" alt="" ${thumbs.get(e.t) ? `src="${thumbs.get(e.t)}" class="ready"` : ''}></div>
        <div class="card-name">${d.label}</div>${e.col ? `<b class="dot corner" style="background:${PAL[e.col].c}"></b>` : ''}<span class="badge">${left ? '×' + left : ICONS.check}</span></button>`; }).join('')}</div>
      <p class="hint pad">Tippe auf ein Möbel, um es in den Raum zu stellen. Wenn alles drin ist, schiebe und drehe, bis alles passt.</p>`;
    queueThumbs(inv.map(e => DEFS[e.t])); return;
  }
  const q = search.trim().toLowerCase();
  let list = ITEMS.slice();
  if (catFilter !== 'all') list = list.filter(i => i.cat === catFilter);
  if (q) list = list.filter(i => (i.label + ' ' + i.type + ' ' + i.name + ' ' + (CATEGORIES.find(c => c.id === i.cat)?.name || '')).toLowerCase().includes(q));
  const groups = catFilter === 'all' && !q ? CATEGORIES.map(c => ({ c, items: list.filter(i => i.cat === c.id) })) : [{ c: null, items: list }];
  grid.innerHTML = groups.filter(g => g.items.length).map(g => `${g.c ? `<h4 class="cat-h">${g.c.name}</h4>` : ''}<div class="cards">${g.items.map(i => `
    <button class="card" data-add="${i.id}" title="${i.label}">
      <div class="thumb"><img data-thumb="${i.id}" alt="" ${thumbs.get(i.id) ? `src="${thumbs.get(i.id)}" class="ready"` : ''}></div>
      <div class="card-name">${i.label}</div>
    </button>`).join('')}</div>`).join('') || `<p class="empty">Nichts gefunden.</p>`;
  queueThumbs(list);
}

/* ================================================================== */
/* UI: inspector                                                       */
/* ================================================================== */
function renderInspector() {
  const el = $('#inspector'); const it = selItem(); document.body.classList.toggle('has-sel', !!it && S.mode !== 'home');
  if (!it || S.mode === 'home') { el.classList.add('hidden'); return; }
  el.classList.remove('hidden'); const def = DEFS[it.t]; const lk = locked(it);
  el.innerHTML = `
    <div class="insp-head"><div class="insp-name">${def.label}</div><button class="icon-btn ghost" data-act="close" aria-label="Schließen">${ICONS.x}</button></div>
    <div class="warn hidden">${ICONS.alert}<span></span></div>
    ${lk ? `<p class="hint">Fest eingebaut – hier kannst du nur die Farbe ändern.</p>` : ''}
    ${def.colorKey ? `<div class="sec"><div class="swatches">${PALETTE.map(p => `<button class="sw ${it.col === p.id ? 'on' : ''}" data-col="${p.id}" title="${p.n}" aria-label="${p.n}" style="--c:${p.c}"></button>`).join('')}</div></div>` : ''}
    ${!lk && def.mount === 'floor' ? `<div class="btn-row">
        <button class="btn" data-act="rot" data-d="90" title="Nach links drehen">${ICONS.rotL}<span>Drehen</span></button>
        <button class="btn" data-act="rot" data-d="-90" title="Nach rechts drehen"><span>Drehen</span>${ICONS.rotR}</button>
        <button class="btn sq" data-act="rot" data-d="45" title="Schräg stellen" aria-label="Schräg stellen">${ICONS.tilt}</button></div>` : ''}
    ${!lk && def.mount === 'wall' ? `<div class="sec"><div class="sec-l">Höher / tiefer hängen</div><input type="range" id="elev" min="0" max="${Math.max(0, S.room.h - def.h)}" value="${Math.round(it.elev ?? def.elev)}"></div>` : ''}
    ${!lk ? `<div class="btn-row actions"><button class="btn" data-act="dup">${ICONS.copy}<span>Kopieren</span></button><button class="btn danger" data-act="del">${ICONS.trash}<span>Weg damit</span></button></div>` : ''}`;
  refreshWarn();
}
function refreshWarn() {
  const it = selItem(); const w = $('#inspector .warn'); if (!it || !w) return;
  const list = collisions.get(it.id), bl = blocked.get(it.id); if (!list && !bl) { w.classList.add('hidden'); return; }
  const nm = ids => [...new Set(ids.map(id => { const o = S.items.find(x => x.id === id); return o ? DEFS[o.t].label : ''; }))].join(', ');
  let msg;
  if (it.invalid) msg = 'Passt hier nicht hinein';
  else if (list) msg = list.length ? 'Stößt an: ' + nm(list) : 'Passt hier nicht';
  else msg = DEFS[it.t].clear.why + (bl.wall ? ' – die Wand ist im Weg' : ' – im Weg: ' + nm(bl.by));
  w.classList.remove('hidden'); w.querySelector('span').textContent = msg;
}

/* ================================================================== */
/* UI: modals, home, topbar                                            */
/* ================================================================== */
function openModal(title, html, cls = '') { const m = $('#modal'); m.className = 'modal ' + cls; $('#modal-title').textContent = title; $('#modal-body').innerHTML = html; m.classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
function gridSVG(grid, cls = '') {
  const D = grid.length, W = grid[0].length; const s = 100 / Math.max(W, D); const ox = (100 - W * s) / 2, oz = (100 - D * s) / 2;
  let r = ''; for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) if (grid[j][i] === '1') r += `<rect x="${(ox + i * s).toFixed(2)}" y="${(oz + j * s).toFixed(2)}" width="${(s + 0.5).toFixed(2)}" height="${(s + 0.5).toFixed(2)}"/>`;
  return `<svg viewBox="-4 -4 108 108" class="gridsvg ${cls}">${r}</svg>`;
}
function openRoomModal() {
  const g = S.room.grid; const W = g[0].length, D = g.length; const quest = isPuzzle();
  const scroll = $('#modal-body') ? $('#modal-body').scrollTop : 0; const wasOpen = !$('#modal').classList.contains('hidden') && $('#modal').classList.contains('room-modal');
  openModal(quest ? 'Farben' : 'Raum', `
    ${quest ? '' : `<h5>Form</h5><div class="shapes">${SHAPES.map(sh => `<button class="shape ${S.room.shape === sh.id ? 'on' : ''}" data-shape="${sh.id}">${gridSVG(sh.make(8, 7))}<span>${sh.name}</span></button>`).join('')}</div>
    <h5>Größe</h5><div class="size">
      <div class="stepper"><span>Breite</span><button class="btn sq" data-size="w-1" aria-label="schmaler">−</button><div class="bar"><i style="width:${(W - 4) / 12 * 100}%"></i></div><button class="btn sq" data-size="w+1" aria-label="breiter">+</button></div>
      <div class="stepper"><span>Länge</span><button class="btn sq" data-size="d-1" aria-label="kürzer">−</button><div class="bar"><i style="width:${(D - 4) / 10 * 100}%"></i></div><button class="btn sq" data-size="d+1" aria-label="länger">+</button></div>
    </div>`}
    <h5>Boden</h5><div class="chips wrap">${FLOOR_PATTERNS.map(p => `<button class="chip ${S.room.floor.p === p.id ? 'on' : ''}" data-fp="${p.id}">${p.n}</button>`).join('')}</div>
    <div class="swatches gap">${FLOOR_COLORS.map(c => `<button class="sw ${S.room.floor.c === c ? 'on' : ''}" data-fc="${c}" style="--c:${c}" aria-label="Bodenfarbe"></button>`).join('')}</div>
    <h5>Wände</h5><div class="swatches">${WALL_COLORS.map(c => `<button class="sw ${S.room.wall === c ? 'on' : ''}" data-wc="${c}" style="--c:${c}" aria-label="Wandfarbe"></button>`).join('')}</div>
    <h5>Hintergrund</h5><button class="btn" data-bg>${ICONS.dice}<span>Neue Zufallsfarbe</span></button>
    ${quest ? '' : `<h5>Beispielräume</h5><div class="presets">${PRESETS.map(p => `<button class="preset" data-preset="${p.id}">${gridSVG(p.room.grid, 'mini')}<span><b>${p.name}</b><small>${p.desc}</small></span></button>`).join('')}</div>`}
  `, 'room-modal');
  if (wasOpen) $('#modal-body').scrollTop = scroll;
}
function changeRoom(shape, W, D) {
  const sh = SHAPES.find(s => s.id === shape) || SHAPES[0]; W = clamp(W, 4, 16); D = clamp(D, 4, 14);
  S.room.grid = sh.make(W, D); S.room.shape = sh.id; buildRoom(); refreshAll(); renderInspector(); commit(); resetCamera(); openRoomModal();
}
function showHome(view) {
  const h = $('#home'); h.classList.remove('hidden');
  if (view === 'endless') {
    const dk = dayKey(); const dst = E.daily[dk] || 0;
    $('#home-card').innerHTML = `<button class="icon-btn back" data-h="start" aria-label="Zurück">${ICONS.back}</button><div class="logo-big e">${ICONS.infinity}</div><h2>Endlos</h2>
      <p class="lead">Jeder Raum wird neu ausgedacht – und jeder hat garantiert eine saubere Lösung. Mit jedem Raum wird es kniffliger.</p>
      <div class="stats"><div><b>${E.best}</b><span>Rekord-Serie</span></div><div><b>${E.solved}</b><span>Räume gelöst</span></div><div><b>${E.stars}</b><span>Sterne</span></div></div>
      <div class="e-actions">
        ${E.run ? `<button class="btn primary big wide" data-h="e-go"><span>Weiterspielen · Raum ${E.run.n}</span>${ICONS.arrow}</button><button class="btn wide" data-h="e-new">Neue Serie starten</button>` : `<button class="btn primary big wide" data-h="e-new"><span>Serie starten</span>${ICONS.arrow}</button>`}
        <button class="btn wide day" data-h="e-day">${ICONS.calendar}<span>Tagesrätsel ${new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}</span>${dst ? `<em class="mini-stars">${[0, 1, 2].map(k => `<span class="${k < dst ? '' : 'off'}">${ICONS.star}</span>`).join('')}</em>` : ''}</button>
      </div>`;
    return;
  }
  if (view === 'levels') {
    const card = (q, i) => { const unlocked = i === 0 || progress[QUESTS[i - 1].id] || progress[q.id]; const st = +progress[q.id] || 0; const ch = CHARACTERS[q.who];
      return `<button class="level ${st ? 'done' : ''} ${unlocked ? '' : 'locked'}" ${unlocked ? `data-level="${i}"` : 'disabled'}><span class="lv-ava">${avatar(ch, st ? 'happy' : 'neutral')}</span><span class="lv-n">${i + 1}</span><b>${ch.name}</b><small>${q.title}</small>${st ? `<span class="lv-stars">${[0, 1, 2].map(k => `<span class="${k < st ? '' : 'off'}">${ICONS.star}</span>`).join('')}</span>` : ''}${unlocked ? '' : `<span class="lv-lock">${ICONS.lock}</span>`}</button>`; };
    $('#home-card').innerHTML = `<button class="icon-btn back" data-h="start" aria-label="Zurück">${ICONS.back}</button><h2>Quests</h2><p class="lead">Jeder Raum hat eine perfekte Lösung. Findest du sie?</p>
      ${CHAPTERS.map(c => `<h4 class="chap">${c.name}</h4><div class="levels">${QUESTS.slice(c.from, c.to).map((q, k) => card(q, c.from + k)).join('')}</div>`).join('')}`;
  } else {
    const nDone = QUESTS.filter(q => progress[q.id]).length; const nStars = QUESTS.reduce((a, q) => a + (+progress[q.id] || 0), 0);
    $('#home-card').innerHTML = `<div class="logo-big">${ICONS.logo}</div><h1>Room Designer</h1><p class="lead">Bau dir dein Traumzimmer – oder hilf deinen Freunden!</p>
      <div class="modes">
        <button class="mode m-free" data-h="free"><span class="m-ic">${ICONS.brush}</span><b>Frei einrichten</b><small>Raum bauen, Möbel stellen, Farben wählen</small></button>
        <button class="mode m-endless" data-h="endless"><span class="m-ic">${ICONS.infinity}</span><b>Endlos</b><small>${E.best ? `Rekord: ${E.best} Räume am Stück` : 'Immer neue Rätsel-Räume'}</small></button>
        <button class="mode m-quest" data-h="levels"><span class="m-ic">${ICONS.star}</span><b>Quests</b><small>${nDone} von ${QUESTS.length} Rätseln gelöst · ${nStars} Sterne</small></button>
      </div>`;
  }
}
function hideHome() { $('#home').classList.add('hidden'); }
function renderTopbar() {
  const b = $('#btn-room');
  if (isPuzzle()) { b.innerHTML = `${ICONS.palette}<span>Farben</span>`; }
  else { b.innerHTML = `${ICONS.room}<span>Raum</span>`; }
  $$('.free-only').forEach(e => e.classList.toggle('hidden', S.mode !== 'free'));
}
function openHelp() {
  openModal('So geht’s', `<div class="help">
    <div><h5>${ICONS.plus} Möbel holen</h5><p>Im Katalog antippen – das Möbel sucht sich selbst einen freien Platz.</p></div>
    <div><h5>${ICONS.move} Verschieben</h5><p>Möbel anfassen und ziehen. An Wänden rastet es ein. Bilder, Regale und Fenster rutschen an der Wand entlang.</p></div>
    <div><h5>${ICONS.palette} Farbe & Drehen</h5><p>Möbel antippen: Farbe wählen, drehen, kopieren oder wegräumen.</p></div>
    <div><h5>${ICONS.cube} Umschauen</h5><p>Ein Finger (oder Maus) dreht die Ansicht, zwei Finger (oder Mausrad) zoomen. „2D“ zeigt den Raum von oben.</p></div>
    <div><h5>${ICONS.star} Quests</h5><p>Jede Figur wünscht sich Möbel und Farben. Ist alles da und nichts stößt aneinander (roter Rahmen!), ist sie glücklich.</p></div>
    <div><h5>${ICONS.undo} Ups?</h5><p>Mit dem Pfeil oben machst du alles rückgängig.</p></div>
  </div>`);
}
function openShare() {
  const url = encodeShare();
  openModal('Teilen', `<p>Mit diesem Link sieht jede:r genau dein Zimmer.</p><textarea id="share-url" readonly rows="3">${url}</textarea>
    <div class="btn-row"><button class="btn primary" id="share-copy">${ICONS.copy}<span>Link kopieren</span></button><button class="btn" id="exp-png">${ICONS.image}<span>Bild speichern</span></button></div>`);
  $('#share-copy').onclick = () => copyText(url, 'Link kopiert');
  $('#exp-png').onclick = () => { for (const [, o] of objs) if (o.outline) o.outline.visible = false; outliner.render(scene, cam); canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mein-zimmer.png'; document.body.appendChild(a); a.click(); a.remove(); for (const [, o] of objs) if (o.outline) o.outline.visible = true; req(); }); };
}
async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg); } catch { toast('Bitte manuell kopieren'); } ta.remove(); } }
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

/* ================================================================== */
/* Wiring                                                              */
/* ================================================================== */
function wire() {
  $$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', ICONS[el.dataset.icon] || ''));
  $('#btn-home').onclick = goHome;
  $('#btn-room').onclick = openRoomModal;
  $$('#view-seg button').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('#btn-undo').onclick = undo; $('#btn-redo').onclick = redo;
  const menu = $('#menu');
  $('#btn-menu').onclick = e => { e.stopPropagation(); menu.classList.toggle('hidden'); };
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.classList.add('hidden'); });
  menu.onclick = e => {
    const b = e.target.closest('[data-m]'); if (!b) return; menu.classList.add('hidden'); const m = b.dataset.m;
    if (m === 'walls') { S.wallMode = { auto: 'all', all: 'low', low: 'auto' }[S.wallMode]; updateWallVisibility(); req(); toast({ auto: 'Wände: automatisch', all: 'Wände: alle zeigen', low: 'Wände: niedrig' }[S.wallMode]); }
    if (m === 'cam') resetCamera(); if (m === 'help') openHelp(); if (m === 'share') openShare(); if (m === 'bg') rollBackground();
    if (m === 'clear') { S.items = S.items.filter(i => DEFS[i.t].mount === 'opening'); S.sel = null; clearFigure(); refreshAll(); renderInspector(); commit(); toast('Alles ausgeräumt – Rückgängig geht'); }
    if (m === 'home') goHome();
  };
  $('#home').onclick = e => {
    const b = e.target.closest('[data-h],[data-level]'); if (!b) return;
    if (b.dataset.level !== undefined) return startQuest(+b.dataset.level);
    const h = b.dataset.h; if (h === 'free') startFree(); else if (h === 'e-new') startEndless('new'); else if (h === 'e-go') startEndless('continue'); else if (h === 'e-day') startEndless('daily'); else showHome(h);
  };
  $('#cat-chips').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; catFilter = b.dataset.cat; renderCatalogChips(); renderCatalog(); $('#cat-grid').scrollTop = 0; };
  $('#cat-search').oninput = e => { search = e.target.value; renderCatalog(); };
  $('#cat-grid').onclick = e => { const b = e.target.closest('[data-add]'); if (!b || b.disabled) return; addItem(b.dataset.add); renderCatalog(); if (isSmall()) document.body.classList.remove('cat-open'); };
  $('#fab-add').onclick = () => { if (isSmall()) document.body.classList.add('cat-open'); else { document.body.classList.remove('cat-collapsed'); resize(); } };
  $('#cat-close').onclick = () => document.body.classList.remove('cat-open');
  $('#cat-toggle').onclick = () => { document.body.classList.toggle('cat-collapsed'); resize(); };
  $('#inspector').onclick = e => {
    const b = e.target.closest('[data-act],[data-col]'); if (!b) return;
    if (b.dataset.col) return setColor(b.dataset.col);
    const a = b.dataset.act; if (a === 'close') select(null); if (a === 'rot') rotateSel(+b.dataset.d); if (a === 'del') deleteSel(); if (a === 'dup') duplicateSel();
  };
  $('#inspector').oninput = e => { if (e.target.id !== 'elev') return; const it = selItem(); if (!it) return; it.elev = +e.target.value; moveItem(it); refreshWarn(); };
  $('#inspector').onchange = e => { if (e.target.id === 'elev') commit(); };
  $('#quest').onclick = e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q;
    if (q === 'toggle') { questOpen = !questOpen; renderQuest(); }
    if (q === 'next') { if (S.mode === 'endless') nextEndless(); else startQuest(S.qi + 1); }
    if (q === 'levels') { const m = S.mode; goHome(); showHome(m === 'endless' ? 'endless' : 'levels'); }
    if (q === 'skip') skipEndless();
    if (q === 'reset') resetQuest();
    if (q === 'tip') giveTip();
  };
  $('#modal-close').onclick = closeModal;
  $('#modal').onclick = e => {
    if (e.target.id === 'modal' || e.target.closest('[data-close]')) return closeModal();
    const t = e.target.closest('[data-shape],[data-size],[data-fp],[data-fc],[data-wc],[data-bg],[data-preset]'); if (!t) return;
    const g = S.room.grid, W = g[0].length, D = g.length; const sh = S.room.shape === 'custom' ? 'rect' : S.room.shape;
    if (t.dataset.shape) changeRoom(t.dataset.shape, Math.max(W, t.dataset.shape === 'rect' ? 4 : 6), Math.max(D, t.dataset.shape === 'rect' ? 4 : 6));
    if (t.dataset.size) { const k = t.dataset.size[0], dv = +t.dataset.size.slice(1); changeRoom(sh, W + (k === 'w' ? dv : 0), D + (k === 'd' ? dv : 0)); }
    if (t.dataset.fp) { S.room.floor.p = t.dataset.fp; buildRoom(); refreshAll(); commit(); openRoomModal(); }
    if (t.dataset.fc) { S.room.floor.c = t.dataset.fc; buildRoom(); refreshAll(); commit(); openRoomModal(); }
    if (t.dataset.wc) { S.room.wall = t.dataset.wc; wallMat.color.set(S.room.wall); capMat.color.set(darker(S.room.wall, 0.62)); commit(); req(); openRoomModal(); }
    if (t.dataset.bg !== undefined) rollBackground();
    if (t.dataset.preset) { loadPreset(t.dataset.preset); closeModal(); }
  };
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea') || S.mode === 'home') return;
    const it = selItem(); const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (e.key === 'Escape') { closeModal(); select(null); return; }
    if (!it) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSel(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
    if (e.key.toLowerCase() === 'r') { rotateSel(e.shiftKey ? 45 : 90); return; }
  });
  new ResizeObserver(resize).observe(canvas.parentElement);
}

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */
function boot() {
  rollBackground(); wire(); initThumbs(); resize();
  document.body.dataset.mode = 'home';
  if (location.hash.startsWith('#r=')) {
    const s = decodeShare(location.hash);
    if (s) { enterMode('free'); restore(s); resetHistory(); history.replaceState(null, '', location.pathname + location.search); renderTopbar(); renderCatalogChips(); renderCatalog(); toast('Geteiltes Zimmer geöffnet'); requestAnimationFrame(loop); requestAnimationFrame(() => document.body.classList.add('ready')); return; }
  }
  const saved = lsGet('rd2.free');
  try { if (saved) restore(saved); else loadPreset('wohnzimmer', true); } catch { loadPreset('wohnzimmer', true); }
  S.mode = 'home';
  renderTopbar(); renderCatalogChips(); renderCatalog();
  showHome('start'); resetCamera();
  requestAnimationFrame(loop);
  requestAnimationFrame(() => document.body.classList.add('ready'));
}
boot();
window.__rd = { makeEndless, startEndless, generate, checkPuzzle, E: () => E, applySolution, blocked: () => blocked, fig: () => fig, S, DEFS, thumbs, objs, cam: () => cam, collisions: () => collisions, addItem, select, setView, loadPreset, startQuest, startFree, goHome, evalQuest, req, R: () => R };
