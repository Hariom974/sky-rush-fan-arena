// Procedural WebAudio SFX — generated in code, zero audio assets, zero copyright risk.
let ctx: AudioContext | null = null;
let enabled = true;
export function setSound(on: boolean) { enabled = on; }
function ac(): AudioContext | null {
  if (!enabled) return null;
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; } catch { return null; }
}
function tone(freq: number, dur: number, type: OscillatorType, gain = 0.08, slideTo?: number, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  orb: (streak: number) => tone(620 + Math.min(streak, 20) * 24, 0.12, 'sine', 0.07, 980 + streak * 20),
  ring: () => { tone(880, 0.16, 'triangle', 0.09); tone(1320, 0.22, 'triangle', 0.07, undefined, 0.06); },
  perfect: () => [880, 1174, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, undefined, i * 0.06)),
  bug: () => tone(180, 0.28, 'sawtooth', 0.09, 70),
  power: () => tone(440, 0.3, 'sine', 0.08, 1320),
  start: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, undefined, i * 0.09)),
  over: () => [784, 659, 523, 392].forEach((f, i) => tone(f, 0.24, 'triangle', 0.08, undefined, i * 0.13)),
  click: () => tone(700, 0.06, 'sine', 0.05),
};
