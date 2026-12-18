// Emberfall Duels — painted scenery: night harbour, lanterns, portraits
// and the little suit emblems that fill each card's art window.

import { SUITS, W, H } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(i) {
  let s = (i * 2654435761) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// The harbour behind the duel table: moon, pagoda roofs, lantern strings,
// masts, and tide water with lantern reflections along the bottom edge.
export function paintHarbour(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a1030');
  sky.addColorStop(0.45, '#14265c');
  sky.addColorStop(0.75, '#1d3a6e');
  sky.addColorStop(1, '#0d2b4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars
  const rnd = seeded(42);
  for (let i = 0; i < 150; i++) {
    const x = rnd() * W, y = rnd() * 380, r = rnd() * 1.6 + 0.4;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon with halo, upper right
  const moon = ctx.createRadialGradient(1120, 92, 10, 1120, 92, 150);
  moon.addColorStop(0, 'rgba(255,240,200,0.85)');
  moon.addColorStop(0.25, 'rgba(255,230,170,0.28)');
  moon.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(950, 0, 330, 280);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath(); ctx.arc(1120, 92, 42, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(220,200,150,0.5)';
  for (const [dx, dy, r] of [[-14, -8, 8], [12, 14, 6], [18, -16, 5], [-4, 20, 4]]) {
    ctx.beginPath(); ctx.arc(1120 + dx, 92 + dy, r, 0, 7); ctx.fill();
  }

  // Far mountains
  ctx.fillStyle = '#16295c';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  for (const [x, y] of [[120, 240], [260, 310], [400, 215], [560, 300], [720, 230], [900, 315], [1060, 245], [1280, 320]]) ctx.lineTo(x, y);
  ctx.lineTo(W, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();

  // Pagoda silhouette, left
  ctx.fillStyle = '#0b1738';
  const px = 96;
  ctx.fillRect(px - 26, 300, 52, 130);
  for (let i = 0; i < 4; i++) {
    const y = 300 - i * 44, wHalf = 58 - i * 11;
    ctx.beginPath();
    ctx.moveTo(px - wHalf, y);
    ctx.quadraticCurveTo(px, y - 26, px + wHalf, y);
    ctx.lineTo(px + wHalf - 12, y + 8);
    ctx.quadraticCurveTo(px, y - 8, px - wHalf + 12, y + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 20 + i * 3, y - 44, 40 - i * 6, 44);
  }
  ctx.fillRect(px - 2, 96, 4, 34);
  ctx.fillStyle = '#ffd76b';
  for (const [dx, dy] of [[-14, 330], [10, 356], [-8, 392], [14, 300], [0, 262], [-6, 222]]) {
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 2 + dx);
    ctx.fillRect(px + dx, dy, 7, 10);
  }
  ctx.globalAlpha = 1;

  // Masts and sails, right
  ctx.strokeStyle = '#0b1738';
  ctx.lineWidth = 5;
  for (const mx of [1150, 1225]) {
    ctx.beginPath(); ctx.moveTo(mx, 430); ctx.lineTo(mx, 210); ctx.stroke();
    ctx.fillStyle = 'rgba(20,38,84,0.9)';
    ctx.beginPath();
    ctx.moveTo(mx, 222); ctx.lineTo(mx + 52, 400); ctx.lineTo(mx, 400);
    ctx.closePath(); ctx.fill();
  }

  // Lantern strings swooping across the top
  for (const [y0, sag, n, hue] of [[38, 74, 11, '#ffb35c'], [86, 56, 9, '#ff8a5c']]) {
    ctx.strokeStyle = 'rgba(10,16,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0 - 8);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const x = -10 + u * (W + 20);
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      const sway = Math.sin(t * 1.4 + i * 1.7) * 3;
      paintLantern(ctx, x + sway, y + 16, 13, hue, t + i);
    }
  }

  // Tide water along the bottom with lantern reflections
  const water = ctx.createLinearGradient(0, 600, 0, H);
  water.addColorStop(0, 'rgba(13,60,96,0.0)');
  water.addColorStop(1, 'rgba(8,44,78,0.85)');
  ctx.fillStyle = water;
  ctx.fillRect(0, 600, W, 120);
  const wr = seeded(7);
  for (let i = 0; i < 90; i++) {
    const x = wr() * W, y = 618 + wr() * 92, len = 14 + wr() * 46;
    ctx.globalAlpha = 0.10 + 0.16 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
    ctx.fillStyle = i % 3 ? '#7ec8e8' : '#ffb35c';
    ctx.fillRect(x, y, len, 2.4);
  }
  ctx.globalAlpha = 1;
}

export function paintLantern(ctx, x, y, r, color, t = 0) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,14,8,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y - r - 9); ctx.lineTo(x, y - r); ctx.stroke();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.25);
  body.addColorStop(0, '#ffe9b0');
  body.addColorStop(0.55, color);
  body.addColorStop(1, '#c4501e');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,10,0.55)';
  ctx.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.4)) + 1, r, 0, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c2c10';
  ctx.fillRect(x - r * 0.42, y - r - 4, r * 0.84, 5);
  ctx.fillRect(x - r * 0.42, y + r - 1, r * 0.84, 5);
  ctx.strokeStyle = '#c4501e';
  ctx.beginPath(); ctx.moveTo(x, y + r + 4); ctx.lineTo(x + Math.sin(t * 2) * 2, y + r + 15); ctx.stroke();
}

// The green-felt duel table with a gold tide ring.
export function paintTable(ctx, t) {
  ctx.save();
  ctx.translate(640, 398);
  const felt = ctx.createRadialGradient(0, -40, 60, 0, 0, 560);
  felt.addColorStop(0, '#1e6b52');
  felt.addColorStop(0.65, '#14503c');
  felt.addColorStop(1, '#0b3527');
  ctx.fillStyle = felt;
  ctx.beginPath(); ctx.ellipse(0, 0, 565, 218, 0, 0, 7); ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#6e4517';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(0, 0, 548, 204, 0, 0, 7); ctx.stroke();
  // Tide ring + suit pips around the centre
  ctx.strokeStyle = 'rgba(255,215,107,0.5)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 14;
  ctx.beginPath(); ctx.ellipse(0, 0, 205, 86, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  const suits = Object.values(SUITS);
  suits.forEach((s, i) => {
    const a = (i / 4) * Math.PI * 2 + t * 0.12;
    const x = Math.cos(a) * 205, y = Math.sin(a) * 86;
    ctx.fillStyle = s.color;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s.glyph, x, y);
  });
  ctx.restore();
}

// Hooded Warden portrait in a medallion (top) / lantern duelist (bottom).
export function paintPortrait(ctx, x, y, r, kind, t) {
  ctx.save();
  const ring = ctx.createRadialGradient(x, y, r * 0.4, x, y, r);
  ring.addColorStop(0, kind === 'warden' ? '#274b7a' : '#7a3b1e');
  ring.addColorStop(1, kind === 'warden' ? '#0d2242' : '#3c1c0c');
  ctx.fillStyle = ring;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#d9a441';
  ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 3, 0, 7); ctx.clip();

  if (kind === 'warden') {
    // Deep hood, tide mask, glowing eyes
    ctx.fillStyle = '#123a63';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.85, y + r);
    ctx.quadraticCurveTo(x - r * 0.9, y - r * 0.75, x, y - r * 0.92);
    ctx.quadraticCurveTo(x + r * 0.9, y - r * 0.75, x + r * 0.85, y + r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a1e38';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.08, r * 0.46, r * 0.58, 0, 0, 7); ctx.fill();
    // Wave crest on the hood
    ctx.strokeStyle = '#35c4e8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.62, r * 0.3, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + r * 0.22, y - r * 0.7, r * 0.18, Math.PI * 1.1, Math.PI * 2.1);
    ctx.stroke();
    // Eyes
    const flicker = 0.8 + 0.2 * Math.sin(t * 3.1);
    ctx.fillStyle = `rgba(110,230,255,${flicker})`;
    for (const dx of [-0.2, 0.2]) {
      ctx.beginPath(); ctx.ellipse(x + dx * r, y - r * 0.18, r * 0.085, r * 0.045, 0, 0, 7); ctx.fill();
    }
    // Mask wave lines
    ctx.strokeStyle = 'rgba(53,196,232,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let px = -0.34; px <= 0.34; px += 0.06) {
        const yy = y + r * (0.14 + i * 0.16) + Math.sin(px * 18 + t * 2 + i) * 2.4;
        px === -0.34 ? ctx.moveTo(x + px * r, yy) : ctx.lineTo(x + px * r, yy);
      }
      ctx.stroke();
    }
    // Shoulder tide-pearls
    ctx.fillStyle = '#c9f2ff';
    for (const dx of [-0.62, -0.45, 0.45, 0.62]) {
      ctx.beginPath(); ctx.arc(x + dx * r, y + r * 0.72, 4, 0, 7); ctx.fill();
    }
  } else {
    // Duelist: warm cloak, topknot, lantern staff
    ctx.fillStyle = '#8f3a16';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y + r);
    ctx.quadraticCurveTo(x - r * 0.75, y + r * 0.1, x - r * 0.3, y - r * 0.05);
    ctx.lineTo(x + r * 0.3, y - r * 0.05);
    ctx.quadraticCurveTo(x + r * 0.75, y + r * 0.1, x + r * 0.9, y + r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.34, r * 0.34, r * 0.42, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#241611';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.62, r * 0.37, r * 0.24, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - r * 0.86, r * 0.13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 0.8); ctx.lineTo(x + r * 0.28, y - r * 0.94); ctx.stroke();
    // Eyes + smile
    ctx.fillStyle = '#241611';
    for (const dx of [-0.14, 0.14]) {
      ctx.beginPath(); ctx.arc(x + dx * r, y - r * 0.36, 3, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#8a4a28'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.14, 0.25, Math.PI - 0.25); ctx.stroke();
    // Scarf
    ctx.fillStyle = '#35c4e8';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.34, y + r * 0.02);
    ctx.quadraticCurveTo(x, y + r * 0.22, x + r * 0.34, y + r * 0.02);
    ctx.lineTo(x + r * 0.26, y + r * 0.3);
    ctx.quadraticCurveTo(x, y + r * 0.44, x - r * 0.26, y + r * 0.3);
    ctx.closePath(); ctx.fill();
    paintLantern(ctx, x + r * 0.66, y + r * 0.18, r * 0.3, '#ffb35c', t);
  }
  ctx.restore();
}

// Big suit emblem scene inside a card's art window.
export function paintCardArt(ctx, x, y, w, h, suit, t, seedNum) {
  const s = SUITS[suit];
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, s.deep);
  g.addColorStop(1, '#0d1730');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 8); ctx.clip();
  const rnd = seeded(seedNum * 31 + 5);
  for (let i = 0; i < 22; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.fillStyle = s.pale;
    ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h, 1 + rnd() * 1.8, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const cx = x + w / 2, cy = y + h / 2;
  if (suit === 'ember') {
    // Flame
    for (const [scale, color] of [[1, '#ff6a2a'], [0.68, '#ffa63c'], [0.4, '#ffe9a0']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      const fh = h * 0.42 * scale, fw = w * 0.3 * scale;
      const wob = Math.sin(t * 5 + seedNum) * 3 * scale;
      ctx.moveTo(cx - fw, cy + fh * 0.75);
      ctx.quadraticCurveTo(cx - fw, cy - fh * 0.25, cx + wob, cy - fh);
      ctx.quadraticCurveTo(cx + fw * 0.75, cy - fh * 0.1, cx + fw, cy + fh * 0.75);
      ctx.quadraticCurveTo(cx, cy + fh * 1.05, cx - fw, cy + fh * 0.75);
      ctx.fill();
    }
  } else if (suit === 'tide') {
    // Curling wave
    ctx.strokeStyle = '#7ee0ff';
    for (let i = 0; i < 4; i++) {
      ctx.lineWidth = 5 - i * 0.7;
      ctx.globalAlpha = 1 - i * 0.18;
      ctx.beginPath();
      for (let px = 0; px <= 1.001; px += 0.05) {
        const xx = x + 8 + px * (w - 16);
        const yy = cy + (i - 1.5) * 13 + Math.sin(px * 9 + t * 2.4 + i * 1.3) * 7;
        px === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#eaf9ff';
    ctx.beginPath(); ctx.arc(cx + w * 0.24, cy - h * 0.3, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - w * 0.28, cy - h * 0.18, 5, 0, 7); ctx.fill();
  } else if (suit === 'stone') {
    // Lantern-bulwark rock with gold veins
    ctx.fillStyle = '#5c4a26';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.34, cy + h * 0.36);
    ctx.lineTo(cx - w * 0.26, cy - h * 0.1);
    ctx.lineTo(cx - w * 0.05, cy - h * 0.38);
    ctx.lineTo(cx + w * 0.24, cy - h * 0.22);
    ctx.lineTo(cx + w * 0.36, cy + h * 0.36);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd76b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.2, cy + h * 0.3);
    ctx.lineTo(cx - w * 0.02, cy);
    ctx.lineTo(cx + w * 0.12, cy + h * 0.18);
    ctx.moveTo(cx - w * 0.02, cy);
    ctx.lineTo(cx + w * 0.16, cy - h * 0.14);
    ctx.stroke();
    paintLantern(ctx, cx, cy - h * 0.06, 13, '#ffb35c', t + seedNum);
  } else {
    // Gale spiral
    ctx.strokeStyle = '#a8f0ae';
    for (let arm = 0; arm < 3; arm++) {
      ctx.lineWidth = 4.5 - arm * 0.8;
      ctx.globalAlpha = 1 - arm * 0.2;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 1.7; a += 0.12) {
        const rad = 4 + a * (w * 0.055);
        const xx = cx + Math.cos(a + arm * 2.1 + t * 0.9) * rad;
        const yy = cy + Math.sin(a + arm * 2.1 + t * 0.9) * rad * 0.72;
        a === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#eaffea';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
}
