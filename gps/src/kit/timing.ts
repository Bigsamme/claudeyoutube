import data from "../timing.json";

export type ChapterId = "hook" | "ch1" | "ch2" | "ch3" | "ch4" | "ch5";
type Word = [string, number, number];
export const TOTAL = data.total;
export const CHAPTERS = data.chapters.map((c) => ({ ...c, id: c.id as ChapterId, words: c.words as unknown as Word[] }));
export const chapter = (id: ChapterId) => CHAPTERS.find((c) => c.id === id)!;
const norm = (s: string) => s.toLowerCase().replace(/[^\w']/g, "");

/**
 * Cue finder for one chapter. All frames are on the chapter's own clock.
 *   const { cue, end } = cues("ch2");
 *   cue("giant sphere")     frame where the phrase STARTS being spoken (nth = 1 for its second occurrence)
 *   end("giant sphere")     frame where its last word ends
 * Phrases are matched word for word against gps/script.md (punctuation and case ignored); a wrong phrase throws.
 */
export const cues = (id: ChapterId) => {
  const { words } = chapter(id);
  const key = words.map((w) => norm(w[0]));
  const find = (phrase: string, nth: number) => {
    const p = phrase.split(/\s+/).map(norm);
    let left = nth;
    for (let i = 0; i + p.length <= key.length; i++) {
      if (p.every((w, j) => key[i + j] === w) && left-- === 0) return [i, i + p.length - 1];
    }
    throw new Error(`"${phrase}" (nth=${nth}) is not in ${id}`);
  };
  return {
    cue: (phrase: string, nth = 0) => words[find(phrase, nth)[0]][1],
    end: (phrase: string, nth = 0) => words[find(phrase, nth)[1]][2],
  };
};
