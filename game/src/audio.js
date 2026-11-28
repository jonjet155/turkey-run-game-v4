// audio.js — all sound is WebAudio oscillators, no audio files, no network.
// A tiny synth: short blips and slides for jump, corn, hide, alarm, hit,
// shield, win and lose. Created lazily on the first user gesture so the
// browser's autoplay rules never block it.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, dur, type, vol, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  if (freqTo !== freqFrom) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  jump() { tone(280, 620, 0.16, 'square', 0.10); },
  corn() { tone(880, 1320, 0.09, 'sine', 0.14); tone(1320, 1760, 0.08, 'sine', 0.10, 0.07); },
  hide() { tone(420, 180, 0.25, 'triangle', 0.12); },
  found() { tone(180, 420, 0.22, 'triangle', 0.12); },
  alarm() { tone(660, 660, 0.12, 'sawtooth', 0.13); tone(660, 660, 0.12, 'sawtooth', 0.13, 0.16); },
  hit() { tone(220, 60, 0.3, 'sawtooth', 0.18); },
  shield() { tone(520, 1040, 0.2, 'sine', 0.14); tone(1040, 1560, 0.14, 'sine', 0.10, 0.12); },
  shieldBreak() { tone(900, 200, 0.25, 'square', 0.12); },
  click() { tone(700, 700, 0.05, 'square', 0.08); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.14, i * 0.13));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.28, 'sawtooth', 0.11, i * 0.17));
  },
};
