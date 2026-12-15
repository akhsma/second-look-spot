// SECOND LOOK — the object catalogue: every drawable thing that can appear in a
// scene, its proportions, and which forgery tricks it can fairly carry.
// Drawing lives in render-objects.js; this file is pure data so tests can read it.
//
// An object instance in a scene is:
//   { id, kind, x, y, s, c, c2, label, count, flip, hero }
// x/y are the centre in panel coordinates (600x520), s is its width in pixels,
// c/c2 its two colours. Mutations (mutations.js) clone an instance and change
// extra fields: rot, pattern, shadow, badge, alpha, line, variant, glow, frame,
// hidden, twin, underline.

export const PALETTE = [
  '#e4572e', '#f2a03d', '#f6d743', '#7fb069', '#2a9d8f', '#277da1',
  '#4361ee', '#7b2cbf', '#ef476f', '#ff8fab', '#8d6e63', '#ece5d8',
];

// kind -> { ratio: height/width, tags: capabilities used by trick compatibility }
//   label: carries a readable word   number: carries a number
//   count: drawn as a countable group   flip: visibly asymmetric
export const KINDS = {
  boat:       { ratio: 0.78, tags: ['label', 'flip'] },
  lighthouse: { ratio: 1.55, tags: ['flip'] },
  house:      { ratio: 0.92, tags: ['label'] },
  stall:      { ratio: 0.95, tags: ['label'] },
  lantern:    { ratio: 1.15, tags: [] },
  tree:       { ratio: 1.25, tags: ['flip'] },
  lamp:       { ratio: 1.5, tags: [] },
  crate:      { ratio: 0.82, tags: ['label', 'count'] },
  barrel:     { ratio: 1.05, tags: ['count'] },
  sign:       { ratio: 1.1, tags: ['label', 'number'] },
  clock:      { ratio: 1.0, tags: ['number'] },
  books:      { ratio: 0.8, tags: ['count'] },
  jar:        { ratio: 1.05, tags: ['count', 'label'] },
  cake:       { ratio: 0.85, tags: ['count'] },
  train:      { ratio: 0.62, tags: ['label', 'number', 'flip'] },
  telescope:  { ratio: 0.95, tags: ['flip'] },
  plant:      { ratio: 1.05, tags: ['count'] },
  pot:        { ratio: 0.95, tags: ['count'] },
  gear:       { ratio: 1.0, tags: ['number'] },
  teapot:     { ratio: 0.8, tags: ['flip'] },
  fish:       { ratio: 0.55, tags: ['count', 'flip'] },
  bird:       { ratio: 0.85, tags: ['count', 'flip'] },
  cat:        { ratio: 0.9, tags: ['flip'] },
  chair:      { ratio: 1.1, tags: ['count', 'flip'] },
  umbrella:   { ratio: 0.95, tags: ['flip'] },
  flag:       { ratio: 1.2, tags: ['label', 'flip'] },
  balloon:    { ratio: 1.3, tags: ['count'] },
  bottle:     { ratio: 1.35, tags: ['count', 'label'] },
  bread:      { ratio: 0.62, tags: ['count'] },
  mushroom:   { ratio: 0.95, tags: ['count'] },
  shell:      { ratio: 0.8, tags: ['count'] },
  starfish:   { ratio: 1.0, tags: ['count'] },
  crab:       { ratio: 0.62, tags: ['flip'] },
  anchor:     { ratio: 1.15, tags: [] },
  wheel:      { ratio: 1.0, tags: ['number'] },
  key:        { ratio: 0.55, tags: ['flip'] },
  hat:        { ratio: 0.62, tags: ['count'] },
  globe:      { ratio: 1.1, tags: ['flip'] },
  candle:     { ratio: 1.2, tags: ['count'] },
  pumpkin:    { ratio: 0.85, tags: ['count'] },
  kite:       { ratio: 1.25, tags: ['flip', 'label'] },
  snowman:    { ratio: 1.3, tags: ['count'] },
  easel:      { ratio: 1.25, tags: ['label', 'flip'] },
  beehive:    { ratio: 1.05, tags: ['count'] },
  guitar:     { ratio: 1.35, tags: ['flip'] },
  windmill:   { ratio: 1.45, tags: ['flip', 'number'] },
  tent:       { ratio: 0.85, tags: ['label'] },
  campfire:   { ratio: 0.8, tags: ['count'] },
};

export const KIND_NAMES = Object.keys(KINDS);

export function kindHas(kind, tag) {
  return (KINDS[kind]?.tags ?? []).includes(tag);
}

// Fill in every optional field so renderers and mutations never guess.
export function normalizeObject(o) {
  return {
    rot: 0, pattern: null, shadow: 1, badge: null, alpha: 1, line: 2.5,
    variant: 0, glow: false, frame: null, hidden: false, twin: false,
    underline: false, flip: false, count: 1, label: null, hero: false,
    ...o,
  };
}
