// Parametric furniture builders. All builders work in centimetres.
// Convention: origin = floor centre of the footprint, front faces +Z, width along X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonGrad } from './toon.js';

export const WALL_T = 12; // wall thickness in cm

/* ---------- deterministic random ---------- */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; };
}
function hashStr(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ---------- textures ---------- */
function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
let _wood, _fabric;
function woodTex() {
  return _wood ||= canvasTex(256, (g, s) => {
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, s, s);
    const r = rng(7);
    for (let i = 0; i < 70; i++) {
      const y = r() * s, a = 0.04 + r() * 0.08, amp = 2 + r() * 5, ph = r() * 6;
      g.strokeStyle = `rgba(90,70,50,${a})`; g.lineWidth = 0.6 + r() * 1.8; g.beginPath();
      for (let x = 0; x <= s; x += 8) g.lineTo(x, y + Math.sin(x / 40 + ph) * amp);
      g.stroke();
    }
  });
}
function fabricTex() {
  return _fabric ||= canvasTex(128, (g, s) => {
    const img = g.createImageData(s, s); const r = rng(11);
    for (let i = 0; i < s * s; i++) { const v = 222 + r() * 33 + ((i % 2) ^ ((i / s | 0) % 2)) * 6; img.data.set([v, v, v, 255], i * 4); }
    g.putImageData(img, 0, 0);
  });
}

/* ---------- materials ---------- */
const matCache = new Map();
function cached(key, make) { let m = matCache.get(key); if (!m) { m = make(); matCache.set(key, m); } return m; }
const T = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad(), ...extra });
export const M = {
  wood: c => cached('w' + c, () => T(c)),
  paint: c => cached('p' + c, () => T(c)),
  lacquer: c => cached('l' + c, () => T(c)),
  fabric: c => cached('f' + c, () => T(c)),
  leather: c => cached('le' + c, () => T(c)),
  metal: (c = '#9aa3ad') => cached('m' + c, () => T(c)),
  chrome: () => cached('chrome', () => T('#d6dde3')),
  steel: () => cached('steel', () => T('#bcc4cb')),
  glass: () => cached('glass', () => new THREE.MeshBasicMaterial({ color: '#cdeeff', transparent: true, opacity: 0.32, depthWrite: false })),
  plastic: c => cached('pl' + c, () => T(c)),
  ceramic: (c = '#fbfbf8') => cached('ce' + c, () => T(c)),
  leaf: c => cached('lf' + c, () => T(c)),
  shade: c => cached('sh' + c, () => T(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.3, side: THREE.DoubleSide })),
  bulb: () => cached('bulb', () => new THREE.MeshBasicMaterial({ color: '#fff4c2' })),
  screen: () => cached('screen', () => T('#283041')),
  dark: () => cached('dark', () => T('#3b3f46')),
  mirror: () => cached('mirror', () => T('#cfeafb')),
  vertex: () => cached('vertex', () => T('#ffffff', { vertexColors: true })),
  water: () => cached('water', () => new THREE.MeshBasicMaterial({ color: '#5cc8ff', transparent: true, opacity: 0.45, depthWrite: false })),
  fire: () => cached('fire', () => new THREE.MeshBasicMaterial({ color: '#ffb02e' })),
  fire2: () => cached('fire2', () => new THREE.MeshBasicMaterial({ color: '#ff6a2b' })),
};
export function finish(kind, c) { return (M[kind] || M.paint)(c); }
function shadeColor(hex, f) { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); }

/* ---------- geometry helpers ---------- */
const geoCache = new Map();
function rbox(w, h, d, r) {
  r = Math.max(0, Math.min(r, Math.min(w, h, d) / 2 - 0.02));
  const key = `${w.toFixed(1)}|${h.toFixed(1)}|${d.toFixed(1)}|${r.toFixed(2)}`;
  let g = geoCache.get(key);
  if (!g) { g = r > 0.08 ? new RoundedBoxGeometry(w, h, d, r > 2 ? 4 : 2, r) : new THREE.BoxGeometry(w, h, d); geoCache.set(key, g); }
  return g;
}
function cylGeo(rt, rb, h, seg, open) {
  const key = `c${rt.toFixed(2)}|${rb.toFixed(2)}|${h.toFixed(1)}|${seg}|${open ? 1 : 0}`;
  let g = geoCache.get(key); if (!g) { g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!open); geoCache.set(key, g); } return g;
}

class Kit {
  constructor() { this.g = new THREE.Group(); }
  mesh(geo, m, x, y, z, parent) {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z);
    o.castShadow = !m.transparent; o.receiveShadow = true; (parent || this.g).add(o); return o;
  }
  // y = bottom
  box(w, h, d, x, y, z, m, r = 0.3, parent) { return this.mesh(rbox(w, h, d, r), m, x, y + h / 2, z, parent); }
  cyl(rt, rb, h, x, y, z, m, seg = 20, open = false, parent) { return this.mesh(cylGeo(rt, rb, h, seg, open), m, x, y + h / 2, z, parent); }
  sphere(r, x, y, z, m, seg = 12) { return this.mesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.6 | 0)), m, x, y, z); }
  add(o) { this.g.add(o); return o; }
}

function legs4(k, w, d, h, s, inset, m, opts = {}) {
  const res = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (w / 2 - inset - s / 2), z = sz * (d / 2 - inset - s / 2) + (opts.dz || 0);
    const y = opts.y || 0;
    let o;
    if (opts.round) o = k.cyl(s / 2, s / 2 * (opts.taper ?? 0.75), h, x, y, z, m, 14);
    else o = k.box(s, h, s, x, y, z, m, 0.2);
    if (opts.splay) { o.rotation.z = -sx * opts.splay; o.rotation.x = sz * opts.splay; }
    res.push(o);
  }
  return res;
}

function handle(k, type, x, y, z, vertical, m, len = 12) {
  if (type === 'none') return;
  if (type === 'knob') { k.cyl(1.1, 1.1, 2.2, x, y - 1.1, z + 1.1, m, 12).rotation.x = Math.PI / 2; return; }
  if (type === 'cutout') { k.box(vertical ? 1.2 : len, vertical ? len : 1.2, 0.6, x, y - (vertical ? len / 2 : 0.6), z, M.dark(), 0.1); return; }
  const l = type === 'long' ? len * 2.2 : len;
  if (vertical) { k.box(1.1, l, 1.1, x, y - l / 2, z + 1.6, m, 0.4); k.box(0.8, 0.8, 1.6, x, y - l / 2 + 0.8, z + 0.6, m, 0.2); k.box(0.8, 0.8, 1.6, x, y + l / 2 - 1.6, z + 0.6, m, 0.2); }
  else { k.box(l, 1.1, 1.1, x, y - 0.55, z + 1.6, m, 0.4); k.box(0.8, 0.8, 1.6, x - l / 2 + 0.8, y - 0.4, z + 0.6, m, 0.2); k.box(0.8, 0.8, 1.6, x + l / 2 - 0.8, y - 0.4, z + 0.6, m, 0.2); }
}

/* ---------- books & decor filling a shelf compartment ---------- */
const BOOK_COLORS = ['#ef5350', '#4d8fe8', '#ffd23f', '#5cbf6b', '#ff9f43', '#a37be0', '#f7f4ee', '#f7a1c4', '#7ee0c3', '#3b3f46', '#8fd3ff', '#d9a86c'];
function fillCompartment(parts, r, x0, x1, y, hmax, depth, zBack) {
  if (hmax < 14 || r() < 0.18) return;
  let x = x0 + 0.5 + r() * 4;
  const stop = x0 + (x1 - x0) * (0.45 + r() * 0.55);
  const col = new THREE.Color();
  while (x < stop - 2) {
    if (r() < 0.12) { // decor box / vase
      const w = Math.min(10 + r() * 10, stop - x); const h = Math.min(8 + r() * 12, hmax - 2);
      const g = new THREE.BoxGeometry(w, h, Math.min(depth - 4, 18));
      g.translate(x + w / 2, y + h / 2, zBack + Math.min(depth - 4, 18) / 2 + 2);
      col.set(r() < 0.5 ? '#d8d2c6' : '#9aa59a'); paint(g, col); parts.push(g); x += w + 2; continue;
    }
    const n = 3 + (r() * 9 | 0);
    for (let i = 0; i < n && x < stop; i++) {
      const w = 1.6 + r() * 3.2, h = Math.min(hmax - 1.5, 17 + r() * 13), d = Math.min(depth - 3, 15 + r() * 8);
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(x + w / 2, y + h / 2, zBack + d / 2 + 1.5);
      col.set(BOOK_COLORS[r() * BOOK_COLORS.length | 0]); paint(g, col); parts.push(g); x += w + 0.15;
    }
    if (r() < 0.35 && x < stop - 20) { // lying stack
      const h0 = y; let hh = 0; const sw = 18 + r() * 6;
      for (let i = 0; i < 3 + (r() * 3 | 0); i++) { const t = 2 + r() * 2; const g = new THREE.BoxGeometry(sw - r() * 3, t, 20); g.translate(x + 2 + sw / 2, h0 + hh + t / 2, zBack + 11.5); col.set(BOOK_COLORS[r() * BOOK_COLORS.length | 0]); paint(g, col); parts.push(g); hh += t; }
      x += sw + 4;
    }
    x += 1 + r() * 6;
  }
}
function paint(g, col) {
  const n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}
function flushParts(k, parts) {
  if (!parts.length) return;
  const geo = mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g));
  const o = new THREE.Mesh(geo, M.vertex()); o.castShadow = o.receiveShadow = true; o.userData.noOutline = false; k.add(o);
}

/* =================================================================== */
/* SOFAS & SEATING                                                       */
/* =================================================================== */
export function sofa(p, c) {
  const k = new Kit();
  const F = p.leather ? M.leather(c.fabric) : M.fabric(c.fabric);
  const legM = c.leg ? (p.legKind === 'metal' ? M.metal(c.leg) : M.wood(c.leg)) : M.plastic('#2c2c2c');
  const { w, d, h } = p;
  const legH = p.legH ?? 6, armW = p.armW ?? 16, seatH = p.seatH ?? 44, backD = p.backD ?? 18, cushH = p.cushH ?? 14;
  const armH = p.armH ?? seatH + 18;
  const sd = p.chaise ? p.seatD : d;
  const n = p.cushions ?? 3;
  const ar = p.armR ?? 5;
  // back
  k.box(w, (p.backH ?? h) - legH, backD, 0, legH, -d / 2 + backD / 2, F, 4);
  // arms
  if (armW > 0) for (const s of [-1, 1]) {
    const chaiseSide = p.chaise && ((p.chaise === 'right' && s > 0) || (p.chaise === 'left' && s < 0));
    const ad = (chaiseSide ? d : sd) - backD;
    k.box(armW, armH - legH, ad, s * (w / 2 - armW / 2), legH, -d / 2 + backD + ad / 2, F, ar);
    if (p.wings) k.box(armW * 0.8, h - armH - 2, 26, s * (w / 2 - armW * 0.4), armH - 3, -d / 2 + backD + 10, F, 4);
  }
  const inner = w - 2 * armW, cw = inner / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + armW + i * cw + cw / 2;
    const isCh = p.chaise && ((p.chaise === 'right' && i === n - 1) || (p.chaise === 'left' && i === 0));
    const dep = (isCh ? d : sd) - backD;
    const zc = -d / 2 + backD + dep / 2;
    k.box(cw, seatH - cushH - legH, dep, x, legH, zc, F, 2);
    k.box(cw - 0.8, cushH, dep - 0.5, x, seatH - cushH, zc + 0.2, F, p.cushR ?? 5);
    if (p.backCush !== false) {
      const bh = (p.backH ?? h) - seatH - 3;
      const m = k.box(cw - 1.5, bh, p.backCushD ?? 17, x, seatH - 1, -d / 2 + backD + 6, F, 6);
      m.rotation.x = -0.13;
    }
    if (p.throwPillow && (i === 0 || i === n - 1)) {
      const pm = k.box(42, 40, 12, x + (i === 0 ? -cw / 2 + 26 : cw / 2 - 26), seatH - 2, -d / 2 + backD + 20, M.fabric(c.pillow || '#e9e3d6'), 5);
      pm.rotation.x = -0.25; pm.rotation.z = i === 0 ? 0.12 : -0.12;
    }
  }
  if (legH > 0) {
    const s = p.legKind === 'metal' ? 2.4 : 4.5;
    const pts = [[-w / 2 + 6, -d / 2 + 6], [w / 2 - 6, -d / 2 + 6]];
    const chx = p.chaise === 'right' ? w / 2 - 6 : p.chaise === 'left' ? -w / 2 + 6 : null;
    for (const x of [-w / 2 + 6, w / 2 - 6]) pts.push([x, (chx !== null && Math.abs(x - chx) < 1 ? d : sd) - d / 2 - 6]);
    if (p.chaise) pts.push([p.chaise === 'right' ? w / 2 - armW - cw + 6 : -w / 2 + armW + cw - 6, d / 2 - 6]);
    for (const [x, z] of pts) {
      if (p.legKind === 'block') k.box(s, legH, s, x, 0, z, legM, 0.4);
      else k.cyl(s / 2, s / 2 * 0.7, legH, x, 0, z, legM, 12);
    }
  }
  return k.g;
}

export function ottoman(p, c) {
  const k = new Kit(); const F = M.fabric(c.fabric);
  const legH = p.legH ?? 5;
  if (p.round) k.cyl(p.w / 2, p.w / 2, p.h - legH, 0, legH, 0, F, 32); else k.box(p.w, p.h - legH, p.d, 0, legH, 0, F, 6);
  if (legH > 0) legs4(k, p.w, p.d, legH, 4, 4, M.plastic('#2c2c2c'), { round: true });
  return k.g;
}

export function poang(p, c) {
  const k = new Kit(); const wood = M.wood(c.frame); const F = c.leather ? M.leather(c.fabric) : M.fabric(c.fabric);
  const { w, d, h } = p; const V = (z, y) => new THREE.Vector3(0, y, z);
  // bentwood side frames: floor runner → front loop → armrest → back
  for (const s of [-1, 1]) {
    const pts = [V(-d / 2 + 8, 1.8), V(d / 2 - 14, 1.8), V(d / 2 - 3, 8), V(d / 2 - 6, 26), V(d / 2 - 16, 48), V(-d / 2 + 34, 56), V(-d / 2 + 22, 50)];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35), 48, 1.7, 8), wood);
    tube.scale.x = 1; tube.position.x = s * (w / 2 - 2.2); tube.castShadow = true; tube.scale.set(1.4, 1, 1); k.add(tube);
  }
  k.box(w - 4, 2.5, 3.5, 0, 0.5, -d / 2 + 9, wood, 0.8);
  k.box(w - 4, 2.5, 3.5, 0, 0.5, d / 2 - 16, wood, 0.8);
  // cantilevered seat + back cushion (two slabs following the bentwood shell)
  const slab = (z0, y0, z1, y1, t, m) => {
    const L = Math.hypot(z1 - z0, y1 - y0); const o = k.mesh(new RoundedBoxGeometry(w - 10, t, L, 3, 3.5), m, 0, (y0 + y1) / 2, (z0 + z1) / 2);
    o.rotation.x = -Math.atan2(y1 - y0, z1 - z0); return o;
  };
  slab(d / 2 - 12, 43, -d / 2 + 26, 31, 10, F);
  slab(-d / 2 + 22, 33, -d / 2 + 3, h - 3, 10, F);
  slab(-d / 2 + 20, 27, d / 2 - 14, 37, 2, wood);
  return k.g;
}

export function chair(p, c) {
  const k = new Kit(); const { w, d, h } = p; const st = p.style;
  const seatH = p.seatH ?? 45;
  if (st === 'office') {
    const base = M.plastic(c.base || '#2a2a2a'); const F = p.mesh ? M.fabric(c.fabric) : M.fabric(c.fabric);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2; const r = Math.min(w, d) / 2 - 4;
      const spoke = k.box(r, 2.5, 4, Math.cos(a) * r / 2, 5, Math.sin(a) * r / 2, base, 1); spoke.rotation.y = -a;
      k.sphere(2.6, Math.cos(a) * r, 2.6, Math.sin(a) * r, M.dark(), 10);
    }
    k.cyl(2.2, 2.2, seatH - 12, 0, 6, 0, M.chrome(), 14);
    k.box(w - 14, 8, 48, 0, seatH - 7, 4, F, 3.5);
    const back = k.box(w - 18, h - seatH - (p.headrest ? 22 : 8), 7, 0, seatH + 6, -d / 2 + 10, F, 3.5); back.rotation.x = -0.12;
    if (p.headrest) { const hr = k.box(30, 14, 7, 0, h - 16, -d / 2 + 6, F, 3); hr.rotation.x = -0.12; }
    k.box(4, 22, 4, 0, seatH - 6, -d / 2 + 8, base, 1);
    if (p.arms) for (const s of [-1, 1]) { k.box(3, 18, 3, s * (w / 2 - 6), seatH, 2, base, 1); k.box(6, 2.5, 26, s * (w / 2 - 6), seatH + 18, 2, base, 1); }
    return k.g;
  }
  if (st === 'stool') {
    const wood = M[p.finish || 'wood'](c.frame); const legH = h - 3;
    k.cyl(w / 2, w / 2, 3, 0, h - 3, 0, wood, 28);
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4, r = w / 2 - 5;
      const l = k.cyl(1.6, 1.4, legH + 1, Math.cos(a) * r, -0.5, Math.sin(a) * r, wood, 10);
      l.rotation.z = Math.cos(a) * 0.08; l.rotation.x = -Math.sin(a) * 0.08;
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 4.2, 0.9, 6, 24), wood); ring.rotation.x = Math.PI / 2; ring.position.y = h * 0.33; ring.castShadow = true; k.add(ring);
    if (p.back) { k.box(w - 6, 10, 2.5, 0, h + 12, -w / 2 + 4, wood, 0.8); for (const s of [-1, 1]) k.box(2.5, 15, 2.5, s * (w / 2 - 6), h - 1, -w / 2 + 4, wood, 0.6); }
    return k.g;
  }
  // wooden / plastic dining chairs
  const frame = (p.legFinish ? M[p.legFinish] : M.wood)(c.frame);
  const seatM = p.seatFinish ? M[p.seatFinish](c.seat || c.frame) : (c.seat ? M.fabric(c.seat) : frame);
  const ls = p.legS ?? 3.4;
  const seatT = p.seatT ?? 3;
  k.box(w, seatT, d - 2, 0, seatH - seatT, 1, seatM, p.seatR ?? 0.8);
  // front legs
  for (const s of [-1, 1]) {
    if (p.legFinish === 'metal') {
      k.cyl(1, 1, seatH - seatT, s * (w / 2 - 3), 0, d / 2 - 4, frame, 10);
      k.cyl(1, 1, seatH - seatT, s * (w / 2 - 3), 0, -d / 2 + 4, frame, 10);
    } else {
      k.box(ls, seatH - seatT, ls, s * (w / 2 - ls / 2 - 1), 0, d / 2 - ls / 2 - 1, frame, 0.3);
      // back legs continue as posts
      const post = k.box(ls, h, ls, s * (w / 2 - ls / 2 - 1), 0, -d / 2 + ls / 2 + 1, frame, 0.3);
      post.rotation.x = -0.06;
    }
  }
  const bTop = h, bBot = seatH + 8;
  if (p.back === 'panel') {
    const b = k.box(w - (p.legFinish === 'metal' ? 0 : 2), p.backH ?? 22, 2.2, 0, bTop - (p.backH ?? 22), -d / 2 + 2.5, p.seatFinish ? seatM : frame, 1.2); b.rotation.x = -0.1;
    if (p.legFinish === 'metal') for (const s of [-1, 1]) k.cyl(0.9, 0.9, bTop - seatH - 2, s * (w / 2 - 4), seatH, -d / 2 + 4, frame, 8);
  } else if (p.back === 'spindles') {
    k.box(w - 2, 5, 3, 0, bTop - 5, -d / 2 + 2.5, frame, 1);
    for (let i = 1; i <= 5; i++) k.cyl(0.8, 0.8, bTop - bBot - 4, -w / 2 + 1 + i * (w - 2) / 6, bBot, -d / 2 + 2.5, frame, 8);
    k.box(w - 2, 3, 2.5, 0, bBot - 2, -d / 2 + 2.5, frame, 0.6);
  } else { // slats
    for (let i = 0; i < 3; i++) k.box(w - 2, 4.5, 2, 0, bTop - 6 - i * 9, -d / 2 + 2.5, frame, 0.6);
  }
  if (p.legFinish !== 'metal') { // stretchers
    k.box(w - 4, 2.5, 2, 0, 14, d / 2 - 3, frame, 0.3); k.box(w - 4, 2.5, 2, 0, 14, -d / 2 + 3, frame, 0.3);
  }
  return k.g;
}

/* =================================================================== */
/* BEDS                                                                  */
/* =================================================================== */
export function bed(p, c) {
  const k = new Kit(); const { w, d } = p;
  const fr = p.style === 'upholstered' ? M.fabric(c.frame) : (p.finish ? M[p.finish](c.frame) : M.wood(c.frame));
  const legH = p.legH ?? 0, sideH = p.sideH ?? 30, headH = p.headH ?? 90, footH = p.footH ?? sideH;
  const headT = p.headT ?? 5, mW = p.mW, mL = p.mL ?? 200, mTop = p.mTop ?? sideH + 14;
  const posts = p.posts;
  // head & foot
  k.box(w, headH - (posts ? 0 : 0), headT, 0, 0, -d / 2 + headT / 2, fr, p.style === 'upholstered' ? 4 : 0.5);
  if (p.style === 'upholstered') k.box(w - 8, headH - sideH - 8, 4, 0, sideH + 4, -d / 2 + headT + 1, fr, 2);
  k.box(w, footH - legH, 3.5, 0, legH, d / 2 - 1.75, fr, 0.5);
  for (const s of [-1, 1]) k.box(p.railT ?? 3, sideH - legH - (p.railGap ?? 0), d - headT - 3.5, s * (w / 2 - (p.railT ?? 3) / 2), legH + (p.railGap ?? 0), (headT - 3.5) / 2, fr, 0.5);
  if (posts) for (const s of [-1, 1]) { k.box(7, headH + 2, 7, s * (w / 2 - 3.5), 0, -d / 2 + 3.5, fr, 0.6); k.box(7, footH + 2, 7, s * (w / 2 - 3.5), 0, d / 2 - 3.5, fr, 0.6); }
  if (p.headPanels) for (let i = 0; i < 3; i++) k.box(w - 16, 6, 2, 0, sideH + 10 + i * ((headH - sideH - 20) / 2.5), -d / 2 + headT + 0.5, fr, 0.5);
  if (legH > 0) legs4(k, w, d, legH, 5, 1, fr);
  if (p.drawers) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
    const dl = (d - headT - 10) / 2 - 2; const z = -d / 2 + headT + 4 + dl / 2 + i * (dl + 2);
    const fm = k.box(1.5, sideH - 6, dl, s * (w / 2 + 0.6), 2, z, fr, 0.4);
    handle(k, 'cutout', s * (w / 2 + 1.4), sideH - 6, z, false, M.dark(), 10);
    fm.receiveShadow = true;
  }
  // mattress, duvet, pillows
  const mZ0 = -d / 2 + headT + 1, mZ1 = mZ0 + mL;
  const mattH = 20;
  k.box(mW, mattH, mL, 0, mTop - mattH, (mZ0 + mZ1) / 2, M.fabric('#f1efe9'), 3);
  const lin = M.fabric(c.linen || '#e9e5dc'); const dL = mL * 0.7;
  k.box(mW + 6, 6, dL, 0, mTop - 2, mZ1 - dL / 2 + 2, lin, 3);
  k.box(mW + 6.5, 9, 16, 0, mTop - 2, mZ1 - dL + 8, lin, 4);
  const side = k.box(mW + 6, 22, 2, 0, mTop - 22, mZ1 + 2, lin, 1);
  side.visible = true;
  const np = mW >= 120 ? 2 : 1; const pw = Math.min(68, (mW - 8) / np);
  for (let i = 0; i < np; i++) { const x = np === 1 ? 0 : (i ? 1 : -1) * (pw / 2 + 1); const pm = k.box(pw, 13, 40, x, mTop - 3, mZ0 + 24, M.fabric(c.pillow || '#f6f4ef'), 5.5); pm.rotation.x = -0.12; }
  if (p.throw) k.box(mW + 7, 1.5, 40, 0, mTop + 4, mZ1 - 26, M.fabric(c.throw), 0.6);
  return k.g;
}

export function loftBed(p, c) { // KURA
  const k = new Kit(); const { w, d, h } = p; const fr = M.wood(c.frame); const pan = M.paint(c.panel || '#f3f1ec');
  for (const s of [-1, 1]) {
    k.box(w, h, 3, 0, 0, s * (d / 2 - 1.5), pan, 0.4); // end panels
  }
  for (const s of [-1, 1]) { k.box(3, 10, d - 6, s * (w / 2 - 1.5), h - 30, 0, fr, 0.3); k.box(3, 8, d - 6, s * (w / 2 - 1.5), 2, 0, fr, 0.3); }
  for (let i = 0; i < 5; i++) k.box(2, 3, d - 6, -w / 2 + 2, 8 + i * 15, -d / 2 + 30, fr, 0.2);
  // top mattress
  k.box(w - 9, 10, 200 - 10, 0, h - 26, 0, M.fabric('#f1efe9'), 2.5);
  k.box(w - 6, 4, 120, 0, h - 17, 30, M.fabric(c.linen || '#c9d6cf'), 2);
  k.box(50, 10, 30, 0, h - 17, -d / 2 + 26, M.fabric('#f6f4ef'), 4);
  // lower mattress (play area)
  k.box(w - 9, 10, 190, 0, 10, 0, M.fabric('#f1efe9'), 2.5);
  return k.g;
}

export function crib(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M.wood(c.frame);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(4, h, 4, sx * (w / 2 - 2), 0, sz * (d / 2 - 2), fr, 0.6);
  for (const sz of [-1, 1]) { k.box(w - 4, 4, 3, 0, h - 4, sz * (d / 2 - 2), fr, 0.5); k.box(w - 4, 4, 3, 0, 18, sz * (d / 2 - 2), fr, 0.5); for (let i = 1; i < 6; i++) k.cyl(0.9, 0.9, h - 26, -w / 2 + i * w / 6, 22, sz * (d / 2 - 2), fr, 8); }
  for (const sx of [-1, 1]) { k.box(3, 4, d - 4, sx * (w / 2 - 2), h - 4, 0, fr, 0.5); k.box(3, 4, d - 4, sx * (w / 2 - 2), 18, 0, fr, 0.5); for (let i = 1; i < 12; i++) k.cyl(0.9, 0.9, h - 26, sx * (w / 2 - 2), 22, -d / 2 + i * d / 12, fr, 8); }
  k.box(w - 8, 10, d - 8, 0, 22, 0, M.fabric('#f1efe9'), 2);
  k.box(w - 14, 4, d * 0.5, 0, 32, d * 0.18, M.fabric(c.linen || '#e8d6cf'), 1.8);
  return k.g;
}

/* =================================================================== */
/* CABINETS, DRESSERS, WARDROBES                                         */
/* =================================================================== */
export function cabinet(p, c, kit) {
  const k = kit || new Kit(); const { w, d, h } = p;
  const fin = p.finish || 'paint';
  const body = M[fin](c.body); const front = M[p.frontFinish || fin](c.front || c.body);
  const hm = c.handle ? M.metal(c.handle) : M.metal('#8c8f92');
  const baseH = p.base?.h ?? 0, t = p.t ?? 1.8, fd = p.frontD ?? 1.8;
  const cd = d - fd, z0 = -d / 2 + cd / 2, topT = p.topT ?? t, ov = p.overhang ?? 0;
  const ox = p.ox || 0, oy = p.oy || 0;
  const inner = shadeColor(c.body, 0.82);
  // base
  const bt = p.base?.type;
  if (bt === 'plinth') k.box(w - 2, baseH, cd - 3, ox, oy, z0 - 1.5 + (p.plinthFront ? 0 : 0), p.plinthDark ? M.dark() : body, 0.2);
  else if (bt === 'legs') legs4(k, w, d, baseH, p.base.s ?? 3.5, p.base.inset ?? 2, p.base.metal ? M.metal(c.leg || '#777') : M[fin === 'paint' ? 'wood' : fin](c.leg || c.body), { round: p.base.round, taper: 0.6, splay: p.base.splay, dz: 0 }).forEach(l => { l.position.x += ox; l.position.y += oy; });
  else if (bt === 'casters') for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.sphere(baseH / 2, ox + sx * (w / 2 - 4), oy + baseH / 2, sz * (d / 2 - 5), M.dark(), 10);
  else if (bt === 'frame') { // metal sledge
    for (const s of [-1, 1]) { k.box(2, baseH, cd, ox + s * (w / 2 - 3), oy, z0, M.metal(c.leg || '#2a2a2a'), 0.3); }
  }
  const H = h - baseH; const y0 = oy + baseH;
  // carcass
  for (const s of [-1, 1]) k.box(t, H - topT, cd, ox + s * (w / 2 - t / 2), y0, z0, body, 0.15);
  k.box(w + 2 * ov, topT, d + ov, ox, oy + h - topT, -ov / 2 + ov, body, p.topR ?? 0.3);
  k.box(w - 2 * t, t, cd, ox, y0, z0, body, 0.1);
  k.box(w - 2 * t, H - topT - t, 0.6, ox, y0 + t, -d / 2 + 0.3, M.paint(inner), 0);
  // fronts
  const rows = p.rows || [{ f: 1, cols: 1, kind: 'door' }];
  const tot = rows.reduce((a, r) => a + r.f, 0);
  const fh = H - topT - (p.frontInset ?? 0);
  let yTop = y0 + H - topT - (p.frontTopGap ?? 0);
  const fw = p.inset ? w - 2 * t : w;
  const zf = d / 2 - fd / 2 - (p.inset ? fd : 0);
  const ht = p.handle || 'bar';
  const r = rng(hashStr(JSON.stringify(p)));
  const books = [];
  rows.forEach((row, ri) => {
    const rh = row.f / tot * fh; const yb = yTop - rh; const cols = row.cols || 1; const cw = fw / cols;
    if (ri > 0 || row.kind === 'open') k.box(w - 2 * t, t, cd, ox, yb + (row.kind === 'open' ? 0 : 0), z0, body, 0.1);
    for (let ci = 0; ci < cols; ci++) {
      const x = ox - fw / 2 + cw * ci + cw / 2;
      const g = 0.35;
      if (ci > 0 && (row.kind === 'open' || row.kind === 'glass')) k.box(t, rh, cd, x - cw / 2, yb, z0, body, 0.1);
      switch (row.kind) {
        case 'open':
          if (p.fill) fillCompartment(books, r, x - cw / 2 + t / 2, x + cw / 2 - t / 2, yb + t, rh - t, cd, -d / 2 + 0.6);
          break;
        case 'glass': {
          const fr = front;
          k.box(cw - g, 4, fd, x, yb + g / 2, zf, fr, 0.2); k.box(cw - g, 4, fd, x, yTop - 4 - g / 2, zf, fr, 0.2);
          k.box(4, rh - g, fd, x - cw / 2 + 2 + g / 2, yb + g / 2, zf, fr, 0.2); k.box(4, rh - g, fd, x + cw / 2 - 2 - g / 2, yb + g / 2, zf, fr, 0.2);
          k.box(cw - 8, rh - 8, 0.4, x, yb + 4, zf, M.glass(), 0);
          const ns = Math.max(1, Math.round(rh / 35));
          for (let si = 1; si < ns; si++) { const sy = yb + si * rh / ns; k.box(cw - t, 1.2, cd - 2, x, sy, z0, M.glass(), 0); }
          for (let si = 0; si < ns; si++) { const sy = yb + si * rh / ns + (si ? 1.2 : t); if (p.fill) fillCompartment(books, r, x - cw / 2 + t, x + cw / 2 - t, sy, rh / ns - 3, cd - 3, -d / 2 + 0.6); }
          handle(k, p.glassHandle || 'knob', x + (ci < cols / 2 ? cw / 2 - 5 : -cw / 2 + 5) * (cols === 1 ? 1 : 1), yb + rh / 2, d / 2 - (p.inset ? fd : 0), true, hm, 8);
          break;
        }
        case 'oven': {
          k.box(cw - g, rh - g, fd, x, yb + g / 2, zf, M.steel(), 0.3);
          k.box(cw - 8, rh * 0.6, 0.4, x, yb + rh * 0.16, d / 2 + 0.05, M.screen(), 0.1);
          k.box(cw - 16, 1.6, 2.5, x, yb + rh - 7, d / 2 + 1.2, M.chrome(), 0.6);
          k.box(cw - 10, 3, 0.3, x, yb + rh - 3.5, d / 2 + 0.1, M.screen(), 0);
          break;
        }
        case 'appliance': {
          k.box(cw - g, rh - g, fd, x, yb + g / 2, zf, front, 0.3);
          handle(k, ht, x, yb + rh - 5, d / 2 - (p.inset ? fd : 0), false, hm, Math.min(cw * 0.5, 30));
          break;
        }
        default: { // drawer, door
          const isDoor = row.kind === 'door';
          const fm = k.box(cw - g, rh - g, fd, x, yb + g / 2, zf, front, p.frontR ?? 0.25);
          if (p.panelFronts) k.box(cw - 9, rh - 9, 0.6, x, yb + 4.5, d / 2 + 0.2 - (p.inset ? fd : 0), front, 0.2);
          if (p.glassFrontsInner) fm.material = front;
          const hz = d / 2 - (p.inset ? fd : 0);
          if (isDoor) {
            let hx = cols === 1 ? x + cw / 2 - 4 : (ci % 2 === 0 ? x + cw / 2 - 4 : x - cw / 2 + 4);
            if (cols > 2 && ci === cols - 1 && cols % 2 === 1) hx = x - cw / 2 + 4;
            const hy = p.doorHandleY ? Math.min(yTop - 4, y0 + p.doorHandleY) : (rh > 120 ? y0 + Math.min(rh * 0.55, 105) : yb + rh * (row.handleAt ?? 0.85));
            handle(k, ht === 'cutout' ? 'cutout' : ht, hx, hy + (ht === 'knob' ? 0 : 6), hz, true, hm, rh > 120 ? 20 : 12);
          } else if (row.handles === 2 || (cw > 70 && ht === 'knob')) {
            handle(k, ht, x - cw / 4, yb + rh * 0.55, hz, false, hm); handle(k, ht, x + cw / 4, yb + rh * 0.55, hz, false, hm);
          } else if (ht === 'cutout') {
            handle(k, 'cutout', x, yTop - 1.2, hz, false, hm, Math.min(cw * 0.6, 22));
          } else handle(k, ht, x, yb + rh * 0.55, hz, false, hm, Math.min(14, cw * 0.4));
        }
      }
    }
    yTop = yb;
  });
  flushParts(k, books);
  return k.g;
}

/* =================================================================== */
/* SHELVES                                                               */
/* =================================================================== */
export function billy(p, c) {
  const k = new Kit(); const { w, d, h } = p; const b = M[p.finish || 'wood'](c.body); const t = 1.6;
  const pl = 6;
  for (const s of [-1, 1]) k.box(t, h, d, s * (w / 2 - t / 2), 0, 0, b, 0.1);
  k.box(w - 2 * t, t, d, 0, h - t, 0, b, 0.1);
  k.box(w - 2 * t, pl, 1.8, 0, 0, d / 2 - 3, b, 0.1);
  k.box(w - 2 * t, t, d - 1, 0, pl, 0.5, b, 0.1);
  k.box(w - 2 * t, h - pl - t, 0.4, 0, pl, -d / 2 + 0.2, M.paint(shadeColor(c.body, 0.85)), 0);
  const n = p.shelves; const ih = h - pl - 2 * t; const step = ih / n;
  const parts = []; const r = rng(hashStr('billy' + w + h + d));
  for (let i = 0; i < n; i++) {
    const y = pl + t + i * step;
    if (i > 0) k.box(w - 2 * t - 0.4, t, d - 2, 0, y - t, 0, b, 0.1);
    if (p.fill !== false) fillCompartment(parts, r, -w / 2 + t, w / 2 - t, y, step - t - 1, d - 2, -d / 2 + 0.5);
  }
  if (p.doors) { // OXBERG glass doors on lower part
    for (const s of [-1, 1]) { k.box(w / 2 - 0.4, 98, 1.8, s * w / 4, 0.2, d / 2 + 0.9, M.wood(c.body), 0.2); }
  }
  flushParts(k, parts);
  return k.g;
}

export function kallax(p, c) {
  const k = new Kit(); const { w, d, h } = p; const b = M[p.finish || 'paint'](c.body);
  const T = 3.8, t = 1.6; const cols = p.cols, rows = p.rows;
  const cw = (w - 2 * T - (cols - 1) * t) / cols, ch = (h - 2 * T - (rows - 1) * t) / rows;
  k.box(T, h, d, -w / 2 + T / 2, 0, 0, b, 0.3); k.box(T, h, d, w / 2 - T / 2, 0, 0, b, 0.3);
  k.box(w - 2 * T, T, d, 0, 0, 0, b, 0.2); k.box(w - 2 * T, T, d, 0, h - T, 0, b, 0.2);
  for (let i = 1; i < cols; i++) k.box(t, h - 2 * T, d, -w / 2 + T + i * (cw + t) - t / 2, T, 0, b, 0.1);
  for (let j = 1; j < rows; j++) k.box(w - 2 * T, t, d, 0, T + j * (ch + t) - t, 0, b, 0.1);
  const parts = []; const r = rng(hashStr('kallax' + w + h + (p.inserts || '')));
  const ins = p.inserts || {};
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + T + i * (cw + t) + cw / 2, y = T + j * (ch + t);
    const kind = ins[`${i},${j}`];
    if (kind === 'door') { k.box(cw - 0.6, ch - 0.6, 1.6, x, y + 0.3, d / 2 - 0.8, M.paint(c.insert || c.body), 0.2); handle(k, 'knob', x + cw / 2 - 5, y + ch / 2, d / 2, true, M.metal('#8c8f92')); }
    else if (kind === 'drawer') { for (let q = 0; q < 2; q++) { k.box(cw - 0.6, ch / 2 - 0.6, 1.6, x, y + q * ch / 2 + 0.3, d / 2 - 0.8, M.paint(c.insert || c.body), 0.2); handle(k, 'knob', x, y + q * ch / 2 + ch / 4, d / 2, false, M.metal('#8c8f92')); } }
    else if (kind === 'box') { k.box(cw - 3, ch - 4, d - 6, x, y, 1, M.fabric(c.box || '#8a8578'), 1.2); k.box(10, 2.5, 0.4, x, y + ch - 12, d / 2 - 1.9, M.dark(), 0.2); }
    else fillCompartment(parts, r, x - cw / 2, x + cw / 2, y, ch - 1, d - 2, -d / 2 + 1);
  }
  flushParts(k, parts);
  return k.g;
}

export function ivar(p, c) {
  const k = new Kit(); const { w, d, h } = p; const wood = M.wood(c.body);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) k.box(3.2, h, 3.2, sx * (w / 2 - 1.6), 0, sz * (d / 2 - 1.6), wood, 0.3);
    for (let i = 0; i < 4; i++) k.box(2.2, 2.2, d - 6.4, sx * (w / 2 - 1.6), 20 + i * (h - 30) / 3, 0, wood, 0.2);
  }
  const n = p.shelves; const parts = []; const r = rng(hashStr('ivar' + w + h));
  for (let i = 0; i < n; i++) {
    const y = 10 + i * (h - 12) / (n - 1);
    k.box(w - 6.4, 1.9, d - 1, 0, y - 1.9, 0, wood, 0.2);
    if (i < n - 1) fillCompartment(parts, r, -w / 2 + 4, w / 2 - 4, y, (h - 12) / (n - 1) - 3, d - 4, -d / 2 + 2);
  }
  flushParts(k, parts);
  return k.g;
}

export function trofast(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M[p.finish || 'paint'](c.frame); const cols = 3; const t = 2;
  for (let i = 0; i <= cols; i++) k.box(t, h, d, -w / 2 + t / 2 + i * (w - t) / cols, 0, 0, fr, 0.3);
  k.box(w, 2, d, 0, h - 2, 0, fr, 0.3);
  const binC = [c.bin1 || '#e8e4da', c.bin2 || '#9fc3c9', c.bin3 || '#f0c48c'];
  const cw = (w - t) / cols - t;
  for (let i = 0; i < cols; i++) {
    let y = 4; const x = -w / 2 + t + i * (w - t) / cols + cw / 2;
    const layout = i === 1 ? [23, 23, 23] : [10, 10, 23, 23];
    layout.forEach((bh, j) => {
      if (y + bh > h - 4) return;
      k.box(cw - 1, bh, d - 2, x, y, 0, M.plastic(binC[(i + j) % 3]), 1.5);
      k.box(10, 2.2, 0.6, x, y + bh - 5, d / 2 - 0.7, M.plastic(shadeColor(binC[(i + j) % 3], 0.7)), 0.3);
      y += bh + 2.6;
    });
  }
  return k.g;
}

/* =================================================================== */
/* TABLES & DESKS                                                        */
/* =================================================================== */
export function table(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  const top = M[p.topFinish || 'wood'](c.top); const leg = M[p.legFinish || p.topFinish || 'wood'](c.leg || c.top);
  const tt = p.topT ?? 3;
  if (p.shape === 'round') k.cyl(w / 2, w / 2, tt, 0, h - tt, 0, top, 48);
  else if (p.shape === 'tray') { k.cyl(w / 2, w / 2, 0.5, 0, h - 3, 0, top, 40); k.cyl(w / 2, w / 2 - 0.2, 3, 0, h - 3, 0, top, 40, true); }
  else k.box(w, tt, d, 0, h - tt, 0, top, p.topR ?? 0.6);
  const lh = h - tt; const s = p.legS ?? 5; const inset = p.inset ?? 2;
  switch (p.legs) {
    case 'pedestal': k.cyl(p.colR ?? 4.5, p.colR ?? 4.5, lh, 0, 0, 0, leg, 20); k.cyl(p.baseR ?? 24, (p.baseR ?? 24) + 2, 3, 0, 0, 0, leg, 32); break;
    case 'tulip': k.cyl(4, 7, lh - 6, 0, 6, 0, leg, 24); k.cyl(10, (p.baseR ?? 25), 6, 0, 0, 0, leg, 32); break;
    case 'panel':
      for (const sg of [-1, 1]) k.box(2.5, lh, d - 2, sg * (w / 2 - 1.25), 0, 0, leg, 0.3);
      k.box(w - 5, lh * 0.45, 1.8, 0, lh * 0.5, -d / 2 + 3, leg, 0.2); break;
    case 'frame':
      for (const sg of [-1, 1]) { k.box(5, lh - 4, 5, sg * (w / 2 - 8), 2, 0, leg, 0.5); k.box(5, 3, d - 6, sg * (w / 2 - 8), 0, 0, leg, 0.5); k.box(5, 3, d - 10, sg * (w / 2 - 8), lh - 3, 0, leg, 0.5); }
      k.box(w - 22, 3, 3, 0, lh - 3, -d / 2 + 12, leg, 0.3); break;
    case 'trestle':
      legs4(k, w, d, lh, s, inset + 2, leg, { round: true, taper: 0.7, splay: 0.06 });
      break;
    case 'hairpin':
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (w / 2 - 6), z = sz * (d / 2 - 6); const a = k.cyl(0.7, 0.7, lh, x, 0, z, leg, 8); a.rotation.z = sx * 0.05; }
      break;
    case 'alex': {
      cabinet({ w: 36, d: 58, h: lh, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'cutout', ox: -w / 2 + 18 + 2, frontD: 1.6 }, { body: c.leg || c.top }, k);
      cabinet({ w: 36, d: 58, h: lh, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'cutout', ox: w / 2 - 18 - 2, frontD: 1.6 }, { body: c.leg || c.top }, k);
      // align depth (alex is 58 deep; table d typically 60)
      break;
    }
    case 'kids': legs4(k, w, d, lh, 5, 1, leg, { round: true, taper: 1 }); break;
    case 'none': break;
    default: // four
      legs4(k, w, d, lh, s, inset, leg, { round: p.legRound, taper: 0.7 });
      if (p.apron) for (const sz of [-1, 1]) { k.box(w - 2 * inset - 2 * s, 8, 2, 0, lh - 8, sz * (d / 2 - inset - s / 2), leg, 0.2); }
      if (p.apron) for (const sx of [-1, 1]) { k.box(2, 8, d - 2 * inset - 2 * s, sx * (w / 2 - inset - s / 2), lh - 8, 0, leg, 0.2); }
  }
  if (p.shelf) k.box(w - 2 * (inset + s) - 0.4, 2, d - 2 * (inset + s) - 0.4 + (p.legs === 'panel' ? 2 * s : 0), 0, p.shelfY ?? 10, 0, top, 0.3);
  if (p.drawerUnit) cabinet({ w: 40, d: d - 4, h: lh - 1, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'open' }], handle: 'cutout', ox: w / 2 - 22.5, frontD: 1.6, t: 1.6 }, { body: c.leg || c.top }, k);
  if (p.trayLegs) for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; const l = k.cyl(0.6, 0.6, h - 3, Math.cos(a) * (w / 2 - 3), 0, Math.sin(a) * (w / 2 - 3), leg, 8); l.rotation.z = Math.cos(a) * -0.06; l.rotation.x = Math.sin(a) * 0.06; }
  return k.g;
}

/* =================================================================== */
/* LIGHTING                                                              */
/* =================================================================== */
export function lamp(p, c) {
  const k = new Kit(); const { w, d, h } = p; const metal = M.metal(c.body || '#2a2a2a'); const sh = M.shade(c.shade || '#f2ece0');
  if (p.type === 'arc') {
    k.box(32, 5, 32, -w / 2 + 16, 0, 0, M.paint('#e6e3dc'), 1.5);
    const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(-w / 2 + 16, 5, 0), new THREE.Vector3(-w / 2 + 16, h * 1.05, 0), new THREE.Vector3(w / 2 - 30, h * 1.0, 0), new THREE.Vector3(w / 2 - 20, h - 22, 0));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 1, 8), M.chrome()); tube.castShadow = true; k.add(tube);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.shade(c.shade || '#d9d9d6'));
    dome.position.set(w / 2 - 20, h - 40, 0); dome.castShadow = true; k.add(dome);
    k.sphere(4, w / 2 - 20, h - 38, 0, M.bulb(), 10);
    return k.g;
  }
  if (p.type === 'pendant') {
    k.cyl(5, 5, 2, 0, h - 2, 0, M.paint('#f2f2f0'), 16);
    k.cyl(0.35, 0.35, h - p.shadeH, 0, p.shadeH, 0, M.dark(), 6);
    if (p.shade === 'dome') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), p.metalShade ? M.metal(c.shade) : M.shade(c.shade));
      dome.scale.y = p.shadeH / (w / 2); dome.position.y = 0; dome.material.side = THREE.DoubleSide; dome.castShadow = true; k.add(dome);
    } else if (p.shade === 'globe') {
      const s = k.sphere(w / 2, 0, w / 2, 0, M.shade(c.shade), 24); s.castShadow = false;
    } else k.cyl(w / 2 * 0.85, w / 2, p.shadeH, 0, 0, 0, M.shade(c.shade), 32, true);
    k.sphere(3, 0, p.shade === 'globe' ? w / 2 : 4, 0, M.bulb(), 10);
    return k.g;
  }
  // floor / table lamp
  const baseR = p.baseR ?? Math.min(w, d) / 2 * 0.75;
  k.cyl(baseR, baseR, p.baseH ?? 2.5, 0, 0, 0, p.baseM === 'ceramic' ? M.ceramic(c.base) : metal, 24);
  const shH = p.shadeH ?? 30;
  if (p.baseM === 'ceramic') { k.sphere(baseR * 1.1, 0, baseR * 1.3, 0, M.ceramic(c.base), 18).scale.y = 1.2; k.cyl(0.8, 0.8, h - shH - baseR * 2.4, 0, baseR * 2.3, 0, metal, 8); }
  else k.cyl(p.poleR ?? 1, p.poleR ?? 1, h - shH * 0.6, 0, 2, 0, metal, 10);
  if (p.shade === 'dome') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(w / 2 - 1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), M.metal(c.shade || '#2a2a2a'));
    dome.material.side = THREE.DoubleSide; dome.position.set(0, h - shH * 0.75, 4); dome.rotation.x = 0.5; dome.scale.y = 0.8; dome.castShadow = true; k.add(dome);
    k.sphere(3, 0, h - shH * 0.75, 6, M.bulb(), 10);
  } else if (p.shade === 'cone') {
    k.cyl(w / 2 * 0.6, w / 2, shH, 0, h - shH, 0, sh, 32, true);
    k.sphere(3, 0, h - shH * 0.6, 0, M.bulb(), 10);
  } else if (p.shade === 'paper') {
    const s = k.sphere(w / 2, 0, h - w / 2, 0, sh, 20); s.scale.y = shH / w; s.castShadow = false;
  } else {
    k.cyl(w / 2 * 0.92, w / 2, shH, 0, h - shH, 0, sh, 32, true);
    k.sphere(3, 0, h - shH * 0.55, 0, M.bulb(), 10);
  }
  return k.g;
}

/* =================================================================== */
/* RUGS                                                                  */
/* =================================================================== */
const rugTexCache = new Map();
function rugTex(pattern, a, b, round) {
  const key = pattern + a + b + round;
  if (rugTexCache.has(key)) return rugTexCache.get(key);
  const t = canvasTex(512, (g, s) => {
    g.fillStyle = a; g.fillRect(0, 0, s, s);
    const r = rng(hashStr(key));
    if (pattern === 'stripes') { g.fillStyle = b; for (let i = 0; i < 9; i++) g.fillRect(0, (i + 0.35) * s / 9, s, s / 9 * 0.32); }
    if (pattern === 'border') { g.strokeStyle = b; g.lineWidth = s * 0.035; g.strokeRect(s * 0.07, s * 0.07, s * 0.86, s * 0.86); g.lineWidth = s * 0.01; g.strokeRect(s * 0.12, s * 0.12, s * 0.76, s * 0.76); }
    if (pattern === 'diamond') { g.strokeStyle = b; g.lineWidth = 4; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * s / 8, 0); g.lineTo(i * s / 8 + s, s); g.stroke(); g.beginPath(); g.moveTo(i * s / 8, s); g.lineTo(i * s / 8 + s, 0); g.stroke(); } }
    if (pattern === 'rings') { g.strokeStyle = b; for (let i = 1; i < 8; i++) { g.lineWidth = 6; g.beginPath(); g.arc(s / 2, s / 2, i * s / 16, 0, Math.PI * 2); g.stroke(); } }
    if (pattern === 'jute') { for (let y = 0; y < s; y += 6) { g.fillStyle = `rgba(80,60,30,${0.08 + r() * 0.1})`; g.fillRect(0, y, s, 3); } for (let x = 0; x < s; x += 6) { g.fillStyle = `rgba(255,240,210,${0.05 + r() * 0.08})`; g.fillRect(x, 0, 2, s); } }
    // pile noise
    const img = g.getImageData(0, 0, s, s); const shag = pattern === 'shag' ? 18 : 4;
    for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * shag; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    g.putImageData(img, 0, 0);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  rugTexCache.set(key, t); return t;
}
export function rug(p, c) {
  const k = new Kit(); const m = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: toonGrad(), map: rugTex(p.pattern || 'plain', c.a, c.b || c.a, !!p.round) });
  const th = p.pattern === 'shag' ? 2.5 : 1;
  let o;
  if (p.round) o = k.cyl(p.w / 2, p.w / 2, th, 0, 0, 0, m, 64); else o = k.box(p.w, th, p.d, 0, 0, 0, m, 0.4);
  o.castShadow = false;
  return k.g;
}

/* =================================================================== */
/* PLANTS                                                                */
/* =================================================================== */
export function plant(p, c) {
  const k = new Kit(); const { w, h } = p; const r = rng(hashStr('plant' + p.type + h));
  const potH = p.potH ?? Math.min(35, h * 0.28), potR = p.potR ?? Math.min(w * 0.32, 18);
  k.cyl(potR, potR * 0.78, potH, 0, 0, 0, M.ceramic(c.pot), 24);
  k.cyl(potR - 1, potR - 1, 0.5, 0, potH - 2, 0, M.paint('#3b2c22'), 20);
  const g1 = M.leaf(c.leaf || '#4f7a45'), g2 = M.leaf(shadeColor(c.leaf || '#4f7a45', 0.75));
  if (p.type === 'bush' || p.type === 'tall') {
    let y0 = potH;
    if (p.type === 'tall') { const tr = k.cyl(1.2, 1.8, h * 0.6, 0, potH - 2, 0, M.wood('#6b5038'), 8); tr.castShadow = true; y0 = potH + h * 0.25; }
    const fh = h - y0; const n = p.type === 'tall' ? 14 : 10;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, rr = r() * w * 0.3, y = y0 + fh * (0.25 + r() * 0.55);
      const s = w * (0.16 + r() * 0.12);
      const o = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), r() < 0.5 ? g1 : g2);
      o.position.set(Math.cos(a) * rr, Math.min(y, h - s), Math.sin(a) * rr); o.scale.y = 0.85; o.rotation.set(r() * 3, r() * 3, 0); o.castShadow = true; k.add(o);
    }
  } else if (p.type === 'monstera') {
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2 + r() * 0.4, tilt = 0.35 + r() * 0.6, len = (h - potH) * (0.65 + r() * 0.35);
      const stem = new THREE.Mesh(cylGeo(0.5, 0.6, len, 6), g2); const grp = new THREE.Group(); grp.position.y = potH - 2; grp.rotation.y = a; k.add(grp);
      stem.position.y = len / 2; const sg = new THREE.Group(); sg.rotation.z = tilt; sg.add(stem); grp.add(sg);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(w * 0.2, 10, 6), r() < 0.5 ? g1 : g2);
      leaf.scale.set(1, 0.08, 0.75); leaf.position.y = len; leaf.rotation.z = 0.6; leaf.castShadow = true; sg.add(leaf);
    }
  } else if (p.type === 'snake') {
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2, rr = r() * potR * 0.6, lh = (h - potH) * (0.55 + r() * 0.45);
      const l = k.box(4 + r() * 2, lh, 0.8, Math.cos(a) * rr, potH - 2, Math.sin(a) * rr, r() < 0.5 ? g1 : g2, 0.3);
      l.rotation.y = r() * Math.PI; l.rotation.z = (r() - 0.5) * 0.25;
    }
  } else if (p.type === 'cactus') {
    k.cyl(potR * 0.55, potR * 0.6, h - potH, 0, potH - 1, 0, g1, 10);
    const a1 = k.cyl(potR * 0.3, potR * 0.3, (h - potH) * 0.35, potR * 0.7, potH + (h - potH) * 0.35, 0, g2, 8); a1.rotation.z = -0.2;
  } else if (p.type === 'herbs') {
    for (let i = 0; i < 7; i++) { const s = 3 + r() * 2.5; const o = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), r() < 0.5 ? g1 : g2); o.position.set((r() - 0.5) * potR, potH + 2 + r() * (h - potH - 6), (r() - 0.5) * potR); o.castShadow = true; k.add(o); }
  }
  return k.g;
}

/* =================================================================== */
/* ELECTRONICS & APPLIANCES                                              */
/* =================================================================== */
export function tv(p, c) {
  const k = new Kit(); const { w, h } = p; const sh = h - 7;
  k.box(w, sh, 3, 0, 7, 0, M.screen(), 0.6);
  k.box(w - 1.5, sh - 1.5, 0.2, 0, 7.75, 1.55, M.lacquer('#121820'), 0);
  k.box(w * 0.6, 4, 9, 0, 6, -4, M.dark(), 1);
  for (const s of [-1, 1]) { const f = k.box(3, 7, 20, s * w * 0.3, 0, 0, M.metal('#3a3a3a'), 0.6); f.rotation.x = 0; }
  return k.g;
}
export function fridge(p, c) {
  const k = new Kit(); const { w, d, h } = p; const m = c.body === 'steel' ? M.steel() : M.lacquer(c.body);
  k.box(w, h - 2, d - 3, 0, 2, -1.5, m, 2);
  k.box(w - 0.5, h * 0.62, 3, 0, h * 0.37, d / 2 - 1.5, m, 1.2);
  k.box(w - 0.5, h * 0.35 - 1, 3, 0, 2, d / 2 - 1.5, m, 1.2);
  for (const [y, l] of [[h * 0.42, 40], [h * 0.12, 22]]) k.box(2, l, 2.5, w / 2 - 6, y, d / 2 + 1.5, M.chrome(), 0.8);
  return k.g;
}
export function washer(p, c) {
  const k = new Kit(); const { w, d, h } = p; const m = M.lacquer(c.body || '#f4f4f2');
  k.box(w, h, d, 0, 0, 0, m, 1.5);
  k.box(w - 2, 10, 0.4, 0, h - 12, d / 2, M.lacquer('#e2e2e0'), 0.3);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(17, 2.2, 10, 32), M.chrome()); ring.position.set(0, h * 0.45, d / 2 + 1); ring.castShadow = true; k.add(ring);
  const glass = k.cyl(15, 15, 1, 0, h * 0.45 - 0.5, d / 2 + 0.5, M.screen(), 32); glass.rotation.x = Math.PI / 2; glass.position.y = h * 0.45;
  k.cyl(2.5, 2.5, 1, w / 2 - 12, h - 8, d / 2 + 0.5, M.chrome(), 16).rotation.x = Math.PI / 2;
  return k.g;
}

/* =================================================================== */
/* KITCHEN                                                               */
/* =================================================================== */
export function kitchen(p, c) {
  const k = new Kit(); const { w, d, h, type } = p;
  const fc = { body: '#f2f1ee', front: c.front, handle: c.handle || '#555' };
  const ff = c.frontFinish || 'lacquer';
  if (type === 'wall') {
    cabinet({ w, d, h, rows: [{ f: 1, cols: w >= 80 ? 2 : 1, kind: 'door', handleAt: 0.12 }], frontFinish: ff, handle: c.handleType || 'bar', finish: 'paint' }, fc, k);
    return k.g;
  }
  if (type === 'tall') {
    cabinet({ w, d, h, base: { type: 'plinth', h: 8 }, plinthDark: false, rows: [{ f: 0.9, kind: 'door' }, { f: 1.3, kind: 'door' }], frontFinish: ff, handle: c.handleType || 'bar', doorHandleY: 100, finish: 'paint' }, fc, k);
    return k.g;
  }
  if (type === 'hood') {
    k.box(w, 8, d, 0, 0, 0, M.steel(), 0.8);
    k.box(w - 4, 4, d - 4, 0, 8, -1, M.steel(), 1);
    k.box(26, h - 12, 22, 0, 12, -d / 2 + 11, M.steel(), 0.6);
    k.box(w - 10, 0.3, d - 10, 0, -0.1, 0, M.dark(), 0);
    return k.g;
  }
  const wtT = 3.8, plinth = 8;
  const rows = {
    drawers: [{ f: 0.25, kind: 'drawer' }, { f: 0.375, kind: 'drawer' }, { f: 0.375, kind: 'drawer' }],
    doors: [{ f: 0.22, kind: 'drawer', cols: 1 }, { f: 0.78, kind: 'door', cols: w >= 80 ? 2 : 1 }],
    sink: [{ f: 1, kind: 'door', cols: w >= 80 ? 2 : 1 }],
    oven: [{ f: 0.78, kind: 'oven' }, { f: 0.22, kind: 'drawer' }],
    dishwasher: [{ f: 1, kind: 'appliance' }],
    corner: [{ f: 1, kind: 'door' }],
  }[type] || [{ f: 1, kind: 'door' }];
  cabinet({ w, d: d - 2, h: h - wtT, base: { type: 'plinth', h: plinth }, rows, frontFinish: ff, handle: c.handleType || 'bar', ox: 0, finish: 'paint' }, fc, k).position;
  // shift carcass so fronts align under worktop overhang (cabinet built with depth d-2, centred)
  k.g.children.forEach(ch => ch.position.z -= 1);
  const wt = M[c.worktopFinish || 'wood'](c.worktop || '#cdb48e');
  k.box(w, wtT, d, 0, h - wtT, 0, wt, 0.2);
  if (type === 'sink') {
    const sw = Math.min(w - 16, 56), sd = 42;
    k.box(sw, 0.6, sd, 0, h - 0.4, -2, M.steel(), 0.8);
    k.box(sw - 6, 0.3, sd - 6, 0, h + 0.15, -2, M.metal('#8d9194'), 0.5);
    k.cyl(1.6, 2, 3, 0, h, -d / 2 + 6, M.chrome(), 14);
    k.cyl(1, 1, 24, 0, h + 3, -d / 2 + 6, M.chrome(), 10);
    const sp = new THREE.Mesh(new THREE.TorusGeometry(8, 1, 8, 16, Math.PI), M.chrome()); sp.position.set(0, h + 27, -d / 2 + 14); sp.rotation.y = Math.PI / 2; sp.castShadow = true; k.add(sp);
  }
  if (type === 'oven') {
    k.box(Math.min(w - 2, 58), 0.6, 51, 0, h - 0.1, 0, M.screen(), 0.6);
    for (const [x, z, r] of [[-14, -11, 9], [14, -11, 7], [-14, 12, 7], [14, 12, 9]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.25, 4, 32), M.metal('#555')); ring.rotation.x = Math.PI / 2; ring.position.set(x, h + 0.55, z); k.add(ring);
    }
  }
  return k.g;
}

/* =================================================================== */
/* BATHROOM                                                              */
/* =================================================================== */
export function vanity(p, c) {
  const k = new Kit(); const { w, d, h } = p; const topH = 6;
  cabinet({ w: w - 2, d: d - 2, h: h - topH, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: c.handleType || 'bar', frontFinish: 'lacquer', finish: 'paint' }, { body: c.front, front: c.front }, k);
  k.g.children.forEach(ch => ch.position.z -= 1);
  k.box(w, topH, d, 0, h - topH, 0, M.ceramic(), 1.5);
  k.box(w - 22, 0.5, d - 18, 0, h - 0.3, 1, M.ceramic('#e9ecec'), 2);
  k.cyl(1.5, 1.8, 14, 0, h, -d / 2 + 6, M.chrome(), 12);
  k.box(2.4, 2.4, 10, 0, h + 11, -d / 2 + 10, M.chrome(), 1);
  return k.g;
}
export function toilet(p, c) {
  const k = new Kit(); const { w, d, h } = p; const cer = M.ceramic();
  k.box(w - 2, h - 38, 18, 0, 38, -d / 2 + 9, cer, 2);
  k.box(w - 8, 2, 20, 0, h - 2, -d / 2 + 9, cer, 0.8);
  const bowl = k.cyl(w / 2 - 1, w / 2 - 5, 40, 0, 0, d / 2 - 26, cer, 28); bowl.scale.z = 1.35;
  const seat = k.cyl(w / 2, w / 2, 2.5, 0, 40, d / 2 - 26, M.ceramic('#fbfbfa'), 28); seat.scale.z = 1.35;
  k.box(w - 16, 26, 12, 0, 14, -d / 2 + 20, cer, 3);
  return k.g;
}
export function shower(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  k.box(w, 4, d, 0, 0, 0, M.ceramic(), 1);
  k.cyl(4, 4, 0.3, 0, 4, 0, M.chrome(), 16);
  k.box(w, h - 6, 0.8, 0, 6, d / 2 - 0.4, M.glass(), 0);
  k.box(0.8, h - 6, d, w / 2 - 0.4, 6, 0, M.glass(), 0);
  k.box(1.5, h - 6, 1.5, w / 2 - 0.75, 6, d / 2 - 0.75, M.chrome(), 0.3);
  k.box(w, 1.5, 1.5, 0, h - 1.5, d / 2 - 0.75, M.chrome(), 0.3);
  k.box(1.5, 1.5, d, w / 2 - 0.75, h - 1.5, 0, M.chrome(), 0.3);
  k.cyl(1, 1, h - 20, -w / 2 + 6, 20, -d / 2 + 3, M.chrome(), 10);
  k.cyl(11, 11, 1.5, -w / 2 + 16, h - 12, -d / 2 + 14, M.chrome(), 24);
  k.box(1.5, 1.5, 12, -w / 2 + 6, h - 12, -d / 2 + 8, M.chrome(), 0.5);
  return k.g;
}
export function bathtub(p, c) {
  const k = new Kit(); const { w, d, h } = p; const cer = M.ceramic();
  k.box(w, h, d, 0, 0, 0, cer, 3);
  k.box(w - 12, 0.5, d - 12, 0, h - 0.3, 0, M.ceramic('#e4eaec'), 6);
  k.box(w - 20, 0.4, d - 22, 0, h, 0, M.lacquer('#cfe0e4'), 6);
  k.cyl(1.5, 1.5, 10, -w / 2 + 8, h, 0, M.chrome(), 10);
  k.box(2, 2, 10, -w / 2 + 8, h + 9, 4, M.chrome(), 0.8);
  return k.g;
}
export function mirror(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  if (p.round) { const f = k.cyl(w / 2, w / 2, d, 0, h / 2, 0, M.metal(c.frame || '#2a2a2a'), 48); f.rotation.x = Math.PI / 2; f.position.y = h / 2; const g = k.cyl(w / 2 - 1.5, w / 2 - 1.5, 0.3, 0, h / 2, d / 2, M.mirror(), 48); g.rotation.x = Math.PI / 2; g.position.y = h / 2; return k.g; }
  k.box(w, h, d, 0, 0, 0, p.frameFinish === 'wood' ? M.wood(c.frame) : M.paint(c.frame || '#f2f2ef'), 0.6);
  k.box(w - 4, h - 4, 0.3, 0, 2, d / 2, M.mirror(), 0);
  return k.g;
}

/* =================================================================== */
/* WALL ITEMS: shelf, picture, radiator                                  */
/* =================================================================== */
export function wallShelf(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  k.box(w, h, d, 0, 0, 0, M[p.finish || 'paint'](c.body), 0.4);
  const parts = []; fillCompartment(parts, rng(hashStr('ws' + w)), -w / 2 + 4, w / 2 - 6, h, 26, d - 2, -d / 2 + 0.5); flushParts(k, parts);
  return k.g;
}
const artCache = new Map();
function artTex(seed, palette) {
  const key = seed + palette.join();
  if (artCache.has(key)) return artCache.get(key);
  const t = canvasTex(256, (g, s) => {
    const r = rng(seed); g.fillStyle = palette[0]; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = palette[1 + (i % (palette.length - 1))]; g.globalAlpha = 0.85; g.beginPath();
      if (r() < 0.5) g.arc(r() * s, r() * s, 20 + r() * 70, 0, Math.PI * 2); else g.rect(r() * s * 0.7, r() * s * 0.7, 30 + r() * 90, 30 + r() * 120);
      g.fill();
    }
    g.globalAlpha = 1; g.strokeStyle = '#1e1e1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * s, 0); g.bezierCurveTo(r() * s, r() * s, r() * s, r() * s, r() * s, s); g.stroke();
  });
  artCache.set(key, t); return t;
}
export function picture(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  k.box(w, h, d, 0, 0, 0, M.paint(c.frame || '#1e1e1e'), 0.2);
  k.box(w - 3, h - 3, 0.2, 0, 1.5, d / 2, M.paint('#f6f4ef'), 0);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w - 14, h - 14), new THREE.MeshBasicMaterial({ map: artTex(p.seed || 3, c.palette || ['#fff6e5', '#ef5350', '#4d8fe8', '#ffd23f']) }));
  art.position.set(0, h / 2, d / 2 + 0.15); k.add(art);
  return k.g;
}
export function radiator(p, c) {
  const k = new Kit(); const { w, d, h } = p; const m = M.lacquer('#f4f4f2');
  k.box(w, h, 2, 0, 0, -d / 2 + 4, m, 0.6);
  const parts = [];
  for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3.3) { const g = new THREE.BoxGeometry(1.6, h - 4, 3); g.translate(x, h / 2, -d / 2 + 6.5); paint(g, new THREE.Color('#f0f0ee')); parts.push(g); }
  flushParts(k, parts);
  k.box(w, 1.5, 6, 0, h - 1.5, -d / 2 + 6, m, 0.4);
  k.cyl(1.2, 1.2, 8, w / 2 - 2, -6, -d / 2 + 4, M.chrome(), 10);
  return k.g;
}

/* =================================================================== */
/* OPENINGS: door, window, passage  (footprint depth = wall thickness)   */
/* =================================================================== */
export function door(p, c) {
  const k = new Kit(); const { w, h } = p; const d = WALL_T; const fr = M.paint(c.frame || '#f4f3ef'); const leafM = M[c.leafFinish || 'paint'](c.leaf || '#f7f6f2');
  const fd = d + 3;
  k.box(7, h, fd, -w / 2 + 3.5, 0, 0, fr, 0.4); k.box(7, h, fd, w / 2 - 3.5, 0, 0, fr, 0.4); k.box(w, 7, fd, 0, h - 7, 0, fr, 0.4);
  if (!p.open) {
    const lw = w - 14;
    k.box(lw, h - 8, 4, 0, 0.5, d / 2 - 2.5, leafM, 0.4);
    if (p.panels) { k.box(lw - 16, (h - 8) * 0.42, 0.8, 0, h * 0.5, d / 2 - 0.2, leafM, 0.3); k.box(lw - 16, (h - 8) * 0.36, 0.8, 0, 10, d / 2 - 0.2, leafM, 0.3); }
    for (const s of [-1, 1]) { k.box(2, 2, 3.5, lw / 2 - 6, 103, s * (d / 2 + 0.5) - (s < 0 ? 4 : 0), M.chrome(), 0.8); k.box(12, 2, 2, lw / 2 - 11, 103, s * (d / 2 + 2.5) - (s < 0 ? 4 : 0), M.chrome(), 0.8); }
    // swing arc on the floor (inside the room)
    const ring = new THREE.Mesh(new THREE.RingGeometry(lw - 1, lw, 48, 1, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8a8f94', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(-lw / 2, 0.4, d / 2); ring.rotation.z = Math.PI * 1.5; ring.userData.noShadow = true; k.add(ring); ring.layers.set(1);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(lw, 0.8), ring.material); line.rotation.x = -Math.PI / 2; line.rotation.z = Math.PI / 2; line.position.set(-lw / 2, 0.4, d / 2 + lw / 2); k.add(line); line.layers.set(1);
  }
  return k.g;
}
export function windowObj(p, c) {
  const k = new Kit(); const { w, h } = p; const d = WALL_T; const fr = M.paint(c.frame || '#f7f7f5');
  const ft = 6.5;
  k.box(w, ft, 8, 0, 0, 0, fr, 0.4); k.box(w, ft, 8, 0, h - ft, 0, fr, 0.4);
  k.box(ft, h, 8, -w / 2 + ft / 2, 0, 0, fr, 0.4); k.box(ft, h, 8, w / 2 - ft / 2, 0, 0, fr, 0.4);
  const n = p.panes ?? (w >= 150 ? 2 : 1);
  for (let i = 1; i < n; i++) k.box(8, h - 2 * ft, 8, -w / 2 + i * w / n, ft, 0, fr, 0.4);
  k.box(w - 2 * ft, h - 2 * ft, 0.6, 0, ft, 0, M.glass(), 0);
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; k.box(1.6, 12, 2, x + (i % 2 ? -1 : 1) * (w / n / 2 - 9), h / 2 - 6, 4.5, M.metal('#cfd2d4'), 0.5); }
  if (p.sill !== false) k.box(w + 6, 2.2, d / 2 + 8, 0, -2.2, d / 4 + 4, M.paint(c.sill || '#f2f1ee'), 0.4);
  return k.g;
}
export function passage(p, c) {
  const k = new Kit(); const { w, h } = p; const d = WALL_T; const fr = M.paint(c.frame || '#f4f3ef');
  k.box(3, h, d + 2, -w / 2 + 1.5, 0, 0, fr, 0.3); k.box(3, h, d + 2, w / 2 - 1.5, 0, 0, fr, 0.3); k.box(w, 3, d + 2, 0, h - 3, 0, fr, 0.3);
  return k.g;
}


/* =================================================================== */
/* EXTRA CARTOON FURNITURE                                               */
/* =================================================================== */
export function beanbag(p, c) {
  const k = new Kit(); const { w, h } = p; const F = M.fabric(c.fabric);
  const b = k.sphere(w / 2, 0, h * 0.42, 0, F, 24); b.scale.y = (h * 0.85) / w; 
  const top = k.sphere(w * 0.36, 0, h * 0.78, -w * 0.12, F, 20); top.scale.set(1, 0.55, 0.9);
  return k.g;
}
export function piano(p, c) {
  const k = new Kit(); const { w, d, h } = p; const B = M.lacquer(c.body);
  k.box(w, h - 2, 34, 0, 2, -d / 2 + 17, B, 1.5);
  for (const s of [-1, 1]) { k.box(5, 72, d - 4, s * (w / 2 - 2.5), 0, 2, B, 1); k.box(6, 6, 6, s * (w / 2 - 8), 0, d / 2 - 6, B, 1); }
  k.box(w - 10, 8, d - 32, 0, 66, -d / 2 + 34 + (d - 32) / 2 - 2, B, 1);
  k.box(w - 14, 2, 16, 0, 74, d / 2 - 14, M.paint('#fbfbf8'), 0.3);
  for (let i = 0; i < 26; i++) { if ([2, 6, 9, 13, 16, 20, 23].includes(i % 28)) continue; k.box(1.6, 1.4, 9, -w / 2 + 12 + i * (w - 24) / 26, 75.5, d / 2 - 17, M.dark(), 0.2); }
  k.box(w - 4, 3, 36, 0, h - 3, -d / 2 + 18, B, 1);
  k.box(30, 20, 2, 0, 90, -d / 2 + 35, M.paint('#fff6e5'), 0.4);
  return k.g;
}
export function fireplace(p, c) {
  const k = new Kit(); const { w, d, h } = p; const B = M.paint(c.body);
  k.box(w, h - 8, d - 6, 0, 0, -3, B, 1.5);
  k.box(w + 8, 7, d + 2, 0, h - 8, 0, M.wood(c.mantel || '#8a5a3c'), 1.5);
  k.box(w * 0.55, h * 0.5, 4, 0, 8, d / 2 - 5, M.dark(), 1.2);
  k.box(w * 0.7, 6, 12, 0, 0, d / 2 - 2, M.paint(shadeColor(c.body, 0.8)), 1);
  for (const [x, s] of [[-10, 1], [8, 0.8], [0, 1.25]]) {
    const f = k.cyl(0, 7 * s, 22 * s, x, 14, d / 2 - 12, M.fire2(), 10); f.castShadow = false;
    const f2 = k.cyl(0, 4 * s, 15 * s, x, 14, d / 2 - 10, M.fire(), 10); f2.castShadow = false;
  }
  for (const x of [-12, 4]) { const l = k.cyl(3, 3, 26, x, 12, d / 2 - 13, M.wood('#8a5a3c'), 10); l.rotation.z = Math.PI / 2; l.position.y = 13; }
  return k.g;
}
export function catTree(p, c) {
  const k = new Kit(); const { w, d, h } = p; const F = M.fabric(c.fabric); const rope = M.paint('#e6cf9d');
  k.box(w, 6, d, 0, 0, 0, F, 2.5);
  k.cyl(5, 5, h * 0.45, -w / 4, 6, -d / 4, rope, 14); k.cyl(5, 5, h * 0.8, w / 4, 6, d / 5, rope, 14);
  k.box(w * 0.62, 4, d * 0.6, -w / 5, h * 0.45 + 6, -d / 6, F, 2);
  k.box(w * 0.5, 22, d * 0.5, w / 5, h * 0.55, d / 6, F, 4);
  k.cyl(8, 8, 0.5, w / 5, h * 0.55 + 6, d / 6 + d * 0.25 + 0.1, M.dark(), 20).rotation.x = Math.PI / 2;
  k.cyl(w * 0.28, w * 0.28, 5, w / 4, h - 5, d / 5, F, 24);
  k.sphere(4, -w / 4 + 6, h * 0.3, -d / 4 + 6, M.plastic('#ef5350'), 10);
  return k.g;
}
export function dogBed(p, c) {
  const k = new Kit(); const { w, d, h } = p; const F = M.fabric(c.fabric);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 8, 9, 12, 32), F); ring.rotation.x = Math.PI / 2; ring.scale.set(1, d / w, 1.4); ring.position.y = h - 10; ring.castShadow = true; k.add(ring);
  const base = k.cyl(w / 2 - 6, w / 2 - 6, 8, 0, 0, 0, M.fabric(c.inner || '#f3e2c0'), 32); base.scale.z = d / w;
  const bone = k.box(16, 3, 4, 8, 8, 4, M.paint('#fbfbf8'), 1.5); bone.rotation.y = 0.6;
  return k.g;
}
export function toyBox(p, c) {
  const k = new Kit(); const { w, d, h } = p; const B = M.paint(c.body);
  k.box(w, h - 6, d, 0, 0, 0, B, 2);
  const lid = k.box(w + 2, 5, d + 2, 0, h - 6, 0, M.paint(shadeColor(c.body, 0.85)), 2); lid.rotation.x = 0;
  const cols = ['#ef5350', '#ffd23f', '#4d8fe8', '#5cbf6b'];
  cols.forEach((cc, i) => { const b = k.box(10, 10, 10, -w / 2 + 14 + i * (w - 28) / 3, h - 1, (i % 2 ? 6 : -6), M.plastic(cc), 1.5); b.rotation.y = i * 0.5; });
  k.sphere(7, w / 2 - 12, h + 6, -d / 2 + 12, M.plastic('#ff9f43'), 14);
  k.cyl(4, 4, 0.6, -w / 4, h * 0.45, d / 2, M.plastic('#ffd23f'), 5).rotation.x = Math.PI / 2;
  k.cyl(4, 4, 0.6, w / 4, h * 0.45, d / 2, M.plastic('#4d8fe8'), 4).rotation.x = Math.PI / 2;
  return k.g;
}
export function bunkBed(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M.wood(c.frame);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(6, h, 6, sx * (w / 2 - 3), 0, sz * (d / 2 - 3), fr, 1);
  for (const y of [18, 112]) {
    for (const sx of [-1, 1]) k.box(4, 10, d - 12, sx * (w / 2 - 2), y, 0, fr, 0.8);
    for (const sz of [-1, 1]) k.box(w - 12, 10, 4, 0, y, sz * (d / 2 - 2), fr, 0.8);
    k.box(w - 10, 12, d - 12, 0, y + 6, 0, M.fabric('#fbfbf8'), 3);
    k.box(w - 6, 5, d * 0.62, 0, y + 17, d * 0.17, M.fabric(c.linen || '#8fd3ff'), 2.5);
    k.box(w * 0.55, 9, 30, 0, y + 17, -d / 2 + 24, M.fabric('#fff6e5'), 4);
  }
  for (const sz of [-1, 1]) k.box(w - 12, 20, 3, 0, h - 22, sz * (d / 2 - 2), fr, 0.8);
  k.box(w - 12, 20, 3, w / 2 - 2, h - 22, -d / 4, fr, 0.8).rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) k.box(3, 3, 32, w / 2 + 1, 25 + i * 22, d / 2 - 40, fr, 0.6);
  for (const z of [d / 2 - 24, d / 2 - 56]) k.box(3, h - 30, 4, w / 2 + 1, 0, z, fr, 0.8);
  return k.g;
}
export function rockingChair(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M.wood(c.frame); const F = M.fabric(c.fabric || '#fff6e5');
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(d * 0.9, 1.6, 6, 40, 0.9), fr); r.rotation.y = Math.PI / 2; r.rotation.x = 0; r.rotation.z = -Math.PI / 2 - 0.45;
    r.position.set(s * (w / 2 - 4), d * 0.9 + 2, 0); r.castShadow = true; k.add(r);
    k.box(3, 38, 3, s * (w / 2 - 4), 4, d / 2 - 16, fr, 0.6); k.box(3, h - 6, 3, s * (w / 2 - 4), 4, -d / 2 + 14, fr, 0.6).rotation.x = -0.12;
    k.box(4, 3, d - 26, s * (w / 2 - 4), 60, 0, fr, 1);
  }
  k.box(w - 6, 4, d - 28, 0, 40, 0, fr, 1);
  k.box(w - 12, 6, d - 32, 0, 44, 0, F, 3);
  for (let i = 0; i < 4; i++) { const sl = k.box(w - 8, 6, 2.5, 0, 58 + i * 11, -d / 2 + 14 - i * 1.3, fr, 0.8); sl.rotation.x = -0.12; }
  return k.g;
}
export function aquarium(p, c) {
  const k = new Kit(); const { w, d, h } = p; const B = M.paint(c.body);
  k.box(w, 70, d, 0, 0, 0, B, 1.5);
  k.box(w - 4, h - 72, d - 4, 0, 70, 0, M.glass(), 0);
  k.box(w - 8, h - 82, d - 8, 0, 72, 0, M.water(), 0);
  k.box(w - 6, 4, d - 6, 0, 72, 0, M.paint('#f3e2c0'), 1);
  k.box(w, 4, d, 0, h - 4, 0, B, 1);
  const r = rng(5);
  for (let i = 0; i < 4; i++) { const f = k.sphere(3, (r() - 0.5) * (w - 24), 85 + r() * (h - 105), (r() - 0.5) * (d - 16), M.plastic(['#ff9f43', '#ffd23f', '#ef5350', '#f7a1c4'][i]), 10); f.scale.set(1.6, 1, 0.6); }
  for (let i = 0; i < 4; i++) k.box(1.5, 15 + r() * 15, 1.5, -w / 2 + 10 + i * 8, 76, -d / 4, M.leaf('#5cbf6b'), 0.5);
  return k.g;
}
export function wallClock(p, c) {
  const k = new Kit(); const { w, d } = p;
  const f = k.cyl(w / 2, w / 2, d, 0, 0, 0, M.paint(c.frame), 32); f.rotation.x = Math.PI / 2; f.position.set(0, w / 2, 0);
  const face = k.cyl(w / 2 - 2.5, w / 2 - 2.5, 0.5, 0, 0, d / 2, M.paint('#fffdf8'), 32); face.rotation.x = Math.PI / 2; face.position.set(0, w / 2, d / 2);
  const h1 = k.box(1.4, w * 0.28, 0.6, 0, w / 2, d / 2 + 0.6, M.dark(), 0.2); h1.geometry = h1.geometry.clone(); h1.geometry.translate(0, w * 0.14 - 0, 0); h1.position.y = w / 2; h1.rotation.z = -0.7;
  const h2 = k.box(1, w * 0.38, 0.6, 0, w / 2, d / 2 + 0.9, M.dark(), 0.2); h2.geometry = h2.geometry.clone(); h2.geometry.translate(0, w * 0.19, 0); h2.position.y = w / 2; h2.rotation.z = 1.9;
  return k.g;
}
export function coatRack(p, c) {
  const k = new Kit(); const { w, h } = p; const fr = M.wood(c.frame);
  k.cyl(w / 2 - 6, w / 2 - 4, 4, 0, 0, 0, fr, 24);
  k.cyl(2.2, 2.6, h - 8, 0, 4, 0, fr, 12);
  k.sphere(4, 0, h - 3, 0, fr, 12);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const hk = k.cyl(1, 1, 16, Math.cos(a) * 6, h - 22, Math.sin(a) * 6, fr, 8); hk.rotation.z = Math.cos(a) * 0.9; hk.rotation.x = -Math.sin(a) * 0.9; }
  const coat = k.box(30, 60, 12, 10, h - 85, 6, M.fabric('#ef5350'), 5); coat.rotation.y = 0.5;
  const hat = k.cyl(10, 12, 9, -8, h - 18, -6, M.fabric('#ffd23f'), 18); hat.rotation.z = 0.3;
  return k.g;
}
export function easel(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M.wood(c.frame);
  for (const s of [-1, 1]) { const l = k.box(3, h, 3, s * (w / 2 - 8), 0, 6, fr, 0.6); l.rotation.z = s * 0.12; l.rotation.x = 0.12; }
  const back = k.box(3, h * 0.92, 3, 0, 0, -d / 2 + 10, fr, 0.6); back.rotation.x = -0.3;
  k.box(w - 6, 3, 8, 0, h * 0.42, 10, fr, 0.6);
  const cv = k.box(w - 10, h * 0.42, 2, 0, h * 0.44, 9, M.paint('#fffdf8'), 0.4); cv.rotation.x = 0.12;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w - 18, h * 0.36), new THREE.MeshBasicMaterial({ map: artTex(17, ['#fff6e5', '#8fd3ff', '#ffd23f', '#5cbf6b']) }));
  art.position.set(0, h * 0.44 + h * 0.21, 10.2); art.rotation.x = 0.12; k.add(art);
  return k.g;
}
export function guitar(p, c) {
  const k = new Kit(); const { h } = p; const B = M.lacquer(c.body);
  k.box(22, 6, 14, 0, 0, 0, M.dark(), 2);
  const g = new THREE.Group(); g.rotation.x = -0.25; g.position.set(0, 6, 2); k.add(g);
  const b1 = k.sphere(15, 0, 18, 0, B, 20); b1.scale.z = 0.35; g.add(b1);
  const b2 = k.sphere(11, 0, 38, 0, B, 20); b2.scale.z = 0.35; g.add(b2);
  const hole = k.cyl(4.5, 4.5, 0.5, 0, 32, 5.2, M.dark(), 16); hole.rotation.x = Math.PI / 2; hole.position.set(0, 32, 5.2); g.add(hole);
  const neck = k.box(4, h - 52, 2.5, 0, 46, 2, M.wood('#8a5a3c'), 0.6); g.add(neck);
  const head = k.box(6, 10, 2.5, 0, h - 10, 2, M.dark(), 0.8); g.add(head);
  return k.g;
}
export function deskLamp(p, c) {
  const k = new Kit(); const { h } = p; const m = M.metal(c.body);
  k.cyl(8, 9, 3, 0, 0, 0, m, 20);
  const a1 = k.cyl(1, 1, 26, 0, 3, 0, m, 8); a1.rotation.z = 0.35; a1.position.set(-4, 15, 0);
  const a2 = k.cyl(1, 1, 22, 0, 0, 0, m, 8); a2.rotation.z = -1.1; a2.position.set(2, h - 12, 0);
  k.sphere(2.2, -8.5, 27, 0, m, 10);
  const head = k.cyl(3, 8, 10, 11, h - 14, 0, m, 18, true); head.rotation.z = -0.5; head.material.side = THREE.DoubleSide;
  k.sphere(2.5, 12, h - 16, 0, M.bulb(), 10);
  return k.g;
}
export function hangingChair(p, c) {
  const k = new Kit(); const { w, d, h } = p; const fr = M.metal(c.frame || '#3b3f46'); const F = M.fabric(c.fabric);
  k.cyl(w / 2 - 6, w / 2 - 4, 4, 0, 0, 0, fr, 28);
  const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, 4, -d / 2 + 14), new THREE.Vector3(0, h * 0.9, -d / 2 + 4), new THREE.Vector3(0, h + 8, d * 0.05), new THREE.Vector3(0, h - 8, 8));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 2.4, 8), fr); tube.castShadow = true; k.add(tube);
  k.cyl(0.6, 0.6, 30, 0, h - 38, 8, M.dark(), 6);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16, Math.PI * 0.15, Math.PI * 1.7, 0, Math.PI), M.wood(c.shell || '#d9a86c'));
  egg.material.side = THREE.DoubleSide; egg.scale.set(1, 1.25, 1); egg.rotation.y = Math.PI / 2 + Math.PI; egg.position.set(0, 66, 8); egg.castShadow = true; k.add(egg);
  const cush = k.sphere(32, 0, 40, 10, F, 20); cush.scale.set(1, 0.28, 0.9);
  const back = k.sphere(26, 0, 70, -8, F, 18); back.scale.set(1, 1, 0.4);
  return k.g;
}
export function basket(p, c) {
  const k = new Kit(); const { w, h } = p; const B = M.fabric(c.body);
  k.cyl(w / 2, w / 2 - 3, h, 0, 0, 0, B, 24, true).material.side = THREE.DoubleSide;
  k.cyl(w / 2 - 3, w / 2 - 3, 1, 0, 0, 0, B, 24);
  const cl = k.sphere(w / 2 - 4, 0, h - 4, 0, M.fabric('#f7f4ee'), 14); cl.scale.y = 0.5;
  return k.g;
}
export function trashCan(p, c) {
  const k = new Kit(); const { w, h } = p; const B = M.plastic(c.body);
  k.cyl(w / 2, w / 2 - 2, h - 3, 0, 0, 0, B, 24);
  k.cyl(w / 2 + 0.5, w / 2 + 0.5, 3, 0, h - 3, 0, M.plastic(shadeColor(c.body, 0.8)), 24);
  k.box(8, 1.5, 3, 0, h, 0, M.dark(), 0.6);
  return k.g;
}
export function wallTV(p, c) {
  const k = new Kit(); const { w, d, h } = p;
  k.box(w, h, d, 0, 0, 0, M.screen(), 0.8);
  k.box(w - 3, h - 3, 0.3, 0, 1.5, d / 2, M.lacquer('#4a6fa5'), 0);
  return k.g;
}
export function gameConsole(p, c) { // gaming console + controller, sits on furniture
  const k = new Kit(); const { w, d, h } = p;
  k.box(w, h, d, 0, 0, 0, M.plastic(c.body), 1.5);
  k.box(w * 0.6, 0.6, 1, 0, h * 0.5, d / 2, M.plastic('#8fd3ff'), 0.2);
  const pad = k.box(14, 3, 8, w / 2 + 10, 0, 4, M.plastic('#3b3f46'), 1.4); pad.rotation.y = -0.4;
  return k.g;
}
