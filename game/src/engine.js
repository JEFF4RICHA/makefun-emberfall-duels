// Emberfall Duels — duel state and rules. Pure logic, no drawing:
// the renderer reads this state, the input layer calls these moves.

import { CARD_BY_ID, DECK_RECIPE, REACTIONS, TUNING } from './config.js';

// Small seeded RNG so staged screenshots and tests are reproducible.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildDeck(rng) {
  const deck = [];
  for (const [id, n] of Object.entries(DECK_RECIPE)) {
    for (let i = 0; i < n; i++) deck.push(id);
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function fighter(name, hp) {
  return { name, hp, maxHp: hp, shield: 0, reflect: 0, hand: [], deck: [], discard: [] };
}

export function newDuel(seed = 20261218) {
  const rng = makeRng(seed);
  const st = {
    rng,
    screen: 'title',           // title | battle | win | loss
    round: 1,
    score: 0,
    damageDealt: 0,
    cardsPlayed: 0,
    bestChain: 0,
    player: fighter('You — Lantern Duelist', TUNING.playerHp),
    warden: fighter('The Tide Warden', TUNING.wardenHp),
    energy: TUNING.startEnergy,
    energyMax: TUNING.startEnergy,
    chainSuit: null,           // suit of the last card played this turn
    chain: 0,                  // same-suit streak this turn
    log: [],
    banner: null,              // {title, sub, t} reaction / turn banner
    lastPlayed: null,          // {card, by, t} big card in the middle
    floats: [],                // floating damage numbers {x,y,text,color,t}
    particles: [],
    shake: 0,
    wardenIntent: null,
    busy: false,               // warden is taking its turn
    result: null,
  };
  st.player.deck = buildDeck(rng);
  st.warden.deck = buildDeck(makeRng(seed ^ 0x9e3779b9));
  drawTo(st, st.player, TUNING.handSize);
  drawTo(st, st.warden, TUNING.handSize);
  planWarden(st);
  log(st, 'The Ninth Tide duel begins.');
  log(st, 'Chain one suit, or switch for a reaction.');
  return st;
}

export function log(st, line) {
  st.log.push(line);
  if (st.log.length > 7) st.log.shift();
}

export function drawTo(st, who, n) {
  while (who.hand.length < n) {
    if (!who.deck.length) {
      if (!who.discard.length) break;
      who.deck = who.discard.splice(0);
      // reshuffle with the duel rng
      for (let i = who.deck.length - 1; i > 0; i--) {
        const j = Math.floor(st.rng() * (i + 1));
        [who.deck[i], who.deck[j]] = [who.deck[j], who.deck[i]];
      }
      log(st, `${who === st.player ? 'Your' : "Warden's"} discard reshuffles.`);
    }
    who.hand.push(who.deck.pop());
  }
}

function drawCards(st, who, n) {
  const before = who.hand.length;
  drawTo(st, who, Math.min(8, who.hand.length + n));
  return who.hand.length - before;
}

// Apply damage through shield; returns life actually lost.
export function dealDamage(st, target, amount, sourceLabel) {
  let left = amount;
  const absorbed = Math.min(target.shield, left);
  target.shield -= absorbed;
  left -= absorbed;
  target.hp = Math.max(0, target.hp - left);
  if (target === st.warden) {
    st.damageDealt += amount;
    st.score += amount * 10 + (left > 0 ? 15 : 0);
  }
  const side = target === st.warden ? 1 : -1;
  st.floats.push({
    x: 640 + side * 250 + (st.rng() - 0.5) * 60,
    y: target === st.warden ? 168 : 470,
    text: absorbed && left ? `-${left}  (${absorbed} blocked)` : absorbed ? `BLOCKED ${absorbed}` : `-${left}`,
    color: target === st.warden ? '#ffb35c' : '#ff6b6b',
    t: 0,
  });
  burst(st, 640 + side * 250, target === st.warden ? 180 : 480,
        target === st.warden ? '#ff9a3c' : '#ff5c5c', 16);
  if (left >= 8) st.shake = Math.max(st.shake, 7);
  if (sourceLabel) log(st, sourceLabel);
  checkEnd(st);
  return left;
}

export function burst(st, x, y, color, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = st.rng() * Math.PI * 2;
    const v = 40 + st.rng() * 170;
    st.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.55 + st.rng() * 0.6, t: 0, color, r: 2 + st.rng() * 3.5,
    });
  }
}

function gainShield(st, who, amount) {
  who.shield = Math.min(30, who.shield + amount);
  if (who === st.player) st.score += amount * 4;
  st.floats.push({
    x: who === st.player ? 330 : 900, y: who === st.player ? 470 : 168,
    text: `+${amount} SHIELD`, color: '#7ee0ff', t: 0,
  });
}

function heal(st, who, amount) {
  const got = Math.min(who.maxHp - who.hp, amount);
  who.hp += got;
  st.floats.push({
    x: who === st.player ? 330 : 900, y: who === st.player ? 440 : 140,
    text: `+${got} LIFE`, color: '#8aff9a', t: 0,
  });
  return got;
}

// Resolve one card for `who` against `foe`. chainBonus multiplies the
// headline number when the same suit repeats; reactions fire on a switch.
function resolveCard(st, who, foe, card, chainBonus) {
  const amt = card.amt + chainBonus;
  const mine = who === st.player;
  switch (card.kind) {
    case 'hit':
      dealDamage(st, foe, amt, `${card.name}: ${amt} damage.`);
      if (card.bonus) { const d = drawCards(st, who, card.bonus); if (d) log(st, `Drew ${d} card.`); }
      break;
    case 'guard':
      gainShield(st, who, amt);
      log(st, `${card.name}: +${amt} shield.`);
      break;
    case 'spike':
      dealDamage(st, foe, amt, `${card.name}: ${amt} damage.`);
      gainShield(st, who, card.bonus || 0);
      break;
    case 'drain': {
      dealDamage(st, foe, amt, `${card.name}: ${amt} damage.`);
      const back = card.bonus ?? card.amt;
      heal(st, who, Math.min(back, amt));
      break;
    }
    case 'draw': {
      const d = drawCards(st, who, amt);
      log(st, `${card.name}: drew ${d} cards.`);
      if (card.bonus) gainShield(st, who, card.bonus);
      break;
    }
    case 'heal':
      log(st, `${card.name}: healed ${heal(st, who, amt)} life.`);
      break;
    case 'surge':
      if (mine) { st.energy = Math.min(9, st.energy + amt); log(st, `${card.name}: +${amt} energy.`); }
      else { who.shield += amt; log(st, `${card.name}: Warden braces.`); }
      break;
    case 'reflect':
      who.reflect = Math.max(who.reflect, amt);
      gainShield(st, who, card.bonus || 0);
      log(st, `${card.name}: reflect ${amt} this round.`);
      break;
  }
  // Thorns bite back on any damaging card.
  if (foe.reflect > 0 && ['hit', 'spike', 'drain'].includes(card.kind) && foe.hp > 0) {
    const thorns = foe.reflect;
    foe.reflect = 0;
    dealDamage(st, who, thorns, `Briar Aegis reflects ${thorns}!`);
  }
}

// Player plays hand[index]. Returns true when the play was legal.
export function playCard(st, index, sfx) {
  if (st.screen !== 'battle' || st.busy) return false;
  const id = st.player.hand[index];
  if (!id) return false;
  const card = CARD_BY_ID[id];
  if (card.cost > st.energy) {
    st.banner = { title: 'NOT ENOUGH ENERGY', sub: `${card.name} costs ${card.cost} — you have ${st.energy}`, t: 0, small: true };
    sfx?.('deny');
    return false;
  }
  st.energy -= card.cost;
  st.player.hand.splice(index, 1);
  st.player.discard.push(id);
  st.cardsPlayed++;

  let chainBonus = 0;
  if (st.chainSuit === card.suit) {
    st.chain++;
    chainBonus = st.chain * 2;
    st.bestChain = Math.max(st.bestChain, st.chain + 1);
    st.score += 40 * st.chain;
    st.banner = { title: `CHAIN ×${st.chain + 1}`, sub: `${card.suit.toUpperCase()} streak: +${chainBonus} power`, t: 0 };
  } else if (st.chainSuit) {
    const r = REACTIONS[`${st.chainSuit}>${card.suit}`];
    st.chain = 0;
    if (r) {
      st.score += 90;
      st.banner = { title: r.name, sub: r.note, t: 0 };
      // Reaction lands after the card itself (below), so shields count.
      st.pendingReaction = r;
    }
  } else {
    st.chain = 0;
  }
  st.chainSuit = card.suit;
  st.lastPlayed = { card, by: 'player', t: 0 };
  sfx?.(card.suit);
  resolveCard(st, st.player, st.warden, card, chainBonus);
  if (st.pendingReaction && st.warden.hp > 0) {
    const r = st.pendingReaction;
    st.pendingReaction = null;
    if (r.dmg) dealDamage(st, st.warden, r.dmg, `${r.name}: ${r.note}.`);
    if (r.shield) gainShield(st, st.player, r.shield);
    burst(st, 890, 190, '#ffd76b', 26);
  }
  return true;
}

// What the Warden means to do, shown to the player as its intent.
export function planWarden(st) {
  const w = st.warden;
  const affordable = w.hand.map(id => CARD_BY_ID[id]);
  const hits = affordable.filter(c => ['hit', 'spike', 'drain'].includes(c.kind));
  const hurt = w.hp <= w.maxHp * 0.4;
  if (hurt && affordable.some(c => c.kind === 'heal')) {
    st.wardenIntent = { kind: 'mend', label: 'Intent: MEND — it will heal', icon: '✚' };
  } else if (st.round % 3 === 0 && hits.length) {
    const big = Math.max(...hits.map(c => c.amt));
    st.wardenIntent = { kind: 'heavy', label: `Intent: HEAVY STRIKE ~${big + 3}`, icon: '⚔' };
  } else if (st.round % 3 === 2) {
    st.wardenIntent = { kind: 'guard', label: 'Intent: GUARD — shield & reflect', icon: '⛨' };
  } else {
    const dmg = hits.slice(0, 2).reduce((s, c) => s + c.amt, 0) || 5;
    st.wardenIntent = { kind: 'strike', label: `Intent: STRIKE ~${dmg}`, icon: '⚔' };
  }
}

// The Warden's whole turn, resolved at once; the renderer animates the
// log, floats and last-played card it leaves behind.
export function wardenTurn(st, sfx) {
  const w = st.warden;
  let energy = Math.min(TUNING.maxEnergy + 1, TUNING.startEnergy + 1 + Math.floor((st.round - 1) / 2));
  if (st.wardenIntent?.kind === 'heavy') energy += 1;
  w.reflect = 0;
  let guard = 0;
  while (guard++ < 6) {
    const options = w.hand
      .map((id, i) => ({ card: CARD_BY_ID[id], i }))
      .filter(o => o.card.cost <= energy);
    if (!options.length) break;
    options.sort((a, b) => wardenValue(st, b.card) - wardenValue(st, a.card));
    const pick = options[0];
    if (wardenValue(st, pick.card) <= 0) break;
    energy -= pick.card.cost;
    w.hand.splice(pick.i, 1);
    w.discard.push(pick.card.id);
    st.lastPlayed = { card: pick.card, by: 'warden', t: 0 };
    sfx?.(pick.card.suit);
    resolveCard(st, w, st.player, pick.card, 0);
    if (st.screen !== 'battle') return;
  }
  drawTo(st, w, TUNING.handSize);
}

function wardenValue(st, card) {
  const w = st.warden;
  switch (card.kind) {
    case 'hit': case 'spike': case 'drain': return card.amt * 2 - card.cost;
    case 'heal': return w.hp < w.maxHp - 4 ? card.amt * 1.6 : -1;
    case 'guard': case 'reflect': return st.wardenIntent?.kind === 'guard' ? 9 : 5;
    case 'draw': return 4;
    case 'surge': return 3;
    default: return 1;
  }
}

// End the player's turn: Warden acts, then a fresh round begins.
export function endTurn(st, sfx) {
  if (st.screen !== 'battle' || st.busy) return;
  st.busy = true;
  st.chainSuit = null;
  st.chain = 0;
  log(st, '— The Tide Warden moves —');
  wardenTurn(st, sfx);
  st.busy = false;
  if (st.screen !== 'battle') return;
  st.round++;
  st.energyMax = Math.min(TUNING.maxEnergy, TUNING.startEnergy + Math.floor((st.round - 1) / 2));
  st.energy = st.energyMax;
  st.player.shield = Math.floor(st.player.shield / 2);
  st.warden.shield = Math.floor(st.warden.shield / 2);
  st.player.reflect = 0;
  drawTo(st, st.player, TUNING.handSize);
  planWarden(st);
  st.banner = { title: `ROUND ${st.round}`, sub: `${st.energyMax} energy — ${st.wardenIntent.label}`, t: 0, small: true };
  sfx?.('turn');
}

export function checkEnd(st) {
  if (st.screen !== 'battle') return;
  if (st.warden.hp <= 0) {
    st.screen = 'win';
    st.score += 500 + st.player.hp * 25 + Math.max(0, 12 - st.round) * 60;
    st.result = grade(st, true);
    log(st, 'The Tide Warden bows. The lanterns flare gold!');
    for (let i = 0; i < 5; i++) burst(st, 300 + i * 170, 240, ['#ffd76b', '#ff9a3c', '#7ee0ff'][i % 3], 30);
  } else if (st.player.hp <= 0) {
    st.screen = 'loss';
    st.result = grade(st, false);
    log(st, 'Your lantern gutters out under the tide…');
  }
}

export function grade(st, won) {
  if (!won) return st.warden.hp <= 8 ? 'C' : st.warden.hp <= 18 ? 'D' : 'E';
  if (st.round <= 5 && st.player.hp >= 20) return 'S';
  if (st.round <= 7 && st.player.hp >= 12) return 'A';
  if (st.round <= 9) return 'B';
  return 'C';
}

// Headless self-test: an autopilot duels the Warden to a finish.
export function autopilotGame(seed = 7) {
  const st = newDuel(seed);
  st.screen = 'battle';
  let turns = 0;
  while (st.screen === 'battle' && turns++ < 40) {
    let played = true;
    while (played && st.screen === 'battle') {
      played = false;
      // Prefer continuing the chain, then the biggest affordable hit.
      const options = st.player.hand
        .map((id, i) => ({ card: CARD_BY_ID[id], i }))
        .filter(o => o.card.cost <= st.energy)
        .sort((a, b) => {
          const av = a.card.amt + (a.card.suit === st.chainSuit ? 6 : 0) - a.card.cost;
          const bv = b.card.amt + (b.card.suit === st.chainSuit ? 6 : 0) - b.card.cost;
          return bv - av;
        });
      if (options.length && playCard(st, options[0].i)) played = true;
    }
    if (st.screen === 'battle') endTurn(st);
  }
  return {
    screen: st.screen, rounds: st.round, score: st.score,
    playerHp: st.player.hp, wardenHp: st.warden.hp,
    cardsPlayed: st.cardsPlayed, bestChain: st.bestChain, grade: st.result,
  };
}
