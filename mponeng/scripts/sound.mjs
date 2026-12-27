// Music and effects for the Mponeng film, ducked under the narration -> mponeng/public/mix.wav (-14 LUFS).
import { readFileSync } from "node:fs";
import { createSynth, mixVoice } from "../../templates/audio/synth.mjs";

const { total, cuts: c, words } = JSON.parse(readFileSync("mponeng/src/timing.json", "utf8"));
const at = (p, after = 0) => { const q = p.split(" "); return words[words.findIndex((w, i) => w.s >= after && q.every((x, j) => words[i + j]?.t.toLowerCase().replace(/[^\w'-]/g, "") === x))].s; };
const TAU = Math.PI * 2;
const s = createSynth(total);
const LOW = [55, 82.41, 110], TENSE = [51.91, 77.78, 103.83], WARM = [65.41, 98, 130.81, 164.81], ALIEN = [58.27, 87.31, 116.54, 174.61];
s.pad(0, c.map, LOW, 0.05); s.pad(c.map - 20, c.alive, WARM, 0.035); s.pad(c.alive - 20, c.scale, TENSE, 0.048); s.pad(c.scale - 20, c.water, WARM, 0.036);
s.pad(c.water - 20, c.life, LOW, 0.046); s.pad(c.life - 20, c.sun, ALIEN, 0.046); s.pad(c.sun - 15, c.solo, [130.81, 164.81, 196], 0.04); s.pad(c.solo - 15, c.worlds, ALIEN, 0.045); s.pad(c.worlds - 25, total, [55, 82.41, 130.81, 196], 0.05);
for (const k of Object.keys(c)) if (!["hook", "end", "solo"].includes(k)) s.boom(c[k], 0.13);
// winch hum and guide-rail clatter in the two cage shots
for (const [a, b] of [[0, c.map], [c.ride, c.heat]]) { s.add(a, (b - a) / 30, (t, i, d) => (Math.sin(TAU * 47 * t) + 0.4 * Math.sin(TAU * 94.6 * t)) * 0.035 * Math.min(1, t * 4, (d - t) * 6)); for (let f = a + 4; f < b - 4; f += 9) s.chirp(f, 0.012, f % 2 ? 0.5 : -0.5, 900, 260, 0.05); }
s.rise(c.alive + 30, at("alive", c.alive), 0.05); s.rise(c.heat + 10, at("hot", c.heat), 0.06); s.rise(c.worlds - 40, c.worlds, 0.05);
for (let i = 0; i < 5; i++) { s.boom(at("almost", c.scale) + i * 6, 0.07); s.pluck(3377 - 73 + 8 + i * 12, 392 + i * 49, 0.05, 0, 5); }
for (let i = 0; i < 12; i++) s.pluck(at("twelve", c.scale) + i * 2, 330 + i * 28, 0.03, (i % 3) - 1, 7);
for (const [p, a, hz] of [["sixty-six", c.heat, 440], ["ice", c.ice, 1175], ["one species", c.life, 659], ["splits", c.eat, 988], ["hydrogen", c.eat, 784], ["audax", c.name, 523], ["mponeng", c.map, 587]]) s.pluck(at(p, a), hz, 0.07, 0, 3);
for (let i = 0; i < 22; i++) s.chirp(at("radiation", c.alive) + i * 2.3 + (i % 3), 0.02, ((i % 5) - 2) / 3, 3200, 1500, 0.012); // Geiger clicks
for (let i = 0; i < 34; i++) s.chirp(at("uranium", c.eat) + i * 2 + (i % 4), 0.02, ((i % 5) - 2) / 3, 3200, 1500, 0.012);
s.save("mponeng/public/bed.wav");
mixVoice({ voice: "mponeng/public/voiceover/narration.wav", bed: "mponeng/public/bed.wav", out: "mponeng/public/mix.wav", leadFrames: 15, totalFrames: total });
console.log("mix.wav", total);
