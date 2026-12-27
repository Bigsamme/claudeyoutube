import data from "./track.json";

type XY = [number, number];
type Rec = { frame: number; hero: XY; spots?: XY[]; lanes?: XY[][]; runners?: XY[] };

/** On-screen positions exported from Blender, one record per frame of the film. */
export const track = data as unknown as Rec[];
export const at = (frame: number) => track[Math.max(0, Math.min(899, frame))];
