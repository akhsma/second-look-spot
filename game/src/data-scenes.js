// SECOND LOOK — the 16 scenes the forger redraws, night by night.
// Each scene is data: a backdrop theme, a palette, and dozens of named objects
// placed in the 600x520 panel. The right-hand panel is this same list with
// mutations.js tricks applied, so a difference is always a real object changed.
// Difficulty ramps: 6 differences in scene 1 up to 14 in scene 16 (149 total),
// with less time per difference as the campaign deepens.

import { PALETTE } from './data-objects.js';

const C = (i) => PALETTE[((i % PALETTE.length) + PALETTE.length) % PALETTE.length];

// Tiny builder: add(kind, x, y, size, colour, accent, extra) with auto ids.
function build(fn) {
  const objects = [];
  let n = 0;
  const add = (kind, x, y, s, c, c2, extra = {}) =>
    objects.push({ id: 'o' + n++, kind, x, y, s, c: C(c), c2: C(c2), ...extra });
  fn(add);
  return objects;
}
// A row of the same kind, colours cycling — shelves, stalls, harbour lamps.
const row = (add, kind, y, xs, s, c0, extra = {}) =>
  xs.forEach((x, i) => add(kind, x, y, s, c0 + i, c0 + i + 5, typeof extra === 'function' ? extra(i) : extra));

export const SCENES = [
  {
    id: 'harbour', name: 'Harbour Dawn', sub: 'Night 1 · the tide is coming in',
    theme: 'harbour', diffs: 6, seconds: 110,
    pal: { sky: ['#ffd9a0', '#ff9e7d'], far: '#c96f5a', ground: '#2a7f9e', ground2: '#1d5f7a', ink: '#26324a' },
    objects: build((add) => {
      add('lighthouse', 520, 210, 74, 10, 0, { hero: true });
      add('boat', 150, 330, 150, 0, 5, { label: 'MORNING', hero: true });
      add('boat', 390, 300, 104, 6, 2, { label: 'KESTREL', flip: true });
      add('boat', 300, 420, 84, 3, 8, { label: 'PIP' });
      row(add, 'bird', 84, [80, 170, 265, 360], 44, 11, (i) => ({ count: 2 + (i % 2), flip: i % 2 === 0 }));
      row(add, 'flag', 150, [60, 130, 205], 40, 0, (i) => ({ label: ['A', 'B', 'C'][i] }));
      add('house', 70, 240, 86, 8, 2, { label: 'FISH' });
      add('house', 452, 262, 66, 4, 10, { label: 'TEA' });
      row(add, 'crate', 452, [70, 140, 470, 540], 52, 10, (i) => ({ label: ['COD', 'ICE', 'SALT', 'NET'][i], count: 1 + (i % 3) }));
      row(add, 'barrel', 388, [52, 545], 44, 10, { count: 3 });
      add('anchor', 215, 462, 54, 6, 1);
      add('lamp', 330, 205, 40, 2, 6);
      add('cat', 250, 478, 46, 10, 0);
      add('sign', 415, 430, 48, 3, 11, { label: '9' });
      row(add, 'fish', 488, [330, 405, 490], 52, 5, (i) => ({ count: 2 + i, flip: i === 1 }));
      add('wheel', 120, 180, 46, 0, 11, { label: '4' });
      add('flag', 285, 148, 40, 4, 11, { label: 'D' });
      add('flag', 432, 148, 40, 8, 11, { label: 'E' });
      add('umbrella', 238, 252, 58, 8, 2);
      add('plant', 352, 452, 48, 3, 0, { count: 2 });
    }),
  },
  {
    id: 'market', name: 'Night Market', sub: 'Night 2 · lanterns over the stalls',
    theme: 'market', diffs: 7, seconds: 115,
    pal: { sky: ['#1d2440', '#3b2d5c'], far: '#2a2145', ground: '#4a3566', ground2: '#38284e', ink: '#17122b' },
    objects: build((add) => {
      row(add, 'lantern', 78, [60, 140, 220, 300, 380, 460, 540], 42, 0);
      row(add, 'lantern', 148, [100, 260, 420], 34, 8);
      add('stall', 110, 300, 150, 0, 2, { label: 'NOODLES', hero: true });
      add('stall', 300, 290, 140, 4, 8, { label: 'SPICE', hero: true });
      add('stall', 490, 300, 150, 7, 2, { label: 'SILK', hero: true });
      row(add, 'jar', 420, [60, 130, 200, 400, 470, 540], 44, 1, (i) => ({ count: 2 + (i % 3), label: ['TEA', 'RUM', 'JAM', 'OIL', 'NUT', 'EGG'][i] }));
      row(add, 'crate', 478, [95, 300, 505], 56, 10, (i) => ({ label: ['MELON', 'FIG', 'PEAR'][i], count: 2 }));
      add('cat', 225, 462, 48, 11, 8);
      add('umbrella', 365, 205, 66, 8, 2);
      add('sign', 300, 180, 50, 2, 7, { label: '7' });
      add('teapot', 180, 400, 52, 5, 2);
      add('hat', 430, 392, 54, 2, 0, { count: 3 });
      row(add, 'bottle', 348, [215, 385], 34, 3, { count: 3, label: 'POP' });
      add('bird', 520, 180, 42, 9, 2, { count: 2 });
      add('pumpkin', 40, 470, 50, 1, 3, { count: 2 });
    }),
  },
  {
    id: 'lighthouse', name: 'Lighthouse Interior', sub: 'Night 3 · the keeper is out',
    theme: 'lighthouse', diffs: 7, seconds: 110,
    pal: { sky: ['#f3e2c7', '#e8cfa5'], far: '#d9b98a', ground: '#8d6e63', ground2: '#74584e', ink: '#3a2c22' },
    objects: build((add) => {
      add('lamp', 300, 120, 84, 2, 1, { hero: true });
      add('sign', 92, 130, 62, 5, 11, { label: '3' });
      add('clock', 505, 125, 72, 11, 0, { label: '12', hero: true });
      row(add, 'books', 235, [80, 175, 425, 520], 72, 0, (i) => ({ count: 3 + (i % 3) }));
      add('telescope', 300, 262, 110, 10, 2, { hero: true });
      row(add, 'jar', 330, [70, 150, 450, 530], 46, 4, (i) => ({ count: 2, label: ['OIL', 'WICK', 'SALT', 'INK'][i] }));
      add('chair', 185, 415, 72, 10, 0, { count: 1 });
      add('cat', 300, 448, 58, 1, 11);
      add('teapot', 405, 408, 60, 8, 11);
      row(add, 'candle', 452, [70, 520], 40, 11, { count: 3 });
      add('anchor', 110, 462, 52, 6, 2);
      add('key', 470, 300, 58, 2, 10);
      add('hat', 150, 320, 56, 6, 2, { count: 2 });
      add('globe', 505, 420, 66, 5, 3);
      row(add, 'bottle', 300, [235, 365], 36, 3, { count: 2, label: 'RUM' });
      add('gear', 300, 360, 54, 10, 2, { label: '8' });
      add('flag', 395, 150, 44, 0, 11, { label: 'K' });
    }),
  },
  {
    id: 'station', name: 'Train Station', sub: 'Night 4 · the last train waits',
    theme: 'station', diffs: 8, seconds: 118,
    pal: { sky: ['#bfe3f0', '#e8f4f8'], far: '#7fa8bd', ground: '#6b7c8c', ground2: '#54636f', ink: '#22303c' },
    objects: build((add) => {
      add('train', 300, 300, 380, 4, 0, { label: 'EXPRESS', hero: true });
      add('clock', 300, 96, 78, 11, 6, { label: '6', hero: true });
      row(add, 'lamp', 150, [70, 530], 46, 10);
      row(add, 'sign', 170, [150, 450], 56, 5, (i) => ({ label: ['2', '5'][i] }));
      row(add, 'crate', 452, [70, 160, 440, 530], 58, 10, (i) => ({ label: ['MAIL', 'TEA', 'BOOKS', 'EGGS'][i], count: 2 }));
      row(add, 'barrel', 392, [55, 545], 46, 0, { count: 2 });
      add('cat', 245, 470, 50, 11, 6);
      add('hat', 355, 458, 56, 7, 2, { count: 3 });
      row(add, 'bird', 78, [110, 490], 44, 6, { count: 3 });
      add('umbrella', 185, 180, 60, 8, 11);
      add('flag', 415, 178, 46, 0, 2, { label: 'GO' });
      row(add, 'bottle', 408, [215, 390], 36, 3, { count: 3, label: 'POP' });
      add('key', 300, 452, 60, 2, 10);
      add('wheel', 120, 250, 48, 10, 2, { label: '9' });
      add('lantern', 480, 250, 42, 1, 8);
    }),
  },
  {
    id: 'orchard', name: 'Apple Orchard', sub: 'Night 5 · windfall and beehives',
    theme: 'orchard', diffs: 8, seconds: 115,
    pal: { sky: ['#ffe8b8', '#cdeac0'], far: '#7fae62', ground: '#5d8f4c', ground2: '#48703a', ink: '#26381f' },
    objects: build((add) => {
      add('windmill', 92, 195, 94, 0, 5, { label: '4', hero: true });
      add('tree', 258, 208, 122, 3, 0, { hero: true });
      add('tree', 432, 192, 106, 3, 8, { hero: true });
      add('tree', 545, 238, 84, 4, 1);
      add('kite', 362, 92, 58, 8, 2, { label: 'SKY', flip: true });
      add('kite', 168, 84, 50, 6, 2, { label: 'A' });
      row(add, 'bird', 68, [262, 472], 42, 5, { count: 2 });
      add('tent', 505, 332, 80, 1, 8, { label: 'CAMP' });
      add('sign', 300, 332, 66, 3, 11, { label: 'ORCHARD' });
      add('umbrella', 188, 322, 62, 2, 8);
      add('hat', 412, 338, 56, 2, 0, { count: 3 });
      row(add, 'beehive', 398, [72, 528], 58, 1, (i) => ({ count: 2 + i }));
      add('campfire', 150, 402, 58, 0, 1, { count: 3 });
      row(add, 'jar', 408, [248, 356], 46, 1, (i) => ({ count: 2, label: ['HONEY', 'JAM'][i] }));
      row(add, 'plant', 368, [168, 438], 50, 3, { count: 3 });
      row(add, 'crate', 466, [92, 212, 332, 452], 58, 10, (i) => ({ label: ['APPLE', 'PEAR', 'PLUM', 'FIG'][i], count: 2 }));
      add('barrel', 548, 452, 48, 0, 2, { count: 3 });
      add('cat', 300, 486, 48, 11, 3);
      row(add, 'pumpkin', 486, [158, 452], 44, 1, { count: 2 });
      add('key', 508, 118, 52, 2, 10);
      add('lantern', 58, 318, 44, 1, 8);
    }),
  },
  {
    id: 'bakery', name: 'The Bakery', sub: 'Night 6 · flour on every surface',
    theme: 'bakery', diffs: 8, seconds: 112,
    pal: { sky: ['#f7e3c3', '#f0cf9f'], far: '#dfae74', ground: '#a9744f', ground2: '#8a5c3e', ink: '#402a1a' },
    objects: build((add) => {
      add('sign', 300, 84, 92, 0, 11, { label: 'BAKERY', hero: true });
      row(add, 'bread', 180, [80, 180, 280, 380, 480], 74, 1, (i) => ({ count: 2 + (i % 3) }));
      row(add, 'cake', 292, [95, 215, 335, 455], 84, 8, (i) => ({ count: 1 + (i % 3) }));
      row(add, 'jar', 392, [70, 160, 440, 530], 48, 4, (i) => ({ count: 2, label: ['JAM', 'HONEY', 'FLOUR', 'COCOA'][i] }));
      add('teapot', 300, 398, 66, 5, 11);
      add('cat', 255, 472, 52, 11, 0);
      row(add, 'crate', 470, [85, 515], 60, 10, (i) => ({ label: ['EGGS', 'MILK'][i], count: 3 }));
      add('clock', 520, 110, 60, 11, 0, { label: '7' });
      add('hat', 80, 105, 58, 11, 8, { count: 2 });
      row(add, 'bottle', 300, [155, 395], 36, 3, { count: 2, label: 'MILK' });
      add('candle', 360, 462, 42, 11, 1, { count: 2 });
      add('plant', 175, 452, 52, 3, 0, { count: 2 });
      add('key', 430, 452, 56, 2, 10);
      row(add, 'pumpkin', 478, [160, 440], 46, 1, { count: 2 });
    }),
  },
  {
    id: 'observatory', name: 'Observatory', sub: 'Night 7 · charts of a moved sky',
    theme: 'observatory', diffs: 9, seconds: 120,
    pal: { sky: ['#141b3d', '#2c3a6e'], far: '#232c52', ground: '#3a4470', ground2: '#2c3357', ink: '#0d1128' },
    objects: build((add) => {
      add('telescope', 300, 300, 190, 10, 2, { hero: true });
      add('globe', 105, 400, 92, 5, 3, { hero: true });
      add('clock', 500, 130, 74, 11, 6, { label: '11' });
      row(add, 'books', 452, [215, 300, 385], 76, 6, (i) => ({ count: 3 + i }));
      row(add, 'lantern', 110, [80, 180, 420], 44, 2);
      add('sign', 300, 110, 64, 6, 11, { label: 'STAR MAP' });
      row(add, 'jar', 240, [75, 525], 46, 7, (i) => ({ count: 2, label: ['LENS', 'INK'][i] }));
      add('cat', 470, 462, 54, 11, 7);
      add('chair', 175, 300, 66, 10, 2, { count: 1 });
      add('gear', 445, 300, 62, 10, 2, { label: '5' });
      row(add, 'candle', 478, [70, 530], 40, 11, { count: 3 });
      add('key', 205, 150, 54, 2, 10);
      add('gear', 105, 185, 52, 10, 2, { label: '4' });
      add('plant', 520, 452, 52, 3, 7, { count: 2 });
      add('flag', 180, 180, 44, 6, 2, { label: 'S' });
      add('teapot', 520, 398, 54, 8, 11);
      row(add, 'bottle', 368, [240, 360], 34, 5, { count: 2, label: 'TONIC' });
      add('bird', 395, 180, 42, 9, 2, { count: 2 });
    }),
  },
  {
    id: 'toyshop', name: 'Toy Workshop', sub: 'Night 8 · someone wound the toys',
    theme: 'toyshop', diffs: 9, seconds: 116,
    pal: { sky: ['#fde8d7', '#f6cfb0'], far: '#dfa878', ground: '#8a5a44', ground2: '#704734', ink: '#3a2418' },
    objects: build((add) => {
      add('sign', 300, 80, 96, 8, 11, { label: 'TOYS', hero: true });
      add('wheel', 300, 238, 112, 0, 2, { label: '5', hero: true });
      add('guitar', 108, 232, 80, 1, 10, { flip: true, hero: true });
      add('kite', 492, 228, 72, 7, 2, { label: 'ZOO' });
      row(add, 'balloon', 148, [88, 512], 54, 8, { count: 3 });
      add('flag', 58, 88, 44, 0, 11, { label: 'T' });
      add('flag', 542, 88, 44, 4, 11, { label: 'Y' });
      row(add, 'gear', 152, [168, 432], 56, 10, (i) => ({ label: ['7', '3'][i] }));
      row(add, 'books', 152, [252, 348], 68, 6, { count: 4 });
      add('hat', 202, 332, 56, 2, 8, { count: 3 });
      add('teapot', 398, 336, 56, 5, 11);
      add('key', 300, 362, 58, 2, 10);
      row(add, 'jar', 372, [68, 532], 48, 4, (i) => ({ count: 2, label: ['BEADS', 'BUTTON'][i] }));
      row(add, 'candle', 300, [182, 418], 40, 11, { count: 2 });
      add('pumpkin', 205, 408, 52, 8, 3, { count: 2 });
      add('plant', 398, 408, 52, 3, 0, { count: 2 });
      row(add, 'bottle', 408, [258, 342], 36, 5, { count: 2, label: 'POP' });
      row(add, 'crate', 466, [82, 202, 398, 518], 60, 10, (i) => ({ label: ['BLOCKS', 'DOLLS', 'TRAINS', 'KITES'][i], count: 2 }));
      add('cat', 300, 480, 52, 11, 8);
      add('jar', 150, 300, 44, 1, 8, { count: 2, label: 'GLUE' });
      add('jar', 450, 300, 44, 7, 2, { count: 2, label: 'PAINT' });
    }),
  },
  {
    id: 'boatdeck', name: 'Fishing Boat Deck', sub: 'Night 9 · nets, gulls and salt',
    theme: 'boatdeck', diffs: 9, seconds: 114,
    pal: { sky: ['#a8d8ea', '#e3f2f7'], far: '#5e93ad', ground: '#8a6a4a', ground2: '#6f543a', ink: '#24333d' },
    objects: build((add) => {
      add('flag', 300, 96, 64, 0, 11, { label: 'SS PIP', hero: true });
      add('wheel', 300, 250, 104, 10, 2, { label: '3', hero: true });
      row(add, 'crate', 440, [75, 175, 425, 525], 62, 10, (i) => ({ label: ['COD', 'HAKE', 'ICE', 'NET'][i], count: 2 }));
      row(add, 'barrel', 352, [70, 530], 52, 0, { count: 3 });
      row(add, 'fish', 478, [240, 330, 420], 58, 5, (i) => ({ count: 2 + i }));
      row(add, 'bird', 84, [90, 180, 430, 520], 46, 11, (i) => ({ count: 2, flip: i % 2 === 1 }));
      add('anchor', 150, 300, 62, 6, 2);
      add('lantern', 455, 285, 50, 1, 8);
      add('cat', 215, 400, 50, 1, 11);
      add('sign', 385, 385, 52, 3, 11, { label: '8' });
      row(add, 'bottle', 300, [225, 375], 36, 3, { count: 3, label: 'RUM' });
      add('hat', 300, 392, 58, 2, 6, { count: 2 });
      add('shell', 120, 478, 48, 9, 11, { count: 3 });
      add('starfish', 500, 478, 48, 1, 8, { count: 2 });
      add('key', 185, 185, 54, 2, 10);
      add('teapot', 468, 398, 52, 4, 11);
    }),
  },
  {
    id: 'library', name: 'The Library', sub: 'Night 10 · someone reshelved in the dark',
    theme: 'library', diffs: 9, seconds: 112,
    pal: { sky: ['#e9dcc3', '#dcc7a3'], far: '#b99b72', ground: '#7a5c42', ground2: '#614832', ink: '#33241a' },
    objects: build((add) => {
      row(add, 'books', 120, [75, 175, 275, 375, 475], 84, 0, (i) => ({ count: 3 + (i % 3) }));
      row(add, 'books', 245, [75, 175, 375, 475], 84, 4, (i) => ({ count: 2 + (i % 4) }));
      add('globe', 275, 255, 84, 5, 3, { hero: true });
      add('clock', 520, 120, 62, 11, 10, { label: '10' });
      row(add, 'books', 372, [75, 475], 84, 7, { count: 4 });
      add('chair', 185, 430, 78, 0, 10, { count: 1 });
      add('cat', 300, 462, 56, 10, 2);
      add('lamp', 405, 415, 56, 3, 2);
      row(add, 'candle', 462, [80, 520], 40, 11, { count: 2 });
      add('sign', 300, 352, 60, 10, 11, { label: 'QUIET' });
      add('teapot', 300, 420, 54, 8, 11);
      row(add, 'jar', 300, [150, 450], 42, 4, (i) => ({ count: 2, label: ['INK', 'GLUE'][i] }));
      add('key', 210, 330, 56, 2, 10);
      add('hat', 395, 330, 54, 7, 2, { count: 2 });
      add('plant', 520, 452, 54, 3, 0, { count: 2 });
      add('gear', 120, 462, 50, 10, 2, { label: '2' });
    }),
  },
  {
    id: 'greenhouse', name: 'Greenhouse', sub: 'Night 11 · the plants grew wrong',
    theme: 'greenhouse', diffs: 10, seconds: 118,
    pal: { sky: ['#cdeac0', '#eef7e0'], far: '#8fbf7f', ground: '#6a9a58', ground2: '#547c45', ink: '#24381f' },
    objects: build((add) => {
      add('tree', 300, 235, 130, 3, 0, { hero: true });
      row(add, 'plant', 150, [75, 165, 435, 525], 64, 3, (i) => ({ count: 2 + (i % 3) }));
      row(add, 'pot', 300, [70, 160, 440, 530], 62, 0, (i) => ({ count: 1 + (i % 3) }));
      row(add, 'mushroom', 420, [80, 185, 415, 520], 56, 0, (i) => ({ count: 2 + (i % 2) }));
      row(add, 'plant', 462, [140, 300, 460], 58, 4, { count: 3 });
      add('cat', 240, 478, 50, 11, 3);
      add('sign', 300, 92, 62, 3, 11, { label: 'FERNS' });
      row(add, 'bird', 92, [100, 500], 44, 5, { count: 2 });
      add('umbrella', 185, 215, 62, 2, 8);
      add('lantern', 420, 205, 46, 1, 8);
      row(add, 'jar', 362, [235, 365], 44, 4, (i) => ({ count: 2, label: ['SEED', 'MOSS'][i] }));
      add('pumpkin', 300, 392, 58, 1, 3, { count: 2 });
      add('teapot', 115, 362, 52, 4, 11);
      add('hat', 490, 362, 54, 2, 3, { count: 2 });
      add('key', 300, 150, 52, 2, 10);
    }),
  },
  {
    id: 'icerink', name: 'Winter Ice Rink', sub: 'Night 12 · skate marks in the frost',
    theme: 'icerink', diffs: 10, seconds: 118,
    pal: { sky: ['#cfe6f7', '#f7d9e8'], far: '#8fb0d4', ground: '#e2f1fa', ground2: '#bcd9ee', ink: '#22364a' },
    objects: build((add) => {
      row(add, 'flag', 84, [80, 180, 280, 380, 480], 46, 6, (i) => ({ label: 'SKATE'[i] }));
      add('tree', 300, 212, 124, 4, 8, { hero: true });
      add('tree', 72, 218, 96, 3, 2);
      add('tree', 528, 218, 96, 3, 0);
      row(add, 'lamp', 152, [182, 418], 48, 10);
      row(add, 'bird', 126, [238, 362], 42, 9, { count: 2 });
      add('snowman', 122, 338, 92, 8, 0, { count: 3, hero: true });
      add('snowman', 478, 330, 78, 6, 8, { count: 2, hero: true });
      add('key', 152, 252, 52, 2, 10);
      add('lantern', 448, 252, 46, 1, 8);
      row(add, 'hat', 356, [218, 382], 54, 0, { count: 2 });
      add('sign', 300, 398, 66, 6, 11, { label: 'SKATE' });
      row(add, 'jar', 404, [158, 442], 46, 1, (i) => ({ count: 2, label: ['COCOA', 'TEA'][i] }));
      row(add, 'crate', 466, [82, 518], 60, 10, (i) => ({ label: ['SKATES', 'COCOA'][i], count: 2 }));
      add('cat', 205, 476, 50, 11, 6);
      add('teapot', 300, 470, 56, 8, 11);
      row(add, 'candle', 478, [258, 352], 40, 11, { count: 2 });
      add('plant', 452, 476, 50, 3, 8, { count: 2 });
      add('umbrella', 205, 300, 58, 8, 2);
      add('campfire', 398, 300, 54, 0, 1, { count: 2 });
    }),
  },
  {
    id: 'clockshop', name: 'Clockmaker Shop', sub: 'Night 13 · every clock disagrees',
    theme: 'clockshop', diffs: 11, seconds: 122,
    pal: { sky: ['#e6ddf2', '#cfc0e8'], far: '#a58fc4', ground: '#6e5a8e', ground2: '#584870', ink: '#2a2140' },
    objects: build((add) => {
      add('clock', 300, 150, 120, 11, 7, { label: '12', hero: true });
      row(add, 'clock', 110, [85, 185, 415, 515], 68, 2, (i) => ({ label: ['3', '6', '9', '4'][i] }));
      row(add, 'gear', 268, [80, 180, 420, 520], 64, 10, (i) => ({ label: ['2', '5', '8', '11'][i] }));
      row(add, 'jar', 378, [75, 175, 425, 525], 48, 7, (i) => ({ count: 2, label: ['OIL', 'PIN', 'SPRING', 'GLASS'][i] }));
      add('cat', 300, 462, 56, 11, 7);
      row(add, 'candle', 462, [90, 510], 42, 11, { count: 3 });
      add('key', 215, 330, 64, 2, 10);
      add('sign', 385, 330, 60, 7, 11, { label: 'TICK' });
      row(add, 'books', 452, [180, 420], 72, 6, { count: 3 });
      add('lamp', 300, 300, 52, 2, 7);
      add('hat', 130, 300, 54, 6, 2, { count: 2 });
      add('teapot', 475, 300, 52, 8, 11);
      row(add, 'bottle', 420, [245, 355], 34, 5, { count: 2, label: 'OIL' });
      add('wheel', 300, 400, 56, 10, 2, { label: '7' });
    }),
  },
  {
    id: 'festival', name: 'Festival Street', sub: 'Night 14 · bunting and balloons',
    theme: 'festival', diffs: 12, seconds: 126,
    pal: { sky: ['#ffe3b3', '#ffc4d6'], far: '#e88ca0', ground: '#7a6aa8', ground2: '#63558c', ink: '#33284d' },
    objects: build((add) => {
      row(add, 'flag', 84, [60, 140, 220, 300, 380, 460, 540], 46, 0, (i) => ({ label: 'FESTIVAL'[i] }));
      row(add, 'balloon', 185, [75, 175, 425, 525], 56, 8, (i) => ({ count: 2 + (i % 2) }));
      add('stall', 150, 330, 150, 8, 2, { label: 'CANDY', hero: true });
      add('stall', 450, 330, 150, 4, 2, { label: 'GAMES', hero: true });
      add('sign', 300, 250, 70, 0, 11, { label: 'FAIR', hero: true });
      row(add, 'lantern', 150, [255, 345], 42, 1);
      row(add, 'crate', 462, [80, 220, 380, 520], 58, 10, (i) => ({ label: ['POP', 'TOYS', 'CUPS', 'RIBBON'][i], count: 2 }));
      add('cat', 300, 478, 52, 11, 8);
      add('umbrella', 300, 368, 70, 2, 8);
      row(add, 'jar', 420, [160, 440], 46, 1, (i) => ({ count: 3, label: ['SWEETS', 'BEADS'][i] }));
      add('hat', 235, 425, 54, 2, 0, { count: 3 });
      add('cake', 368, 425, 62, 9, 11, { count: 2 });
      row(add, 'bird', 120, [115, 485], 42, 6, { count: 2 });
      add('key', 300, 150, 54, 2, 10);
      add('pumpkin', 45, 478, 46, 1, 3, { count: 2 });
      add('teapot', 555, 478, 48, 5, 11);
    }),
  },
  {
    id: 'tidepools', name: 'Tide Pools at Dusk', sub: 'Night 15 · the forger signs the shore',
    theme: 'tidepools', diffs: 12, seconds: 120,
    pal: { sky: ['#f7b267', '#c86b98'], far: '#8e5a7d', ground: '#4a7d8c', ground2: '#3a6575', ink: '#26303d' },
    objects: build((add) => {
      add('lighthouse', 530, 180, 66, 10, 0, { hero: true });
      add('boat', 130, 250, 120, 6, 2, { label: 'DUSK', hero: true });
      row(add, 'starfish', 420, [75, 190, 310, 430, 530], 58, 1, (i) => ({ count: 1 + (i % 3) }));
      row(add, 'shell', 478, [110, 250, 390, 510], 52, 9, (i) => ({ count: 2 + (i % 2) }));
      row(add, 'crab', 352, [90, 300, 500], 66, 0, (i) => ({ flip: i === 1 }));
      row(add, 'fish', 300, [215, 390], 58, 5, (i) => ({ count: 3, flip: i === 1 }));
      row(add, 'bird', 84, [90, 200, 330, 440], 44, 11, (i) => ({ count: 2, flip: i % 2 === 0 }));
      add('anchor', 300, 165, 58, 6, 2);
      add('sign', 440, 262, 52, 3, 11, { label: '12' });
      add('cat', 185, 478, 50, 11, 1);
      row(add, 'crate', 452, [45, 555], 50, 10, (i) => ({ label: ['BAIT', 'ROPE'][i], count: 2 }));
      add('lantern', 355, 205, 46, 1, 8);
      add('hat', 255, 262, 54, 2, 6, { count: 2 });
      add('key', 160, 150, 54, 2, 10);
      add('umbrella', 470, 150, 60, 8, 2);
      add('wheel', 70, 352, 50, 10, 2, { label: '6' });
    }),
  },
  {
    id: 'studio', name: "The Forger's Studio", sub: 'Night 16 · the forger signs the last canvas',
    theme: 'studio', diffs: 14, seconds: 135,
    pal: { sky: ['#efe6da', '#ddc9ae'], far: '#b39b7d', ground: '#6b4f3a', ground2: '#553d2c', ink: '#2e2118' },
    objects: build((add) => {
      add('sign', 300, 80, 100, 7, 11, { label: 'ATELIER', hero: true });
      add('easel', 300, 258, 152, 6, 3, { label: 'No.16', hero: true });
      add('easel', 104, 268, 106, 0, 4, { label: 'HARBOUR', hero: true });
      add('easel', 496, 268, 106, 8, 5, { label: 'TIDE', flip: true, hero: true });
      row(add, 'clock', 104, [88, 512], 62, 11, (i) => ({ label: ['12', '1'][i] }));
      row(add, 'flag', 104, [228, 372], 44, 0, (i) => ({ label: ['F', 'S'][i] }));
      add('lamp', 300, 152, 48, 2, 7);
      row(add, 'books', 156, [182, 418], 70, 6, { count: 4 });
      row(add, 'gear', 186, [88, 512], 54, 10, (i) => ({ label: ['9', '6'][i] }));
      add('guitar', 188, 336, 72, 10, 1, { flip: true });
      add('kite', 414, 336, 64, 7, 2, { label: 'STUDY' });
      row(add, 'candle', 366, [58, 542], 42, 11, { count: 3 });
      row(add, 'bottle', 368, [252, 348], 36, 5, { count: 2, label: 'TURP' });
      add('key', 300, 410, 58, 2, 10);
      row(add, 'hat', 412, [228, 372], 54, 2, { count: 2 });
      add('teapot', 148, 412, 52, 4, 11);
      add('plant', 452, 412, 52, 3, 0, { count: 2 });
      row(add, 'jar', 446, [62, 150, 450, 538], 46, 0, (i) => ({ count: 2, label: ['RED', 'BLUE', 'GOLD', 'INK'][i] }));
      row(add, 'crate', 484, [112, 300, 488], 56, 10, (i) => ({ label: ['CANVAS', 'FRAMES', 'BRUSHES'][i], count: 2 }));
      add('cat', 206, 466, 46, 11, 7);
      add('globe', 398, 464, 50, 5, 3);
    }),
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs, 0);
export const TOTAL_OBJECTS = SCENES.reduce((sum, s) => sum + s.objects.length, 0);
