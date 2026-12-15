// Room shapes (50 cm grid), example rooms and quest levels.
export const CELL = 50;

export const rect = (W, D) => Array.from({ length: D }, () => '1'.repeat(W));
function carve(grid, x0, z0, w, d) {
  return grid.map((row, j) => row.split('').map((ch, i) => (i >= x0 && i < x0 + w && j >= z0 && j < z0 + d) ? '0' : ch).join(''));
}
export const SHAPES = [
  { id: 'rect', name: 'Rechteck', make: (W, D) => rect(W, D) },
  { id: 'L', name: 'L-Form', make: (W, D) => carve(rect(W, D), W - Math.max(2, Math.floor(W * 0.45)), 0, Math.max(2, Math.floor(W * 0.45)), Math.max(2, Math.floor(D * 0.45))) },
  { id: 'L2', name: 'L gespiegelt', make: (W, D) => carve(rect(W, D), 0, D - Math.max(2, Math.floor(D * 0.45)), Math.max(2, Math.floor(W * 0.45)), Math.max(2, Math.floor(D * 0.45))) },
  { id: 'T', name: 'T-Form', make: (W, D) => { const cw = Math.max(1, Math.floor(W * 0.28)), cd = Math.max(2, Math.floor(D * 0.45)); return carve(carve(rect(W, D), 0, D - cd, cw, cd), W - cw, D - cd, cw, cd); } },
  { id: 'U', name: 'U-Form', make: (W, D) => { const cw = Math.max(2, Math.floor(W / 3)), cd = Math.max(2, Math.floor(D * 0.4)); return carve(rect(W, D), Math.floor((W - cw) / 2), 0, cw, cd); } },
  { id: 'Z', name: 'Z-Form', make: (W, D) => { const cw = Math.max(2, Math.floor(W * 0.4)), cd = Math.max(1, Math.floor(D * 0.33)); return carve(carve(rect(W, D), W - cw, 0, cw, cd), 0, D - cd, cw, cd); } },
];

export const FLOOR_PATTERNS = [
  { id: 'planks', n: 'Dielen' }, { id: 'tiles', n: 'Fliesen' }, { id: 'checker', n: 'Schachbrett' }, { id: 'plain', n: 'Glatt' }, { id: 'dots', n: 'Teppich' },
];
export const FLOOR_COLORS = ['#e8c48f', '#c98f5a', '#8a5a3c', '#f1ede4', '#c9ced6', '#8fa1b3', '#a8dcc8', '#ffd9a0', '#f5b8c8', '#b9a6e6', '#5d6470'];
export const WALL_COLORS = ['#fbf6ee', '#ffe8c2', '#ffd0c2', '#ffd6e5', '#e3d6ff', '#cfe3ff', '#cdf2e4', '#dff0b8', '#fff2a8', '#d7dbe0', '#7d8794', '#5a4a7a'];

const R = (W, D, extra = {}) => ({ grid: rect(W, D), h: 250, floor: { p: 'planks', c: '#e8c48f' }, wall: '#fbf6ee', ...extra });

export const PRESETS = [
  { id: 'wohnzimmer', name: 'Wohnzimmer', desc: 'Sofa, Fernseher, Leseecke',
    room: R(10, 8, { wall: '#ffe8c2' }),
    items: [
      { t: 'window200', side: 'N', u: 40 }, { t: 'window120', side: 'N', u: -160 }, { t: 'door86', side: 'S', u: 180 },
      { t: 'besta', side: 'W', u: 0, col: 'wood' }, { t: 'tv55', x: -229, z: 0, rot: 90 },
      { t: 'kivik3', side: 'E', u: 0, col: 'blue' }, { t: 'stoense', x: 40, z: 0, rot: 90, col: 'cream' },
      { t: 'roundcoffee', x: 40, z: 0 }, { t: 'poang', x: -140, z: -125, rot: 135, col: 'orange' },
      { t: 'arstid', x: 222, z: -160 }, { t: 'kallax42', side: 'S', u: -90, col: 'white' },
      { t: 'monstera', x: -200, z: 150 }, { t: 'ribbabig', side: 'E', u: -45 }, { t: 'clock', side: 'E', u: 45 }, { t: 'pendantdrum', x: 40, z: 0, col: 'yellow' },
    ] },
  { id: 'schlafzimmer', name: 'Schlafzimmer', desc: 'Doppelbett, Schrank, Kommode',
    room: R(8, 8, { wall: '#e3d6ff', floor: { p: 'planks', c: '#f1ede4' } }),
    items: [
      { t: 'window120', side: 'S', u: -60 }, { t: 'door86', side: 'E', u: 125 },
      { t: 'malm160', side: 'N', u: -10, col: 'white' }, { t: 'malmnight', side: 'N', u: -128, col: 'mint' }, { t: 'malmnight', side: 'N', u: 108, col: 'mint' },
      { t: 'arstidtable', x: -128, z: -176 }, { t: 'arstidtable', x: 108, z: -176 },
      { t: 'pax200', side: 'W', u: 0, col: 'white' }, { t: 'malm6', side: 'E', u: -20, col: 'pink' },
      { t: 'tiphede', x: -10, z: 50, rot: 90 }, { t: 'ficus', x: 165, z: -150 }, { t: 'nissedal', side: 'W', u: 140 }, { t: 'regolit', x: -10, z: -20 },
    ] },
  { id: 'arbeitszimmer', name: 'Arbeitszimmer', desc: 'Schreibtisch, Regale, Sessel',
    room: R(7, 6, { wall: '#cdf2e4', floor: { p: 'planks', c: '#c98f5a' } }),
    items: [
      { t: 'window120', side: 'N', u: 0 }, { t: 'door86', side: 'S', u: 95 },
      { t: 'bekant', side: 'N', u: 0, col: 'wood' }, { t: 'markus', x: 0, z: -32, rot: 180 }, { t: 'helmer', side: 'N', u: 120, col: 'red' },
      { t: 'billy80', side: 'W', u: -50, col: 'white' }, { t: 'billy80', side: 'W', u: 30, col: 'white' }, { t: 'kallax22', side: 'E', u: -55, col: 'yellow' },
      { t: 'cactus', x: 151, z: -55 }, { t: 'ruground', x: -60, z: 85, col: 'mint' }, { t: 'strandmon', x: -60, z: 85, rot: 30, col: 'green' },
      { t: 'hektar', x: -125, z: 125 }, { t: 'ribbabig', side: 'E', u: 60 }, { t: 'pendant', x: 0, z: -50 },
    ] },
  { id: 'kueche', name: 'Küche', desc: 'Küchenzeile und Esstisch',
    room: R(9, 8, { wall: '#fff2a8', floor: { p: 'checker', c: '#f1ede4' } }),
    items: [
      { t: 'metodtall', side: 'N', u: -195, col: 'mint' }, { t: 'metoddrawer60', side: 'N', u: -135, col: 'mint' }, { t: 'metodsink', side: 'N', u: -65, col: 'mint' },
      { t: 'metoddish', side: 'N', u: 5, col: 'mint' }, { t: 'metodoven', side: 'N', u: 65, col: 'mint' }, { t: 'metoddoor80', side: 'N', u: 135, col: 'mint' },
      { t: 'metodwall60', side: 'N', u: -135, col: 'mint' }, { t: 'metodwall80', side: 'N', u: -65, col: 'mint' }, { t: 'metodwall60', side: 'N', u: 5, col: 'mint' }, { t: 'hood', side: 'N', u: 65 }, { t: 'metodwall80', side: 'N', u: 135, col: 'mint' },
      { t: 'herbs', x: -150, z: -170 }, { t: 'window120', side: 'E', u: -40 }, { t: 'door86', side: 'S', u: -150 },
      { t: 'docksta', x: 20, z: 85, col: 'white' }, { t: 'odger', x: 20, z: 25, rot: 0, col: 'red' }, { t: 'odger', x: 20, z: 145, rot: 180, col: 'red' }, { t: 'odger', x: -40, z: 85, rot: 90, col: 'red' }, { t: 'odger', x: 80, z: 85, rot: -90, col: 'red' },
      { t: 'regolit', x: 20, z: 85 }, { t: 'monstera', x: 180, z: 150 },
    ] },
  { id: 'kinderzimmer', name: 'Kinderzimmer', desc: 'Hochbett, Spielecke, Kisten',
    room: R(8, 7, { wall: '#cfe3ff' }),
    items: [
      { t: 'window120', side: 'E', u: -40 }, { t: 'door86', side: 'S', u: 120 },
      { t: 'kura', side: 'W', u: -55 }, { t: 'trofast', side: 'N', u: 80 }, { t: 'kallax24', side: 'S', u: -110, col: 'yellow' },
      { t: 'ruground', x: 55, z: 30, col: 'orange' }, { t: 'flisat', x: 55, z: 30 }, { t: 'mammut', x: 55, z: -20, rot: 0, col: 'blue' }, { t: 'mammut', x: 55, z: 80, rot: 180, col: 'pink' },
      { t: 'toybox', x: -40, z: 130 }, { t: 'pendantdrum', x: 0, z: 0, col: 'green' }, { t: 'ribba', side: 'N', u: -20 },
    ] },
  { id: 'bad', name: 'Badezimmer', desc: 'Wanne, WC, Waschtisch',
    room: R(6, 5, { wall: '#cdf2e4', floor: { p: 'tiles', c: '#8fa1b3' } }),
    items: [
      { t: 'door76', side: 'S', u: 80 }, { t: 'window80', side: 'E', u: -50 },
      { t: 'bathtub', side: 'N', u: -55 }, { t: 'toilet', side: 'E', u: -10 }, { t: 'godmorgon', side: 'W', u: 40, col: 'wood' }, { t: 'spiegelrund', side: 'W', u: 40 },
      { t: 'washer', side: 'N', u: 105 }, { t: 'snake', x: -25, z: 95 }, { t: 'basket', x: 30, z: 95 },
    ] },
  { id: 'studio', name: 'Ein-Zimmer-Wohnung', desc: 'Wohnen, Schlafen, Kochen',
    room: { grid: ['111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111110000', '111111110000', '111111110000'], h: 260, floor: { p: 'planks', c: '#c98f5a' }, wall: '#ffd0c2' },
    items: [
      { t: 'terrace', side: 'N', u: -60 }, { t: 'window120', side: 'W', u: 40 }, { t: 'door86', x: 150, z: 75 },
      { t: 'malm140', side: 'W', u: -110, col: 'blue' }, { t: 'malmnight', x: -270, z: -10 },
      { t: 'soderhamn', x: 20, z: -60, rot: 0, col: 'green' }, { t: 'roundcoffee', x: 20, z: 40 }, { t: 'vindum', x: 20, z: 40, rot: 90, col: 'cream' },
      { t: 'lacktv', side: 'S', u: -30, col: 'white' }, { t: 'tv55', x: -30, z: 207, rot: 180 },
      { t: 'metodtall', side: 'E', u: -195, col: 'yellow' }, { t: 'metodsink', side: 'E', u: -125, col: 'yellow' }, { t: 'metodoven', side: 'E', u: -55, col: 'yellow' },
      { t: 'norden', x: 185, z: -10, rot: 90 }, { t: 'ingolf', x: 135, z: -10, rot: 90, col: 'red' },
      { t: 'beanbag', x: -150, z: 170 }, { t: 'bush', x: 270, z: -195 }, { t: 'pendant', x: 20, z: 40 },
    ] },
  { id: 'leer', name: 'Leerer Raum', desc: 'Nur Tür und Fenster',
    room: R(8, 7),
    items: [{ t: 'window120', side: 'N', u: 0 }, { t: 'door86', side: 'S', u: 130 }] },
];

/* ------------------------------------------------------------------ */
/* Quest mode                                                          */
/* ------------------------------------------------------------------ */
export const TAG_NAMES = {
  bed: ['ein Bett', 'Betten'], desk: ['einen Schreibtisch', 'Schreibtische'], sofa: ['ein Sofa', 'Sofas'], armchair: ['einen Sessel', 'Sessel'],
  beanbag: ['einen Sitzsack', 'Sitzsäcke'], chair: ['einen Stuhl', 'Stühle'], officechair: ['einen Bürostuhl', 'Bürostühle'], table: ['einen Esstisch', 'Esstische'],
  coffeetable: ['einen Couchtisch', 'Couchtische'], tv: ['einen Fernseher', 'Fernseher'], shelf: ['ein Regal', 'Regale'], wardrobe: ['einen Kleiderschrank', 'Kleiderschränke'],
  dresser: ['eine Kommode', 'Kommoden'], nightstand: ['einen Nachttisch', 'Nachttische'], lamp: ['eine Lampe', 'Lampen'], floorlamp: ['eine Stehlampe', 'Stehlampen'],
  rug: ['einen Teppich', 'Teppiche'], plant: ['eine Pflanze', 'Pflanzen'], picture: ['ein Bild', 'Bilder'], fridge: ['einen Kühlschrank', 'Kühlschränke'],
  stove: ['einen Herd', 'Herde'], sink: ['eine Spüle', 'Spülen'], toilet: ['eine Toilette', 'Toiletten'], bathtub: ['eine Badewanne', 'Badewannen'], shower: ['eine Dusche', 'Duschen'],
  washbasin: ['einen Waschtisch', 'Waschtische'], mirror: ['einen Spiegel', 'Spiegel'], washer: ['eine Waschmaschine', 'Waschmaschinen'], piano: ['ein Klavier', 'Klaviere'],
  cattree: ['einen Kratzbaum', 'Kratzbäume'], dogbed: ['einen Hundekorb', 'Hundekörbe'], toybox: ['eine Spielzeugkiste', 'Spielzeugkisten'], fireplace: ['einen Kamin', 'Kamine'],
  aquarium: ['ein Aquarium', 'Aquarien'], clock: ['eine Wanduhr', 'Wanduhren'], console: ['eine Spielkonsole', 'Spielkonsolen'], guitar: ['eine Gitarre', 'Gitarren'], easel: ['eine Staffelei', 'Staffeleien'],
};
const NUM = ['', 'ein', 'zwei', 'drei', 'vier'];

export const CHARACTERS = {
  mila: { name: 'Mila', skin: '#f6c9a6', hair: '#6b3e26', style: 'pony', shirt: '#ff9f43' },
  ben: { name: 'Ben', skin: '#e0a77f', hair: '#2b2b2b', style: 'short', shirt: '#5cbf6b' },
  gerda: { name: 'Oma Gerda', skin: '#f8d5bd', hair: '#e8e8e8', style: 'bun', shirt: '#a37be0', glasses: true },
  kim: { name: 'Kim', skin: '#f3cfa8', hair: '#1f1f2b', style: 'bob', shirt: '#ef5350' },
  leo: { name: 'Leo', skin: '#c98a5e', hair: '#3b2a20', style: 'curly', shirt: '#4d8fe8', kid: true },
  lotte: { name: 'Lotte', skin: '#f6d7c0', hair: '#d9822b', style: 'long', shirt: '#7ee0c3' },
  max: { name: 'Max', skin: '#f1c7a1', hair: '#e0b23c', style: 'spiky', shirt: '#3b3f46' },
  paula: { name: 'Paula', skin: '#8d5a3b', hair: '#1a1a1a', style: 'afro', shirt: '#f7a1c4' },
  sam: { name: 'Sam', skin: '#e8b48f', hair: '#8a5a3c', style: 'short', shirt: '#ffd23f', beard: true },
  gina: { name: 'Gina', skin: '#f6d2b8', hair: '#a37be0', style: 'long', shirt: '#3b3f46' },
};

export const QUESTS = [
  { id: 'q1', who: 'mila', title: 'Mein erstes Zimmer', room: { grid: rect(6, 5), floor: { p: 'planks', c: '#e8c48f' }, wall: '#ffe8c2' },
    openings: [{ t: 'door86', c: [4.6, 5] }, { t: 'window120', c: [2.5, 0] }],
    intro: 'Hallo! Ich ziehe gerade in mein erstes eigenes Zimmer. Ich brauche ein Bett – am liebsten in Blau – und einen Schreibtisch für die Hausaufgaben.',
    needs: [{ tag: 'bed', color: 'blue' }, { tag: 'desk' }], happy: 'Juhu! Hier fühle ich mich sofort zuhause!' },
  { id: 'q2', who: 'ben', title: 'Fernsehabend', room: { grid: ['1111000', '1111000', '1111000', '1111111', '1111111', '1111111'], floor: { p: 'planks', c: '#c98f5a' }, wall: '#cdf2e4' },
    openings: [{ t: 'door86', c: [7, 4.6] }, { t: 'window120', c: [2, 0] }],
    intro: 'Mein Wohnzimmer hat eine Ecke zu viel! Ich will ein grünes Sofa, einen Fernseher und eine Pflanze.',
    needs: [{ tag: 'sofa', color: 'green' }, { tag: 'tv' }, { tag: 'plant' }], happy: 'Perfekt für Filmabende mit Popcorn!' },
  { id: 'q3', who: 'gerda', title: 'Leseecke', room: { grid: rect(4, 8), floor: { p: 'plain', c: '#ffd9a0' }, wall: '#ffd0c2' },
    openings: [{ t: 'door86', c: [0, 6.4] }, { t: 'window120', c: [2, 0] }],
    intro: 'Mein Zimmer ist so schmal wie ein Flur. Ich möchte einen gelben Sessel, eine Stehlampe und ein Regal für meine Bücher.',
    needs: [{ tag: 'armchair', color: 'yellow' }, { tag: 'floorlamp' }, { tag: 'shelf' }], happy: 'Wie gemütlich! Jetzt kann ich endlich in Ruhe lesen.' },
  { id: 'q4', who: 'kim', title: 'Kleine Küche', room: { grid: ['111111', '111111', '111111', '111111', '001111', '001111'], floor: { p: 'checker', c: '#f1ede4' }, wall: '#fff2a8' },
    openings: [{ t: 'door86', c: [4, 6] }, { t: 'window120', c: [0, 1.8] }],
    intro: 'Ich koche so gern! Ich brauche einen Kühlschrank, einen Herd, eine Spüle, einen roten Esstisch und zwei Stühle.',
    needs: [{ tag: 'fridge' }, { tag: 'stove' }, { tag: 'sink' }, { tag: 'table', color: 'red' }, { tag: 'chair', n: 2 }], happy: 'Lecker! Heute Abend gibt es Pfannkuchen für alle!' },
  { id: 'q5', who: 'leo', title: 'Spielzimmer', room: { grid: ['11111111', '11111111', '11111111', '00111100', '00111100', '00111100'], floor: { p: 'dots', c: '#a8dcc8' }, wall: '#cfe3ff' },
    openings: [{ t: 'door86', c: [4, 6] }, { t: 'window120', c: [6.4, 0] }],
    intro: 'Ich bin Leo! Ich will ein Bett, eine Spielzeugkiste und einen orangen Teppich zum Spielen.',
    needs: [{ tag: 'bed' }, { tag: 'toybox' }, { tag: 'rug', color: 'orange' }], happy: 'Das ist das BESTE Zimmer der Welt!' },
  { id: 'q6', who: 'lotte', title: 'Tierisch gemütlich', room: { grid: ['1100011', '1100011', '1111111', '1111111', '1111111', '1111111'], floor: { p: 'planks', c: '#e8c48f' }, wall: '#dff0b8' },
    openings: [{ t: 'door86', c: [7, 4] }, { t: 'window120', c: [0, 3.2] }],
    intro: 'Meine Katze Mimi und mein Hund Bruno wohnen mit mir. Wir brauchen einen Kratzbaum, einen Hundekorb und ein lila Sofa für uns alle.',
    needs: [{ tag: 'cattree' }, { tag: 'dogbed' }, { tag: 'sofa', color: 'purple' }], happy: 'Mimi schnurrt und Bruno wedelt – alle sind glücklich!' },
  { id: 'q7', who: 'max', title: 'Musikzimmer', room: { grid: ['11110000', '11110000', '11111111', '11111111', '00001111', '00001111'], floor: { p: 'planks', c: '#8a5a3c' }, wall: '#e3d6ff' },
    openings: [{ t: 'door86', c: [8, 4.8] }, { t: 'window120', c: [2, 0] }],
    intro: 'Mein Raum ist ganz schön verwinkelt. Ich brauche ein Klavier, einen Sessel zum Zuhören und einen blauen Teppich.',
    needs: [{ tag: 'piano' }, { tag: 'armchair' }, { tag: 'rug', color: 'blue' }], happy: 'Klingt wunderbar! Ich spiele dir gleich ein Lied.' },
  { id: 'q8', who: 'paula', title: 'Mini-Bad', room: { grid: ['11111', '11111', '11111', '11100'], floor: { p: 'tiles', c: '#8fa1b3' }, wall: '#cdf2e4' },
    openings: [{ t: 'door76', c: [1.5, 4] }, { t: 'window80', c: [5, 1.4] }],
    intro: 'Mein Bad ist winzig! Trotzdem brauche ich eine Badewanne, eine Toilette, einen Waschtisch und einen Spiegel.',
    needs: [{ tag: 'bathtub' }, { tag: 'toilet' }, { tag: 'washbasin' }, { tag: 'mirror' }], happy: 'Schaumbad, ich komme!' },
  { id: 'q9', who: 'sam', title: 'Ein Zimmer für alles', room: { grid: ['111111111', '111111111', '111111111', '111111111', '111110000', '111110000', '111110000'], floor: { p: 'planks', c: '#c98f5a' }, wall: '#ffe8c2' },
    openings: [{ t: 'door86', c: [2.6, 7] }, { t: 'window120', c: [4.5, 0] }, { t: 'window80', c: [9, 2] }],
    intro: 'In meiner Wohnung gibt es nur einen Raum. Ich brauche ein Bett, einen Schreibtisch, einen Bürostuhl, ein oranges Sofa und einen Kühlschrank.',
    needs: [{ tag: 'bed' }, { tag: 'desk' }, { tag: 'officechair' }, { tag: 'sofa', color: 'orange' }, { tag: 'fridge' }], happy: 'Alles drin und trotzdem Platz! Genial.' },
  { id: 'q10', who: 'gina', title: 'Gaming-Höhle', room: { grid: ['0111111', '1111111', '1111111', '1111111', '1111111', '1111110'], floor: { p: 'plain', c: '#5d6470' }, wall: '#5a4a7a' },
    openings: [{ t: 'door86', c: [0, 3.2] }, { t: 'window120', c: [4, 0] }],
    intro: 'Level 10 – Endgegner! Ich will einen schwarzen Schreibtisch, einen Bürostuhl, einen Fernseher, einen lila Sitzsack und ein Regal.',
    needs: [{ tag: 'desk', color: 'black' }, { tag: 'officechair' }, { tag: 'tv' }, { tag: 'beanbag', color: 'purple' }, { tag: 'shelf' }], happy: 'GG! Du hast den Endgegner besiegt!' },
];

export function needText(need, PAL) {
  const [one, many] = TAG_NAMES[need.tag] || [need.tag, need.tag];
  const n = need.n || 1;
  let base = n === 1 ? one : `${NUM[n] || n} ${many}`;
  if (need.color) base += ` in ${PAL[need.color].n}`;
  return base.charAt(0).toUpperCase() + base.slice(1);
}
