// Emberfall Duels — synthesized WebAudio chimes, no audio files.
// Each suit has its own little motif; reactions ring a bright arpeggio.

let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + at);
  g.gain.setValueAtTime(0, a.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + at);
  o.stop(a.currentTime + at + dur + 0.05);
}

const MOTIFS = {
  ember: [[392, 0], [587, 0.07], [784, 0.14]],
  tide: [[330, 0], [440, 0.09], [554, 0.18]],
  stone: [[262, 0], [262, 0.1], [392, 0.2]],
  gale: [[659, 0], [880, 0.06], [1175, 0.12]],
};

export function sfx(name) {
  if (muted) return;
  try {
    if (MOTIFS[name]) {
      for (const [f, at] of MOTIFS[name]) tone(f, at, 0.32, 'triangle', 0.11);
    } else if (name === 'reaction') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.4, 'sine', 0.13));
    } else if (name === 'deny') {
      tone(185, 0, 0.18, 'square', 0.05);
      tone(147, 0.09, 0.22, 'square', 0.05);
    } else if (name === 'turn') {
      tone(440, 0, 0.25, 'sine', 0.09);
      tone(660, 0.1, 0.3, 'sine', 0.09);
    } else if (name === 'win') {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.13));
    } else if (name === 'loss') {
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.5, 'sine', 0.11));
    } else if (name === 'start') {
      [262, 392, 523].forEach((f, i) => tone(f, i * 0.09, 0.4, 'triangle', 0.11));
    }
  } catch { /* audio is decoration; never break the duel */ }
}
