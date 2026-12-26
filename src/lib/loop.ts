// A short loop of music made of nothing but numbers, for the model of the equalizer.

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]];
const TUNE = [76, 0, 79, 76, 0, 74, 72, 0, 72, 0, 74, 72, 0, 69, 67, 0, 76, 0, 79, 81, 0, 79, 76, 0, 74, 0, 71, 74, 0, 71, 67, 0];
const BEAT = 60 / 88;

/** Four bars: a bass, soft chords, a melody and a quiet kit. Mono samples from -1 to 1. */
export function makeLoop(rate: number): Float32Array<ArrayBuffer> {
  const n = Math.round(rate * BEAT * 16), out = new Float32Array(n);
  const add = (from: number, long: number, sound: (t: number, i: number) => number) => {
    const a = Math.round(from * rate), m = Math.round(long * rate);
    for (let i = 0; i < m; i++) out[(a + i) % n] += sound(i / rate, i);
  };
  const tone = (f: number, t: number, parts: number, fall: number) => { let s = 0; for (let k = 1; k <= parts; k++) s += Math.sin(2 * Math.PI * f * k * t) / k ** fall; return s; };
  let seed = 7;
  const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
  CHORDS.forEach((chord, bar) => {
    const at = bar * 4 * BEAT;
    for (const note of chord) add(at, 4 * BEAT + 0.3, (t) => tone(hz(note), t, 7, 1.6) * 0.045 * Math.min(1, t * 9) * Math.exp(-t * 0.75));
    [0, 1.5, 2.5].forEach((b) => add(at + b * BEAT, 0.62, (t) => tone(hz(chord[0] - 24), t, 5, 1.3) * 0.21 * Math.min(1, t * 200) * Math.exp(-t * 3.6)));
    [0, 2].forEach((b) => add(at + b * BEAT, 0.28, (t) => Math.sin(2 * Math.PI * (46 * t + 5.5 * (1 - Math.exp(-t * 34)))) * 0.42 * Math.exp(-t * 13)));
    [1, 3].forEach((b) => add(at + b * BEAT, 0.2, (t) => noise() * 0.12 * Math.exp(-t * 24)));
    for (let b = 0; b < 8; b++) add(at + b * BEAT * 0.5, 0.07, (() => { let last = 0; return (t: number) => { const v = noise(), high = v - last; last = v; return high * 0.05 * Math.exp(-t * 70); }; })());
  });
  TUNE.forEach((note, i) => note && add(i * BEAT * 0.5, 0.9, (t) => tone(hz(note), t, 4, 2) * 0.1 * Math.min(1, t * 260) * Math.exp(-t * 4.6)));
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  return out.map((v) => (v / peak) * 0.8);
}
