import { cue, cueEnd } from "./film";
export * from "./kit";
export const cueX = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
