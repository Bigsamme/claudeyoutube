import { mix } from "./math";

// The storyboard of a film (src/storyboard.json, written by night1/pipeline/continuity.py) and the camera that follows it.
// templates/blender/rig.py moves a Blender camera by the same rules: change both together.

export type Pt = [number, number];
export type Axis = "zoom_out" | "zoom_in" | "pan_left" | "pan_right" | "tilt_up" | "tilt_down" | "orbit" | "match_cut";
export type Media = "blender_3d" | "remotion_overlay" | "archival_plate" | "continuous_camera_rig";
export type Beat = {
  id: string; scene: string; from: number; to: number; start_s: number; end_s: number; duration_s: number; say: string; visual: string; enters: string;
  text: { layer: "caption" | "label" | "none"; show?: string[] };
  continuity: { act: string; camera_axis: Axis | null; entry_anchor: string | null; exit_anchor: string | null; media_mode: Media };
};
export type Enter = { kind: "cut" | "scale_through" | "pan" | "anchor_lock"; frames?: number; anchor?: string; axis?: Axis };
export type Board = { schema: number; film: string; fps: number; size: [number, number]; total: number; timed_by: string; declared: boolean; /** frames at the end that fly into the first picture */ loop?: number; sequences: { scene: string; act: string; method?: string; from: number; to: number; beats: string[]; media: Media[]; enter: Enter }[]; beats: Beat[] };

/** One text layer per beat, checked before anything is drawn: a label beat must say its words, a caption or silent beat must not have any. */
export const oneText = (b: Board) => { for (const { id, text: { layer, show = [] } } of b.beats) if ((layer === "label") !== show.some((s) => s.trim())) throw new Error(layer === "label" ? `${id} has a label without words` : `${id} has the ${layer === "caption" ? "captions" : "text layer none"} and the words "${show.join(" / ")}" as well: one text layer per beat`); };
/** The beat that runs at a film frame. */
export const beatAt = (b: Board, f: number) => b.beats.find((x) => f < x.to) ?? b.beats[b.beats.length - 1];

/** Where the eye rests: an anchor the camera holds stands here, a little above the middle of a vertical film because of the captions. */
export const aim = (W: number, H: number): Pt => [W / 2, Math.round(H * (H > W ? 0.43 : 0.46))];
/** A thing in a drawn world. x, y: where (world units, any unit you like: pixels, metres, kilometres). z: pixels per unit when the camera holds it. at: where in the frame it then stands (0..1 across and down), instead of `aim`. r: roll in degrees. */
export type Place = { x: number; y: number; z: number; at?: Pt; r?: number };
export type World = Record<string, Place>;
/** Where the camera is: the world point at `aim`, pixels per unit, roll, and the sideways step of an orbit (world units). */
export type View = { x: number; y: number; z: number; r: number; o: number };
export type Key = { f: number; v: View };

const hold = (p: Place, W: number, H: number): View => { const [ax, ay] = aim(W, H), [x, y] = p.at ? [p.at[0] * W, p.at[1] * H] : [ax, ay]; return { x: p.x - (x - ax) / p.z, y: p.y - (y - ay) / p.z, z: p.z, r: p.r ?? 0, o: 0 }; };
/** A beat that stays with one thing still moves: about 7% closer or further a second, or a slow drift. */
const nudge = (v: View, axis: Axis | null, sec: number, W: number, H: number): View => {
  const k = Math.exp(0.07 * sec), w = (0.05 * W * sec) / v.z, h = (0.035 * H * sec) / v.z;
  switch (axis) {
    case "zoom_in": return { ...v, z: v.z * k };
    case "zoom_out": return { ...v, z: v.z / k };
    case "pan_left": return { ...v, x: v.x - w };
    case "pan_right": return { ...v, x: v.x + w };
    case "tilt_up": return { ...v, y: v.y - h };
    case "tilt_down": return { ...v, y: v.y + h };
    case "orbit": return { ...v, o: v.o + 1.6 * w };
    default: return { ...v, z: v.z * Math.sqrt(k) };
  }
};
/** The camera has to do what the storyboard says: a zoom_out whose anchors lead closer is a mistake in one of the two. */
const honest = (x: Beat, a: View, b: View, W: number, H: number) => {
  const q = Math.sqrt(a.z * b.z), dz = Math.log(b.z / a.z), dx = ((b.x - a.x) * q) / W, dy = ((b.y - a.y) * q) / H, c = x.continuity;
  const fine = { zoom_in: dz > 0.02, zoom_out: dz < -0.02, pan_right: dx > 0.02, pan_left: dx < -0.02, tilt_up: dy < -0.02, tilt_down: dy > 0.02, orbit: true, match_cut: true }[c.camera_axis ?? "orbit"];
  if (!fine) throw new Error(`${x.id} says ${c.camera_axis}, but the way from ${c.entry_anchor} to ${c.exit_anchor} leads elsewhere: change the axis in beats.txt or the places of the anchors`);
};
/** The camera's stations through the beats of one act, frames counted from the start of the scene. Every beat begins exactly where the one before it ended. */
export const route = (b: Board, scene: string, world: World, W: number, H: number): Key[] => {
  const beats = b.beats.filter((x) => x.scene === scene);
  if (!beats.length) throw new Error(`the storyboard has no scene ${scene}`);
  const place = (id: string, name: string | null) => { const p = name ? world[name] : undefined; if (!p) throw new Error(`${id} needs the anchor ${name}, but this world only has ${Object.keys(world).join(", ")}`); return hold(p, W, H); };
  const t0 = beats[0].from, out: Key[] = [{ f: beats[0].from - t0, v: place(beats[0].id, beats[0].continuity.entry_anchor) }];
  for (const x of beats) {
    const { camera_axis: axis, entry_anchor: a, exit_anchor: z } = x.continuity, p = out[out.length - 1].v, sec = (x.to - x.from) / b.fps;
    const v = a === z ? nudge(p, axis, sec, W, H) : { ...place(x.id, z), o: axis === "orbit" ? nudge(p, axis, sec, W, H).o : p.o };
    if (a !== z) honest(x, p, v, W, H);
    out.push({ f: x.to - t0, v });
  }
  return out;
};
/** Position on the straight way between two stations. A zoom keeps an even speed for the eye and turns about one fixed point, as a real camera does. */
const leg = (K: Key[], f: number, ease: number): View => {
  let i = 0; while (i < K.length - 2 && f >= K[i + 1].f) i++;
  const { f: f0, v: a } = K[i], { f: f1, v: b } = K[i + 1], u = (f - f0) / Math.max(1, f1 - f0);
  const e = u < 0 ? (1 + 2 * ease) * u : u > 1 ? 1 + (1 - ease) * (u - 1) : (1 - ease) * u + ease * (1 - (1 - u) ** 3);
  const h0 = 1 / a.z, h1 = 1 / b.z, k = Math.log(h1 / h0), h = h0 * Math.exp(k * e), w = Math.abs(k) < 0.01 ? e : (h - h0) / (h1 - h0);
  return { x: mix(a.x, b.x, w), y: mix(a.y, b.y, w), z: 1 / h, r: mix(a.r, b.r, e), o: mix(a.o, b.o, e) };
};
const SOFT = Array.from({ length: 19 }, (_, i) => Math.exp(-(((i - 9) / 5) ** 2) / 2)), SUM = SOFT.reduce((a, v) => a + v, 0);
/** The camera at frame f of the scene. It never stops: each beat starts with a push and glides on (ease 0: even speed, 1: comes to rest), and the turns between beats are rounded off over half a second. Before the first and after the last station it keeps going. */
export const follow = (K: Key[], f: number, ease = 0.6): View => {
  const s = { x: 0, y: 0, l: 0, r: 0, o: 0 };
  SOFT.forEach((w, i) => { const v = leg(K, f + i - 9, ease), q = w / SUM; s.x += v.x * q; s.y += v.y * q; s.l += Math.log(v.z) * q; s.r += v.r * q; s.o += v.o * q; });
  return { x: s.x, y: s.y, z: Math.exp(s.l), r: s.r, o: s.o };
};
