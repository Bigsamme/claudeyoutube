// Quiet synthesized bed and a few cues under the narration. Writes public/gps/mix.wav (exactly 10:00, -14 LUFS).
import { readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { createSynth, mixVoice } from "../../templates/audio/synth.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const data = JSON.parse(readFileSync(path.join(root, "gps/src/timing.json"), "utf8"));
const norm = (w) => w.toLowerCase().replace(/[^\w']/g, "");
const at = (id, phrase, nth = 0) => {
  const c = data.chapters.find((q) => q.id === id);
  const p = phrase.split(" ").map(norm);
  let left = nth;
  for (let i = 0; i + p.length <= c.words.length; i++) if (p.every((w, j) => norm(c.words[i + j][0]) === w) && left-- === 0) return c.start + c.words[i][1];
  throw new Error(`${id}: ${phrase}`);
};
const s = createSynth(data.total);
const HZ = (n) => 440 * 2 ** ((n - 69) / 12);
// One chord every 8 s; each chapter has its own colour (MIDI notes).
const CHORDS = {
  hook: [[38, 57, 62, 64], [34, 53, 62, 65], [41, 57, 60, 67], [36, 55, 62, 64]],
  ch1: [[41, 57, 60, 67], [38, 57, 62, 65], [34, 58, 62, 65], [36, 55, 60, 64]],
  ch2: [[36, 55, 64, 67], [41, 57, 60, 65], [45, 57, 60, 64], [43, 55, 62, 67]],
  ch3: [[43, 55, 59, 62], [40, 55, 59, 64], [36, 55, 60, 64], [38, 57, 62, 66]],
  ch4: [[38, 57, 62, 65], [34, 53, 58, 62], [43, 55, 58, 62], [45, 57, 61, 64]],
  ch5: [[41, 57, 60, 65], [36, 55, 60, 64], [34, 53, 58, 62], [41, 57, 60, 69]],
};
for (const c of data.chapters) {
  const set = CHORDS[c.id];
  const n = Math.round(c.frames / 240);
  const len = c.frames / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [c.start + i * len, c.start + (i + 1) * len + 14];
    const k = i === n - 1 && c.id === "ch5" ? set[3] : set[i % 4];
    s.pad(a, b, k.map(HZ), 0.024);
    k.slice(1).forEach((m, j) => s.pluck(a + 30 + j * 45, HZ(m + 12), 0.03, [-0.5, 0.4, 0][j], 2.4)); // sparse bells
  }
  if (c.start) {
    s.rise(c.start - 26, c.start + 2, 0.1);
    s.boom(c.start + 4, 0.3);
  }
}
const ping = (f, m = 81, g = 0.1) => s.pluck(f, HZ(m), g, 0, 3.4);
const click = (f, g = 0.09, pan = 0) => s.add(f, 0.05, (t) => Math.sin(2 * Math.PI * 2300 * t) * Math.exp(-t * 130) * g, pan);
ping(at("hook", "blue dot")); ping(at("hook", "physics problem"), 76, 0.07);
s.boom(at("hook", "out of the city"), 0.2);
s.boom(at("ch1", "hear the bang") + 12, 0.45);
["thousandth of a second and", "millionth of a second Three", "billionth of a second one"].forEach((p, i) => ping(at("ch1", p), 72 + i * 5, 0.09));
ping(at("ch1", "line up"), 84, 0.11);
ping(at("ch2", "giant sphere"), 67); ping(at("ch2", "make a circle"), 72); ping(at("ch2", "just two points"), 76); ping(at("ch2", "standing"), 81, 0.11);
s.rise(at("ch3", "Keep going"), at("ch3", "single point"), 0.13); // the four spheres close in
[55, 62, 67, 71, 79].forEach((m, i) => s.pluck(at("ch3", "single point") + i * 2, HZ(m), 0.11, (i - 2) * 0.25, 1.5));
s.boom(at("ch3", "single point"), 0.3);
for (let i = 0; i < 8; i++) { // two clocks that start together and part
  const f = at("ch3", "clocks in orbit") + i * 26;
  click(f, 0.1, -0.6);
  click(f - i * i * 0.28, 0.1, 0.6);
}
ping(at("ch4", "seven microseconds"), 69); ping(at("ch4", "forty-five microseconds"), 76); ping(at("ch4", "thirty-eight microseconds"), 81, 0.12);
click(at("ch4", "left it switched off"), 0.22); click(at("ch4", "switched the correction on"), 0.26); ping(at("ch4", "exactly right"), 81);
ping(at("ch5", "jumps"), 74); s.rise(at("ch5", "All of that"), at("ch5", "You are here"), 0.1);
[53, 60, 65, 69, 77].forEach((m, i) => s.pluck(at("ch5", "You are here") + i * 2, HZ(m), 0.1, (i - 2) * 0.25, 1.1));

const bed = path.join(root, "public/gps/bed.wav");
s.save(bed);
mixVoice({ voice: path.join(root, "public/voiceover/gps_narration.wav"), bed, out: path.join(root, "public/gps/mix.wav"), leadFrames: 0, totalFrames: data.total, bedVolume: 0.5 });
rmSync(bed);
