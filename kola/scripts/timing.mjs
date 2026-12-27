// Voice word timestamps -> src/timing.json: frame of every word (for captions) and of every scene cut. Lead 15 frames, tail 58.
import { readFileSync, writeFileSync } from "node:fs";
const raw = JSON.parse(readFileSync("kola/public/voiceover/words.json", "utf8"));
const words = (raw.words ?? raw).filter((w) => (w.type ?? "word") === "word");
const LEAD = 15, TAIL = 58, FPS = 30;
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
const cuts = { hook: 0, map: at("this is the kola"), scale: at("the hole is only"), heat: at("and the deeper"), water: at("surprise number two"),
  fossils: at("surprise number three"), layer: at("surprise number four"), mud: at("and the drilling mud"), myth: at("you might have"),
  cap: at("by 1992"), earth: at("twelve kilometres sounds"), end: total };
writeFileSync("kola/src/timing.json", JSON.stringify({ total, cuts, words: W }, null, 0));
console.log(total, cuts);
