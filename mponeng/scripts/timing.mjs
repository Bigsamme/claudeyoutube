// Voice word timestamps -> src/timing.json: frame of every word (for captions) and of every scene cut. Lead 15 frames, tail 58.
import { readFileSync, writeFileSync } from "node:fs";
const raw = JSON.parse(readFileSync("mponeng/public/voiceover/words.json", "utf8"));
const words = (raw.words ?? raw).filter((w) => (w.type ?? "word") === "word");
const LEAD = 15, TAIL = 85, FPS = 30;
const f = (s) => LEAD + Math.round(s * FPS);
const W = words.map((w) => ({ t: w.text, s: f(w.start), e: f(w.end) }));
const find = (phrase, nth = 0) => {
  const p = phrase.toLowerCase().split(" "), k = W.map((w) => w.t.toLowerCase().replace(/[^\w'-]/g, ""));
  let n = 0;
  for (let i = 0; i <= k.length - p.length; i++) if (p.every((q, j) => k[i + j] === q) && n++ === nth) return i;
  throw new Error("cue not found: " + phrase);
};
const at = (phrase, nth) => W[find(phrase, nth)].s;
const total = W[W.length - 1].e + TAIL;
const cuts = { hook: 0, map: at("this is mponeng"), alive: at("and down in the dark"), ride: at("just getting") - 12, heat: at("and down there"), ice: at("so the mine fights"),
  stroke: at("without it"), scale: at("so how deep") - 12, seam: at("all of that"), water: at("but gold") - 12, age: at("water sealed off"), moab: at("and in the same"),
  life: at("then they looked") - 12, eat: at("so what does") - 6, name: at("scientists named"), sun: at("almost everything") - 12, solo: at("this doesn't"), worlds: at("so if life"), end: total };
writeFileSync("mponeng/src/timing.json", JSON.stringify({ total, cuts, words: W }, null, 0));
console.log(total, cuts);
