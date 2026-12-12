// Tiny WebAudio synth: card snaps, hits, chimes. No audio files, no network.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  draw: () => tone(660, 0.07, 'triangle', 0.05, 240),
  play: () => { tone(420, 0.09, 'triangle', 0.1, 300); },
  hit:  () => tone(160, 0.16, 'sawtooth', 0.12, -90),
  block:() => tone(240, 0.12, 'square', 0.06, 60),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.14, -50),
  coin: () => { tone(1180, 0.08, 'sine', 0.09); setTimeout(() => tone(1560, 0.12, 'sine', 0.09), 70); },
  win:  () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.11), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.11), i * 170)),
  turn: () => tone(520, 0.08, 'sine', 0.06, 120),
};
