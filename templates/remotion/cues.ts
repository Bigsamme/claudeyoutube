import type { Word } from "./Captions";

export type Timing = { total: number; cuts: Record<string, number>; words: Word[] };
const norm = (s: string) => s.toLowerCase().replace(/[^\w'-]/g, "");

/**
 * Frame lookups for a timing.json (night1/pipeline/voice.py writes it).
 * wordAt("four kilometers") = film frame the phrase starts; wordEnd = frame its last word ends; after = search from this film frame.
 * cue(scene, phrase, nth) / cueEnd = the same relative to the scene's start, for use inside its Sequence. Throws if the phrase is never spoken.
 */
export const makeCues = (t: Timing) => {
  const W = t.words.map((w) => norm(w.t));
  const at = (phrase: string, nth: number, after: number) => {
    const p = phrase.split(" ").map(norm);
    let n = 0;
    for (let i = 0; i <= W.length - p.length; i++) if (t.words[i].s >= after && p.every((q, j) => W[i + j] === q) && n++ === nth) return [i, i + p.length - 1];
    throw new Error(`cue not found: "${phrase}" after ${after}`);
  };
  const wordAt = (phrase: string, nth = 0, after = 0) => t.words[at(phrase, nth, after)[0]].s;
  const wordEnd = (phrase: string, nth = 0, after = 0) => t.words[at(phrase, nth, after)[1]].e;
  const start = (scene: string) => t.cuts[scene];
  return {
    wordAt, wordEnd, start,
    cue: (scene: string, phrase: string, nth = 0) => wordAt(phrase, nth, start(scene) - 1) - start(scene),
    cueEnd: (scene: string, phrase: string, nth = 0) => wordEnd(phrase, nth, start(scene) - 1) - start(scene),
  };
};
