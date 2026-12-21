// Synthesised sound: every click, clunk and chime is a WebAudio oscillator, no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  pickup() { tone(880, 0.1, 'sine', 0.12); tone(1320, 0.14, 'sine', 0.1, 0.07); },
  denied() { tone(160, 0.22, 'square', 0.07, 0, 110); },
  keyBeep() { tone(1046, 0.07, 'square', 0.05); },
  dialTick() { tone(440, 0.05, 'triangle', 0.09); },
  unlock() { tone(392, 0.12, 'triangle', 0.14); tone(587, 0.16, 'triangle', 0.14, 0.1); tone(784, 0.24, 'sine', 0.14, 0.2); },
  clunk() { tone(90, 0.3, 'sine', 0.22, 0, 55); tone(220, 0.1, 'square', 0.05); },
  chain() { for (let i = 0; i < 5; i++) tone(1500 - i * 160, 0.05, 'square', 0.04, i * 0.09); },
  escape() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'sine', 0.13, i * 0.16)); },
};
