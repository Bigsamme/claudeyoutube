// Music and effects for one film, ducked under its narration -> night1/SLUG/public/mix.wav (-14 LUFS).   node night1/pipeline/sound.mjs SLUG
// Each scene's mood (beats.txt) picks a four-chord loop and a quiet arpeggio. Scene cuts get a soft hit, every number checked in qa*.json a bell on its word.
// Extra effects: night1/SLUG/sound.json = [["boom"|"bell"|"rise"|"tick"|"rumble"|"water"|"wind", "spoken phrase", volume, seconds?, fromFrame?], ...]
import { existsSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
import { createSynth, mixVoice } from "../../templates/audio/synth.mjs";
const slug = process.argv[2], D = `night1/${slug}/`, J = (f) => JSON.parse(readFileSync(D + f, "utf8"));
const { total, cuts, words } = J("src/timing.json"), scenes = J("src/scenes.json");
const norm = (s) => s.toLowerCase().replace(/[^\w'-]/g, ""), W = words.map((w) => norm(w.t));
const find = (p, after = 0) => { const q = p.split(" ").map(norm); const i = W.findIndex((_, i) => words[i].s >= after && q.every((x, j) => W[i + j] === x)); if (i < 0) throw new Error(`never spoken: ${p}`); return [words[i].s, words[i + q.length - 1].e]; };
const s = createSynth(total), n = (m) => 440 * 2 ** ((m - 69) / 12), TAU = Math.PI * 2;
// [chords as midi notes], arpeggio step in frames, pad volume, arpeggio volume
const MOOD = {
  low: [[[33, 45, 52, 60], [29, 41, 48, 57], [36, 43, 52, 60], [31, 43, 50, 59]], 30, 0.034, 0.016],
  tense: [[[33, 45, 48, 52], [32, 44, 47, 52], [29, 41, 48, 53], [28, 40, 47, 52]], 15, 0.034, 0.015],
  warm: [[[36, 48, 55, 64], [33, 45, 55, 60], [29, 41, 53, 60], [31, 43, 55, 62]], 20, 0.03, 0.02],
  bright: [[[36, 48, 55, 64], [31, 43, 55, 62], [33, 45, 57, 64], [29, 41, 57, 65]], 15, 0.028, 0.022],
  alien: [[[34, 46, 53, 61], [30, 42, 54, 61], [32, 44, 51, 60], [37, 44, 53, 61]], 30, 0.034, 0.02],
};
let k = 0;
scenes.forEach((sc, i) => {
  const a = cuts[sc.key], b = i + 1 < scenes.length ? cuts[scenes[i + 1].key] : total, [ch, step, pv, av] = MOOD[sc.mood];
  const parts = Math.max(1, Math.round((b - a) / 240));
  for (let p = 0; p < parts; p++) {
    const f0 = Math.round(a + ((b - a) * p) / parts), f1 = Math.round(a + ((b - a) * (p + 1)) / parts), c = ch[p % 4];
    s.pad(Math.max(0, f0 - 10), f1 + 5, c.map(n), pv);
    const up = [c[1] + 24, c[2] + 24, c[3] + 12, c[2] + 24, c[3] + 24, c[2] + 24, c[3] + 12, c[1] + 24];
    for (let f = f0, j = 0; f < f1 - 4; f += step, j++) if ((j * 7 + k) % 8 !== 3) s.pluck(f, n(up[j % 8]), av * (j % 4 ? 0.7 : 1), ((j % 5) - 2) / 3, 5);
    k++;
  }
  if (i) { s.boom(a, 0.12); s.rise(a - 18, a, 0.03); }
});
s.boom(0, 0.2);
const dir = readdirSync(D).filter((f) => /^qa(\.[A-Z])?\.json$/.test(f)), seen = new Set();
for (const q of dir) for (const c of J(q).checks ?? []) { const e = find(c.say, c.from ?? 0)[1]; if (!seen.has(e)) { seen.add(e); s.pluck(e - 3, n(76), 0.04, 0, 4); s.pluck(e, n(83), 0.03, 0.3, 4); } }
const noise = (sec, f, g, cut, wob) => { let lp = 0, l2 = 0; s.add(f, sec, (t, i, d) => { lp += cut * ((Math.sin(i * 12.9898) * 43758.5453) % 1 - lp); l2 += cut * (lp - l2); return l2 * g * 6 * Math.min(1, t * 2, (d - t) * 2) * (1 + wob * Math.sin(TAU * 0.7 * t)); }); };
for (const [kind, say, g, sec = 2, after = 0] of existsSync(D + "sound.json") ? J("sound.json") : []) {
  const [f] = find(say, after);
  if (kind === "boom") s.boom(f, g); else if (kind === "bell") s.pluck(f, n(79), g); else if (kind === "rise") s.rise(f - sec * 30, f, g);
  else if (kind === "tick") for (let i = 0; i < sec * 15; i++) s.chirp(f + i * 2, g, 0, 2600, 1300, 0.012);
  else if (kind === "rumble") noise(sec, f, g, 0.02, 0.3); else if (kind === "water") noise(sec, f, g, 0.12, 0.35); else if (kind === "wind") noise(sec, f, g, 0.05, 0.6);
  else throw new Error(kind);
}
s.save(D + "public/bed.wav");
mixVoice({ voice: D + "public/voiceover/narration.wav", bed: D + "public/bed.wav", out: D + "public/mix.wav", leadFrames: 15, totalFrames: total });
unlinkSync(D + "public/bed.wav");
console.log(slug, "mix.wav", (total / 30).toFixed(1), "s");
