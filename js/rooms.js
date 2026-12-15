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
  ole: { name: 'Ole', skin: '#f3d0b0', hair: '#f0c04a', style: 'spiky', shirt: '#4d8fe8', kid: true },
  jonas: { name: 'Jonas', skin: '#e9b995', hair: '#4a2f22', style: 'short', shirt: '#7ee0c3' },
  emma: { name: 'Emma', skin: '#f7d6bf', hair: '#c0392b', style: 'pony', shirt: '#ffd23f' },
  karl: { name: 'Opa Karl', skin: '#f2c9a8', hair: '#f2f2f2', style: 'short', shirt: '#8a5a3c', glasses: true, beard: true },
  yuki: { name: 'Yuki', skin: '#f6dcc4', hair: '#1a1a24', style: 'bob', shirt: '#f7a1c4' },
  noah: { name: 'Noah', skin: '#a86b45', hair: '#1f1a17', style: 'curly', shirt: '#ff9f43', kid: true },
  lea: { name: 'Lea', skin: '#f3cfb3', hair: '#8a5a3c', style: 'long', shirt: '#8fd3ff' },
  tom: { name: 'Tom', skin: '#e3a987', hair: '#6b3e26', style: 'short', shirt: '#ef5350', beard: true },
  aylin: { name: 'Aylin', skin: '#d9a27c', hair: '#24180f', style: 'long', shirt: '#a37be0' },
  finn: { name: 'Finn', skin: '#f6d1b4', hair: '#d98c3b', style: 'curly', shirt: '#5cbf6b' },
};

export const QUESTS_RAW = [
  // ---------- Kapitel 1: Aufwärmen ----------
  { who: 'mila', title: 'Mein erstes Zimmer', grid: rect(6, 5), floor: { p: 'planks', c: '#e8c48f' }, wall: '#ffe8c2',
    open: [['window120', 225, 0], ['door86', 245, 250]],
    intro: 'Hallo! Ich ziehe in mein erstes eigenes Zimmer. Bett, Schreibtisch und Stuhl – und das Bett bitte in Blau!',
    happy: 'Juhu! Hier fühle ich mich sofort zuhause!',
    sol: [['malm90', 48, 104.5, 0, 'blue'], ['micke', 217.5, 25, 0], ['adde', 217.5, 62, 180]] },
  { who: 'ben', title: 'Fernsehabend', grid: rect(8, 6), floor: { p: 'planks', c: '#c98f5a' }, wall: '#cdf2e4',
    open: [['window120', 200, 0], ['door86', 0, 245]],
    intro: 'Ich will gemütlich fernsehen! Mein grünes Sofa soll genau gegenüber vom Fernseher stehen.',
    happy: 'Perfekt für Filmabende mit Popcorn!',
    sol: [['kivik3', 250, 47.5, 0, 'green'], ['besta', 250, 279, 180], ['tv55', 250, 279, 180], ['roundcoffee', 250, 175, 0], ['bush', 22.5, 22.5, 0]] },
  { who: 'gerda', title: 'Leseecke', grid: rect(4, 8), floor: { p: 'plain', c: '#ffd9a0' }, wall: '#ffd0c2',
    open: [['window120', 100, 0], ['door86', 100, 400]],
    intro: 'Mein Zimmer ist schmal wie ein Flur. Zwei Bücherregale, ein gelber Ohrensessel, eine Lampe und ein Tischchen – und ich muss an alle Bücher drankommen!',
    happy: 'Wie gemütlich! Jetzt kann ich endlich in Ruhe lesen.',
    sol: [['billy80', 186, 140, 270], ['billy80', 186, 220, 270], ['strandmon', 48, 160, 90, 'yellow'], ['arstid', 19.5, 95, 0], ['lackside', 27.5, 228.5, 0]] },
  { who: 'kim', title: 'Kleine Küche', grid: ['111111', '111111', '111111', '111111', '001111', '001111'], floor: { p: 'checker', c: '#f1ede4' }, wall: '#fff2a8',
    open: [['window120', 0, 60], ['door86', 150, 300]],
    intro: 'Ich koche so gern! Die Küchenzeile soll an einem Stück stehen – und alle Türen müssen aufgehen. Dazu ein roter Tisch mit zwei Stühlen.',
    happy: 'Lecker! Heute Abend gibt es Pfannkuchen für alle!',
    sol: [['metoddrawer60', 70, 31.5, 0], ['metodsink', 140, 31.5, 0], ['metodoven', 210, 31.5, 0], ['metodtall', 270, 31, 0], ['melltorp', 237.5, 174.5, 0, 'red'], ['odger', 165, 174.5, 90], ['odger', 260, 230, 180]] },
  { who: 'leo', title: 'Spielzimmer', grid: ['1111111', '1111111', '1111111', '1111111', '1111000', '1111000'], floor: { p: 'dots', c: '#a8dcc8' }, wall: '#cfe3ff',
    open: [['window120', 100, 0], ['door86', 350, 150]],
    intro: 'Ich bin Leo! Ich will ein Hochbett, ein Kistenregal, eine Spielzeugkiste und einen orangen Teppich.',
    happy: 'Das ist das BESTE Zimmer der Welt!',
    sol: [['kura', 104.5, 140.5, 90], ['trofast', 269.5, 22, 0], ['toybox', 60, 277.5, 180], ['ruground', 100, 225, 0, 'orange']] },
  // ---------- Kapitel 2: Ecken & Winkel ----------
  { who: 'lotte', title: 'Tierisch gemütlich', grid: ['1100011', '1100011', '1111111', '1111111', '1111111', '1111111'], floor: { p: 'planks', c: '#e8c48f' }, wall: '#dff0b8',
    open: [['door86', 350, 200], ['window120', 0, 200]],
    intro: 'Meine Katze Mimi und mein Hund Bruno brauchen je ein eigenes Eckchen. Und für uns alle ein lila Sofa mit Couchtisch.',
    happy: 'Mimi schnurrt und Bruno wedelt – alle sind glücklich!',
    sol: [['soderhamn', 139, 250.5, 180, 'purple'], ['lackcouch', 139, 133.5, 0], ['cattree', 30, 25, 0], ['dogbed', 300, 32.5, 0]] },
  { who: 'max', title: 'Musikzimmer', grid: ['11110000', '11110000', '11111111', '11111111', '00001111', '00001111'], floor: { p: 'planks', c: '#8a5a3c' }, wall: '#e3d6ff',
    open: [['window120', 100, 0], ['door86', 400, 250]],
    intro: 'Mein Raum ist ganz schön verwinkelt. Vor dem Klavier brauche ich Platz für die Bank, und vor dem Regal muss man stehen können.',
    happy: 'Klingt wunderbar! Ich spiele dir gleich ein Lied.',
    sol: [['piano', 30, 100, 90], ['kallax22', 153.5, 19.5, 0], ['poang', 359, 150, 270], ['ruground', 115, 110, 0, 'blue']] },
  { who: 'paula', title: 'Mini-Bad', grid: ['11111', '11111', '11111', '11111', '11100'], floor: { p: 'tiles', c: '#8fa1b3' }, wall: '#cdf2e4',
    open: [['door76', 200, 200], ['window80', 0, 100]],
    intro: 'Mein Bad ist winzig! Vor der Wanne, dem WC und dem Waschtisch muss trotzdem genug Platz sein.',
    happy: 'Schaumbad, ich komme!',
    sol: [['bathtub', 85, 37.5, 0], ['toilet', 188.5, 33, 0], ['godmorgon', 107, 225.5, 180], ['spiegelrund', 107, 249, 180]] },
  { who: 'sam', title: 'Ein Zimmer für alles', grid: ['111111111', '111111111', '111111111', '111111111', '111110000', '111110000', '111110000'], floor: { p: 'planks', c: '#c98f5a' }, wall: '#ffe8c2',
    open: [['door86', 125, 350], ['window120', 225, 0], ['window80', 450, 100]],
    intro: 'In meiner Wohnung gibt es nur einen Raum: Bett, Schreibtisch mit Stuhl, ein oranges Sofa und ein Kühlschrank müssen rein.',
    happy: 'Alles drin und trotzdem Platz! Genial.',
    sol: [['malm140', 78, 104.5, 0], ['simpledesk', 225, 30, 0], ['markus', 225, 55, 180], ['klippan', 406, 100, 270, 'orange'], ['fridge', 220, 317, 180]] },
  { who: 'ole', title: 'Gaming-Ecke', grid: ['0111111', '1111111', '1111111', '1111111', '1111111', '1111110'], floor: { p: 'plain', c: '#5d6470' }, wall: '#5a4a7a',
    open: [['door86', 0, 150], ['window120', 200, 0]],
    intro: 'Ein schwarzer Schreibtisch mit Gaming-Stuhl, ein Fernseher an der Wand, ein lila Sitzsack und ein hohes Regal!',
    happy: 'GG! Bestes Setup ever!',
    sol: [['bekant', 200, 40, 0, 'black'], ['gaming', 200, 75, 180], ['walltv', 344, 150, 270], ['beanbag', 260, 220, 0, 'purple'], ['kallax24', 19.5, 238.5, 90]] },
  // ---------- Kapitel 3: Knobeln ----------
  { who: 'jonas', title: 'Schlafen und Stauen', grid: rect(8, 5), floor: { p: 'planks', c: '#f1ede4' }, wall: '#e3d6ff',
    open: [['door86', 345, 250], ['window120', 400, 80]],
    intro: 'Bett, zwei Nachttische, Kleiderschrank und Kommode. Die Schranktüren und Schubladen müssen alle aufgehen – und unters Fenster passt nur was Niedriges.',
    happy: 'Endlich Ordnung! Und ich komme überall dran.',
    sol: [['malm140', 104.5, 125, 90], ['malmnight', 24, 27, 90], ['malmnight', 24, 223, 90], ['pax100', 300, 29, 0], ['malm3', 376, 100, 270]] },
  { who: 'emma', title: 'Schlauchküche', grid: rect(4, 8), floor: { p: 'tiles', c: '#f1ede4' }, wall: '#ffd6e5',
    open: [['window120', 100, 0], ['door86', 100, 400]],
    intro: 'Meine Küche ist lang und schmal. Sieben Teile müssen rein – und vor jedem muss man stehen und alles öffnen können.',
    happy: 'Eine Küche wie aus dem Katalog!',
    sol: [['metodsink', 31.5, 45, 90], ['metoddish', 31.5, 115, 90], ['metoddrawer60', 31.5, 175, 90], ['metodtall', 31, 235, 90], ['metodoven', 168.5, 35, 270], ['metoddoor80', 168.5, 105, 270], ['fridge', 167, 175, 270]] },
  { who: 'karl', title: 'Am Kamin', grid: ['11111000', '11111000', '11111000', '11111111', '11111111', '11111111', '11111111'], floor: { p: 'planks', c: '#8a5a3c' }, wall: '#ffd0c2',
    open: [['door86', 400, 300], ['window120', 125, 0]],
    intro: 'Ein Kamin, ein Sofa unterm Fenster, mein Ohrensessel und ein Couchtisch. Ich will die Beine ausstrecken können!',
    happy: 'Herrlich warm hier. Danke, mein Kind!',
    sol: [['fireplace', 200, 330, 180], ['ektorp3', 125, 44, 0], ['lackcouch', 125, 160, 0], ['strandmon', 48, 241, 90, 'brown']] },
  { who: 'yuki', title: 'Arbeitszimmer', grid: ['11111111', '11111111', '11111111', '11111111', '11100111', '11100111'], floor: { p: 'planks', c: '#e8c48f' }, wall: '#cfe3ff',
    open: [['door86', 0, 100], ['window120', 200, 0]],
    intro: 'Ich brauche einen großen Schreibtisch mit Bürostuhl, zwei Bücherregale und ein Würfelregal. An alles muss ich rankommen.',
    happy: 'So kann ich mich richtig konzentrieren!',
    sol: [['alexdesk', 200, 30, 0], ['markus', 200, 55, 180], ['billy80', 40, 286, 180], ['billy80', 340, 286, 180], ['kallax22', 380.5, 98.5, 270, 'pink']] },
  { who: 'noah', title: 'Zwei Kinder, ein Zimmer', grid: rect(7, 6), floor: { p: 'dots', c: '#ffd9a0' }, wall: '#dff0b8',
    open: [['door86', 300, 300], ['window120', 175, 0]],
    intro: 'Mein Bruder und ich teilen uns ein Zimmer: Etagenbett, Kistenregal, Spieltisch mit zwei Stühlen und eine Spielzeugkiste.',
    happy: 'Jetzt können wir zu zweit spielen!',
    sol: [['bunkbed', 50, 104.5, 0], ['trofast', 300.5, 22, 0], ['flisat', 175, 150, 0], ['mammut', 175, 112, 0], ['mammut', 175, 188, 180], ['toybox', 60, 277.5, 180, 'red']] },
  { who: 'lea', title: 'Familienbad', grid: rect(6, 4), floor: { p: 'tiles', c: '#c9ced6' }, wall: '#cdf2e4',
    open: [['door76', 250, 200], ['window80', 0, 100]],
    intro: 'Wanne UND Dusche, dazu WC, Waschtisch und Waschmaschine – in ein Bad! Vor allem muss genug Platz sein.',
    happy: 'Das hätte ich nie für möglich gehalten!',
    sol: [['bathtub', 85, 37.5, 0], ['toilet', 189.5, 33, 0], ['shower', 255, 45, 0], ['washer', 30, 155, 90], ['godmorgon', 161, 175.5, 180]] },
  { who: 'tom', title: 'Großer Esstisch', grid: ['1111111', '1111111', '1111110', '1111111', '1111111', '1111111'], floor: { p: 'planks', c: '#c98f5a' }, wall: '#fff2a8',
    open: [['door86', 0, 250], ['window200', 175, 0]],
    intro: 'Ich lade gern ein! Ein langer Tisch mit vier Stühlen, die man alle zurückschieben kann, und ein Sideboard fürs Geschirr.',
    happy: 'Das Essen ist fertig – alle Mann an den Tisch!',
    sol: [['lisabo', 175, 140, 0, 'wood'], ['ingolf', 140, 105, 0], ['ingolf', 210, 105, 0], ['ingolf', 140, 175, 180], ['ingolf', 210, 175, 180], ['idanas', 221, 277.5, 180], ['bush', 22.5, 22.5, 0]] },
  { who: 'aylin', title: 'Kino-Wohnzimmer', grid: ['111111111', '111111111', '111111111', '001111100', '001111100', '001111100'], floor: { p: 'planks', c: '#e8c48f' }, wall: '#e3d6ff',
    open: [['door86', 50, 150], ['window120', 225, 0]],
    intro: 'Ein großes Ecksofa, ein Fernseher an der Wand über dem TV-Board, ein Beistelltisch und eine Bogenlampe.',
    happy: 'Popcorn an, Licht aus – Film ab!',
    sol: [['friheten', 225, 75.5, 0, 'blue'], ['besta', 225, 279, 180], ['walltv', 225, 297, 180], ['lackside', 27.5, 27.5, 0], ['arclamp', 410, 75, 90]] },
  { who: 'finn', title: 'Studentenbude', grid: rect(5, 6), floor: { p: 'planks', c: '#c98f5a' }, wall: '#ffe8c2',
    open: [['door86', 190, 300], ['window120', 0, 230]],
    intro: 'Mini-Zimmer im Wohnheim: Bett, Kleiderschrank, Schreibtisch und Stuhl. Wo soll das alles hin?!',
    happy: 'Passt wie angegossen!',
    sol: [['malm90', 104.5, 48, 90, 'green'], ['kleppstad', 222.5, 139.5, 270], ['micke', 25, 232.5, 90], ['adde', 62, 232.5, 270]] },
  { who: 'gina', title: 'Die große Wohnung', grid: ['1111111000', '1111111000', '1111111111', '1111111111', '1111111111', '1111111111', '0011111111', '0011111111'], floor: { p: 'plain', c: '#b9a6e6' }, wall: '#5a4a7a',
    open: [['door86', 300, 400], ['window200', 175, 0]],
    intro: 'Finale! Bett, Kleiderschrank, Kühlschrank, ein schwarzer Schreibtisch mit Gaming-Stuhl, TV-Board mit Fernseher und ein lila Sitzsack. Alles muss passen und benutzbar sein.',
    happy: 'Du bist ein echter Einrichtungs-Profi!',
    sol: [['bekant', 155, 40, 0, 'black'], ['gaming', 155, 75, 180], ['pax100', 321, 50, 270], ['malm140', 422, 295.5, 180], ['fridge', 33, 260, 90], ['besta', 21, 130, 90], ['walltv', 3, 130, 90], ['beanbag', 165, 190, 0, 'purple']] },
];
export const QUESTS = QUESTS_RAW.map((q, i) => {
  const inv = []; // group by type + colour
  for (const [t, , , , col] of q.sol) { const k = t + '|' + (col || ''); const e = inv.find(x => x.k === k); if (e) e.n++; else inv.push({ k, t, col: col || null, n: 1 }); }
  return { ...q, id: 'p' + (i + 1), inv, room: { grid: q.grid, floor: q.floor, wall: q.wall } };
});
export const CHAPTERS = [{ name: 'Aufwärmen', from: 0, to: 5 }, { name: 'Ecken & Winkel', from: 5, to: 10 }, { name: 'Knobeln', from: 10, to: 20 }];
