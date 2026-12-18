// Emberfall Duels — every screen the judge sees: title, the duel table
// with both hands, life totals and intent, and the win / loss verdicts.

import { CARD_BY_ID, SUITS, W, H } from './config.js';
import { paintHarbour, paintTable, paintPortrait, paintLantern, paintCardArt, rr } from './paint.js';

export const CARD_W = 148;
export const CARD_H = 206;

// Player hand geometry (also used for mouse hit-testing).
export function handCardRect(i, n, hover) {
  const gap = n > 5 ? 118 : 156;
  const total = gap * (n - 1);
  const x = 640 - total / 2 - CARD_W / 2 + i * gap;
  const lift = hover === i ? 26 : 0;
  const fan = (i - (n - 1) / 2) * 7;
  return { x, y: 492 - lift + Math.abs(fan) * 0.55, w: CARD_W, h: CARD_H, rot: fan * 0.011 };
}

export const END_TURN = { x: 1052, y: 560, w: 196, h: 64 };
export const START_BTN = { x: 490, y: 520, w: 300, h: 68 };
export const AGAIN_BTN = { x: 490, y: 556, w: 300, h: 62 };

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(8,16,38,0.82)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.75)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
}

// One face-up card, big readable cost, suit, art window and rules text.
export function paintCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  const scale = w / CARD_W;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.translate(-w / 2, -h / 2);
  // Shadow + body
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, 4, 7, w, h, 14 * scale); ctx.fill();
  const body = ctx.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, '#fdf6e0');
  body.addColorStop(0.55, '#f7e8c4');
  body.addColorStop(1, '#ecd9a8');
  ctx.fillStyle = body;
  rr(ctx, 0, 0, w, h, 14 * scale); ctx.fill();
  ctx.lineWidth = opts.glow ? 5 : 3;
  ctx.strokeStyle = opts.glow ? '#ffd76b' : s.deep;
  rr(ctx, 1.5, 1.5, w - 3, h - 3, 13 * scale); ctx.stroke();
  if (card.rare) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    rr(ctx, 7 * scale, 7 * scale, w - 14 * scale, h - 14 * scale, 10 * scale); ctx.stroke();
  }
  // Suit banner
  ctx.fillStyle = s.deep;
  rr(ctx, 8 * scale, 8 * scale, w - 16 * scale, 30 * scale, 8 * scale); ctx.fill();
  text(ctx, `${s.glyph} ${s.name.toUpperCase()}`, w / 2, 24 * scale, 15 * scale, s.pale);
  // Name
  const nameSize = card.name.length > 15 ? 16.5 : 19;
  text(ctx, card.name, w / 2, 56 * scale, nameSize * scale, '#2c1c08');
  // Art window
  paintCardArt(ctx, 12 * scale, 70 * scale, w - 24 * scale, 74 * scale,
               card.suit, opts.t || 0, card.id.length * 7 + card.cost);
  // Headline number
  ctx.font = `bold ${34 * scale}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5 * scale; ctx.strokeStyle = 'rgba(8,12,30,0.8)';
  ctx.strokeText(String(card.amt), w - 28 * scale, 128 * scale);
  ctx.fillStyle = '#ffd76b';
  ctx.fillText(String(card.amt), w - 28 * scale, 128 * scale);
  // Rules text
  ctx.font = `600 ${14.5 * scale}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#43300f';
  card.text.split('\n').forEach((line, i) => {
    ctx.fillText(line, w / 2 - 8 * scale, (162 + i * 19) * scale);
  });
  // Cost gem, top-left, overlapping the corner
  const cx = 16 * scale, cy = 16 * scale, cr = 21 * scale;
  const gem = ctx.createRadialGradient(cx - 6, cy - 6, 3, cx, cy, cr);
  gem.addColorStop(0, '#bfe9ff');
  gem.addColorStop(0.55, '#2e9fd8');
  gem.addColorStop(1, '#0d4d6e');
  ctx.fillStyle = gem;
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#eaf9ff'; ctx.stroke();
  text(ctx, String(card.cost), cx, cy + 1, 26 * scale, '#ffffff');
  if (opts.dim) {
    ctx.fillStyle = 'rgba(20,24,44,0.55)';
    rr(ctx, 0, 0, w, h, 14 * scale); ctx.fill();
  }
  if (opts.keyHint) {
    ctx.fillStyle = 'rgba(8,16,38,0.85)';
    rr(ctx, w / 2 - 15 * scale, h - 24 * scale, 30 * scale, 20 * scale, 6 * scale); ctx.fill();
    text(ctx, opts.keyHint, w / 2, h - 13 * scale, 14 * scale, '#ffd76b');
  }
  ctx.restore();
}

// Face-down card back with the tide-ring emblem.
export function paintCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, 3, 5, w, h, 12); ctx.fill();
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1d3a6e');
  g.addColorStop(1, '#0d2242');
  ctx.fillStyle = g;
  rr(ctx, 0, 0, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  rr(ctx, 5, 5, w - 10, h - 10, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(126,224,255,0.8)';
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.3, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, '≈', w / 2, h / 2 - 2, w * 0.42, '#7ee0ff');
  ctx.restore();
}

function lifeBar(ctx, x, y, w, who, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x, y, w, 26, 9); ctx.fill();
  const frac = Math.max(0, who.hp / who.maxHp);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, color);
  g.addColorStop(1, '#ffd76b');
  ctx.fillStyle = g;
  if (frac > 0) { rr(ctx, x + 2, y + 2, (w - 4) * frac, 22, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 26, 9); ctx.stroke();
  text(ctx, `♥ ${who.hp} / ${who.maxHp}`, x + w / 2, y + 14, 19, '#ffffff');
  if (who.shield > 0) {
    ctx.fillStyle = '#0d4d6e';
    rr(ctx, x + w - 92, y - 30, 92, 26, 9); ctx.fill();
    ctx.strokeStyle = '#7ee0ff'; ctx.lineWidth = 1.5;
    rr(ctx, x + w - 92, y - 30, 92, 26, 9); ctx.stroke();
    text(ctx, `⛨ ${who.shield}`, x + w - 46, y - 16, 18, '#c9f2ff');
  }
  if (who.reflect > 0) text(ctx, `🌵 reflect ${who.reflect}`, x + 52, y - 16, 16, '#a8f0ae');
}

function button(ctx, r, label, sub, t, hot) {
  const pulse = hot ? 1 + Math.sin(t * 4) * 0.02 : 1;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-r.w / 2, -r.h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, 3, 5, r.w, r.h, 16); ctx.fill();
  const g = ctx.createLinearGradient(0, 0, 0, r.h);
  g.addColorStop(0, hot ? '#ffb35c' : '#c9852e');
  g.addColorStop(1, hot ? '#e06a1e' : '#8f5510');
  ctx.fillStyle = g;
  rr(ctx, 0, 0, r.w, r.h, 16); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffe9b0';
  rr(ctx, 1.5, 1.5, r.w - 3, r.h - 3, 15); ctx.stroke();
  text(ctx, label, r.w / 2, sub ? r.h / 2 - 11 : r.h / 2 + 1, 27, '#fff7e0');
  if (sub) text(ctx, sub, r.w / 2, r.h / 2 + 17, 15, '#ffe9b0', 'center', '600');
  ctx.restore();
}

export function render(ctx, st, ui) {
  const t = ui.t;
  ctx.save();
  if (st.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
  }
  paintHarbour(ctx, t);
  if (st.screen === 'title') paintTitle(ctx, st, t);
  else paintBattle(ctx, st, ui);
  // Particles + floating numbers ride above everything
  for (const p of st.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of st.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.5);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(8,12,30,0.85)';
    const y = f.y - f.t * 52;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function paintTitle(ctx, st, t) {
  paintTable(ctx, t);
  // Fan of hero cards across the table
  const hero = ['magma', 'tsunami', 'stormking', 'quake', 'cyclone'];
  hero.forEach((id, i) => {
    const a = (i - 2) * 0.16;
    paintCard(ctx, CARD_BY_ID[id], 640 - 82 + (i - 2) * 118, 300 - Math.abs(i - 2) * -14, 164, 228,
              { rot: a, t });
  });
  paintPortrait(ctx, 238, 392, 74, 'player', t);
  paintPortrait(ctx, 1042, 392, 74, 'warden', t);
  text(ctx, 'YOU', 238, 486, 20, '#ffd9b8');
  text(ctx, 'THE TIDE WARDEN', 1042, 486, 20, '#c9f2ff');

  // Title block
  ctx.fillStyle = 'rgba(6,10,28,0.55)';
  rr(ctx, 290, 66, 700, 196, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.8)'; ctx.lineWidth = 2.5;
  rr(ctx, 290, 66, 700, 196, 22); ctx.stroke();
  text(ctx, 'EMBERFALL DUELS', 640, 128, 64, '#ffd76b');
  text(ctx, 'Lanterns of the Ninth Tide', 640, 176, 30, '#c9f2ff', 'center', '600');
  text(ctx, 'Chain one suit for power — switch suits to trigger reactions.', 640, 216, 20, '#f2e4c0', 'center', '600');
  text(ctx, 'Read the Warden’s intent. Spend energy. Empty its 48 life before yours runs out.', 640, 244, 19, '#f2e4c0', 'center', '600');
  for (let i = 0; i < 5; i++) paintLantern(ctx, 420 + i * 110, 92 + Math.sin(t * 1.6 + i) * 4, 15, '#ffb35c', t + i);

  button(ctx, START_BTN, '▶  BEGIN THE DUEL', 'click or press Enter', t, true);
  panel(ctx, 330, 612, 620, 76, 'rgba(8,16,38,0.78)');
  text(ctx, '◆ Ember hits   ≈ Tide shields & draws   ⬟ Stone armours   ≋ Gale chains', 640, 638, 19, '#f2e4c0');
  text(ctx, 'Keys 1–5 play a card · Space ends turn · M mutes', 640, 666, 17, '#9fb8dd', 'center', '600');
}

function paintBattle(ctx, st, ui) {
  const t = ui.t;
  paintTable(ctx, t);

  // Top HUD strip
  panel(ctx, 24, 16, 1232, 52);
  text(ctx, `ROUND ${st.round}`, 110, 43, 24, '#ffd76b');
  text(ctx, `SCORE ${st.score}`, 330, 43, 24, '#ffffff');
  text(ctx, `DECK ${st.player.deck.length} · DISCARD ${st.player.discard.length}`, 600, 43, 20, '#c9f2ff');
  const chainLabel = st.chainSuit
    ? `CHAIN ${SUITS[st.chainSuit].glyph} ${SUITS[st.chainSuit].name} ×${st.chain + 1}`
    : 'CHAIN — play a card';
  text(ctx, chainLabel, 920, 43, 21, st.chainSuit ? SUITS[st.chainSuit].color : '#9fb8dd');
  text(ctx, 'EMBERFALL', 1178, 43, 19, '#ffb35c');

  // Warden: portrait, life, intent, hand of backs
  paintPortrait(ctx, 215, 168, 62, 'warden', t);
  text(ctx, 'THE TIDE WARDEN', 215, 248, 20, '#c9f2ff');
  lifeBar(ctx, 300, 128, 330, st.warden, '#35c4e8');
  panel(ctx, 300, 166, 330, 44, 'rgba(80,20,20,0.85)');
  text(ctx, `${st.wardenIntent?.icon || ''} ${st.wardenIntent?.label || ''}`, 465, 189, 20, '#ffd9b8');
  text(ctx, `Warden hand ${st.warden.hand.length} · deck ${st.warden.deck.length}`, 420, 232, 16, '#9fb8dd', 'center', '600');
  st.warden.hand.forEach((_, i) => {
    const n = st.warden.hand.length;
    paintCardBack(ctx, 838 + i * 62, 96 + Math.abs(i - (n - 1) / 2) * 7, 86, 120, (i - (n - 1) / 2) * 0.09);
  });

  // Last played card, centre stage
  if (st.lastPlayed) {
    const lp = st.lastPlayed;
    const pop = Math.min(1, lp.t * 3.2);
    const w = 168 * (0.7 + 0.3 * pop), h = w * (CARD_H / CARD_W);
    paintCard(ctx, lp.card, 712 - w / 2, 252 - h / 2 + Math.sin(t * 2) * 3, w, h,
              { rot: lp.by === 'player' ? -0.05 : 0.06, t, glow: true });
    text(ctx, lp.by === 'player' ? 'YOU PLAYED' : 'WARDEN PLAYED', 768, 252 - h / 2 - 18, 17,
         lp.by === 'player' ? '#ffd9b8' : '#c9f2ff');
  } else {
    text(ctx, 'VS', 640, 300, 54, 'rgba(255,215,107,0.85)');
    text(ctx, 'Play a card from your hand below', 640, 348, 20, '#f2e4c0', 'center', '600');
  }

  // Duel log, right side
  panel(ctx, 962, 252, 294, 196);
  text(ctx, 'DUEL LOG', 1109, 276, 18, '#ffd76b');
  ctx.font = '600 16.5px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  st.log.slice(-6).forEach((line, i) => {
    ctx.fillStyle = i === Math.min(5, st.log.length - 1) ? '#ffffff' : '#b9cbe8';
    ctx.fillText(line.length > 34 ? line.slice(0, 33) + '…' : line, 980, 306 + i * 24);
  });

  // Reaction / chain banner
  if (st.banner && st.banner.t < 2.1) {
    const a = st.banner.t < 0.18 ? st.banner.t / 0.18 : st.banner.t > 1.7 ? (2.1 - st.banner.t) / 0.4 : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    const bw = st.banner.small ? 460 : 540, bh = st.banner.small ? 64 : 88;
    panel(ctx, 640 - bw / 2, 392, bw, bh, 'rgba(60,24,6,0.92)');
    text(ctx, st.banner.title, 640, 392 + bh / 2 - 16, st.banner.small ? 26 : 40, '#ffd76b');
    text(ctx, st.banner.sub, 640, 392 + bh / 2 + (st.banner.small ? 16 : 24), 18, '#ffe9b0', 'center', '600');
    ctx.globalAlpha = 1;
  }

  // Player: portrait, life, energy orbs
  paintPortrait(ctx, 150, 560, 58, 'player', t);
  text(ctx, 'YOU', 150, 634, 20, '#ffd9b8');
  lifeBar(ctx, 36, 440, 250, st.player, '#ff7a3c');
  text(ctx, 'ENERGY', 62, 492, 15, '#9fb8dd');
  for (let i = 0; i < Math.max(st.energyMax, st.energy); i++) {
    const x = 150 + i * 38, y = 492;
    const on = i < st.energy;
    const g = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 16);
    g.addColorStop(0, on ? '#bfe9ff' : '#33415e');
    g.addColorStop(1, on ? '#0d6ea8' : '#141f38');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = on ? '#eaf9ff' : '#44557a'; ctx.stroke();
  }
  text(ctx, `${st.energy} / ${st.energyMax}`, 150 + Math.max(st.energyMax, st.energy) * 38 + 6, 492, 20, '#c9f2ff', 'left');

  // Hand
  const n = st.player.hand.length;
  st.player.hand.forEach((id, i) => {
    const card = CARD_BY_ID[id];
    const r = handCardRect(i, n, ui.hover);
    paintCard(ctx, card, r.x, r.y, r.w, r.h, {
      rot: r.rot, t,
      dim: card.cost > st.energy && st.screen === 'battle',
      glow: ui.hover === i && card.cost <= st.energy,
      keyHint: String(i + 1),
    });
  });

  if (st.screen === 'battle') {
    button(ctx, END_TURN, 'END TURN ▸', 'Space — Warden moves', t, true);
  }

  if (st.screen === 'win' || st.screen === 'loss') paintVerdict(ctx, st, t);
}

function paintVerdict(ctx, st, t) {
  const won = st.screen === 'win';
  ctx.fillStyle = won ? 'rgba(40,26,4,0.55)' : 'rgba(6,10,30,0.66)';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) {
    paintLantern(ctx, 300 + i * 113, 120 + Math.sin(t * 1.7 + i * 1.3) * 6, 20,
                 won ? '#ffb35c' : '#5c7ea8', t + i);
  }
  panel(ctx, 290, 158, 700, 372, won ? 'rgba(52,32,6,0.94)' : 'rgba(8,16,38,0.94)');
  text(ctx, won ? '🏮 VICTORY 🏮' : 'THE TIDE PREVAILS', 640, 224, 56, won ? '#ffd76b' : '#7ec8e8');
  text(ctx, won ? 'The Tide Warden bows — every lantern on the harbour flares gold.'
                : 'Your lantern gutters out. The Warden keeps the Ninth Tide… this time.',
       640, 272, 20, '#f2e4c0', 'center', '600');
  // Grade medallion
  ctx.fillStyle = won ? '#d9a441' : '#44557a';
  ctx.beginPath(); ctx.arc(640, 348, 46, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffe9b0'; ctx.stroke();
  text(ctx, st.result || 'C', 640, 350, 56, '#241611');
  text(ctx, 'GRADE', 640, 412, 16, '#9fb8dd');
  const lines = [
    `Score ${st.score}   ·   Rounds ${st.round}   ·   Damage ${st.damageDealt}`,
    `Cards ${st.cardsPlayed}   ·   Best chain ×${Math.max(1, st.bestChain)}   ·   Life ${st.player.hp}/${st.player.maxHp} vs ${st.warden.hp}/${st.warden.maxHp}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 452 + i * 32, 21, '#ffffff'));
  button(ctx, AGAIN_BTN, '↻  DUEL AGAIN', 'click or press R', t, true);
}
