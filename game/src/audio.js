// SECOND LOOK — synthesized sound, no audio files: a chime that climbs with
// your streak, a low buzz for a wrong click, a ping for hints, a small
// fanfare for a restored scene. Created lazily on the first user gesture.

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  found(streak = 1) { // pentatonic climb as the streak grows
    const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    const base = scale[Math.min(scale.length - 1, streak - 1)];
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.28, 'sine', 0.13);
  },
  wrong() { tone(138, 0, 0.24, 'sawtooth', 0.09); tone(117, 0.05, 0.26, 'sawtooth', 0.08); },
  hint() { tone(1568, 0, 0.3, 'triangle', 0.12); },
  click() { tone(740, 0, 0.07, 'triangle', 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.4, 'triangle', 0.13)); },
  bell() { tone(880, 0, 0.7, 'sine', 0.14); tone(1319, 0, 0.5, 'sine', 0.06); },
};
