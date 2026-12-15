// Furniture catalogue. Dimensions in cm: w = width (X), d = depth (Z), h = height.
// Names refer to IKEA products for orientation only; dimensions follow the public product
// specifications (rounded). The 3D models are original, simplified reconstructions.
import * as B from './builders.js';

const C = {
  white: '#f3f2ee', oak: '#c9a878', birch: '#dcc49c', walnut: '#6e4c34', blackbrown: '#3b322d', pine: '#d9ba8a',
  black: '#262626', grey: '#8f918e', darkgrey: '#4e5154', beige: '#cdbfa6', sage: '#9aa890', darkgreen: '#36483f',
  blue: '#3d5368', lightblue: '#a9bccb', rust: '#a35b3a', mustard: '#c9a13a', pink: '#cf9f97', cream: '#e7e0d2',
  brown: '#6e4630', stain: '#5a3e2b', antracite: '#3c3f42', lightgrey: '#c9cac6',
};
const fabricVariants = (list) => list.map(([n, f]) => ({ n, c: { fabric: f } }));
const SOFA_FAB = fabricVariants([['Hellgrau', '#a7a9a7'], ['Dunkelgrau', '#55595c'], ['Beige', C.beige], ['Dunkelblau', C.blue], ['Salbeigrün', '#7f9479'], ['Rostrot', C.rust], ['Senfgelb', C.mustard]]);
const wv = (n, body, extra = {}) => ({ n, c: { body, ...extra } });
const WOOD_V = [wv('Weiß', C.white), wv('Eichenachbildung', C.oak), wv('Schwarzbraun', C.blackbrown)];
const kitchenFronts = [
  { n: 'Weiß Hochglanz', c: { front: '#f6f6f4', worktop: C.oak } },
  { n: 'Grau matt', c: { front: '#9a9c99', worktop: '#e8e6e1', frontFinish: 'paint', worktopFinish: 'paint' } },
  { n: 'Dunkelgrün', c: { front: '#3a4a40', worktop: C.oak, frontFinish: 'paint', handle: '#b08d57' } },
  { n: 'Eiche', c: { front: C.oak, frontFinish: 'wood', worktop: '#2e2e2e', worktopFinish: 'paint', handleType: 'none' } },
  { n: 'Anthrazit', c: { front: '#3a3c3e', worktop: C.walnut, frontFinish: 'paint', handleType: 'long' } },
];

export const CATEGORIES = [
  { id: 'sofa', name: 'Sofas & Sessel', icon: 'sofa' },
  { id: 'table', name: 'Tische', icon: 'table' },
  { id: 'chair', name: 'Stühle', icon: 'chair' },
  { id: 'bed', name: 'Betten', icon: 'bed' },
  { id: 'storage', name: 'Schränke & Kommoden', icon: 'cabinet' },
  { id: 'shelf', name: 'Regale', icon: 'shelf' },
  { id: 'tv', name: 'TV & Medien', icon: 'tv' },
  { id: 'office', name: 'Büro', icon: 'desk' },
  { id: 'kitchen', name: 'Küche', icon: 'kitchen' },
  { id: 'bath', name: 'Bad', icon: 'bath' },
  { id: 'kids', name: 'Kinderzimmer', icon: 'kids' },
  { id: 'light', name: 'Leuchten', icon: 'lamp' },
  { id: 'deco', name: 'Teppiche & Deko', icon: 'plant' },
  { id: 'pets', name: 'Haustiere', icon: 'pet' },
  { id: 'opening', name: 'Türen & Fenster', icon: 'door' },
];

const items = [
  /* ---------------- SOFAS & SESSEL ---------------- */
  { id: 'klippan', name: 'KLIPPAN', type: '2er-Sofa', cat: 'sofa', w: 180, d: 88, h: 66, wall: true, build: B.sofa,
    p: { seatH: 43, armW: 17, armH: 66, backD: 20, cushions: 2, legH: 4, legKind: 'block', backCush: false, cushH: 11, armR: 3, throwPillow: true }, variants: SOFA_FAB },
  { id: 'ektorp3', name: 'EKTORP', type: '3er-Sofa', cat: 'sofa', w: 218, d: 88, h: 88, wall: true, build: B.sofa,
    p: { seatH: 45, armW: 20, armH: 66, backD: 18, cushions: 3, legH: 6, legKind: 'wood', armR: 8 }, variants: SOFA_FAB.map(v => ({ ...v, c: { ...v.c, leg: C.blackbrown } })) },
  { id: 'kivik3', name: 'KIVIK', type: '3er-Sofa', cat: 'sofa', w: 228, d: 95, h: 83, wall: true, build: B.sofa,
    p: { seatH: 45, armW: 22, armH: 63, backD: 20, cushions: 3, legH: 4, legKind: 'block', armR: 9, throwPillow: true }, variants: SOFA_FAB },
  { id: 'friheten', name: 'FRIHETEN', type: 'Ecksofa mit Bettfunktion', cat: 'sofa', w: 230, d: 151, h: 66, wall: true, build: B.sofa,
    p: { seatH: 46, armW: 14, armH: 60, backD: 20, cushions: 3, legH: 4, legKind: 'block', chaise: 'right', seatD: 88, backCush: true, cushH: 12, armR: 4 }, variants: SOFA_FAB.slice(0, 4) },
  { id: 'vimle', name: 'VIMLE', type: '3er-Sofa mit Récamiere', cat: 'sofa', w: 252, d: 164, h: 83, wall: true, build: B.sofa,
    p: { seatH: 45, armW: 15, armH: 68, backD: 20, cushions: 3, legH: 6, legKind: 'block', chaise: 'left', seatD: 98, armR: 5, throwPillow: true }, variants: SOFA_FAB },
  { id: 'soderhamn', name: 'SÖDERHAMN', type: '3er-Sofa', cat: 'sofa', w: 198, d: 99, h: 83, wall: true, build: B.sofa,
    p: { seatH: 40, armW: 10, armH: 60, backD: 16, cushions: 3, legH: 0, armR: 3, cushH: 16, backCushD: 20 }, variants: SOFA_FAB },
  { id: 'landskrona', name: 'LANDSKRONA', type: '3er-Sofa', cat: 'sofa', w: 204, d: 89, h: 78, wall: true, build: B.sofa,
    p: { seatH: 44, armW: 12, armH: 61, backD: 16, cushions: 3, legH: 16, legKind: 'metal', armR: 3, cushH: 13 },
    variants: [{ n: 'Leder Cognac', c: { fabric: '#8a5434', leg: '#2b2b2b' } }, { n: 'Leder Schwarz', c: { fabric: '#262626', leg: '#9a9a9a' } }, { n: 'Stoff Dunkelgrau', c: { fabric: '#55595c', leg: '#2b2b2b' } }, { n: 'Stoff Grün', c: { fabric: '#5c6d55', leg: '#9a9a9a' } }], leatherVariants: [0, 1] },
  { id: 'ektorpsessel', name: 'EKTORP', type: 'Sessel', cat: 'sofa', w: 104, d: 88, h: 88, build: B.sofa,
    p: { seatH: 45, armW: 20, armH: 66, backD: 18, cushions: 1, legH: 6, legKind: 'wood', armR: 8 }, variants: SOFA_FAB.map(v => ({ ...v, c: { ...v.c, leg: C.blackbrown } })) },
  { id: 'strandmon', name: 'STRANDMON', type: 'Ohrensessel', cat: 'sofa', w: 82, d: 96, h: 101, build: B.sofa,
    p: { seatH: 45, armW: 14, armH: 64, backD: 16, cushions: 1, legH: 14, legKind: 'wood', armR: 6, wings: true, backCushD: 12 },
    variants: [{ n: 'Dunkelgrün', c: { fabric: '#3f5a4a', leg: C.stain } }, { n: 'Gelb', c: { fabric: '#d0a335', leg: C.stain } }, { n: 'Hellgrau', c: { fabric: '#a7a9a7', leg: C.stain } }, { n: 'Dunkelblau', c: { fabric: C.blue, leg: C.stain } }] },
  { id: 'poang', name: 'POÄNG', type: 'Sessel', cat: 'sofa', w: 68, d: 82, h: 100, build: B.poang, p: {},
    variants: [{ n: 'Birke / Beige', c: { frame: C.birch, fabric: '#d8cdb6' } }, { n: 'Schwarzbraun / Schwarz', c: { frame: C.blackbrown, fabric: '#2c2c2c', leather: true } }, { n: 'Eiche / Dunkelgrau', c: { frame: C.oak, fabric: '#55595c' } }, { n: 'Birke / Rostrot', c: { frame: C.birch, fabric: C.rust } }] },
  { id: 'kivikhocker', name: 'KIVIK', type: 'Hocker', cat: 'sofa', w: 90, d: 70, h: 43, build: B.ottoman, p: { legH: 4 }, variants: SOFA_FAB },
  { id: 'pouf', name: 'Sitzpouf', type: 'rund Ø 50', cat: 'sofa', ikea: false, w: 50, d: 50, h: 40, onTop: false, build: B.ottoman, p: { round: true, legH: 0 },
    variants: fabricVariants([['Beige', C.beige], ['Senfgelb', C.mustard], ['Salbei', '#8fa086'], ['Rosa', C.pink]]) },

  /* ---------------- TISCHE ---------------- */
  { id: 'lackcouch', name: 'LACK', type: 'Couchtisch', cat: 'table', w: 90, d: 55, h: 45, build: B.table, p: { topT: 5, legS: 5, inset: 0, shelf: true, shelfY: 10, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Schwarzbraun', c: { top: C.blackbrown } }, { n: 'Eichenachbildung', c: { top: C.oak } }] },
  { id: 'lackside', name: 'LACK', type: 'Beistelltisch', cat: 'table', w: 55, d: 55, h: 45, build: B.table, p: { topT: 5, legS: 5, inset: 0, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Schwarz', c: { top: C.black } }, { n: 'Hellblau', c: { top: C.lightblue } }, { n: 'Gelb', c: { top: '#e2c25a' } }] },
  { id: 'listerby', name: 'LISTERBY', type: 'Couchtisch', cat: 'table', w: 140, d: 60, h: 45, build: B.table, p: { topT: 3.5, legS: 4.5, inset: 4, legs: 'trestle', apron: false }, variants: [{ n: 'Eichenfurnier', c: { top: C.oak } }, { n: 'Braun gebeizt', c: { top: C.stain } }] },
  { id: 'gladom', name: 'GLADOM', type: 'Tabletttisch Ø45', cat: 'table', w: 45, d: 45, h: 53, onTop: false, build: B.table, p: { shape: 'tray', legs: 'none', trayLegs: true, topFinish: 'metal', legFinish: 'metal' }, variants: [{ n: 'Schwarz', c: { top: '#2b2b2b' } }, { n: 'Weiß', c: { top: '#eeeeea' } }, { n: 'Dunkelgrün', c: { top: '#3d4f44' } }, { n: 'Beige', c: { top: '#cbbd9f' } }] },
  { id: 'ekedalen', name: 'EKEDALEN', type: 'Ausziehtisch 120–180', cat: 'table', w: 120, d: 80, h: 75, build: B.table, p: { topT: 3, legS: 5.5, inset: 1, apron: true, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Dunkelbraun', c: { top: C.blackbrown } }, { n: 'Weiß / Eiche', c: { top: C.oak, leg: C.white } }] },
  { id: 'melltorp', name: 'MELLTORP', type: 'Esstisch', cat: 'table', w: 125, d: 75, h: 74, build: B.table, p: { topT: 2.5, legS: 4, inset: 3, legFinish: 'metal', topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white, leg: '#eeeeea' } }, { n: 'Marmor-Optik', c: { top: '#e6e4df', leg: '#2b2b2b' } }] },
  { id: 'lisabo', name: 'LISABO', type: 'Esstisch', cat: 'table', w: 140, d: 78, h: 74, build: B.table, p: { topT: 3, legS: 5, inset: 6, legs: 'trestle' }, variants: [{ n: 'Eschenfurnier', c: { top: C.birch } }, { n: 'Schwarz', c: { top: C.black } }] },
  { id: 'docksta', name: 'DOCKSTA', type: 'Tisch rund Ø103', cat: 'table', w: 103, d: 103, h: 75, build: B.table, p: { shape: 'round', legs: 'tulip', topT: 2.5, baseR: 28, topFinish: 'lacquer', legFinish: 'lacquer' }, variants: [{ n: 'Weiß', c: { top: '#f5f5f3' } }, { n: 'Weiß / Eiche', c: { top: C.oak, leg: '#f5f5f3' } }] },
  { id: 'ingatorp', name: 'INGATORP', type: 'Ausziehtisch 155–215', cat: 'table', w: 155, d: 87, h: 74, build: B.table, p: { topT: 3, legS: 6, inset: 4, apron: true, legRound: true, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Schwarz', c: { top: C.black } }] },
  { id: 'norden', name: 'NORDEN', type: 'Klapptisch 26–152', cat: 'table', w: 89, d: 80, h: 74, build: B.table, p: { topT: 2.5, legS: 4, inset: 8, legs: 'four', apron: true }, variants: [{ n: 'Birke', c: { top: C.birch } }, { n: 'Weiß', c: { top: C.white } }] },

  /* ---------------- STÜHLE ---------------- */
  { id: 'ingolf', name: 'INGOLF', type: 'Stuhl', cat: 'chair', w: 43, d: 52, h: 91, build: B.chair, p: { back: 'spindles', seatH: 45, seatFinish: 'paint', legFinish: 'paint' }, variants: [{ n: 'Weiß', c: { frame: C.white } }, { n: 'Braunschwarz', c: { frame: C.blackbrown } }, { n: 'Antikbeize', c: { frame: '#8b6a4a' } }] },
  { id: 'stefan', name: 'STEFAN', type: 'Stuhl', cat: 'chair', w: 42, d: 49, h: 90, build: B.chair, p: { back: 'slats', seatH: 45 }, variants: [{ n: 'Braunschwarz', c: { frame: C.blackbrown } }, { n: 'Kiefer', c: { frame: C.pine } }] },
  { id: 'adde', name: 'ADDE', type: 'Stuhl', cat: 'chair', w: 39, d: 47, h: 77, build: B.chair, p: { back: 'panel', backH: 20, seatH: 45, seatFinish: 'plastic', legFinish: 'metal', seatR: 1.2, seatT: 2 }, variants: [{ n: 'Weiß', c: { frame: '#c8c8c8', seat: '#f2f2ef' } }, { n: 'Schwarz', c: { frame: '#2a2a2a', seat: '#2a2a2a' } }] },
  { id: 'lisabostuhl', name: 'LISABO', type: 'Stuhl', cat: 'chair', w: 45, d: 51, h: 76, build: B.chair, p: { back: 'panel', backH: 14, seatH: 45 }, variants: [{ n: 'Esche', c: { frame: C.birch } }, { n: 'Schwarz', c: { frame: C.black } }] },
  { id: 'odger', name: 'ODGER', type: 'Stuhl gepolstert', cat: 'chair', w: 45, d: 51, h: 81, build: B.chair, p: { back: 'panel', backH: 30, seatH: 45, seatFinish: 'plastic', legFinish: 'wood', seatT: 5, seatR: 2 }, variants: [{ n: 'Weiß / Beige', c: { frame: C.birch, seat: '#efeee8' } }, { n: 'Anthrazit', c: { frame: C.blackbrown, seat: '#3c3f42' } }, { n: 'Blau', c: { frame: C.birch, seat: '#3d5f7a' } }] },
  { id: 'frosta', name: 'FROSTA', type: 'Hocker', cat: 'chair', w: 35, d: 35, h: 45, build: B.chair, p: { style: 'stool' }, variants: [{ n: 'Birkensperrholz', c: { frame: C.birch } }] },
  { id: 'barhocker', name: 'INGOLF', type: 'Barhocker 63 cm', cat: 'chair', w: 40, d: 40, h: 63, build: B.chair, p: { style: 'stool', back: true, finish: 'paint' }, variants: [{ n: 'Weiß', c: { frame: C.white } }, { n: 'Braunschwarz', c: { frame: C.blackbrown } }] },

  /* ---------------- BETTEN ---------------- */
  { id: 'malm160', name: 'MALM', type: 'Bettgestell hoch 160×200', cat: 'bed', w: 176, d: 209, h: 100, wall: true, build: B.bed,
    p: { mW: 160, sideH: 38, headH: 100, headT: 7, mTop: 56, railT: 2.5 }, variants: [{ n: 'Weiß', c: { frame: C.white, linen: '#e7e4dc' } }, { n: 'Eichenfurnier weiß las.', c: { frame: '#d9c7a8', linen: '#dfe4e8' } }, { n: 'Schwarzbraun', c: { frame: C.blackbrown, linen: '#c9cfc6' } }].map(v => ({ ...v, c: { ...v.c, finish: 'wood' } })) },
  { id: 'malm140', name: 'MALM', type: 'Bettgestell hoch 140×200', cat: 'bed', w: 156, d: 209, h: 100, wall: true, build: B.bed,
    p: { mW: 140, sideH: 38, headH: 100, headT: 7, mTop: 56, railT: 2.5 }, variants: [{ n: 'Weiß', c: { frame: C.white } }, { n: 'Eichenfurnier weiß las.', c: { frame: '#d9c7a8' } }, { n: 'Schwarzbraun', c: { frame: C.blackbrown } }] },
  { id: 'malm90', name: 'MALM', type: 'Bettgestell 90×200', cat: 'bed', w: 96, d: 209, h: 100, wall: true, build: B.bed,
    p: { mW: 90, sideH: 38, headH: 100, headT: 7, mTop: 56, railT: 2.5 }, variants: [{ n: 'Weiß', c: { frame: C.white } }, { n: 'Schwarzbraun', c: { frame: C.blackbrown } }] },
  { id: 'hemnesbed', name: 'HEMNES', type: 'Bettgestell 160×200', cat: 'bed', w: 174, d: 211, h: 112, wall: true, build: B.bed,
    p: { mW: 160, sideH: 34, headH: 112, footH: 66, headT: 5, posts: true, headPanels: true, legH: 0, mTop: 54 }, variants: [{ n: 'Weiß gebeizt', c: { frame: '#efece4' } }, { n: 'Schwarzbraun', c: { frame: C.blackbrown } }, { n: 'Hellbraun', c: { frame: '#a77c55' } }] },
  { id: 'slattum', name: 'SLATTUM', type: 'Polsterbett 160×200', cat: 'bed', w: 168, d: 213, h: 85, wall: true, build: B.bed,
    p: { mW: 160, sideH: 30, headH: 85, headT: 9, style: 'upholstered', mTop: 50, railT: 4 }, variants: fabricVariants([['Hellgrau', '#b4b5b1'], ['Dunkelgrau', '#55595c'], ['Beige', '#cfc3ab'], ['Dunkelgrün', '#3f5a4a']]).map(v => ({ ...v, c: { frame: v.c.fabric } })) },
  { id: 'brimnesbed', name: 'BRIMNES', type: 'Bett mit Schubladen 160×200', cat: 'bed', w: 166, d: 208, h: 47, wall: true, build: B.bed,
    p: { mW: 160, sideH: 33, headH: 47, footH: 33, headT: 4, drawers: true, mTop: 54 }, variants: [{ n: 'Weiß', c: { frame: C.white } }, { n: 'Schwarz', c: { frame: C.black } }] },
  { id: 'tarva', name: 'TARVA', type: 'Bettgestell 160×200', cat: 'bed', w: 167, d: 209, h: 92, wall: true, build: B.bed,
    p: { mW: 160, sideH: 36, headH: 92, footH: 41, headT: 4, posts: true, headPanels: false, mTop: 52 }, variants: [{ n: 'Kiefer natur', c: { frame: C.pine } }, { n: 'Kiefer weiß', c: { frame: C.white } }] },

  /* ---------------- SCHRÄNKE & KOMMODEN ---------------- */
  { id: 'pax100', name: 'PAX', type: 'Kleiderschrank 100×58×201', cat: 'storage', w: 100, d: 58, h: 201, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 5 }, rows: [{ f: 1, cols: 2, kind: 'door' }], handle: 'long', topT: 1.8 }, variants: [{ n: 'Weiß / FORSAND', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak }, finish: 'wood' }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Grau / HASVIK', c: { body: '#b9bab6' } }] },
  { id: 'pax150', name: 'PAX', type: 'Kleiderschrank 150×58×236', cat: 'storage', w: 150, d: 58, h: 236, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 5 }, rows: [{ f: 1, cols: 3, kind: 'door' }], handle: 'long', topT: 1.8 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }, { n: 'Dunkelgrau', c: { body: C.darkgrey } }] },
  { id: 'pax200', name: 'PAX', type: 'Kleiderschrank 200×58×236', cat: 'storage', w: 200, d: 58, h: 236, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 5 }, rows: [{ f: 1, cols: 4, kind: 'door' }], handle: 'long', topT: 1.8 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }, { n: 'Salbeigrün', c: { body: '#9aa890' } }] },
  { id: 'brimnesward', name: 'BRIMNES', type: 'Kleiderschrank 3 Türen', cat: 'storage', w: 117, d: 50, h: 190, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 6 }, rows: [{ f: 1, cols: 3, kind: 'door' }], handle: 'knob' }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarz', c: { body: C.black } }] },
  { id: 'kleppstad', name: 'KLEPPSTAD', type: 'Kleiderschrank 2 Türen', cat: 'storage', w: 79, d: 55, h: 176, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 4 }, rows: [{ f: 1, cols: 2, kind: 'door' }], handle: 'bar' }, variants: [{ n: 'Weiß', c: { body: C.white } }] },
  { id: 'malm3', name: 'MALM', type: 'Kommode 3 Schubladen', cat: 'storage', w: 80, d: 48, h: 78, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 2 }, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'cutout', finish: 'wood', topT: 2.2 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenfurnier weiß las.', c: { body: '#d9c7a8' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'malm6', name: 'MALM', type: 'Kommode 6 Schubladen', cat: 'storage', w: 160, d: 48, h: 78, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 2 }, rows: [{ f: 1, cols: 2, kind: 'drawer' }, { f: 1, cols: 2, kind: 'drawer' }, { f: 1, cols: 2, kind: 'drawer' }], handle: 'cutout', finish: 'wood', topT: 2.2 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenfurnier weiß las.', c: { body: '#d9c7a8' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'hemnes8', name: 'HEMNES', type: 'Kommode 8 Schubladen', cat: 'storage', w: 160, d: 50, h: 96, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 8 }, rows: [{ f: 0.8, cols: 2, kind: 'drawer' }, { f: 1, cols: 2, kind: 'drawer' }, { f: 1, cols: 2, kind: 'drawer' }, { f: 1, cols: 2, kind: 'drawer' }], handle: 'knob', finish: 'wood', overhang: 1.5, topT: 2.5, panelFronts: true }, variants: [{ n: 'Weiß gebeizt', c: { body: '#efece4', handle: '#c9c9c4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Hellbraun', c: { body: '#a77c55' } }] },
  { id: 'hemnes3', name: 'HEMNES', type: 'Kommode 3 Schubladen', cat: 'storage', w: 108, d: 50, h: 96, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 8 }, rows: [{ f: 1, kind: 'drawer', handles: 2 }, { f: 1, kind: 'drawer', handles: 2 }, { f: 1, kind: 'drawer', handles: 2 }], handle: 'knob', finish: 'wood', overhang: 1.5, topT: 2.5, panelFronts: true }, variants: [{ n: 'Weiß gebeizt', c: { body: '#efece4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'malmnight', name: 'MALM', type: 'Nachttisch 2 Schubladen', cat: 'storage', w: 40, d: 48, h: 55, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 2 }, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'cutout', finish: 'wood', topT: 2.2 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenfurnier weiß las.', c: { body: '#d9c7a8' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'hemnesnight', name: 'HEMNES', type: 'Nachttisch', cat: 'storage', w: 46, d: 35, h: 70, wall: true, build: B.cabinet,
    p: { base: { type: 'legs', h: 12, s: 3.5, inset: 1 }, rows: [{ f: 1, kind: 'drawer' }, { f: 1.4, kind: 'open' }], handle: 'knob', finish: 'wood', overhang: 1, topT: 2.2, fill: false }, variants: [{ n: 'Weiß gebeizt', c: { body: '#efece4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'rast', name: 'RAST', type: 'Kommode 3 Schubladen', cat: 'storage', w: 62, d: 30, h: 70, wall: true, build: B.cabinet,
    p: { base: { type: 'none' }, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'knob', finish: 'wood', inset: true, t: 2.2 }, variants: [{ n: 'Kiefer', c: { body: C.pine, handle: '#b8956a' } }] },
  { id: 'kullen', name: 'KULLEN', type: 'Kommode 2 Schubladen', cat: 'storage', w: 35, d: 40, h: 49, wall: true, build: B.cabinet,
    p: { base: { type: 'none' }, rows: [{ f: 1, kind: 'drawer' }, { f: 1, kind: 'drawer' }], handle: 'knob' }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'hemnesschuh', name: 'HEMNES', type: 'Schuhschrank 2 Fächer', cat: 'storage', w: 89, d: 30, h: 127, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 6 }, rows: [{ f: 0.25, cols: 1, kind: 'open' }, { f: 1, cols: 1, kind: 'door', handles: 2 }, { f: 1, cols: 1, kind: 'door' }], handle: 'knob', finish: 'wood', overhang: 1, panelFronts: true, fill: false }, variants: [{ n: 'Weiß', c: { body: '#efece4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'hemnesvitrine', name: 'HEMNES', type: 'Vitrine', cat: 'storage', w: 90, d: 37, h: 197, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 8 }, rows: [{ f: 3.2, cols: 2, kind: 'glass' }, { f: 0.9, cols: 1, kind: 'drawer', handles: 2 }], handle: 'knob', finish: 'wood', overhang: 2, topT: 3, fill: true }, variants: [{ n: 'Weiß gebeizt', c: { body: '#efece4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'idanas', name: 'IDANÄS', type: 'Sideboard', cat: 'storage', w: 162, d: 45, h: 95, wall: true, build: B.cabinet,
    p: { base: { type: 'legs', h: 14, s: 4, inset: 3, round: true }, rows: [{ f: 1, cols: 3, kind: 'door' }], handle: 'bar', finish: 'wood', topT: 2.2 }, variants: [{ n: 'Weiß', c: { body: C.white, leg: C.white } }, { n: 'Dunkelbraun', c: { body: C.stain, leg: C.stain } }] },

  /* ---------------- REGALE ---------------- */
  { id: 'billy80', name: 'BILLY', type: 'Bücherregal 80×28×202', cat: 'shelf', w: 80, d: 28, h: 202, wall: true, build: B.billy, p: { shelves: 6 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Birkenfurnier', c: { body: C.birch } }] },
  { id: 'billy40', name: 'BILLY', type: 'Bücherregal 40×28×202', cat: 'shelf', w: 40, d: 28, h: 202, wall: true, build: B.billy, p: { shelves: 6 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'billy106', name: 'BILLY', type: 'Bücherregal 80×28×106', cat: 'shelf', w: 80, d: 28, h: 106, wall: true, build: B.billy, p: { shelves: 3 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }] },
  { id: 'billyoxberg', name: 'BILLY / OXBERG', type: 'Regal mit Türen 80×30×202', cat: 'shelf', w: 80, d: 30, h: 202, wall: true, build: B.billy, p: { shelves: 6, doors: true }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Eichenachbildung', c: { body: C.oak } }] },
  { id: 'kallax22', name: 'KALLAX', type: 'Regal 2×2 (77×77)', cat: 'shelf', w: 77, d: 39, h: 77, wall: true, build: B.kallax, p: { cols: 2, rows: 2, inserts: { '0,0': 'box', '1,1': 'box' } }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eiche weiß las.', c: { body: '#d9c7a8' }, }, { n: 'Hochglanz Beige', c: { body: '#e2d7c3' } }] },
  { id: 'kallax24', name: 'KALLAX', type: 'Regal 2×4 (77×147)', cat: 'shelf', w: 77, d: 39, h: 147, wall: true, build: B.kallax, p: { cols: 2, rows: 4, inserts: { '0,0': 'drawer', '1,0': 'door', '1,2': 'box' } }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eiche weiß las.', c: { body: '#d9c7a8' } }] },
  { id: 'kallax42', name: 'KALLAX', type: 'Regal 4×2 liegend (147×77)', cat: 'shelf', w: 147, d: 39, h: 77, wall: true, build: B.kallax, p: { cols: 4, rows: 2, inserts: { '0,0': 'box', '3,0': 'door', '1,1': 'box' } }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eiche weiß las.', c: { body: '#d9c7a8' } }] },
  { id: 'kallax44', name: 'KALLAX', type: 'Regal 4×4 (147×147)', cat: 'shelf', w: 147, d: 39, h: 147, wall: true, build: B.kallax, p: { cols: 4, rows: 4, inserts: { '0,0': 'drawer', '3,0': 'door', '1,1': 'box', '2,1': 'box', '0,3': 'box' } }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eiche weiß las.', c: { body: '#d9c7a8' } }] },
  { id: 'ivar', name: 'IVAR', type: 'Regal 89×30×179', cat: 'shelf', w: 89, d: 30, h: 179, wall: true, build: B.ivar, p: { shelves: 5 }, variants: [{ n: 'Kiefer', c: { body: C.pine } }] },
  { id: 'lackwall', name: 'LACK', type: 'Wandregal 110×26', cat: 'shelf', mount: 'wall', elev: 140, w: 110, d: 26, h: 5, build: B.wallShelf, p: {}, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eichenachbildung', c: { body: C.oak } }] },
  { id: 'lackwall30', name: 'LACK', type: 'Wandregal 30×26', cat: 'shelf', mount: 'wall', elev: 150, w: 30, d: 26, h: 5, build: B.wallShelf, p: {}, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarz', c: { body: C.black } }] },

  /* ---------------- TV & MEDIEN ---------------- */
  { id: 'besta', name: 'BESTÅ', type: 'TV-Bank 180×42×38', cat: 'tv', w: 180, d: 42, h: 38, wall: true, build: B.cabinet,
    p: { base: { type: 'legs', h: 6, s: 3, inset: 3, metal: true }, rows: [{ f: 1, cols: 3, kind: 'drawer' }], handle: 'none', frontFinish: 'lacquer' }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }, { n: 'Eichenachbildung', c: { body: C.oak } }, { n: 'Hochglanz Grau', c: { body: '#a2a4a3' } }] },
  { id: 'lacktv', name: 'LACK', type: 'TV-Bank 160×35×36', cat: 'tv', w: 160, d: 35, h: 36, wall: true, build: B.cabinet,
    p: { base: { type: 'none' }, rows: [{ f: 1, cols: 1, kind: 'open' }], fill: false, topT: 3, t: 3 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarz', c: { body: C.black } }] },
  { id: 'brimnestv', name: 'BRIMNES', type: 'TV-Bank 120×41×53', cat: 'tv', w: 120, d: 41, h: 53, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 5 }, rows: [{ f: 1, cols: 3, kind: 'open' }, { f: 1, cols: 2, kind: 'door' }], handle: 'knob', fill: false }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Schwarz', c: { body: C.black } }] },
  { id: 'hemnestv', name: 'HEMNES', type: 'TV-Bank 148×47×57', cat: 'tv', w: 148, d: 47, h: 57, wall: true, build: B.cabinet,
    p: { base: { type: 'plinth', h: 6 }, rows: [{ f: 1, cols: 2, kind: 'drawer' }, { f: 1, cols: 1, kind: 'open' }], handle: 'knob', finish: 'wood', overhang: 1, topT: 2.5 }, variants: [{ n: 'Weiß gebeizt', c: { body: '#efece4' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'tv55', name: 'Fernseher 55"', type: 'mit Standfuß', cat: 'tv', ikea: false, w: 123, d: 25, h: 78, onTop: true, build: B.tv, p: {}, variants: [{ n: 'Schwarz', c: {} }] },
  { id: 'tv65', name: 'Fernseher 65"', type: 'mit Standfuß', cat: 'tv', ikea: false, w: 145, d: 28, h: 90, onTop: true, build: B.tv, p: {}, variants: [{ n: 'Schwarz', c: {} }] },

  /* ---------------- BÜRO ---------------- */
  { id: 'micke', name: 'MICKE', type: 'Schreibtisch 105×50', cat: 'office', w: 105, d: 50, h: 75, wall: true, build: B.table, p: { legs: 'panel', topT: 2.5, drawerUnit: true, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Schwarzbraun', c: { top: C.blackbrown } }, { n: 'Eichenachbildung', c: { top: C.oak, leg: C.white } }] },
  { id: 'alexdesk', name: 'LAGKAPTEN / ALEX', type: 'Schreibtisch 140×60', cat: 'office', w: 140, d: 60, h: 73, wall: true, build: B.table, p: { legs: 'alex', topT: 3, topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white, leg: C.white } }, { n: 'Eiche / Weiß', c: { top: C.oak, leg: C.white } }, { n: 'Schwarzbraun', c: { top: C.blackbrown, leg: C.blackbrown } }] },
  { id: 'bekant', name: 'BEKANT', type: 'Schreibtisch 160×80', cat: 'office', w: 160, d: 80, h: 75, wall: true, build: B.table, p: { legs: 'frame', topT: 2.5, legFinish: 'metal', topFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white, leg: '#e9e9e6' } }, { n: 'Eiche / Schwarz', c: { top: C.oak, leg: '#2a2a2a' } }, { n: 'Schwarz', c: { top: '#2c2c2c', leg: '#2a2a2a' } }] },
  { id: 'linnmon', name: 'LINNMON / ADILS', type: 'Tisch 100×60', cat: 'office', w: 100, d: 60, h: 74, wall: true, build: B.table, p: { topT: 3.4, legS: 4, inset: 2, legRound: true, topFinish: 'paint', legFinish: 'paint' }, variants: [{ n: 'Weiß', c: { top: C.white } }, { n: 'Schwarzbraun', c: { top: C.blackbrown, leg: C.black } }] },
  { id: 'alex', name: 'ALEX', type: 'Schubladenelement', cat: 'office', w: 36, d: 58, h: 70, wall: true, build: B.cabinet, p: { base: { type: 'none' }, rows: [1, 1, 1, 1, 1].map(() => ({ f: 1, kind: 'drawer' })), handle: 'cutout', frontD: 1.6 }, variants: [{ n: 'Weiß', c: { body: C.white } }, { n: 'Grau-türkis', c: { body: '#7f9a99' } }, { n: 'Schwarzbraun', c: { body: C.blackbrown } }] },
  { id: 'helmer', name: 'HELMER', type: 'Schubladenelement auf Rollen', cat: 'office', w: 28, d: 43, h: 69, wall: true, build: B.cabinet, p: { base: { type: 'casters', h: 5 }, rows: [1, 1, 1, 1, 1, 1].map(() => ({ f: 1, kind: 'drawer' })), handle: 'cutout', finish: 'paint', frontD: 1, t: 1 }, variants: [{ n: 'Weiß', c: { body: '#f2f2f0' } }, { n: 'Schwarz', c: { body: '#2a2a2a' } }, { n: 'Rot', c: { body: '#b8352d' } }] },
  { id: 'markus', name: 'MARKUS', type: 'Bürostuhl', cat: 'office', w: 62, d: 60, h: 135, build: B.chair, p: { style: 'office', seatH: 50, headrest: true, arms: true, mesh: true }, variants: [{ n: 'Vissle dunkelgrau', c: { fabric: '#3c3f42' } }, { n: 'Glose schwarz', c: { fabric: '#222' } }] },
  { id: 'flintan', name: 'FLINTAN', type: 'Bürostuhl', cat: 'office', w: 68, d: 68, h: 95, build: B.chair, p: { style: 'office', seatH: 48, arms: true }, variants: [{ n: 'Schwarz', c: { fabric: '#2a2a2a' } }, { n: 'Beige', c: { fabric: '#c8bca3', base: '#ececea' } }] },

  /* ---------------- KÜCHE ---------------- */
  { id: 'metoddrawer60', name: 'METOD', type: 'Unterschrank Schubladen 60', cat: 'kitchen', w: 60, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'drawers' }, variants: kitchenFronts },
  { id: 'metoddoor80', name: 'METOD', type: 'Unterschrank Türen 80', cat: 'kitchen', w: 80, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'doors' }, variants: kitchenFronts },
  { id: 'metoddoor40', name: 'METOD', type: 'Unterschrank 40', cat: 'kitchen', w: 40, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'doors' }, variants: kitchenFronts },
  { id: 'metodsink', name: 'METOD', type: 'Spülenschrank 80', cat: 'kitchen', w: 80, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'sink' }, variants: kitchenFronts },
  { id: 'metodoven', name: 'METOD', type: 'Herd-/Backofenschrank 60', cat: 'kitchen', w: 60, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'oven' }, variants: kitchenFronts },
  { id: 'metoddish', name: 'Geschirrspüler', type: 'integriert 60', cat: 'kitchen', w: 60, d: 63, h: 90, wall: true, build: B.kitchen, p: { type: 'dishwasher' }, variants: kitchenFronts },
  { id: 'metodtall', name: 'METOD', type: 'Hochschrank Kühl/Gefrier 60', cat: 'kitchen', w: 60, d: 62, h: 228, wall: true, build: B.kitchen, p: { type: 'tall' }, variants: kitchenFronts },
  { id: 'metodwall60', name: 'METOD', type: 'Oberschrank 60×37×80', cat: 'kitchen', mount: 'wall', elev: 145, w: 60, d: 37, h: 80, build: B.kitchen, p: { type: 'wall' }, variants: kitchenFronts },
  { id: 'metodwall80', name: 'METOD', type: 'Oberschrank 80×37×80', cat: 'kitchen', mount: 'wall', elev: 145, w: 80, d: 37, h: 80, build: B.kitchen, p: { type: 'wall' }, variants: kitchenFronts },
  { id: 'hood', name: 'Dunstabzugshaube', type: 'Wandhaube 60', cat: 'kitchen', ikea: false, mount: 'wall', elev: 155, w: 60, d: 50, h: 85, build: B.kitchen, p: { type: 'hood' }, variants: [{ n: 'Edelstahl', c: {} }] },
  { id: 'fridge', name: 'Kühl-/Gefrierkombi', type: 'freistehend 60', cat: 'kitchen', ikea: false, w: 60, d: 66, h: 186, wall: true, build: B.fridge, p: {}, variants: [{ n: 'Edelstahl', c: { body: 'steel' } }, { n: 'Weiß', c: { body: '#f4f4f2' } }, { n: 'Schwarz', c: { body: '#262626' } }] },

  /* ---------------- BAD ---------------- */
  { id: 'godmorgon', name: 'GODMORGON / TVÄLLEN', type: 'Waschbeckenschrank 82', cat: 'bath', mount: 'wall', elev: 26, w: 82, d: 49, h: 64, build: B.vanity, p: {}, variants: [{ n: 'Weiß Hochglanz', c: { front: '#f5f5f3' } }, { n: 'Eichenachbildung', c: { front: C.oak } }, { n: 'Grau', c: { front: '#8f918e' } }] },
  { id: 'nissedal', name: 'NISSEDAL', type: 'Spiegel 65×150', cat: 'bath', mount: 'wall', elev: 60, w: 65, d: 3, h: 150, build: B.mirror, p: {}, variants: [{ n: 'Weiß', c: { frame: '#f3f3f0' } }, { n: 'Schwarz', c: { frame: '#262626' } }] },
  { id: 'spiegelrund', name: 'Spiegel rund', type: 'Ø 60', cat: 'bath', ikea: false, mount: 'wall', elev: 120, w: 60, d: 2.5, h: 60, build: B.mirror, p: { round: true }, variants: [{ n: 'Schwarz', c: { frame: '#262626' } }, { n: 'Messing', c: { frame: '#b8955a' } }] },
  { id: 'toilet', name: 'WC', type: 'Stand-WC', cat: 'bath', ikea: false, w: 37, d: 66, h: 78, wall: true, build: B.toilet, p: {}, variants: [{ n: 'Weiß', c: {} }] },
  { id: 'shower', name: 'Dusche', type: 'Duschwanne 90×90 mit Glas', cat: 'bath', ikea: false, w: 90, d: 90, h: 200, wall: true, build: B.shower, p: {}, variants: [{ n: 'Weiß / Chrom', c: {} }] },
  { id: 'bathtub', name: 'Badewanne', type: '170×75', cat: 'bath', ikea: false, w: 170, d: 75, h: 58, wall: true, build: B.bathtub, p: {}, variants: [{ n: 'Weiß', c: {} }] },
  { id: 'washer', name: 'Waschmaschine', type: '60×60×85', cat: 'bath', ikea: false, w: 60, d: 60, h: 85, wall: true, build: B.washer, p: {}, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { body: '#4a4c4e' } }] },

  /* ---------------- KINDERZIMMER ---------------- */
  { id: 'kura', name: 'KURA', type: 'Wendebett 90×200', cat: 'kids', w: 99, d: 209, h: 116, wall: true, build: B.loftBed, p: {}, variants: [{ n: 'Weiß / Kiefer', c: { frame: C.pine, panel: '#f3f1ec' } }, { n: 'Weiß / Kiefer, Bettwäsche rosa', c: { frame: C.pine, panel: '#f3f1ec', linen: '#e3c1bb' } }] },
  { id: 'sundvik', name: 'SUNDVIK', type: 'Babybett 60×120', cat: 'kids', w: 66, d: 125, h: 81, wall: true, build: B.crib, p: {}, variants: [{ n: 'Weiß', c: { frame: '#f2f1ed' } }, { n: 'Grau-braun', c: { frame: '#7d7468' } }] },
  { id: 'trofast', name: 'TROFAST', type: 'Aufbewahrung mit Boxen', cat: 'kids', w: 99, d: 44, h: 94, wall: true, build: B.trofast, p: {}, variants: [{ n: 'Weiß / bunt', c: { frame: C.white } }, { n: 'Kiefer / weiß-grün', c: { frame: C.pine, bin1: '#f2f2ef', bin2: '#a9c7a0', bin3: '#f2f2ef' }, finish: 'wood' }] },
  { id: 'flisat', name: 'FLISAT', type: 'Kindertisch 83×58', cat: 'kids', w: 83, d: 58, h: 48, build: B.table, p: { legs: 'kids', topT: 2.5, legS: 5 }, variants: [{ n: 'Holz', c: { top: '#e2c9a0' } }] },
  { id: 'mammut', name: 'MAMMUT', type: 'Kinderstuhl', cat: 'kids', w: 39, d: 37, h: 67, build: B.chair, p: { back: 'panel', backH: 22, seatH: 30, seatFinish: 'plastic', legFinish: 'plastic', legS: 6, seatT: 4, seatR: 1.5 }, variants: [{ n: 'Weiß', c: { frame: '#f2f2ef', seat: '#f2f2ef' } }, { n: 'Blau', c: { frame: '#4f86b8', seat: '#4f86b8' } }, { n: 'Rosa', c: { frame: '#e8a7b5', seat: '#e8a7b5' } }] },

  /* ---------------- LEUCHTEN ---------------- */
  { id: 'hektar', name: 'HEKTAR', type: 'Standleuchte', cat: 'light', w: 30, d: 30, h: 181, build: B.lamp, p: { shade: 'dome', shadeH: 26, baseR: 14 }, variants: [{ n: 'Dunkelgrau', c: { body: '#3b3d3e', shade: '#3b3d3e' } }, { n: 'Bronze', c: { body: '#6e5a40', shade: '#6e5a40' } }] },
  { id: 'arstid', name: 'ÅRSTID', type: 'Standleuchte', cat: 'light', w: 39, d: 39, h: 155, build: B.lamp, p: { shadeH: 28, baseR: 13 }, variants: [{ n: 'Messing / Weiß', c: { body: '#b8955a', shade: '#f3eee4' } }, { n: 'Vernickelt / Weiß', c: { body: '#c9cacb', shade: '#f3eee4' } }] },
  { id: 'arstidtable', name: 'ÅRSTID', type: 'Tischleuchte', cat: 'light', w: 22, d: 22, h: 55, onTop: true, build: B.lamp, p: { shadeH: 18, baseR: 7 }, variants: [{ n: 'Messing / Weiß', c: { body: '#b8955a', shade: '#f3eee4' } }, { n: 'Vernickelt / Weiß', c: { body: '#c9cacb', shade: '#f3eee4' } }] },
  { id: 'tablelamp', name: 'Tischleuchte', type: 'Keramikfuß', cat: 'light', ikea: false, w: 28, d: 28, h: 48, onTop: true, build: B.lamp, p: { shadeH: 18, baseM: 'ceramic', baseR: 8, baseH: 1 }, variants: [{ n: 'Terrakotta', c: { base: '#b86b4b', shade: '#efe8da', body: '#b8955a' } }, { n: 'Salbei', c: { base: '#93a38a', shade: '#efe8da', body: '#b8955a' } }] },
  { id: 'arclamp', name: 'Bogenleuchte', type: 'mit Marmorfuß', cat: 'light', ikea: false, w: 150, d: 40, h: 200, hit: { x: -59, w: 32, d: 32 }, build: B.lamp, p: { type: 'arc' }, variants: [{ n: 'Chrom / Weiß', c: { shade: '#e8e8e4' } }, { n: 'Chrom / Schwarz', c: { shade: '#2a2a2a' } }] },
  { id: 'pendant', name: 'HEKTAR', type: 'Pendelleuchte Ø38', cat: 'light', mount: 'ceiling', w: 38, d: 38, h: 90, build: B.lamp, p: { type: 'pendant', shade: 'dome', shadeH: 18, metalShade: true }, variants: [{ n: 'Dunkelgrau', c: { shade: '#3b3d3e' } }, { n: 'Weiß', c: { shade: '#efefeb' } }] },
  { id: 'regolit', name: 'REGOLIT', type: 'Papier-Pendelleuchte Ø45', cat: 'light', mount: 'ceiling', w: 45, d: 45, h: 80, build: B.lamp, p: { type: 'pendant', shade: 'globe', shadeH: 45 }, variants: [{ n: 'Weiß', c: { shade: '#f6f3ec' } }] },
  { id: 'pendantdrum', name: 'Pendelleuchte', type: 'Stoffschirm Ø50', cat: 'light', ikea: false, mount: 'ceiling', w: 50, d: 50, h: 85, build: B.lamp, p: { type: 'pendant', shade: 'drum', shadeH: 24 }, variants: [{ n: 'Leinen', c: { shade: '#e8dfcd' } }, { n: 'Grün', c: { shade: '#6f8466' } }] },

  /* ---------------- TEPPICHE & DEKO ---------------- */
  { id: 'stoense', name: 'STOENSE', type: 'Teppich 170×240', cat: 'deco', ground: true, w: 170, d: 240, h: 1, build: B.rug, p: { pattern: 'plain' }, variants: [{ n: 'Hellgrau', c: { a: '#c4c3bd' } }, { n: 'Dunkelgrau', c: { a: '#6b6d6c' } }, { n: 'Altrosa', c: { a: '#c9a49c' } }, { n: 'Grün', c: { a: '#7f8e70' } }] },
  { id: 'lohals', name: 'LOHALS', type: 'Jute-Teppich 160×230', cat: 'deco', ground: true, w: 160, d: 230, h: 1, build: B.rug, p: { pattern: 'jute' }, variants: [{ n: 'Natur', c: { a: '#c4a873' } }] },
  { id: 'vindum', name: 'VINDUM', type: 'Hochflor 200×270', cat: 'deco', ground: true, w: 200, d: 270, h: 2.5, build: B.rug, p: { pattern: 'shag' }, variants: [{ n: 'Weiß', c: { a: '#eeebe3' } }, { n: 'Grau', c: { a: '#9fa09d' } }, { n: 'Dunkelgrün', c: { a: '#3f5546' } }] },
  { id: 'tiphede', name: 'TIPHEDE', type: 'Teppich gestreift 120×180', cat: 'deco', ground: true, w: 120, d: 180, h: 1, build: B.rug, p: { pattern: 'stripes' }, variants: [{ n: 'Natur / Schwarz', c: { a: '#e5dfd1', b: '#2b2b2b' } }, { n: 'Natur / Blau', c: { a: '#e5dfd1', b: '#3d5368' } }] },
  { id: 'rugborder', name: 'Kurzflor-Teppich', type: 'mit Bordüre 200×300', cat: 'deco', ikea: false, ground: true, w: 200, d: 300, h: 1, build: B.rug, p: { pattern: 'border' }, variants: [{ n: 'Beige / Terrakotta', c: { a: '#d9cdb6', b: '#a8583e' } }, { n: 'Blau / Creme', c: { a: '#38506a', b: '#e9e2d2' } }] },
  { id: 'rugdiamond', name: 'Berber-Teppich', type: 'Rautenmuster 160×230', cat: 'deco', ikea: false, ground: true, w: 160, d: 230, h: 1.5, build: B.rug, p: { pattern: 'diamond' }, variants: [{ n: 'Creme / Schwarz', c: { a: '#ece6d8', b: '#3a3a3a' } }] },
  { id: 'ruground', name: 'Teppich rund', type: 'Ø 150', cat: 'deco', ikea: false, ground: true, w: 150, d: 150, h: 1, build: B.rug, p: { round: true, pattern: 'rings' }, variants: [{ n: 'Beige', c: { a: '#d8ccb4', b: '#c4b598' } }, { n: 'Grau', c: { a: '#a7a8a4', b: '#94958f' } }, { n: 'Senf', c: { a: '#c9a13a', b: '#b48d2b' } }] },
  { id: 'monstera', name: 'Monstera', type: 'Zimmerpflanze 110 cm', cat: 'deco', ikea: false, w: 80, d: 80, h: 110, build: B.plant, p: { type: 'monstera', potH: 30, potR: 17 }, variants: [{ n: 'Topf Weiß', c: { pot: '#f1f0ec' } }, { n: 'Topf Terrakotta', c: { pot: '#b86b4b' } }, { n: 'Topf Schwarz', c: { pot: '#2a2a2a' } }] },
  { id: 'ficus', name: 'Ficus', type: 'Zimmerbaum 170 cm', cat: 'deco', ikea: false, w: 60, d: 60, h: 170, build: B.plant, p: { type: 'tall', potH: 34, potR: 16 }, variants: [{ n: 'Topf Weiß', c: { pot: '#f1f0ec' } }, { n: 'Topf Grau', c: { pot: '#8f918e' } }] },
  { id: 'bush', name: 'FEJKA', type: 'Kunstpflanze 60 cm', cat: 'deco', w: 45, d: 45, h: 60, build: B.plant, p: { type: 'bush', potH: 20, potR: 12 }, variants: [{ n: 'Topf Weiß', c: { pot: '#f1f0ec', leaf: '#5f8a4e' } }, { n: 'Topf Beige', c: { pot: '#d8ccb4', leaf: '#5f8a4e' } }] },
  { id: 'snake', name: 'Bogenhanf', type: 'Zimmerpflanze 70 cm', cat: 'deco', ikea: false, w: 35, d: 35, h: 70, build: B.plant, p: { type: 'snake', potH: 22, potR: 13 }, variants: [{ n: 'Topf Weiß', c: { pot: '#f1f0ec', leaf: '#3f6b40' } }, { n: 'Topf Schwarz', c: { pot: '#2a2a2a', leaf: '#3f6b40' } }] },
  { id: 'cactus', name: 'Kaktus', type: 'klein 30 cm', cat: 'deco', ikea: false, w: 16, d: 16, h: 30, onTop: true, build: B.plant, p: { type: 'cactus', potH: 10, potR: 7 }, variants: [{ n: 'Topf Terrakotta', c: { pot: '#b86b4b', leaf: '#5d8a5a' } }] },
  { id: 'herbs', name: 'Kräutertopf', type: 'klein', cat: 'deco', ikea: false, w: 16, d: 16, h: 25, onTop: true, build: B.plant, p: { type: 'herbs', potH: 12, potR: 7 }, variants: [{ n: 'Topf Weiß', c: { pot: '#f1f0ec', leaf: '#6a9a4e' } }] },
  { id: 'ribba', name: 'RIBBA', type: 'Bilderrahmen 50×70', cat: 'deco', mount: 'wall', elev: 130, w: 50, d: 4, h: 70, build: B.picture, p: { seed: 3 }, variants: [{ n: 'Schwarz', c: { frame: '#1e1e1e' } }, { n: 'Weiß', c: { frame: '#f3f3f0', palette: ['#f2efe8', '#4c6a73', '#d8a35d', '#c4c9c0'] } }, { n: 'Eiche', c: { frame: '#c9a878', palette: ['#ede6d8', '#3e5743', '#d9b18c', '#a2463b'] } }] },
  { id: 'ribbabig', name: 'RIBBA', type: 'Bilderrahmen 70×100', cat: 'deco', mount: 'wall', elev: 120, w: 70, d: 4, h: 100, build: B.picture, p: { seed: 9 }, variants: [{ n: 'Schwarz', c: { frame: '#1e1e1e', palette: ['#efe9df', '#2f4858', '#e8b04b', '#9cb6b0'] } }, { n: 'Weiß', c: { frame: '#f3f3f0', palette: ['#f2efe8', '#a8543a', '#384a5c', '#e3d5bd'] } }] },
  { id: 'radiator', name: 'Heizkörper', type: 'Flach 100×60', cat: 'deco', ikea: false, mount: 'wall', elev: 12, w: 100, d: 10, h: 60, build: B.radiator, p: {}, variants: [{ n: 'Weiß', c: {} }] },

  /* ---------------- TÜREN & FENSTER ---------------- */
  { id: 'door86', name: 'Zimmertür', type: '86 × 198 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 0, w: 100, d: B.WALL_T, h: 212, swing: true, build: B.door, p: { panels: false }, variants: [{ n: 'Weiß', c: {} }, { n: 'Eiche', c: { leaf: C.oak, leafFinish: 'wood' } }, { n: 'Weiß, Kassetten', c: {}, p: { panels: true } }] },
  { id: 'door76', name: 'Zimmertür schmal', type: '76 × 198 cm (Bad)', cat: 'opening', ikea: false, mount: 'opening', elev: 0, w: 90, d: B.WALL_T, h: 212, swing: true, build: B.door, p: {}, variants: [{ n: 'Weiß', c: {} }] },
  { id: 'passage', name: 'Durchgang', type: 'offen 100 × 210 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 0, w: 100, d: B.WALL_T, h: 210, build: B.passage, p: {}, variants: [{ n: 'Weiß', c: {} }] },
  { id: 'window120', name: 'Fenster', type: '120 × 135 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 90, w: 120, d: B.WALL_T, h: 135, build: B.windowObj, p: {}, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { frame: '#3c3f42' } }] },
  { id: 'window200', name: 'Fenster breit', type: '200 × 140 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 85, w: 200, d: B.WALL_T, h: 140, build: B.windowObj, p: { panes: 3 }, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { frame: '#3c3f42' } }] },
  { id: 'window80', name: 'Fenster klein', type: '80 × 100 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 110, w: 80, d: B.WALL_T, h: 100, build: B.windowObj, p: {}, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { frame: '#3c3f42' } }] },
  { id: 'balcony', name: 'Balkontür', type: 'bodentief 100 × 220 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 0, w: 100, d: B.WALL_T, h: 220, build: B.windowObj, p: { sill: false }, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { frame: '#3c3f42' } }] },
  { id: 'terrace', name: 'Terrassentür', type: 'zweiflügelig 180 × 220 cm', cat: 'opening', ikea: false, mount: 'opening', elev: 0, w: 180, d: B.WALL_T, h: 220, build: B.windowObj, p: { sill: false, panes: 2 }, variants: [{ n: 'Weiß', c: {} }, { n: 'Anthrazit', c: { frame: '#3c3f42' } }] },

  /* ---------------- NEU: Cartoon-Extras ---------------- */
  { id: 'beanbag', name: 'Sitzsack', type: 'gemütlich', cat: 'sofa', ikea: false, w: 75, d: 75, h: 70, build: B.beanbag, p: {}, variants: [{ n: 'Lila', c: { fabric: '#a37be0' } }] },
  { id: 'rocking', name: 'Schaukelstuhl', type: 'Holz', cat: 'sofa', ikea: false, w: 60, d: 85, h: 100, build: B.rockingChair, p: {}, variants: [{ n: 'Holz', c: { frame: '#d9a86c', fabric: '#f3e2c0' } }] },
  { id: 'hanging', name: 'Hängesessel', type: 'mit Gestell', cat: 'sofa', ikea: false, w: 100, d: 100, h: 195, build: B.hangingChair, p: {}, variants: [{ n: 'Natur', c: { fabric: '#f3e2c0', shell: '#d9a86c' } }] },
  { id: 'bench', name: 'Sitzbank', type: 'Holz', cat: 'chair', ikea: false, w: 120, d: 36, h: 45, build: B.table, p: { topT: 4, legS: 5, inset: 3, legs: 'trestle' }, variants: [{ n: 'Holz', c: { top: '#d9a86c' } }] },
  { id: 'gaming', name: 'Gaming-Stuhl', type: 'mit Kopfstütze', cat: 'office', ikea: false, w: 66, d: 66, h: 130, build: B.chair, p: { style: 'office', seatH: 50, headrest: true, arms: true }, variants: [{ n: 'Rot', c: { fabric: '#ef5350' } }] },
  { id: 'simpledesk', name: 'Schreibtisch', type: 'mit Metallbeinen', cat: 'office', ikea: false, w: 120, d: 60, h: 75, wall: true, build: B.table, p: { legs: 'hairpin', topT: 3, legFinish: 'metal' }, variants: [{ n: 'Holz', c: { top: '#d9a86c', leg: '#3b3f46' } }] },
  { id: 'desklamp', name: 'Schreibtischlampe', type: 'Gelenkarm', cat: 'light', ikea: false, w: 25, d: 20, h: 45, onTop: true, build: B.deskLamp, p: {}, variants: [{ n: 'Gelb', c: { body: '#ffd23f' } }] },
  { id: 'roundcoffee', name: 'Couchtisch rund', type: 'klein', cat: 'table', ikea: false, w: 80, d: 80, h: 40, build: B.table, p: { shape: 'round', topT: 4, legS: 4, inset: 12, legRound: true }, variants: [{ n: 'Holz', c: { top: '#d9a86c' } }] },
  { id: 'piano', name: 'Klavier', type: 'Wandklavier', cat: 'deco', ikea: false, w: 150, d: 60, h: 125, wall: true, build: B.piano, p: {}, variants: [{ n: 'Schwarz', c: { body: '#3b3f46' } }] },
  { id: 'guitar', name: 'Gitarre', type: 'auf Ständer', cat: 'deco', ikea: false, w: 40, d: 30, h: 100, build: B.guitar, p: {}, variants: [{ n: 'Orange', c: { body: '#ff9f43' } }] },
  { id: 'easel', name: 'Staffelei', type: 'mit Bild', cat: 'deco', ikea: false, w: 60, d: 60, h: 160, build: B.easel, p: {}, variants: [{ n: 'Holz', c: { frame: '#d9a86c' } }] },
  { id: 'fireplace', name: 'Kamin', type: 'mit Feuer', cat: 'deco', ikea: false, w: 120, d: 40, h: 110, wall: true, build: B.fireplace, p: {}, variants: [{ n: 'Weiß', c: { body: '#f7f4ee' } }] },
  { id: 'aquarium', name: 'Aquarium', type: 'mit Fischen', cat: 'deco', ikea: false, w: 100, d: 40, h: 130, wall: true, build: B.aquarium, p: {}, variants: [{ n: 'Schwarz', c: { body: '#3b3f46' } }] },
  { id: 'clock', name: 'Wanduhr', type: 'rund', cat: 'deco', ikea: false, mount: 'wall', elev: 165, w: 36, d: 5, h: 36, build: B.wallClock, p: {}, variants: [{ n: 'Rot', c: { frame: '#ef5350' } }] },
  { id: 'coatrack', name: 'Garderobenständer', type: 'mit Mantel', cat: 'storage', ikea: false, w: 50, d: 50, h: 180, build: B.coatRack, p: {}, variants: [{ n: 'Holz', c: { frame: '#d9a86c' } }] },
  { id: 'basket', name: 'Wäschekorb', type: 'Stoff', cat: 'deco', ikea: false, w: 42, d: 42, h: 50, build: B.basket, p: {}, variants: [{ n: 'Grau', c: { body: '#9aa3ad' } }] },
  { id: 'trash', name: 'Mülleimer', type: 'klein', cat: 'kitchen', ikea: false, w: 30, d: 30, h: 45, build: B.trashCan, p: {}, variants: [{ n: 'Grau', c: { body: '#9aa3ad' } }] },
  { id: 'cattree', name: 'Kratzbaum', type: 'für Katzen', cat: 'pets', ikea: false, w: 60, d: 50, h: 150, build: B.catTree, p: {}, variants: [{ n: 'Grau', c: { fabric: '#9aa3ad' } }] },
  { id: 'dogbed', name: 'Hundekorb', type: 'kuschelig', cat: 'pets', ikea: false, w: 80, d: 65, h: 25, build: B.dogBed, p: {}, variants: [{ n: 'Braun', c: { fabric: '#8a5a3c' } }] },
  { id: 'toybox', name: 'Spielzeugkiste', type: 'mit Spielzeug', cat: 'kids', ikea: false, w: 80, d: 45, h: 50, build: B.toyBox, p: {}, variants: [{ n: 'Blau', c: { body: '#4d8fe8' } }] },
  { id: 'bunkbed', name: 'Etagenbett', type: 'mit Leiter', cat: 'kids', ikea: false, w: 100, d: 209, h: 165, wall: true, build: B.bunkBed, p: {}, variants: [{ n: 'Holz', c: { frame: '#d9a86c', linen: '#8fd3ff' } }] },
  { id: 'walltv', name: 'Fernseher', type: 'an der Wand', cat: 'tv', ikea: false, mount: 'wall', elev: 110, w: 123, d: 6, h: 71, build: B.wallTV, p: {}, variants: [{ n: 'Schwarz', c: {} }] },
  { id: 'console', name: 'Spielkonsole', type: 'mit Controller', cat: 'tv', ikea: false, w: 30, d: 20, h: 8, onTop: true, build: B.gameConsole, p: {}, variants: [{ n: 'Weiß', c: { body: '#f7f4ee' } }] },
];

// friendly names (no product names, no sizes)
const LABELS = {
  klippan: 'Sofa klein', ektorp3: 'Sofa klassisch', kivik3: 'Sofa groß', friheten: 'Ecksofa', vimle: 'Sofa mit Liege', soderhamn: 'Sofa flach', landskrona: 'Sofa modern',
  ektorpsessel: 'Sessel', strandmon: 'Ohrensessel', poang: 'Schwingsessel', kivikhocker: 'Fußhocker', pouf: 'Pouf',
  lackcouch: 'Couchtisch', lackside: 'Beistelltisch', listerby: 'Couchtisch lang', gladom: 'Tabletttisch', ekedalen: 'Esstisch', melltorp: 'Esstisch klein', lisabo: 'Esstisch Holz', docksta: 'Esstisch rund', ingatorp: 'Esstisch groß', norden: 'Klapptisch',
  ingolf: 'Stuhl Sprossen', stefan: 'Stuhl Holz', adde: 'Stuhl einfach', lisabostuhl: 'Stuhl modern', odger: 'Stuhl gepolstert', frosta: 'Hocker', barhocker: 'Barhocker',
  malm160: 'Doppelbett', malm140: 'Bett breit', malm90: 'Einzelbett', hemnesbed: 'Landhausbett', slattum: 'Polsterbett', brimnesbed: 'Bett mit Schubladen', tarva: 'Holzbett',
  pax100: 'Kleiderschrank', pax150: 'Kleiderschrank groß', pax200: 'Kleiderschrank XL', brimnesward: 'Kleiderschrank 3 Türen', kleppstad: 'Kleiderschrank schmal',
  malm3: 'Kommode', malm6: 'Kommode breit', hemnes8: 'Kommode Landhaus', hemnes3: 'Kommode hoch', malmnight: 'Nachttisch', hemnesnight: 'Nachttisch mit Fach', rast: 'Kommode klein', kullen: 'Kommode mini',
  hemnesschuh: 'Schuhschrank', hemnesvitrine: 'Vitrine', idanas: 'Sideboard',
  billy80: 'Bücherregal', billy40: 'Bücherregal schmal', billy106: 'Bücherregal niedrig', billyoxberg: 'Regal mit Türen', kallax22: 'Würfelregal klein', kallax24: 'Würfelregal hoch', kallax42: 'Würfelregal liegend', kallax44: 'Würfelregal groß', ivar: 'Holzregal', lackwall: 'Wandregal', lackwall30: 'Wandbrett',
  besta: 'TV-Board', lacktv: 'TV-Bank offen', brimnestv: 'TV-Schrank', hemnestv: 'TV-Bank Landhaus', tv55: 'Fernseher', tv65: 'Fernseher groß',
  micke: 'Schreibtisch kompakt', alexdesk: 'Schreibtisch mit Schubladen', bekant: 'Schreibtisch groß', linnmon: 'Tisch einfach', alex: 'Schubladenturm', helmer: 'Rollcontainer', markus: 'Bürostuhl', flintan: 'Drehstuhl',
  metoddrawer60: 'Küche: Schubladen', metoddoor80: 'Küche: Unterschrank', metoddoor40: 'Küche: Unterschrank schmal', metodsink: 'Spüle', metodoven: 'Herd mit Ofen', metoddish: 'Spülmaschine', metodtall: 'Einbau-Kühlschrank', metodwall60: 'Hängeschrank', metodwall80: 'Hängeschrank breit', hood: 'Dunstabzug', fridge: 'Kühlschrank',
  godmorgon: 'Waschtisch', nissedal: 'Spiegel groß', spiegelrund: 'Spiegel rund', toilet: 'Toilette', shower: 'Dusche', bathtub: 'Badewanne', washer: 'Waschmaschine',
  kura: 'Hochbett', sundvik: 'Babybett', trofast: 'Kisten-Regal', flisat: 'Kindertisch', mammut: 'Kinderstuhl',
  hektar: 'Stehlampe Industrie', arstid: 'Stehlampe', arstidtable: 'Nachttischlampe', tablelamp: 'Tischlampe', arclamp: 'Bogenlampe', pendant: 'Hängelampe', regolit: 'Papierlampe', pendantdrum: 'Hängelampe Stoff',
  stoense: 'Teppich', lohals: 'Teppich Jute', vindum: 'Flauschteppich', tiphede: 'Teppich gestreift', rugborder: 'Teppich mit Rand', rugdiamond: 'Teppich Rauten', ruground: 'Teppich rund',
  monstera: 'Monstera', ficus: 'Zimmerbaum', bush: 'Pflanze', snake: 'Bogenhanf', cactus: 'Kaktus', herbs: 'Kräutertopf', ribba: 'Bild', ribbabig: 'Bild groß', radiator: 'Heizung',
  door86: 'Tür', door76: 'Tür schmal', passage: 'Durchgang', window120: 'Fenster', window200: 'Fenster breit', window80: 'Fenster klein', balcony: 'Balkontür', terrace: 'Terrassentür',
};
// quest tags
const TAGS = {
  bed: ['malm160', 'malm140', 'malm90', 'hemnesbed', 'slattum', 'brimnesbed', 'tarva', 'kura', 'bunkbed'],
  desk: ['micke', 'alexdesk', 'bekant', 'linnmon', 'simpledesk'],
  sofa: ['klippan', 'ektorp3', 'kivik3', 'friheten', 'vimle', 'soderhamn', 'landskrona'],
  armchair: ['ektorpsessel', 'strandmon', 'poang', 'rocking', 'hanging'],
  beanbag: ['beanbag'],
  chair: ['ingolf', 'stefan', 'adde', 'lisabostuhl', 'odger'],
  officechair: ['markus', 'flintan', 'gaming'],
  table: ['ekedalen', 'melltorp', 'lisabo', 'docksta', 'ingatorp', 'norden'],
  coffeetable: ['lackcouch', 'lackside', 'listerby', 'gladom', 'roundcoffee'],
  tv: ['tv55', 'tv65', 'walltv'],
  shelf: ['billy80', 'billy40', 'billy106', 'billyoxberg', 'kallax22', 'kallax24', 'kallax42', 'kallax44', 'ivar', 'trofast'],
  wardrobe: ['pax100', 'pax150', 'pax200', 'brimnesward', 'kleppstad'],
  dresser: ['malm3', 'malm6', 'hemnes8', 'hemnes3', 'rast', 'kullen'],
  nightstand: ['malmnight', 'hemnesnight'],
  lamp: ['hektar', 'arstid', 'arstidtable', 'tablelamp', 'arclamp', 'pendant', 'regolit', 'pendantdrum', 'desklamp'],
  floorlamp: ['hektar', 'arstid', 'arclamp'],
  rug: ['stoense', 'lohals', 'vindum', 'tiphede', 'rugborder', 'rugdiamond', 'ruground'],
  plant: ['monstera', 'ficus', 'bush', 'snake', 'cactus', 'herbs'],
  picture: ['ribba', 'ribbabig'],
  fridge: ['fridge', 'metodtall'], stove: ['metodoven'], sink: ['metodsink'],
  toilet: ['toilet'], bathtub: ['bathtub'], shower: ['shower'], washbasin: ['godmorgon'], mirror: ['nissedal', 'spiegelrund'], washer: ['washer'],
  piano: ['piano'], cattree: ['cattree'], dogbed: ['dogbed'], toybox: ['toybox'], fireplace: ['fireplace'], aquarium: ['aquarium'], clock: ['clock'], console: ['console'], guitar: ['guitar'], easel: ['easel'],
};
const NO_COLOR = new Set(['tv55', 'tv65', 'walltv', 'toilet', 'shower', 'bathtub', 'hood', 'radiator', 'passage']);
const COLOR_KEYS = ['fabric', 'front', 'shade', 'body', 'frame', 'top', 'a', 'pot', 'leaf'];

export const DEFS = {};
for (const it of items) {
  it.ikea = it.ikea !== false;
  it.mount = it.mount || 'floor';
  it.isTable = it.build === B.table && it.cat !== 'chair';
  it.tuck = it.cat === 'chair' || ['markus', 'flintan', 'mammut', 'pouf', 'gaming'].includes(it.id);
  it.label = LABELS[it.id] || it.name;
  it.tags = Object.keys(TAGS).filter(t => TAGS[t].includes(it.id));
  const c0 = it.variants[0].c || {};
  it.colorKey = NO_COLOR.has(it.id) ? null : (COLOR_KEYS.find(k => typeof c0[k] === 'string' && c0[k].startsWith('#')) || (it.mount === 'opening' ? (it.build === B.door ? 'leaf' : 'frame') : null));
  it.baseColor = it.colorKey ? (c0[it.colorKey] || '#f7f4ee') : null;
  DEFS[it.id] = it;
}

// invisible usage space in front (or behind) a piece: doors, drawers, legs, chairs …
const CLEAR = [
  [['pax100', 'pax150', 'pax200', 'brimnesward', 'kleppstad'], { front: 55, why: 'Die Schranktüren gehen nicht auf' }],
  [['malm3', 'malm6', 'hemnes8', 'hemnes3', 'rast', 'kullen', 'idanas', 'alex', 'hemnesschuh'], { front: 45, why: 'Die Schubladen gehen nicht auf' }],
  [['malmnight', 'hemnesnight'], { front: 35, why: 'Die Schublade geht nicht auf' }],
  [['billy80', 'billy40', 'billy106', 'billyoxberg', 'kallax22', 'kallax24', 'kallax42', 'kallax44', 'ivar', 'trofast', 'hemnesvitrine'], { front: 35, why: 'Man kommt nicht an das Regal' }],
  [['metoddrawer60', 'metoddoor80', 'metoddoor40', 'metodsink', 'metodoven', 'metoddish'], { front: 70, why: 'Türen und Schubladen gehen nicht auf' }],
  [['metodtall', 'fridge'], { front: 60, why: 'Die Kühlschranktür geht nicht auf' }],
  [['micke', 'alexdesk', 'bekant', 'linnmon', 'simpledesk'], { front: 60, why: 'Kein Platz für den Stuhl' }],
  [['ingolf', 'stefan', 'adde', 'lisabostuhl', 'odger', 'mammut'], { back: 35, why: 'Der Stuhl lässt sich nicht zurückschieben' }],
  [['markus', 'flintan', 'gaming'], { back: 40, why: 'Der Stuhl lässt sich nicht zurückschieben' }],
  [['klippan', 'ektorp3', 'kivik3', 'friheten', 'vimle', 'soderhamn', 'landskrona', 'ektorpsessel', 'strandmon', 'poang', 'rocking'], { front: 40, why: 'Kein Platz für die Beine' }],
  [['malm160', 'malm140', 'malm90', 'hemnesbed', 'slattum', 'brimnesbed', 'tarva', 'kura', 'bunkbed'], { front: 40, why: 'Man kommt nicht ins Bett' }],
  [['toilet', 'shower', 'godmorgon', 'piano'], { front: 55, why: 'Kein Platz davor' }],
  [['bathtub'], { front: 50, why: 'Kein Platz zum Aussteigen' }],
  [['washer'], { front: 60, why: 'Die Tür der Waschmaschine geht nicht auf' }],
  [['fireplace', 'aquarium', 'toybox'], { front: 40, why: 'Kein Platz davor' }],
  [['besta', 'lacktv', 'brimnestv', 'hemnestv'], { front: 30, why: 'Die Fächer gehen nicht auf' }],
];
for (const [ids, c] of CLEAR) for (const id of ids) if (DEFS[id]) DEFS[id].clear = c;
export const ITEMS = items;

export function buildItem(def, variantIndex = 0, color) {
  const v = def.variants[variantIndex] || def.variants[0];
  const c = { ...(v.c || {}) };
  const p = { ...def.p, ...(v.p || {}), w: def.w, d: def.d, h: def.h };
  if (v.finish) p.finish = v.finish;
  if (def.leatherVariants && def.leatherVariants.includes(variantIndex)) p.leather = true;
  if (c.finish) { p.finish = c.finish; }
  if (color && def.colorKey) { c[def.colorKey] = color; if (def.colorKey === 'a' && c.b) c.b = c.b; if (def.colorKey === 'fabric' && def.id === 'landskrona') p.leather = false; }
  if (def.colorKey === 'front' && def.cat === 'kitchen') c.handleType = c.handleType || 'bar';
  return def.build(p, c);
}
