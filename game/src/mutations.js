// SECOND LOOK — the forger's 36 tricks. Each trick clones one scene object and
// changes exactly one readable property of it, so every difference is a real
// mutation of a drawn object, never a smudge. chooseDifferences() picks which
// objects carry a trick in a run, spaced apart, harder tricks in later scenes.

import { PALETTE, kindHas, normalizeObject } from './data-objects.js';

// Deterministic RNG (mulberry32): same seed, same forgery, every time.
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex, amt) { // amt -1..1, darken/lighten a #rrggbb colour
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

const otherColour = (c, r) => {
  const pool = PALETTE.filter((p) => p !== c);
  return pool[Math.floor(r() * pool.length)];
};
const WORDS = ['FISH', 'TEA', 'PIER 9', 'OPEN', 'SALT', 'CAKE', 'TIDE', 'No 4', 'RUM', 'MAPS', 'EGGS', 'WIND'];

// subtlety: 1 = loud (early scenes), 2 = medium, 3 = quiet (late scenes).
// needs: a tag from data-objects.js the object kind must carry, or null.
export const TRICKS = [
  { id: 'recolour',     name: 'recoloured',        subtlety: 1, needs: null,     apply: (o, r) => { o.c = otherColour(o.c, r); } },
  { id: 'vanish',       name: 'vanished',          subtlety: 1, needs: null,     apply: (o) => { o.hidden = true; } },
  { id: 'twin',         name: 'a twin appeared',   subtlety: 1, needs: null,     apply: (o) => { o.twin = true; } },
  { id: 'grow',         name: 'grew',              subtlety: 1, needs: null,     apply: (o) => { o.s = Math.round(o.s * 1.38); } },
  { id: 'slide-left',   name: 'slid left',         subtlety: 2, needs: null,     apply: (o) => { o.x -= 36; } },
  { id: 'slide-right',  name: 'slid right',        subtlety: 2, needs: null,     apply: (o) => { o.x += 36; } },
  { id: 'lift',         name: 'lifted',            subtlety: 2, needs: null,     apply: (o) => { o.y -= 32; } },
  { id: 'sink',         name: 'sank',              subtlety: 2, needs: null,     apply: (o) => { o.y += 32; } },
  { id: 'shrink',       name: 'shrank',            subtlety: 2, needs: null,     apply: (o) => { o.s = Math.round(o.s * 0.66); } },
  { id: 'mirror',       name: 'mirrored',          subtlety: 2, needs: 'flip',   apply: (o) => { o.flip = !o.flip; } },
  { id: 'tilt-cw',      name: 'tilted',            subtlety: 2, needs: null,     apply: (o) => { o.rot += 0.32; } },
  { id: 'tilt-ccw',     name: 'tilted',            subtlety: 2, needs: null,     apply: (o) => { o.rot -= 0.32; } },
  { id: 'upside-down',  name: 'turned upside down', subtlety: 1, needs: null,    apply: (o) => { o.rot += Math.PI; } },
  { id: 'count-up',     name: 'one more of them',  subtlety: 2, needs: 'count',  apply: (o) => { o.count += 1; } },
  { id: 'count-down',   name: 'one fewer of them', subtlety: 2, needs: 'count',  apply: (o) => { o.count = Math.max(1, o.count - 1); } },
  { id: 'relabel',      name: 'relabelled',        subtlety: 2, needs: 'label',  apply: (o, r) => { o.label = WORDS.filter((w) => w !== o.label)[Math.floor(r() * 11)]; } },
  { id: 'renumber',     name: 'renumbered',        subtlety: 3, needs: 'number', apply: (o) => { o.label = String((parseInt(o.label, 10) || 3) + 3); } },
  { id: 'stripes',      name: 'gained stripes',    subtlety: 2, needs: null,     apply: (o) => { o.pattern = 'stripes'; } },
  { id: 'spots',        name: 'gained spots',      subtlety: 2, needs: null,     apply: (o) => { o.pattern = 'spots'; } },
  { id: 'checks',       name: 'gained checks',     subtlety: 2, needs: null,     apply: (o) => { o.pattern = 'checks'; } },
  { id: 'accent',       name: 'accent recoloured', subtlety: 3, needs: null,     apply: (o, r) => { o.c2 = otherColour(o.c2, r); } },
  { id: 'swap',         name: 'colours swapped',   subtlety: 3, needs: null,     apply: (o) => { [o.c, o.c2] = [o.c2, o.c]; } },
  { id: 'darken',       name: 'darkened',          subtlety: 3, needs: null,     apply: (o) => { o.c = shade(o.c, -0.42); } },
  { id: 'pale',         name: 'faded pale',        subtlety: 3, needs: null,     apply: (o) => { o.c = shade(o.c, 0.58); o.alpha = 0.82; } },
  { id: 'shadow-flip',  name: 'shadow flipped',    subtlety: 3, needs: null,     apply: (o) => { o.shadow = -1; } },
  { id: 'shadow-gone',  name: 'shadow vanished',   subtlety: 3, needs: null,     apply: (o) => { o.shadow = 0; } },
  { id: 'star-badge',   name: 'gained a star',     subtlety: 2, needs: null,     apply: (o) => { o.badge = 'star'; } },
  { id: 'heart-badge',  name: 'gained a heart',    subtlety: 2, needs: null,     apply: (o) => { o.badge = 'heart'; } },
  { id: 'ring-badge',   name: 'gained a ring',     subtlety: 2, needs: null,     apply: (o) => { o.badge = 'ring'; } },
  { id: 'cross-badge',  name: 'gained a cross',    subtlety: 2, needs: null,     apply: (o) => { o.badge = 'cross'; } },
  { id: 'thick-line',   name: 'outline thickened', subtlety: 3, needs: null,     apply: (o) => { o.line = 6.5; } },
  { id: 'dashed-frame', name: 'gained a dashed frame', subtlety: 2, needs: null, apply: (o) => { o.frame = 'dashed'; } },
  { id: 'solid-frame',  name: 'gained a frame',    subtlety: 2, needs: null,     apply: (o) => { o.frame = 'solid'; } },
  { id: 'glow',         name: 'started glowing',   subtlety: 2, needs: null,     apply: (o) => { o.glow = true; } },
  { id: 'variant',      name: 'detail redrawn',    subtlety: 3, needs: null,     apply: (o) => { o.variant = 1; } },
  { id: 'underline',    name: 'gained an underline', subtlety: 3, needs: null,   apply: (o) => { o.underline = true; } },
];

export function trickById(id) { return TRICKS.find((t) => t.id === id); }

// Can this trick fairly land on this object inside the 600x520 panel?
export function trickFits(trick, obj) {
  if (trick.needs && !kindHas(obj.kind, trick.needs)) return false;
  if (trick.id === 'vanish' && obj.hero) return false;          // heroes never vanish
  if (trick.id === 'count-down' && (obj.count ?? 1) < 2) return false;
  if (trick.id === 'renumber' && !/^\d+$/.test(obj.label ?? '')) return false;
  if (trick.id === 'relabel' && !obj.label) return false;
  if (trick.id === 'slide-left' && obj.x < 90) return false;
  if (trick.id === 'slide-right' && obj.x > 510) return false;
  if (trick.id === 'lift' && obj.y < 80) return false;
  if (trick.id === 'sink' && obj.y > 440) return false;
  if (trick.id === 'twin' && obj.x > 500) return false;
  if (obj.c === obj.c2 && (trick.id === 'swap')) return false;
  return true;
}

// Pick `scene.diffs` differences for a run: distinct objects, spaced apart,
// trick subtlety matched to how deep into the campaign the scene sits.
export function chooseDifferences(scene, sceneIndex, seed, count = scene.diffs) {
  const r = rng(seed * 7919 + sceneIndex * 104729 + 13);
  const maxSubtle = sceneIndex < 3 ? 2 : 3;
  const minSubtle = sceneIndex >= 8 ? 2 : 1;
  const objects = scene.objects.map(normalizeObject);
  const shuffled = [...objects].sort(() => r() - 0.5);
  const tricks = TRICKS.filter((t) => t.subtlety >= minSubtle && t.subtlety <= maxSubtle)
    .sort(() => r() - 0.5);
  const diffs = [];
  const usedTricks = new Set();
  for (const minGap of [86, 64, 44, 0]) {
    for (const obj of shuffled) {
      if (diffs.length >= count) break;
      if (diffs.some((d) => d.objId === obj.id)) continue;
      if (diffs.some((d) => Math.hypot(d.x - obj.x, d.y - obj.y) < minGap)) continue;
      const trick = tricks.find((t) => !usedTricks.has(t.id) && trickFits(t, obj))
        ?? tricks.find((t) => trickFits(t, obj));
      if (!trick) continue;
      usedTricks.add(trick.id);
      diffs.push({ objId: obj.id, trickId: trick.id, x: obj.x, y: obj.y, r: Math.max(30, obj.s * 0.62) });
    }
    if (diffs.length >= count) break;
  }
  return diffs;
}

// The forged (right-hand) panel: same objects, each difference applied once.
export function applyDifferences(scene, diffs, seed) {
  const r = rng(seed * 31 + 7);
  const byId = new Map(diffs.map((d) => [d.objId, d]));
  return scene.objects.map((raw) => {
    const obj = normalizeObject({ ...raw });
    const diff = byId.get(obj.id);
    if (diff) trickById(diff.trickId).apply(obj, r);
    return obj;
  });
}

export function originalObjects(scene) {
  return scene.objects.map((o) => normalizeObject({ ...o }));
}

// The 36 tricks grouped into 6 families for the forger's dossier: witness
// clues name the families hiding in a scene, and the journal collects each
// trick as the player catches it. Every trick is in exactly one family.
export const TRICK_FAMILIES = [
  { id: 'colour', name: 'Colour', icon: '◐', clue: 'something changed colour',
    witness: 'The paint-seller swears a colour is wrong.',
    tricks: ['recolour', 'accent', 'swap', 'darken', 'pale'] },
  { id: 'vanish', name: 'Vanish & Twin', icon: '◌', clue: 'something vanished — or doubled',
    witness: 'The night watch counted twice, got two answers.',
    tricks: ['vanish', 'twin'] },
  { id: 'move', name: 'Move & Size', icon: '↔', clue: 'something moved, grew or turned',
    witness: 'The ferryman: it was not there at dusk.',
    tricks: ['slide-left', 'slide-right', 'lift', 'sink', 'grow', 'shrink',
      'mirror', 'tilt-cw', 'tilt-ccw', 'upside-down'] },
  { id: 'words', name: 'Count & Words', icon: '№', clue: 'a count, word or number changed',
    witness: "The clerk's copy reads differently now.",
    tricks: ['count-up', 'count-down', 'relabel', 'renumber'] },
  { id: 'pattern', name: 'Pattern & Badge', icon: '✦', clue: 'something gained a pattern or badge',
    witness: 'A child insists it grew spots overnight.',
    tricks: ['stripes', 'spots', 'checks', 'star-badge', 'heart-badge', 'ring-badge', 'cross-badge'] },
  { id: 'light', name: 'Light & Line', icon: '☀', clue: 'a shadow, outline or glow changed',
    witness: 'Shadows fall the wrong way, says the lamplighter.',
    tricks: ['shadow-flip', 'shadow-gone', 'thick-line', 'dashed-frame',
      'solid-frame', 'glow', 'variant', 'underline'] },
];

export function familyOf(trickId) {
  return TRICK_FAMILIES.find((f) => f.tricks.includes(trickId)) ?? null;
}

// Up to 3 witness clue cards for a run: the trick families actually hiding
// in this forgery, most common first. True by construction — derived from
// the chosen differences, never invented.
export function witnessClues(diffs) {
  const counts = new Map();
  for (const d of diffs) {
    const fam = familyOf(d.trickId);
    if (fam) counts.set(fam.id, (counts.get(fam.id) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({ ...TRICK_FAMILIES.find((f) => f.id === id), count }));
}
