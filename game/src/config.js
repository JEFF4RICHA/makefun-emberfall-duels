// Emberfall Duels — suits, card pool and tuning constants.
// Four suits, each with a job: Ember hits, Tide shields and draws,
// Stone armours and reflects, Gale chains cheap plays together.

export const W = 1280;
export const H = 720;

export const SUITS = {
  ember: { name: 'Ember', glyph: '◆', color: '#ff7a3c', deep: '#8f2d12', pale: '#ffd9b8' },
  tide:  { name: 'Tide',  glyph: '≈', color: '#35c4e8', deep: '#0d4d6e', pale: '#c9f2ff' },
  stone: { name: 'Stone', glyph: '⬟', color: '#e8b64c', deep: '#7a5510', pale: '#ffe9b0' },
  gale:  { name: 'Gale',  glyph: '≋', color: '#7ee08a', deep: '#1e6b34', pale: '#d8ffd8' },
};

// kind: hit (damage), guard (shield), draw, heal, drain, spike (damage+shield),
// surge (energy), reflect (thorns this round)
export const CARDS = [
  { id: 'cinder',   name: 'Cinder Jab',     suit: 'ember', cost: 0, kind: 'hit',    amt: 3,  text: 'Deal 3 damage.' },
  { id: 'flare',    name: 'Flare Arc',      suit: 'ember', cost: 1, kind: 'hit',    amt: 6,  text: 'Deal 6 damage.' },
  { id: 'magma',    name: 'Magma Verdict',  suit: 'ember', cost: 3, kind: 'hit',    amt: 14, text: 'Deal 14 damage.', rare: true },
  { id: 'kindle',   name: 'Kindle Heart',   suit: 'ember', cost: 1, kind: 'surge',  amt: 2,  text: 'Gain 2 energy.' },
  { id: 'surf',     name: 'Surf Wall',      suit: 'tide',  cost: 1, kind: 'guard',  amt: 7,  text: 'Gain 7 shield.' },
  { id: 'undertow', name: 'Undertow',       suit: 'tide',  cost: 1, kind: 'drain',  amt: 4,  text: 'Deal 4. Heal 4.' },
  { id: 'moonpool', name: 'Moonpool',       suit: 'tide',  cost: 2, kind: 'draw',   amt: 2,  text: 'Draw 2 cards.\nGain 4 shield.', bonus: 4 },
  { id: 'tsunami',  name: 'Ninth Tsunami',  suit: 'tide',  cost: 3, kind: 'spike',  amt: 10, text: 'Deal 10 damage.\nGain 8 shield.', bonus: 8, rare: true },
  { id: 'bulwark',  name: 'Lantern Bulwark',suit: 'stone', cost: 1, kind: 'guard',  amt: 9,  text: 'Gain 9 shield.' },
  { id: 'quake',    name: 'Quake Psalm',    suit: 'stone', cost: 2, kind: 'spike',  amt: 7,  text: 'Deal 7 damage.\nGain 7 shield.', bonus: 7 },
  { id: 'briar',    name: 'Briar Aegis',    suit: 'stone', cost: 1, kind: 'reflect',amt: 4,  text: 'Gain 5 shield.\nReflect 4 this round.', bonus: 5 },
  { id: 'mend',     name: 'Hearth Mend',    suit: 'stone', cost: 2, kind: 'heal',   amt: 8,  text: 'Heal 8 life.' },
  { id: 'zephyr',   name: 'Zephyr Cut',     suit: 'gale',  cost: 0, kind: 'hit',    amt: 2,  text: 'Deal 2 damage.\nDraw 1 card.', bonus: 1 },
  { id: 'cyclone',  name: 'Cyclone Waltz',  suit: 'gale',  cost: 2, kind: 'hit',    amt: 9,  text: 'Deal 9 damage.' },
  { id: 'tailwind', name: 'Tailwind',       suit: 'gale',  cost: 1, kind: 'draw',   amt: 2,  text: 'Draw 2 cards.' },
  { id: 'stormking',name: 'Stormking Decree',suit: 'gale', cost: 3, kind: 'drain',  amt: 11, text: 'Deal 11. Heal 5.', bonus: 5, rare: true },
];

// The 26-card duelling deck both sides draw from (counts per card id).
export const DECK_RECIPE = {
  cinder: 2, flare: 2, magma: 1, kindle: 1,
  surf: 2, undertow: 2, moonpool: 1, tsunami: 1,
  bulwark: 2, quake: 1, briar: 1, mend: 1,
  zephyr: 2, cyclone: 2, tailwind: 2, stormking: 1,
};

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// Elemental reactions when the suit changes between two plays in one turn.
export const REACTIONS = {
  'tide>ember':  { name: 'STEAM BURST',   dmg: 4, note: 'steam scalds for 4' },
  'ember>gale':  { name: 'WILDFIRE',      dmg: 3, note: 'wildfire burns for 3' },
  'gale>stone':  { name: 'DUST QUAKE',    dmg: 3, note: 'dust quake hits for 3' },
  'stone>tide':  { name: 'CLAY FLOOD',    dmg: 0, shield: 6, note: 'clay flood shields 6' },
  'ember>tide':  { name: 'OBSIDIAN VEIL', dmg: 0, shield: 5, note: 'obsidian veil shields 5' },
  'gale>ember':  { name: 'FIRESTORM',     dmg: 5, note: 'firestorm rages for 5' },
  'tide>gale':   { name: 'MAELSTROM',     dmg: 3, note: 'maelstrom drags for 3' },
  'stone>gale':  { name: 'SANDSTORM',     dmg: 4, note: 'sandstorm flays for 4' },
  'tide>stone':  { name: 'CORAL ARMOUR',  dmg: 0, shield: 7, note: 'coral armour shields 7' },
  'ember>stone': { name: 'LAVA SHELL',    dmg: 2, shield: 4, note: 'lava shell: 2 dmg, 4 shield' },
  'gale>tide':   { name: 'RAIN VEIL',     dmg: 0, shield: 5, note: 'rain veil shields 5' },
  'stone>ember': { name: 'MAGMA FIST',    dmg: 5, note: 'magma fist smashes for 5' },
};

export const TUNING = {
  playerHp: 34,
  wardenHp: 48,
  handSize: 5,
  startEnergy: 3,
  maxEnergy: 5,
};
