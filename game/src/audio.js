// audio.js — synthesised WebAudio: watery plucks, shell chimes, a deep
// ledger-thump for face damage, and short win/loss flourishes. No assets.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function splash(dur = 0.18, gain = 0.05) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  select() { tone(660, 0.08, 'triangle', 0.06); },
  play() { splash(); tone(392, 0.16, 'triangle', 0.1, 587); tone(784, 0.2, 'sine', 0.07, null, 0.06); },
  clash() { splash(0.12, 0.09); tone(180, 0.14, 'square', 0.05, 90); },
  face() { tone(98, 0.35, 'sine', 0.2, 49); splash(0.3, 0.08); },
  draw() { tone(880, 0.07, 'triangle', 0.04, 1174); },
  turn() { tone(523, 0.12, 'triangle', 0.07); tone(659, 0.14, 'triangle', 0.07, null, 0.09); },
  error() { tone(196, 0.16, 'sawtooth', 0.05, 147); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.11)); splash(0.5, 0.04); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.11, f * 0.94, i * 0.16)); },
};
