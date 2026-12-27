// Five 20 s soundtracks, synthesized on the films' own cue frames. node showcase/sound.mjs  ->  showcase/public/films/0N.wav at -14 LUFS
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import process from "node:process";
import { URL } from "node:url";
import { Easing, interpolate, random } from "remotion";
import { createSynth } from "../templates/audio/synth.mjs";

const OUT = new URL("./public/films/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const TAU = Math.PI * 2;
const SR = 48000;
const noise = new Float32Array(SR * 7).map((_, i) => random(`n${i}`) * 2 - 1);
const lerp = (t, xs, ys) => interpolate(t, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Noise through a two-pole low-pass (and optional high-pass); cut(t), gain(t) move over time. Left and right differ, so it is wide. */
const air = (s, from, seconds, cut, gain, high = 0) =>
  [-0.8, 0.8].forEach((pan, ch) => {
    let [a, b, h] = [0, 0, 0];
    let [k, g] = [0, 0];
    s.add(from, seconds, (t, i) => {
      if (i % 64 === 0) [k, g] = [1 - Math.exp((-TAU * cut(t)) / SR), gain(t)];
      a += k * (noise[(i + ch * 90001) % noise.length] - a);
      b += k * (a - b);
      h += (1 - Math.exp((-TAU * high) / SR)) * (b - h);
      return (b - (high ? h : 0)) * g;
    }, pan);
  });
const swell = (at, len) => (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - at) / len))) ** 2;
const finish = (s, name) => {
  const [raw, out] = [`${OUT}${name}.raw.wav`, `${OUT}${name}.wav`];
  s.save(raw);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,atrim=0:20", "-c:a", "pcm_s16le", out]);
  rmSync(raw);
};

const films = {
  "01": (s) => { // under water: muffled swell, shimmer of the school, the shark at 9-14 s
    s.pad(0, 300, [65.41, 98, 130.81, 164.81], 0.045);
    s.pad(285, 470, [55, 82.41, 130.81, 155.56], 0.05);
    s.pad(455, 600, [65.41, 98, 146.83, 196], 0.05);
    air(s, 0, 20, (t) => 260 + 90 * Math.sin(t * 0.7), () => 1.5);
    air(s, 0, 20, (t) => 3800 + 900 * Math.sin(t * 1.3), (t) => 0.05 * (1 + 0.7 * Math.sin(t * 2.2)) + 0.16 * swell(9, 5)(t), 1600);
    air(s, 255, 5, (t) => 300 + 900 * swell(0.4, 4.2)(t), (t) => 2.6 * swell(0.2, 4.6)(t));
    s.boom(300, 0.42); s.boom(420, 0.3);
    for (let i = 0; i < 46; i++) { // bubbles: short upward blips in little runs
      const f = 8 + Math.floor(i / 5) * 62 + (i % 5) * 3 + 5 * random(`b${i}`);
      const hz = 420 + 700 * random(`h${i}`);
      let ph = 0;
      s.add(f, 0.09, (t, _i, d) => { ph += (TAU * hz * (1 + (0.9 * t) / d)) / SR; return Math.sin(ph) * Math.sin((Math.PI * t) / d) * 0.05; }, random(`p${i}`) * 1.6 - 0.8);
    }
  },
  "02": (s) => { // the tick is the beat: 90 a minute, on the frames where the train steps
    s.pad(0, 200, [110, 164.81, 220, 277.18], 0.032);
    s.pad(190, 400, [92.5, 138.59, 220, 277.18], 0.032);
    s.pad(390, 600, [73.42, 146.83, 220, 293.66], 0.036);
    const chords = [[440, 554.37, 659.25, 880], [369.99, 440, 554.37, 739.99], [293.66, 440, 587.33, 739.99]];
    for (let f = 19, n = 0; f < 600; f += 20, n++) {
      const alt = n % 2;
      s.add(f, 0.05, (t, i) => (noise[(i * 3) % noise.length] * Math.exp(-t * 420) + Math.sin(TAU * (alt ? 3100 : 3900) * t) * Math.exp(-t * 190)) * 0.34, alt ? 0.25 : -0.25);
      s.add(f + 1.1, 0.08, (t) => Math.sin(TAU * (alt ? 1250 : 1480) * t) * Math.exp(-t * 85) * 0.15, alt ? 0.25 : -0.25);
      if (n > 1) s.pluck(f, chords[Math.min(2, Math.floor(f / 200))][[0, 2, 1, 3][n % 4]], 0.085, alt ? 0.5 : -0.5, 3.2);
      if (n % 4 === 2) s.pluck(f, [110, 92.5, 73.42][Math.min(2, Math.floor(f / 200))], 0.2, 0, 2.2);
    }
  },
  "03": (s) => { // one note a month: higher when the days are longer
    const day = (f) => 365 * interpolate(f, [70, 350], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.05, 0.5, 1) });
    const at = (d) => { let f = 70; while (f < 350 && day(f) < d) f++; return f; };
    s.pad(0, 215, [98, 146.83, 196, 246.94], 0.032);
    s.pad(205, 360, [82.41, 123.47, 196, 246.94], 0.032);
    s.pad(350, 600, [98, 146.83, 246.94, 293.66], 0.038);
    [6, 9, 12, 16].forEach((f, i) => s.pluck(f, [392, 493.88, 587.33, 783.99][i], 0.13, i * 0.3 - 0.45));
    const scale = [293.66, 329.63, 392, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 392, 329.63];
    [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].forEach((d, i) => {
      s.pluck(at(d), scale[i], 0.19, Math.sin((d / 365) * TAU) * 0.8, 2.4);
      s.pluck(at(d), scale[i] / 2, 0.09, 0, 2);
    });
    for (let f = 72; f < 350; f += 4) s.add(f, 0.03, (t, i) => noise[(i * 2 + f * 99) % noise.length] * Math.exp(-t * 260) * 0.05, Math.sin((day(f) / 365) * TAU) * 0.8);
    s.rise(300, 350, 0.14);
    [98, 392, 587.33, 783.99].forEach((hz, i) => s.pluck(350 + i, hz, 0.2, i * 0.3 - 0.4, 1.6));
    s.boom(350, 0.3);
    [410, 428, 446, 464, 482].forEach((f, i) => { s.pluck(f + 2, [392, 493.88, 587.33, 783.99, 987.77][i], 0.17, i * 0.35 - 0.7, 2); s.pluck(f + 10, [784, 988, 1175, 1568, 1976][i], 0.05, i * 0.35 - 0.7, 3); });
    [196, 392, 493.88, 587.33].forEach((hz, i) => s.pluck(526 + i * 3, hz, 0.14, i * 0.3 - 0.4, 1.1));
  },
  "04": (s) => { // spool-up, the shells open, ignition, then a steady cruise
    const rev = (t) => lerp(t, [0, 0.4, 7.6, 20], [0.16, 0.18, 1, 1.02]);
    [[210, 0.030, -0.5], [317, 0.022, 0.5], [842, 0.012, 0.2], [1263, 0.007, -0.3]].forEach(([hz, g, pan]) => {
      let ph = 0;
      s.add(0, 20, (t) => { ph += (TAU * hz * rev(t)) / SR; return (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * g * (0.35 + 0.65 * rev(t)) * (t > 11 ? 0.6 : 1); }, pan);
    });
    air(s, 0, 20, (t) => 200 + 1500 * rev(t) ** 2, (t) => lerp(t, [0, 7.5, 9, 12, 20], [0.1, 0.75, 0.95, 0.5, 0.45]));
    s.pad(0, 225, [73.42, 110, 146.83], 0.034);
    s.pad(225, 430, [87.31, 130.81, 174.61, 220], 0.042);
    s.pad(420, 600, [73.42, 146.83, 220, 293.66], 0.044);
    [14, 28, 42].forEach((f, i) => s.pluck(f, [293.66, 349.23, 440][i], 0.16, i * 0.4 - 0.4));
    air(s, 116, 3.2, (t) => 500 + 2600 * swell(0, 3)(t), (t) => 0.9 * swell(0, 3)(t), 300); // shells sliding
    s.boom(120, 0.24); s.boom(204, 0.3);
    s.rise(190, 235, 0.18); s.boom(236, 0.55);
    air(s, 234, 4, () => 420, (t) => 2.4 * Math.exp(-t * 1.1) * Math.min(1, t * 9));
    [250, 268, 286, 304, 322].forEach((f, i) => { s.pluck(f, [440, 587.33, 880, 698.46, 587.33][i], 0.17, -0.4, 2.6); s.chirp(f, 0.03, -0.4, 2600, 1500, 0.04); });
    s.rise(350, 392, 0.05);
    [440, 520].forEach((from) => [0.06, 0.32, 0.56, 0.76, 0.95].forEach((x, i) => s.pluck(from + x * 78, [293.66, 440, 880, 659.25, 440][i], 0.13, x * 1.4 - 0.7, 2.4)));
  },
  "05": (s) => { // rumble, thunder on the strikes, a chord as the word rises
    const strikes = JSON.parse(readFileSync(new URL("./src/strikes.json", import.meta.url)));
    air(s, 0, 20, (t) => 85 + 25 * Math.sin(t * 2.1), (t) => 3.6 + 1.0 * Math.sin(t * 2.1) + 0.5 * Math.sin(t * 5.3));
    air(s, 0, 20, (t) => 900 + 500 * Math.sin(t * 5.3 + 1), (t) => lerp(t, [0, 7, 10, 20], [0.55, 0.3, 0.2, 0.18]), 250);
    for (let i = 0; i < 150; i++) s.add(4 + 590 * random(`c${i}`), 0.03, (t, k) => noise[(k + i * 1777) % noise.length] * Math.exp(-t * 200) * (0.04 + 0.12 * random(`g${i}`)), random(`q${i}`) * 1.6 - 0.8);
    s.boom(2, 0.5);
    s.pad(0, 262, [55, 82.41, 110, 130.81], 0.04);
    s.pad(255, 440, [43.65, 87.31, 130.81, 174.61, 220], 0.055);
    s.pad(430, 600, [55, 110, 164.81, 220, 277.18], 0.055);
    s.rise(205, 262, 0.22);
    [262, 269, 276, 283].forEach((f, i) => { s.boom(f, i ? 0.2 : 0.5); s.pluck(f, [174.61, 220, 261.63, 349.23][i], 0.18, i * 0.4 - 0.6, 1.5); });
    strikes.forEach(({ f, g }, n) => {
      air(s, f, 0.5, () => 7000, (t) => 0.9 * g * Math.exp(-t * 14), 500);
      air(s, f + 2, 3, (t) => 900 * Math.exp(-t * 1.6) + 90, (t) => 2.6 * g * Math.exp(-t * 1.3) * (0.7 + 0.3 * Math.sin(t * 17 + n)));
      s.boom(f + 1, 0.4 * g);
    });
    [424, 440].forEach((f, i) => s.pluck(f, [440, 554.37][i], 0.15, i * 0.6 - 0.3, 1.8));
  },
};
const only = process.argv[2];
for (const [name, score] of Object.entries(films)) {
  if (only && only !== name) continue;
  const s = createSynth(600);
  score(s);
  finish(s, name);
}
