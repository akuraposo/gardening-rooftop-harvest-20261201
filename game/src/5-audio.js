// 5-audio.js — all sounds are synthesized with WebAudio, no audio files.
// A tiny pluck / splash / coin arpeggio set, written for this game.

let audioCtx = null;

export function ensureAudio(state) {
  if (state && state.muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfxPlant(state) {
  if (!ensureAudio(state)) return;
  tone(220, 0.12, 'triangle', 0.18);
  tone(330, 0.16, 'triangle', 0.15, 0.07);
}

export function sfxWater(state) {
  if (!ensureAudio(state)) return;
  for (let i = 0; i < 5; i++) tone(900 + Math.random() * 500, 0.07, 'sine', 0.08, i * 0.06);
  tone(180, 0.25, 'sine', 0.1, 0.05);
}

export function sfxHarvest(state) {
  if (!ensureAudio(state)) return;
  tone(523, 0.1, 'triangle', 0.18);
  tone(659, 0.1, 'triangle', 0.18, 0.08);
  tone(784, 0.18, 'triangle', 0.2, 0.16);
}

export function sfxCoin(state) {
  if (!ensureAudio(state)) return;
  tone(988, 0.09, 'square', 0.07);
  tone(1319, 0.2, 'square', 0.07, 0.08);
}

export function sfxError(state) {
  if (!ensureAudio(state)) return;
  tone(140, 0.18, 'sawtooth', 0.1);
}

export function sfxBird(state) {
  if (!ensureAudio(state)) return;
  tone(1800, 0.08, 'sine', 0.08);
  tone(2200, 0.08, 'sine', 0.08, 0.1);
}

export function sfxDayEnd(state) {
  if (!ensureAudio(state)) return;
  [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, i * 0.12));
}
