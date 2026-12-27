import timing from "./timing.json";

export type SceneKey = keyof typeof timing.cuts;
export const CUTS = timing.cuts;
export const WORDS = timing.words;
const norm = (s: string) => s.toLowerCase().replace(/[^\w'-]/g, "");

/** Absolute film frame where `phrase` starts being spoken, counting only from frame `after` (nth = 0 for the first time). */
export const wordAt = (phrase: string, nth = 0, after = 0) => {
  const p = phrase.toLowerCase().split(" ");
  let n = 0;
  for (let i = 0; i <= WORDS.length - p.length; i++) {
    if (WORDS[i].s < after) continue;
    if (p.every((q, j) => norm(WORDS[i + j].t) === q) && n++ === nth) return WORDS[i].s;
  }
  throw new Error(`cue not found: ${phrase}`);
};

/** Frame of `phrase` relative to the start of `scene` (searched from that scene's start), for use inside its Sequence. */
export const cue = (scene: SceneKey, phrase: string, nth = 0) => wordAt(phrase, nth, CUTS[scene]) - CUTS[scene];
