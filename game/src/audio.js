// audio.js — tiny synthesised sounds, no audio files.
//
// Every blip is an oscillator through the Web Audio API, so the game ships
// no sound files at all. Sounds start only after the first user gesture.

let ctx = null;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  plant() {
    blip(320, 0.09, 'sine', 0.12);
    blip(480, 0.12, 'sine', 0.1, 0.07);
  },
  water() {
    blip(900, 0.08, 'sine', 0.06);
    blip(700, 0.08, 'sine', 0.06, 0.08);
    blip(520, 0.12, 'sine', 0.06, 0.16);
  },
  harvest() {
    blip(523, 0.1, 'triangle', 0.14);
    blip(659, 0.1, 'triangle', 0.14, 0.08);
    blip(784, 0.16, 'triangle', 0.14, 0.16);
  },
  coin() {
    blip(988, 0.09, 'square', 0.05);
    blip(1319, 0.14, 'square', 0.05, 0.07);
  },
  error() {
    blip(160, 0.15, 'sawtooth', 0.07);
  },
  day() {
    blip(392, 0.12, 'sine', 0.1);
    blip(523, 0.18, 'sine', 0.1, 0.1);
  },
  season() {
    [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.2, 'triangle', 0.12, i * 0.11));
  },
};
