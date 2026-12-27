// Synthesizes public/track.wav: 30s, 120 BPM, no samples. Run: node scripts/make-track.mjs
import { writeFileSync } from "node:fs";
import { random } from "remotion";

const SR = 44100;
const N = SR * 30;
const L = new Float32Array(N);
const R = new Float32Array(N);
const TAU = Math.PI * 2;
const at = (frame) => Math.round((frame / 30) * SR);
const noise = new Float32Array(SR * 4).map((_, i) => random(i + 1) * 2 - 1);

const add = (frame, seconds, fn, pan = 0) => {
  const s0 = at(frame);
  const len = Math.floor(seconds * SR);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4) * 1.2;
  const gr = Math.sin(((pan + 1) * Math.PI) / 4) * 1.2;
  for (let i = 0; i < len && s0 + i < N; i++) {
    const v = fn(i / SR, i, seconds);
    L[s0 + i] += v * gl;
    R[s0 + i] += v * gr;
  }
};
const kick = (f, g = 0.6) => {
  let ph = 0;
  add(f, 0.4, (t) => {
    ph += (TAU * (45 + 110 * Math.exp(-t * 32))) / SR;
    return Math.sin(ph) * Math.exp(-t * 9) * g;
  });
};
const hat = (f, g = 0.07, pan = 0.2) => {
  let p = 0;
  add(f, 0.07, (t, i) => {
    const n = noise[(i + Math.round(f * 97)) % noise.length];
    const v = n - p;
    p = n;
    return v * Math.exp(-t * 75) * g;
  }, pan);
};
const pluck = (f, hz, g = 0.2, pan = 0, decay = 4) =>
  add(f, 1.6, (t) => Math.sin(TAU * hz * t + 1.6 * Math.exp(-t * 7) * Math.sin(TAU * hz * 2.01 * t)) * Math.exp(-t * decay) * Math.min(1, t * 400) * g, pan);
const boom = (f, g = 0.6) => {
  let ph = 0;
  let lp = 0;
  add(f, 1.8, (t, i) => {
    ph += (TAU * (34 + 60 * Math.exp(-t * 7))) / SR;
    lp += 0.05 * (noise[i % noise.length] - lp);
    return (Math.sin(ph) * Math.exp(-t * 2.6) + lp * 1.6 * Math.exp(-t * 5)) * g;
  });
};
const rise = (from, to, g = 0.16, pan = 0) => {
  let lp = 0;
  add(from, (to - from) / 30, (t, i, d) => {
    const k = t / d;
    lp += (0.01 + 0.35 * k * k) * (noise[(i * 1) % noise.length] - lp);
    return lp * k * k * g * 2;
  }, pan);
};
const pad = (from, to, notes, g) =>
  notes.forEach((hz, n) =>
    [-1, 1].forEach((side) =>
      add(from, (to - from) / 30 + 0.25, (t, _i, d) => {
        const env = Math.min(1, t / 0.25) * Math.min(1, (d - t) / 0.3);
        const h = hz * (1 + side * 0.0025);
        return (Math.sin(TAU * h * t) + 0.35 * Math.sin(TAU * 2 * h * t + n) + 0.12 * Math.sin(TAU * 3 * h * t)) * env * g * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t));
      }, side * 0.7)));

const D2 = 73.42, F2 = 87.31, G2 = 98, A2 = 110, Bb1 = 58.27, C3 = 130.81, D3 = 146.83, F3 = 174.61, A3 = 220, C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, A4 = 440;
pad(0, 120, [D2, A2, D3], 0.05);
pad(120, 240, [D2, D3, F3, A3], 0.045);
pad(240, 420, [Bb1, D3, F3, A3], 0.045);
pad(420, 540, [G2, D3, F3, C4], 0.045);
pad(540, 600, [A2, E4 / 2, C4], 0.04);
pad(600, 720, [D2, A2, F3], 0.045);
pad(720, 840, [Bb1, F2, D3, A3], 0.045);
pad(840, 895, [D2, D3, A3, E4], 0.045);

// The beat grid: a kick on every beat except the heart (its own pulse) and the held ending.
for (let f = 0; f < 870; f += 15) {
  if (f >= 600 && f < 720) continue;
  if (f >= 840 && f !== 840) continue;
  kick(f, f % 60 === 0 ? 0.62 : 0.42);
  if (f >= 60 && f < 540) hat(f + 7.5, 0.08, f % 30 ? 0.35 : -0.35);
}
[60, 120, 240, 420, 540, 600, 720, 840].forEach((f) => { boom(f, 0.3); rise(f - 15, f, 0.12); });
[[60, D4], [75, F4], [90, A4]].forEach(([f, hz], i) => pluck(f, hz, 0.17, i * 0.4 - 0.4)); // bonds
rise(150, 180, 0.3); boom(180, 0.62); pluck(180, D4, 0.25, 0, 2.2); pluck(180, A4, 0.12, 0, 2); // dock
[[270, D4], [300, F4], [330, A4], [360, C4 * 2]].forEach(([f, hz], i) => pluck(f, hz, 0.2, [-0.5, -0.4, 0.4, 0.5][i], 3)); // regions
rise(375, 390, 0.12);
// Clock ticks: steady for one bar-half, then stretch away from the real beat.
for (let f = 420, gap = 7.5; f < 535; f += gap) { pluck(f, 1760, 0.05, 0.3, 45); if (f >= 450) gap *= 1.16; }
[555, 570, 585].forEach((f, i) => { rise(f - 4, f + 9, 0.22, i * 0.5 - 0.5); pluck(f, [C4, A3, E4 / 2][i], 0.17, 0, 5); });
// Heart: 70 BPM speeding up, locked to the 120 BPM grid from frame 660.
[600, 624, 643, 660, 675, 690, 705].forEach((f) => { kick(f, 0.7); kick(f + 4.5, 0.36); });
[675, 690].forEach((f, i) => pluck(f, [F4, A4][i], 0.13, i ? 0.4 : -0.4));
rise(720, 750, 0.26, -0.5); pluck(750, A4, 0.2, -0.4, 2.5); boom(750, 0.28);
rise(750, 810, 0.34, 0.5); pluck(810, D4, 0.22, 0.4, 2); boom(810, 0.42);
rise(840, 870, 0.32); boom(870, 0.55); pluck(870, D4, 0.22, 0, 1.6); pluck(870, D3, 0.2, 0, 1.4);

let peak = 0;
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (SR * 0.35), (i + 1) / 60);
  L[i] = Math.tanh(L[i] * 1.15) * fade;
  R[i] = Math.tanh(R[i] * 1.15) * fade;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round((L[i] / peak) * 0.89 * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round((R[i] / peak) * 0.89 * 32767), 46 + i * 4);
}
writeFileSync(new URL("../public/track.wav", import.meta.url), buf);
console.log("wrote public/track.wav, raw peak", peak.toFixed(2));
