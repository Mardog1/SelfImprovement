"use client";
// Small synthesised sounds, so the site needs no audio files.

let ctx: AudioContext | null = null;
function ac() {
  if (typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, vol = 0.18, type: OscillatorType = "sine", slideTo?: number) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tap: () => tone(520, 0, 0.09, 0.12, "sine", 760),
  pop: () => tone(300, 0, 0.12, 0.2, "sine", 900),
  yes: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.28, 0.16, "triangle")); },
  no: () => { tone(330, 0, 0.16, 0.12, "sine", 260); tone(262, 0.14, 0.22, 0.12, "sine", 210); },
  star: (i: number) => { tone([784, 988, 1319][i % 3], 0, 0.5, 0.2, "triangle"); },
  hop: () => tone(260, 0, 0.18, 0.18, "sine", 620),
  drum: (big: boolean) => { tone(big ? 150 : 330, 0, big ? 0.32 : 0.14, big ? 0.5 : 0.3, "sine", big ? 55 : 180); },
  note: (i: number) => { const f = [262, 294, 330, 349, 392, 440, 494, 523][i]; tone(f, 0, 0.55, 0.22, "triangle"); tone(f * 2, 0, 0.3, 0.05); },
};
