import timing from "./timing.json";
import trackData from "./track.json";

type XY = [number, number];
type Rec = { frame: number; hero: XY; focus: XY; marks: Record<string, XY> };

/** Cues, scenes and bat calls, all in film frames, derived from the narration's word timestamps. */
export const Q = timing.cue;
export const TOTAL = timing.total;
export const VOICE_AT = timing.lead;
export const SCENES = timing.scenes;
export const CALLS = timing.calls as Record<string, number[]>;
export const ALL_CALLS = Object.values(CALLS).flat().sort((a, b) => a - b);
export const CUTS = SCENES.slice(1).map((s) => s.start);

/** On-screen positions exported from Blender. */
const track = trackData as unknown as Rec[];
export const at = (frame: number) => track[Math.max(0, Math.min(TOTAL - 1, frame))];
