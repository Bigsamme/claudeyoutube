// Music bed for the Kola film, ducked under the narration -> kola/public/mix.wav (-14 LUFS, ready for Shorts).
import { readFileSync } from "node:fs";
import { createSynth, mixVoice } from "../../templates/audio/synth.mjs";

const { total, cuts: c } = JSON.parse(readFileSync("kola/src/timing.json", "utf8"));
const s = createSynth(total);
const LOW = [55, 82.41, 110];         // A minor drone: cold, deep
const DARK = [51.91, 77.78, 103.83];  // G#: tension for the surprises
s.pad(0, c.heat, LOW, 0.05);
s.pad(c.heat - 30, c.myth, DARK, 0.05);
s.pad(c.myth - 30, c.earth, LOW, 0.045);
s.pad(c.earth - 30, total, [55, 82.41, 130.81, 164.81], 0.05); // opens up for the ending
for (const k of ["map", "scale", "heat", "water", "fossils", "layer", "mud", "myth", "cap", "earth"]) s.boom(c[k], 0.16);
s.rise(c.heat - 45, c.heat, 0.07);
s.rise(c.earth - 45, c.earth, 0.06);
s.save("kola/public/bed.wav");
mixVoice({ voice: "kola/public/voiceover/narration.mp3", bed: "kola/public/bed.wav", out: "kola/public/mix.wav", leadFrames: 15, totalFrames: total });
console.log("mix.wav written,", total, "frames");
