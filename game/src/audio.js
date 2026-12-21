// audio.js — every sound synthesized with WebAudio: clicks, clunks, chimes, ticks.
import { state } from './state.js';

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (!state.soundOn) return;
  const a = ac(), t0 = a.currentTime + when;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.12, freq = 900, when = 0) {
  if (!state.soundOn) return;
  const a = ac(), t0 = a.currentTime + when;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  click:    () => tone(660, 0.06, 'triangle', 0.08),
  pickup:   () => { tone(880, 0.1, 'triangle', 0.12); tone(1318, 0.14, 'triangle', 0.1, 0.07); },
  paper:    () => noise(0.22, 0.1, 2400),
  locked:   () => { tone(140, 0.12, 'square', 0.07); tone(110, 0.16, 'square', 0.07, 0.1); },
  unlock:   () => { noise(0.07, 0.16, 3200); tone(392, 0.16, 'triangle', 0.14, 0.06); tone(587, 0.22, 'triangle', 0.12, 0.14); },
  clunk:    () => { tone(82, 0.28, 'sine', 0.3); noise(0.12, 0.14, 300); },
  dialTurn: () => { noise(0.05, 0.1, 4200); tone(1180, 0.05, 'square', 0.04); },
  bookPull: () => noise(0.18, 0.12, 700),
  keypadKey:() => tone(1046, 0.09, 'square', 0.06),
  keypadOk: () => { tone(784, 0.14, 'triangle', 0.14); tone(1046, 0.2, 'triangle', 0.14, 0.12); tone(1568, 0.3, 'triangle', 0.1, 0.24); },
  keypadNo: () => { tone(196, 0.22, 'sawtooth', 0.08); tone(185, 0.3, 'sawtooth', 0.08, 0.16); },
  screw:    () => { for (let i = 0; i < 4; i++) noise(0.05, 0.08, 5200, i * 0.11); },
  crank:    () => { for (let i = 0; i < 6; i++) tone(520 + i * 90, 0.09, 'triangle', 0.1, i * 0.13); },
  chime:    () => { [659, 523, 587, 392].forEach((f, i) => tone(f, 1.1, 'sine', 0.16, i * 0.42)); },
  fall:     () => { noise(0.3, 0.18, 500, 0.1); tone(98, 0.4, 'sine', 0.26, 0.12); },
  bolt:     () => { noise(0.28, 0.16, 1400); tone(164, 0.3, 'triangle', 0.16, 0.22); },
  tick:     () => tone(1568, 0.03, 'square', 0.025),
  escape:   () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.14)); },
};
