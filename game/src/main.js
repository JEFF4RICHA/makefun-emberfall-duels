// Emberfall Duels — input, game loop and staged screenshot scenes.
// Click a card (or keys 1-8) to play it; Space / END TURN passes to
// the Warden. ?shot=title|cover|win|loss stages a deterministic scene.

import { CARD_BY_ID } from './config.js';
import { newDuel, playCard, endTurn, log, burst } from './engine.js';
import { render, handCardRect, END_TURN, START_BTN, AGAIN_BTN } from './render.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

let st = newDuel();
const ui = { t: 0, hover: -1, frozen: false };
let last = performance.now();

function startDuel(seed) {
  st = newDuel(seed ?? (Date.now() % 100000000));
  st.screen = 'battle';
  st.banner = { title: 'ROUND 1', sub: st.wardenIntent.label, t: 0, small: true };
  sfx('start');
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', ev => {
  const { x, y } = canvasPos(ev);
  ui.hover = -1;
  if (st.screen === 'battle') {
    st.player.hand.forEach((_, i) => {
      if (inRect(x, y, handCardRect(i, st.player.hand.length, -1))) ui.hover = i;
    });
  }
  canvas.style.cursor = ui.hover >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('click', ev => {
  const { x, y } = canvasPos(ev);
  if (st.screen === 'title' && inRect(x, y, START_BTN)) return startDuel();
  if ((st.screen === 'win' || st.screen === 'loss') && inRect(x, y, AGAIN_BTN)) return startDuel();
  if (st.screen !== 'battle') return;
  if (inRect(x, y, END_TURN)) { endTurn(st, sfx); return; }
  // Topmost card wins: scan from the right of the fan.
  for (let i = st.player.hand.length - 1; i >= 0; i--) {
    if (inRect(x, y, handCardRect(i, st.player.hand.length, ui.hover))) {
      const before = st.banner;
      if (playCard(st, i, sfx) && st.banner !== before && st.banner && !st.banner.small) sfx('reaction');
      if (st.screen === 'win') sfx('win');
      if (st.screen === 'loss') sfx('loss');
      return;
    }
  }
});

window.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (st.screen === 'title' && (k === 'enter' || k === ' ')) return startDuel();
  if ((st.screen === 'win' || st.screen === 'loss') && (k === 'r' || k === 'enter')) return startDuel();
  if (st.screen !== 'battle') return;
  if (k === ' ' || k === 'enter') { ev.preventDefault(); endTurn(st, sfx); return; }
  const idx = parseInt(k, 10) - 1;
  if (idx >= 0 && idx < st.player.hand.length) {
    if (playCard(st, idx, sfx)) sfx('reaction');
    if (st.screen === 'win') sfx('win');
    if (st.screen === 'loss') sfx('loss');
  }
});

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!ui.frozen) {
  ui.t += dt;
  if (st.banner) st.banner.t += dt;
  if (st.lastPlayed) st.lastPlayed.t += dt;
  st.shake = Math.max(0, st.shake - dt * 26);
  for (const p of st.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  st.particles = st.particles.filter(p => p.t < p.life);
  for (const f of st.floats) f.t += dt;
  st.floats = st.floats.filter(f => f.t < 1.5);
  }
  render(ctx, st, ui);
  requestAnimationFrame(step);
}

// ---- Deterministic staged scenes for the submission screenshots ----
// Each stages a real duel state through the same rules the player uses.
function stage(name) {
  if (name === 'title') {
    st = newDuel(20261218);
    st.screen = 'title';
    ui.t = 2.4;
    return;
  }
  st = newDuel(20261218);
  st.screen = 'battle';
  // Round 4, both duelists bloodied, shields up, a chain running.
  st.round = 4;
  st.energyMax = 4;
  st.energy = 2;
  st.player.hp = 23;
  st.player.shield = 9;
  st.warden.hp = 19;
  st.warden.shield = 5;
  st.score = 1240;
  st.damageDealt = 24;
  st.cardsPlayed = 11;
  st.bestChain = 3;
  st.player.hand = ['flare', 'surf', 'cyclone', 'bulwark', 'magma'];
  st.warden.hand = ['undertow', 'briar', 'cinder', 'tailwind', 'quake'];
  st.chainSuit = 'tide';
  st.chain = 1;
  st.wardenIntent = { kind: 'heavy', label: 'Intent: HEAVY STRIKE ~13', icon: '⚔' };
  st.log = [];
  log(st, 'Surf Wall: +7 shield.');
  log(st, 'Moonpool: drew 2 cards.');
  log(st, 'CHAIN ×2 — TIDE streak: +2 power');
  log(st, 'Undertow: 6 damage. Healed 4.');
  log(st, 'Warden: Briar Aegis, reflect 4.');
  log(st, 'Your move — switch suit for a reaction!');
  st.lastPlayed = { card: CARD_BY_ID.undertow, by: 'player', t: 0.6 };
  st.banner = { title: 'STEAM BURST', sub: 'tide → ember: steam scalds for 4', t: 0.55 };
  st.floats = [
    { x: 770, y: 112, text: '-6  (5 blocked)', color: '#ffb35c', t: 0.25 },
    { x: 160, y: 412, text: '+9 SHIELD', color: '#7ee0ff', t: 0.4 },
  ];
  burst(st, 900, 185, '#ff9a3c', 24);
  burst(st, 640, 300, '#ffd76b', 18);
  for (const p of st.particles) p.t = 0.18;
  ui.t = 3.1;
  ui.hover = 0;

  if (name === 'win') {
    st.warden.hp = 0;
    st.player.hp = 17;
    st.round = 6;
    st.score = 2680;
    st.damageDealt = 43;
    st.cardsPlayed = 19;
    st.screen = 'win';
    st.result = 'A';
    st.banner = null;
    st.lastPlayed = { card: CARD_BY_ID.magma, by: 'player', t: 0.8 };
    st.floats = [{ x: 900, y: 150, text: '-14', color: '#ffb35c', t: 0.3 }];
    log(st, 'Magma Verdict: 14 damage.');
    log(st, 'The Tide Warden bows. The lanterns flare gold!');
  }
  if (name === 'loss') {
    st.player.hp = 0;
    st.warden.hp = 7;
    st.round = 8;
    st.score = 1410;
    st.damageDealt = 36;
    st.cardsPlayed = 24;
    st.screen = 'loss';
    st.result = 'C';
    st.banner = null;
    st.lastPlayed = { card: CARD_BY_ID.tsunami, by: 'warden', t: 0.8 };
    st.floats = [{ x: 360, y: 455, text: '-10', color: '#ff6b6b', t: 0.3 }];
    log(st, 'Ninth Tsunami: 10 damage.');
    log(st, 'Your lantern gutters out under the tide…');
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) { stage(shot); ui.frozen = true; }
render(ctx, st, ui);
requestAnimationFrame(step);
