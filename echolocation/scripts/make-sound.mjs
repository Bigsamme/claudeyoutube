// Synthesizes the music bed and effects from the same cues as the picture, then ducks them under the voiceover.
// Writes public/mix.wav. Run: node scripts/make-sound.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { random } from "remotion";

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const T = JSON.parse(readFileSync(path("src/timing.json"), "utf8"));
const { cue: Q, calls: C, scenes, total } = T;
const SR = 48000;
const N = Math.round((SR * total) / 30);
const L = new Float32Array(N);
const R = new Float32Array(N);
const TAU = Math.PI * 2;
const noise = new Float32Array(SR * 4).map((_, i) => random(i + 1) * 2 - 1);

const add = (frame, seconds, fn, pan = 0) => {
  const s0 = Math.round((frame / 30) * SR);
  const len = Math.floor(seconds * SR);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4) * 1.2;
  const gr = Math.sin(((pan + 1) * Math.PI) / 4) * 1.2;
  for (let i = 0; i < len && s0 + i < N; i++) {
    const v = fn(i / SR, i, seconds);
    if (s0 + i < 0) continue;
    L[s0 + i] += v * gl;
    R[s0 + i] += v * gr;
  }
};
const boom = (f, g) => {
  let ph = 0;
  let lp = 0;
  add(f, 1.8, (t, i) => {
    ph += (TAU * (34 + 60 * Math.exp(-t * 7))) / SR;
    lp += 0.05 * (noise[i % noise.length] - lp);
    return (Math.sin(ph) * Math.exp(-t * 2.6) + lp * 1.6 * Math.exp(-t * 5)) * g;
  });
};
const rise = (from, to, g) => {
  let lp = 0;
  add(from, (to - from) / 30, (t, i, d) => {
    const k = t / d;
    lp += (0.01 + 0.35 * k * k) * (noise[i % noise.length] - lp);
    return lp * k * k * g * 2;
  });
};
const pluck = (f, hz, g, pan = 0, decay = 3) => add(f, 1.8, (t) => Math.sin(TAU * hz * t + 1.4 * Math.exp(-t * 7) * Math.sin(TAU * hz * 2.01 * t)) * Math.exp(-t * decay) * Math.min(1, t * 400) * g, pan);
// A bat call brought down into human hearing: a fast downward sweep, plus fading repeats for space.
const chirp = (f, g, pan = 0, top = 6200, low = 2100, len = 0.05) =>
  [1, 0.28, 0.12].forEach((k, n) => {
    let ph = 0;
    add(f + n * 3.1, len, (t, _i, d) => {
      const u = t / d;
      ph += (TAU * (low + (top - low) * (1 - u) ** 2)) / SR;
      return Math.sin(ph) * Math.sin(Math.PI * u) ** 0.7 * g * k;
    }, n ? pan * -0.8 : pan);
  });
const echo = (f, g, pan = 0) => chirp(f, g, pan, 4300, 1500, 0.07);
const pad = (from, to, notes, g) =>
  notes.forEach((hz, n) =>
    [-1, 1].forEach((side) =>
      add(from, (to - from) / 30 + 0.5, (t, _i, d) => {
        const env = Math.min(1, t / 0.5) * Math.min(1, (d - t) / 0.5);
        const h = hz * (1 + side * 0.0025);
        return (Math.sin(TAU * h * t) + 0.35 * Math.sin(TAU * 2 * h * t + n) + 0.1 * Math.sin(TAU * 3 * h * t)) * env * g * (0.85 + 0.15 * Math.sin(TAU * 0.4 * t + n));
      }, side * 0.7)));

const D2 = 73.42, F2 = 87.31, G2 = 98, A2 = 110, Bb1 = 58.27, C3 = 130.81, D3 = 146.83, F3 = 174.61, A3 = 220, C4 = 261.63, D4 = 293.66, F4 = 349.23, A4 = 440;
const chords = [[D2, A2, D3], [D2, D3, F3, A3], [Bb1, D3, F3, A3], [G2, D3, F3, C4], [A2, C3, F3], [D2, A2, F3], [Bb1, F2, D3, A3], [D2, D3, A3, D4]];
scenes.forEach((s, i) => pad(s.start, s.start + s.length, chords[i], 0.042));
scenes.slice(1).forEach((s) => { boom(s.start, 0.26); rise(s.start - 16, s.start, 0.13); });
// A soft pulse keeps time, and doubles during the chase.
for (let f = 0; f < Q.end; f += f >= scenes[5].start && f < scenes[6].start ? 7.5 : 15) {
  let ph = 0;
  add(f, 0.3, (t) => { ph += (TAU * (42 + 70 * Math.exp(-t * 34))) / SR; return Math.sin(ph) * Math.exp(-t * 11) * 0.26; });
}
C.Bat.forEach((f) => chirp(f, 0.15)); boom(Q.screams, 0.4);
chirp(C.Echo[0], 0.15, -0.2); boom(Q.hits + 4, 0.32); echo(Q.bounces, 0.10, 0.3); chirp(C.Echo[1], 0.11, -0.2); echo(Q.echo, 0.12, 0.3); pluck(Q.echo, A4, 0.10, 0.2);
chirp(C.Distance[0], 0.09, -0.5); echo(C.Distance[0] + 40, 0.06, -0.5); chirp(Q.ten, 0.14, -0.5); echo(Q.ten + 26, 0.05, 0.5); echo(Q.ten + 52, 0.12, -0.5); pluck(Q.two, D4, 0.13);
chirp(C.Size[0], 0.10); echo(C.Size[0] + 34, 0.03, -0.6); echo(C.Size[0] + 38, 0.12, 0.5); chirp(C.Size[1], 0.10); echo(C.Size[1] + 30, 0.03, -0.6); echo(C.Size[1] + 33, 0.17, 0.5); boom(Q.louder, 0.28);
C.Pitch.forEach((f, i) => chirp(f, 0.06, 0.5 - i * 0.05, 2400 * 1.09 ** i, 1300 * 1.09 ** i, 0.06)); pluck(Q.closer, F4, 0.13);
C.Rate.forEach((f, i) => { if (f < Q.hundred + 10) chirp(f, 0.09, i % 2 ? 0.25 : -0.25, 6200, 2300, 0.035); });
// The feeding buzz at its true rate: 200 sweeps a second.
add(Q.hundred + 6, (Q.second + 5 - Q.hundred - 6) / 30, (t, _i, d) => {
  const u = (t * 200) % 1;
  return Math.sin(TAU * (2600 * u - 900 * u * u) / 200 * 1.0) * Math.exp(-u * 4) * 0.075 * Math.min(1, t * 5) * Math.min(1, (d - t) * 20);
});
rise(Q.andFaster, Q.second, 0.14);
chirp(C.Picture[0], 0.13); rise(C.Picture[0], Q.picture, 0.2); pluck(Q.picture, A4, 0.11, 0.3, 2); pluck(Q.picture, D4, 0.13, -0.3, 2);
C.Close.forEach((f, i) => { chirp(f, [0.10, 0.06, 0.14][i]); pluck(f, [D3, F4, D4][i], [0.18, 0.09, 0.18][i], 0, 1.6); }); boom(Q.name, 0.34); boom(Q.withSound, 0.42);

const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (SR * 0.9), (i + 1) / 200);
  buf.writeInt16LE(Math.round(Math.tanh(L[i]) * fade * 32000), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[i]) * fade * 32000), 46 + i * 4);
}
writeFileSync(path("public/bed.wav"), buf);

// Voice up front; the bed dips about 8 dB whenever the narrator speaks.
const delay = Math.round((T.lead / 30) * 1000);
const seconds = total / 30;
const graph = (tail) =>
  `[0:a]aresample=48000,highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2.2,adelay=${delay},apad=whole_dur=${seconds},pan=stereo|c0=c0|c1=c0,asplit[v][k];` +
  `[1:a]volume=0.62[b];[b][k]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260[d];[v][d]amix=inputs=2:normalize=0,atrim=0:${seconds}${tail}[o]`;
const args = (tail, ...out) => ["-hide_banner", "-y", "-i", path("public/voiceover/narration.mp3"), "-i", path("public/bed.wav"), "-filter_complex", graph(tail), "-map", "[o]", ...out];
execFileSync("ffmpeg", ["-v", "error", ...args("", "-c:a", "pcm_f32le", path("public/pre.wav")).slice(1)]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path("public/pre.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000", "-c:a", "pcm_s16le", path("public/mix.wav")]);
rmSync(path("public/pre.wav"));
console.log("wrote public/mix.wav");
