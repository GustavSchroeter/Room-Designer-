// Endless puzzle generator.
// Idea: build a valid furnished arrangement first (with all usage spaces), then cut the
// room tightly around it, add a door nook and a window. The result always has a solution.
import { DEFS } from './catalog.js';
import { CELL } from './rooms.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ------------------------------------------------------------------ */
/* groups: pieces that belong together, in group-local coordinates     */
/* front of the group = +z, back (wall side) = -z                      */
/* ------------------------------------------------------------------ */
const P = (t, x = 0, z = 0, r = 0) => ({ t, x, z, r });
function single(t) { return { parts: [P(t)], wall: !!DEFS[t].wall, label: t }; }
function deskSet(r) {
  const desk = pick(r, ['micke', 'simpledesk', 'alexdesk', 'linnmon']); const ch = pick(r, ['markus', 'flintan', 'adde', 'gaming']);
  const D = DEFS[desk], C = DEFS[ch]; return { parts: [P(desk), P(ch, 0, Math.round((D.d / 2 + C.d / 2 - 18) / 5) * 5, 180)], wall: true };
}
function diningSet(r, four) {
  const tb = four ? pick(r, ['melltorp', 'ekedalen', 'lisabo']) : pick(r, ['norden', 'docksta', 'melltorp']); const ch = pick(r, ['ingolf', 'odger', 'adde', 'stefan']);
  const T = DEFS[tb], C = DEFS[ch]; const off = Math.round((T.d / 2 + C.d / 2 - 15) / 5) * 5;
  const xs = four ? [-Math.round(T.w / 4 / 5) * 5, Math.round(T.w / 4 / 5) * 5] : [0];
  const parts = [P(tb)]; for (const x of xs) { parts.push(P(ch, x, -off, 0)); parts.push(P(ch, x, off, 180)); }
  return { parts, wall: false };
}
function sofaSet(r) {
  const s = pick(r, ['klippan', 'kivik3', 'soderhamn', 'ektorp3', 'landskrona']); const c = pick(r, ['lackcouch', 'roundcoffee']);
  const S = DEFS[s], C = DEFS[c]; return { parts: [P(s), P(c, 0, Math.ceil((S.d / 2 + 40 + C.d / 2 + 1) / 5) * 5)], wall: true };
}
function bedSet(r, n) {
  const b = pick(r, ['malm90', 'malm140', 'malm160', 'tarva', 'brimnesbed', 'slattum']); const B = DEFS[b]; const parts = [P(b)];
  const ns = pick(r, ['malmnight', 'hemnesnight']); const N = DEFS[ns];
  const sides = n >= 2 ? [-1, 1] : n === 1 ? [pick(r, [-1, 1])] : [];
  for (const sd of sides) parts.push(P(ns, sd * (B.w / 2 + N.w / 2 + 1), -B.d / 2 + N.d / 2));
  return { parts, wall: true };
}
function kitchenRun(r, k) {
  const pool = ['metoddrawer60', 'metodsink', 'metodoven', 'metoddish', 'metoddoor80', 'metoddoor40'];
  let units = shuffle(r, pool).slice(0, k); if (!units.includes('metodsink')) units[0] = 'metodsink';
  const total = units.reduce((a, t) => a + DEFS[t].w, 0); let x = -total / 2; const parts = [];
  for (const t of units) { parts.push(P(t, x + DEFS[t].w / 2, 0)); x += DEFS[t].w; }
  return { parts, wall: true };
}

const THEMES = {
  schlaf: { name: 'Schlafzimmer', make: (r, n) => [bedSet(r, r() < 0.6 ? 2 : r() < 0.5 ? 1 : 0), single(pick(r, ['pax100', 'kleppstad', 'brimnesward', 'pax150'])), ...(n > 3 ? [single(pick(r, ['malm3', 'malm6', 'rast', 'hemnes3']))] : []), ...(n > 4 ? [single(pick(r, ['poang', 'bush', 'kallax22', 'ficus']))] : [])] },
  arbeit: { name: 'Arbeitszimmer', make: (r, n) => [deskSet(r), single(pick(r, ['billy80', 'kallax24', 'ivar', 'billy40'])), ...(n > 3 ? [single(pick(r, ['strandmon', 'poang', 'ektorpsessel']))] : []), ...(n > 4 ? [single(pick(r, ['kallax22', 'billy80', 'monstera']))] : [])] },
  wohnen: { name: 'Wohnzimmer', make: (r, n) => [sofaSet(r), single(pick(r, ['besta', 'lacktv', 'brimnestv'])), ...(n > 3 ? [single(pick(r, ['ektorpsessel', 'poang', 'strandmon']))] : []), ...(n > 4 ? [single(pick(r, ['billy80', 'kallax42', 'ficus', 'arstid']))] : [])] },
  kueche: { name: 'Küche', make: (r, n) => [kitchenRun(r, n > 4 ? 4 : 3), single(pick(r, ['fridge', 'metodtall'])), diningSet(r, n > 5 && r() < 0.5)] },
  bad: { name: 'Bad', make: (r, n) => [single(pick(r, ['bathtub', 'shower'])), single('toilet'), single('washer'), ...(n > 4 ? [single(pick(r, ['bathtub', 'shower']) === 'bathtub' ? 'shower' : 'bathtub')] : [])] },
  kinder: { name: 'Kinderzimmer', make: (r, n) => [single(pick(r, ['kura', 'bunkbed', 'malm90'])), single('toybox'), single(pick(r, ['trofast', 'kallax22'])), ...(n > 3 ? [diningSet(r, false).parts[0].t === 'x' ? null : { parts: [P('flisat'), P('mammut', 0, -35, 0), P('mammut', 0, 35, 180)], wall: false }] : [])].filter(Boolean) },
};
const THEME_KEYS = Object.keys(THEMES);

/* ------------------------------------------------------------------ */
/* geometry (rotations are multiples of 90°, so everything is AABB)    */
/* ------------------------------------------------------------------ */
const rotV = (x, z, deg) => { const a = deg * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [x * c + z * s, -x * s + z * c]; };
function partBoxes(p, gx, gz, R) {
  const def = DEFS[p.t]; const rot = ((p.r + R) % 360 + 360) % 360;
  const [ox, oz] = rotV(p.x, p.z, R); const x = gx + ox, z = gz + oz;
  const swap = rot === 90 || rot === 270; const hx = (swap ? def.d : def.w) / 2, hz = (swap ? def.w : def.d) / 2;
  const solid = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz };
  let zone = null; const c = def.clear;
  if (c) { const n = c.front || c.back, sg = c.front ? 1 : -1; const [zx, zz] = rotV(0, sg * (def.d / 2 + n / 2), rot); const zhx = (swap ? n : def.w) / 2, zhz = (swap ? def.w : n) / 2; zone = { x0: x + zx - zhx, x1: x + zx + zhx, z0: z + zz - zhz, z1: z + zz + zhz }; }
  return { t: p.t, def, x, z, rot, solid, zone };
}
const ov = (a, b, e = 0.8) => a.x0 < b.x1 - e && b.x0 < a.x1 - e && a.z0 < b.z1 - e && b.z0 < a.z1 - e;
function cellsOf(b) { const out = []; for (let i = Math.floor((b.x0 + 1) / CELL); i <= Math.floor((b.x1 - 1) / CELL); i++) for (let j = Math.floor((b.z0 + 1) / CELL); j <= Math.floor((b.z1 - 1) / CELL); j++) out.push(i + ',' + j); return out; }
const soft = d => d.tuck || d.ground;

function groupGeom(g, R) {
  const boxes = g.parts.map(p => partBoxes(p, 0, 0, R));
  let back = null;
  if (g.wall) { const a = DEFS[g.parts[0].t]; const bz = g.parts[0].z - a.d / 2; const xs = boxes.map(b => [b.solid, b.zone]).flat().filter(Boolean); let lo = Infinity, hi = -Infinity;
    // lateral extent in group-local x of all solids
    for (const p of g.parts) { const d = DEFS[p.t]; const w = (p.r % 180 === 0 ? d.w : d.d) / 2; lo = Math.min(lo, p.x - w); hi = Math.max(hi, p.x + w); }
    void xs; back = { bz, lo, hi }; }
  return { boxes, back };
}

function tryPlaceGroups(r, groups, maxTries = 3) {
  const placed = []; const used = new Set(); const voids = new Set();
  let first = true;
  for (const g of groups) {
    let best = []; let bestScore = Infinity;
    for (const R of shuffle(r, [0, 90, 180, 270])) {
      const geo = groupGeom(g, R);
      const all = geo.boxes.flatMap(b => [b.solid, b.zone]).filter(Boolean);
      const bb = { x0: Math.min(...all.map(b => b.x0)), x1: Math.max(...all.map(b => b.x1)), z0: Math.min(...all.map(b => b.z0)), z1: Math.max(...all.map(b => b.z1)) };
      // candidate offsets: align bbox corner to the 50 cm grid (and the wall line for wall groups)
      const range = first ? [[0, 0]] : (() => { const ks = [...used].map(k => k.split(',').map(Number)); const i0 = Math.min(...ks.map(k => k[0])) - 6, i1 = Math.max(...ks.map(k => k[0])) + 6, j0 = Math.min(...ks.map(k => k[1])) - 6, j1 = Math.max(...ks.map(k => k[1])) + 6; const out = []; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) out.push([i, j]); return out; })();
      for (const [ci, cj] of range) for (const mode of [0, 1]) {
        let gx = ci * CELL - (mode ? bb.x1 : bb.x0), gz = cj * CELL - (mode ? bb.z1 : bb.z0);
        let voidCells = [];
        if (geo.back) { // snap the back line onto the grid
          const [bx, bz] = rotV(0, geo.back.bz, R); const lineX = gx + bx, lineZ = gz + bz;
          if (R === 0 || R === 180) gz += Math.round(lineZ / CELL) * CELL - lineZ; else gx += Math.round(lineX / CELL) * CELL - lineX;
          const [lx0, lz0] = rotV(geo.back.lo, geo.back.bz - CELL + 1, R), [lx1, lz1] = rotV(geo.back.hi, geo.back.bz - 1, R);
          voidCells = cellsOf({ x0: gx + Math.min(lx0, lx1), x1: gx + Math.max(lx0, lx1), z0: gz + Math.min(lz0, lz1), z1: gz + Math.max(lz0, lz1) });
        }
        const boxes = g.parts.map(p => partBoxes(p, gx, gz, R));
        let ok = true; const newCells = new Set();
        for (const b of boxes) {
          for (const q of placed) {
            if (ov(b.solid, q.solid) && !(soft(b.def) || soft(q.def)) && !((b.def.tuck && q.def.isTable) || (q.def.tuck && b.def.isTable))) { ok = false; break; }
            if (q.zone && ov(b.solid, q.zone) && !soft(b.def)) { ok = false; break; }
            if (b.zone && ov(b.zone, q.solid) && !soft(q.def)) { ok = false; break; }
          }
          if (!ok) break;
          for (const box of [b.solid, b.zone]) if (box) for (const c of cellsOf(box)) { if (voids.has(c)) { ok = false; break; } if (!used.has(c)) newCells.add(c); }
          if (!ok) break;
        }
        if (!ok) continue;
        if (voidCells.some(c => used.has(c) || newCells.has(c))) continue;
        if (!first) { // must touch the existing cluster
          let touch = false; for (const c of newCells) { const [i, j] = c.split(',').map(Number); if (used.has(i + 1 + ',' + j) || used.has(i - 1 + ',' + j) || used.has(i + ',' + (j + 1)) || used.has(i + ',' + (j - 1))) { touch = true; break; } }
          if (!touch && newCells.size === boxes.flatMap(b => [b.solid, b.zone]).filter(Boolean).flatMap(cellsOf).length) continue;
        }
        const score = newCells.size + r() * 1.5;
        if (score < bestScore - 1) { bestScore = score; best = [{ boxes, voidCells, newCells }]; }
        else if (score < bestScore + 1) best.push({ boxes, voidCells, newCells });
      }
    }
    if (!best.length) return null;
    const ch = pick(r, best);
    for (const b of ch.boxes) placed.push(b);
    for (const c of ch.newCells) used.add(c);
    for (const c of ch.voidCells) voids.add(c);
    first = false;
  }
  return { placed, used, voids };
}

/* ------------------------------------------------------------------ */
/* characters & texts                                                  */
/* ------------------------------------------------------------------ */
const NAMES = ['Lina', 'Paul', 'Mia', 'Elias', 'Ida', 'Theo', 'Nele', 'Anton', 'Frieda', 'Karl', 'Lotta', 'Henry', 'Zoe', 'Jakob', 'Emil', 'Greta', 'Milan', 'Ronja', 'Luis', 'Pia', 'Oskar', 'Juna', 'Ben', 'Malu', 'Tarek', 'Selin', 'Kofi', 'Yara', 'Nils', 'Amira'];
const SKINS = ['#f6c9a6', '#e0a77f', '#f8d5bd', '#c98a5e', '#8d5a3b', '#f3cfa8', '#e8b48f', '#a86b45'];
const HAIRS = ['#6b3e26', '#2b2b2b', '#e0b23c', '#d9822b', '#1a1a1a', '#8a5a3c', '#a37be0', '#ef5350', '#e8e8e8', '#4d8fe8'];
const STYLES = ['pony', 'short', 'bun', 'bob', 'curly', 'long', 'spiky', 'afro'];
const SHIRTS = ['#ff9f43', '#5cbf6b', '#a37be0', '#ef5350', '#4d8fe8', '#7ee0c3', '#ffd23f', '#f7a1c4', '#3b3f46', '#8fd3ff'];
const HAPPY = ['Wow, alles passt perfekt!', 'Genau so hab ich mir das vorgestellt!', 'Du bist ein Genie!', 'Hier zieh ich sofort ein!', 'Super gemütlich – danke!', 'Wie hast du das nur hingekriegt?'];
const INTRO = ['Kannst du mir helfen? Das alles muss in mein {r}.', 'Ich ziehe um! In mein neues {r} soll all das hinein.', 'Mein {r} ist so verwinkelt … passt das wirklich alles rein?', 'Hilfe! Das ganze Zeug muss in mein {r} – und alles soll benutzbar sein.'];
const VIVID = ['yellow', 'orange', 'red', 'pink', 'purple', 'blue', 'lightblue', 'mint', 'green', 'black'];

/* ------------------------------------------------------------------ */
/* main entry                                                          */
/* ------------------------------------------------------------------ */
export function difficulty(n) { return { items: Math.min(9, 2 + Math.ceil(n / 2)), slack: Math.max(0, 7 - n), colors: n >= 3 ? (n >= 8 ? 2 : 1) : 0, combo: n >= 7 }; }

export function generate(seed, n) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const r = mulberry(seed * 1000003 + n * 7919 + attempt * 104729);
    const dif = difficulty(n);
    let themes = [pick(r, THEME_KEYS)];
    if (dif.combo && r() < 0.75) { const t2 = pick(r, ['schlaf', 'arbeit', 'wohnen', 'kueche'].filter(t => t !== themes[0])); themes.push(t2); }
    let groups = themes.flatMap(t => THEMES[t].make(r, Math.min(7, 2 + n)));
    const count = gs => gs.reduce((a, g) => a + g.parts.length, 0);
    // later rooms: top up with pieces from another theme until the target size is reached
    if (n >= 5) for (const t of shuffle(r, ['schlaf', 'arbeit', 'wohnen', 'kueche', 'kinder'])) { if (count(groups) >= dif.items - 1) break; if (themes.includes(t)) continue; themes.push(t); groups = groups.concat(THEMES[t].make(r, 3).slice(0, 2)); }
    // trim to target piece count
    while (groups.length > 2 && count(groups) > dif.items + 2) groups.pop();
    groups = [groups[0], ...shuffle(r, groups.slice(1))];
    const res = tryPlaceGroups(r, groups); if (!res) continue;
    const floor = new Set(res.used);
    // fill enclosed holes (keep wall-backing voids as pillars)
    const ks = () => [...floor].map(k => k.split(',').map(Number));
    let K = ks(); let i0 = Math.min(...K.map(k => k[0])) - 3, i1 = Math.max(...K.map(k => k[0])) + 3, j0 = Math.min(...K.map(k => k[1])) - 3, j1 = Math.max(...K.map(k => k[1])) + 3;
    // slack cells for easy levels
    for (let s = 0; s < dif.slack; s++) {
      const cand = []; for (const c of floor) { const [i, j] = c.split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + di) + ',' + (j + dj); if (!floor.has(k) && !res.voids.has(k)) cand.push(k); } }
      if (cand.length) floor.add(pick(r, cand));
    }
    const outside = () => { const out = new Set(); const st = [i0 - 1 + ',' + (j0 - 1)]; out.add(st[0]); while (st.length) { const [i, j] = st.pop().split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < i0 - 2 || a > i1 + 2 || b < j0 - 2 || b > j1 + 2) continue; const k = a + ',' + b; if (!floor.has(k) && !out.has(k)) { out.add(k); st.push(k); } } } return out; };
    let out = outside();
    let pillar = false;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i + ',' + j; if (!floor.has(k) && !out.has(k)) { if (res.voids.has(k)) pillar = true; else floor.add(k); } }
    if (pillar) continue; // no free-standing wall pillars
    // door nook: two boundary cells + two cells outside (door on the outer edge)
    out = outside();
    const nooks = [];
    for (const c of floor) {
      const [i, j] = c.split(',').map(Number);
      for (const [di, dj, li, lj] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) {
        if (!floor.has((i + li) + ',' + (j + lj))) continue;
        const cells = [[i + di, j + dj], [i + li + di, j + lj + dj], [i + 2 * di, j + 2 * dj], [i + li + 2 * di, j + lj + 2 * dj]].map(([a, b]) => a + ',' + b);
        if (cells.every(k => out.has(k))) nooks.push({ i, j, di, dj, li, lj, cells });
      }
    }
    if (!nooks.length) continue;
    const nk = pick(r, nooks); nk.cells.forEach(k => floor.add(k));
    // door position: middle of the nook's outer edge
    const ex = (nk.i + 0.5 + nk.li * 0.5 + nk.di * 2.5) * CELL, ez = (nk.j + 0.5 + nk.lj * 0.5 + nk.dj * 2.5) * CELL;
    const doorPt = [ex, ez];
    // connectivity check
    const F = [...floor]; const seen = new Set([F[0]]); const st = [F[0]];
    while (st.length) { const [i, j] = st.pop().split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + di) + ',' + (j + dj); if (floor.has(k) && !seen.has(k)) { seen.add(k); st.push(k); } } }
    if (seen.size !== floor.size) continue;
    // window: on an outer wall run ≥ 3 cells, nothing tall right behind it
    out = outside(); const wins = [];
    for (const c of floor) {
      const [i, j] = c.split(',').map(Number);
      for (const [di, dj, li, lj] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) {
        const run = [0, 1, 2].map(s => [i + li * s, j + lj * s]);
        if (!run.every(([a, b]) => floor.has(a + ',' + b) && out.has((a + di) + ',' + (b + dj)))) continue;
        if (nk.cells.some(k => run.some(([a, b]) => a + ',' + b === k))) continue;
        const cx = (i + 0.5 + li) * CELL + di * CELL / 2, cz = (j + 0.5 + lj) * CELL + dj * CELL / 2;
        const span = li ? { x0: cx - 62, x1: cx + 62, z0: cz - 8, z1: cz + 8 } : { x0: cx - 8, x1: cx + 8, z0: cz - 62, z1: cz + 62 };
        if (res.placed.some(p => p.def.h > 88 && ov(p.solid, span, 0))) continue;
        wins.push([cx, cz]);
      }
    }
    // grid
    K = ks(); i0 = Math.min(...K.map(k => k[0])); i1 = Math.max(...K.map(k => k[0])); j0 = Math.min(...K.map(k => k[1])); j1 = Math.max(...K.map(k => k[1]));
    if (i1 - i0 > 15 || j1 - j0 > 13) continue;
    const grid = []; for (let j = j0; j <= j1; j++) { let row = ''; for (let i = i0; i <= i1; i++) row += floor.has(i + ',' + j) ? '1' : '0'; grid.push(row); }
    const X = x => Math.round((x - i0 * CELL) * 2) / 2, Z = z => Math.round((z - j0 * CELL) * 2) / 2;
    const open = [['door76', X(doorPt[0]), Z(doorPt[1])]];
    if (wins.length) { const w = pick(r, wins); open.push(['window120', X(w[0]), Z(w[1])]); }
    // solution + colour wishes
    const sol = res.placed.map(p => [p.t, X(p.x), Z(p.z), p.rot]);
    const colorable = shuffle(r, sol.map((s, k) => k).filter(k => DEFS[sol[k][0]].colorKey && !DEFS[sol[k][0]].tuck));
    for (const k of colorable.slice(0, dif.colors)) sol[k][4] = pick(r, VIVID);
    const who = { name: pick(r, NAMES), skin: pick(r, SKINS), hair: pick(r, HAIRS), style: pick(r, STYLES), shirt: pick(r, SHIRTS), glasses: r() < 0.15, beard: r() < 0.12 };
    const theme = themes.length > 1 ? 'Wohnung' : THEMES[themes[0]].name;
    return {
      seed, n, attempt, who, title: theme, grid,
      floor: { p: pick(r, ['planks', 'tiles', 'checker', 'plain', 'dots']), c: pick(r, ['#e8c48f', '#c98f5a', '#f1ede4', '#c9ced6', '#a8dcc8', '#ffd9a0', '#f5b8c8', '#b9a6e6']) },
      wall: pick(r, ['#fbf6ee', '#ffe8c2', '#ffd0c2', '#ffd6e5', '#e3d6ff', '#cfe3ff', '#cdf2e4', '#dff0b8', '#fff2a8']),
      open, sol,
      intro: pick(r, INTRO).replace('{r}', theme), happy: pick(r, HAPPY),
    };
  }
  return null;
}
