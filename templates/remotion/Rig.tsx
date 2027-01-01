import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sans } from "./fonts";
import { clamp01, ramp, springAt } from "./math";
import { aim, beatAt, type Board, follow, type Pt, route, type View, type World } from "./storyboard";

/** Film.tsx puts every scene in here, so the pieces below know which act and beat they are in. */
export const ActContext = createContext<{ board: Board; scene: string } | null>(null);
const useAct = () => { const a = useContext(ActContext); if (!a) throw new Error("this piece needs a storyboard: give Film the prop `board`"); return a; };

/** The beat that runs now: its text layer and camera, f = frames since it began, n = its length, t = 0..1 through it, from = its first frame on the scene's clock. */
export const useBeat = () => {
  const { board, scene } = useAct(), f = useCurrentFrame(), q = board.sequences.find((s) => s.scene === scene)!, b = beatAt(board, Math.min(f + q.from, q.to - 1)), from = b.from - q.from, n = b.to - b.from;
  return { ...b, from, to: from + n, n, f: f - from, t: clamp01((f - from) / n), first: q.beats[0] === b.id, last: q.beats[q.beats.length - 1] === b.id, opening: board.beats[0].id === b.id, enter: q.enter };
};

/** A point on screen and how many pixels one world unit is there. From `cam.at` in a Rig, or from the track of a Blender camera (`track`). */
export type At = { x: number; y: number; s: number };
export type Cam = { view: View; W: number; H: number; /** one layer: scale, centre, sideways shift, how near (0 = at the lens) */ layer: (dz: number) => { s: number; cx: number; cy: number; sx: number; near: number }; /** a named anchor or a world point, on screen; dz: the depth of its layer */ at: (p: string | Pt, dz?: number) => At };

/** The camera of one drawn world at a frame of its scene. home: the view in which all layers lie exactly as they are drawn (the first one by itself). */
export const camera = (board: Board, scene: string, world: World, f: number, W: number, H: number, ease?: number, home?: View): Cam => {
  const keys = route(board, scene, world, W, H), v = follow(keys, f, ease), h = home ?? keys[0].v, [ax, ay] = aim(W, H), q = v.z / h.z, a = (v.r * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)];
  const layer = (dz: number) => { const near = 1 / q + dz, k = dz ? Math.max(0.02, near) : near; return { s: (h.z * (1 + dz)) / k, cx: h.x + (v.x - h.x) / (1 + dz), cy: h.y + (v.y - h.y) / (1 + dz), sx: v.o * h.z * (q - 1 / k), near }; };
  const at = (p: string | Pt, dz = 0): At => { const w = typeof p === "string" ? world[p] : { x: p[0], y: p[1] }; if (!w) throw new Error(`no anchor ${p} in this world`); const l = layer(dz), x = (w.x - l.cx) * l.s, y = (w.y - l.cy) * l.s; return { x: ax + l.sx + x * c - y * s, y: ay + x * s + y * c, s: l.s }; };
  return { view: v, W, H, layer, at };
};
const CamContext = createContext<Cam | null>(null);
export const useCam = () => { const c = useContext(CamContext); if (!c) throw new Error("useCam, Layer and the marks of a world belong inside a Rig"); return c; };

/**
 * A drawn 2.5D world with ONE camera for a whole act. The storyboard moves it: each beat goes from its entry anchor to its exit anchor along its axis, and starts where the beat before ended.
 * world: the anchors and where they are ({ blast_site: { x, y, z } }, see Place in storyboard.ts). Draw the world once, in world units, in Layers; it stays sharp at any zoom. ease: 0 even speed, 0.6 as usual, 1 comes to rest.
 */
export const Rig: React.FC<{ world: World; ease?: number; home?: View; children: React.ReactNode }> = ({ world, ease, home, children }) => {
  const { board, scene } = useAct(), f = useCurrentFrame(), { width: W, height: H } = useVideoConfig();
  const cam = useMemo(() => camera(board, scene, world, f, W, H, ease, home), [board, scene, world, f, W, H, ease, home]);
  return <CamContext.Provider value={cam}>{children}</CamContext.Provider>;
};

const PxContext = createContext(1);
/** World units per screen pixel in this Layer: strokeWidth={5 * px} stays 5 pixels wide at any zoom. */
export const usePx = () => useContext(PxContext);
/** One sheet of the world, SVG children in world units. dz: how far behind the anchors it lies, as a share of the camera's first distance (0.5 hills, 4 sky, -0.3 branches in front); it moves slower or faster than the anchors by itself. */
export const Layer: React.FC<{ dz?: number; o?: number; children: React.ReactNode }> = ({ dz = 0, o = 1, children }) => {
  const cam = useCam(), l = cam.layer(dz), [ax, ay] = aim(cam.W, cam.H), show = o * (dz < 0 ? clamp01((l.near - 0.03) / 0.14) : 1);
  if (show <= 0) return null;
  return <svg width={cam.W} height={cam.H} style={{ position: "absolute", left: 0, top: 0, opacity: show }}><g transform={`translate(${(ax + l.sx).toFixed(3)} ${ay}) rotate(${cam.view.r.toFixed(3)}) scale(${l.s.toPrecision(8)}) translate(${(-l.cx).toPrecision(9)} ${(-l.cy).toPrecision(9)})`}><PxContext.Provider value={1 / l.s}>{children}</PxContext.Provider></g></svg>;
};

/** The camera of a Blender act, frame by frame (src/tracks/SCENE.json, written by templates/blender/rig.py): position, the point it looks at, vertical field of view and roll in degrees. */
export type Track = { size: number[]; points: Record<string, number[]>; cam: number[][] };
/** Where an anchor of a Blender set, or any point [x, y, z] in it, stands on screen at a frame of the scene, and how many pixels one unit is there. So a ghost, a ruler or a ring can stand on the real ground. */
export const track = (t: Track, p: string | [number, number, number], f: number): At => {
  const q = typeof p === "string" ? t.points[p] : p; if (!q) throw new Error(`the Blender track has no ${p}, only ${Object.keys(t.points).join(", ")}`);
  const [lx, ly, lz, tx, ty, tz, fov, roll] = t.cam[Math.max(0, Math.min(t.cam.length - 1, Math.round(f)))], [W, H] = t.size, [ax, ay] = aim(W, H), dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const n = Math.hypot(lx - tx, ly - ty, lz - tz), B = [(lx - tx) / n, (ly - ty) / n, (lz - tz) / n], h = Math.max(1e-9, Math.hypot(B[0], B[1])), r = [-B[1] / h, B[0] / h, 0], u = [-B[2] * r[1], B[2] * r[0], B[0] * r[1] - B[1] * r[0]];
  const a = (roll * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], R = r.map((v, i) => c * v + s * u[i]), U = u.map((v, i) => c * v - s * r[i]), d = [q[0] - lx, q[1] - ly, q[2] - lz], F = H / 2 / Math.tan((fov * Math.PI) / 360) / Math.max(1e-3, -dot(d, B));
  return { x: ax + F * dot(d, R), y: ay - F * dot(d, U), s: F };
};

/** 1 inside the picture and above the caption band (SafeZone.tsx), 0 outside, soft in between. y, r: middle and half height of a line of text. */
export const inside = (y: number, r: number, W: number, H: number) => clamp01((y - r - 6) / 40) * clamp01((H * (H > W ? 0.82 : 0.88) - y - r) / 40);

/**
 * The words of the running beat, taken from the text column of beats.txt, in the picture. In a beat whose text layer is the captions it draws nothing, so one fact never stands on screen twice.
 * It stands until the beat's last word is out; in the last beat of an act it leaves with the picture. Where a moving camera carries it into the caption band or off the top or bottom, it fades by itself. i: which of several ("A / B"). x, y: the middle of the line (or its left/right end with align); usually cam.at("anchor"). at: frame of the scene it lands on, by itself when the beat begins (after a handoff has settled; on frame 0 of a film it simply stands there). text: only for counting numbers, which must end on the storyboard's words.
 */
export const Label: React.FC<{ i?: number; x: number; y: number; size?: number; at?: number; align?: "l" | "c" | "r"; color?: string; edge?: string; text?: string }> = ({ i = 0, x, y, size = 84, at, align = "c", color = "#FFFFFF", edge = "#0E1318", text }) => {
  const b = useBeat(), f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), words = b.text.layer === "label" ? b.text.show?.[i] : undefined; if (!words) return null;
  const start = at ?? b.from + (b.first && !b.opening ? Math.max(2, (b.enter.frames ?? 0) - 4) : 2), s = b.opening && at === undefined ? 1 : springAt(f, start - 1, 17, 200), gone = b.last ? ramp(f, b.to, b.to + 5) : ramp(f, b.to - 2, b.to + 1, (t) => t), o = Math.min(1, s * 1.8) * (1 - gone) * inside(y, size * 0.6, W, H); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(${align === "l" ? 0 : align === "c" ? -50 : -100}%,-50%) scale(${0.7 + 0.3 * s})`, transformOrigin: align === "l" ? "0% 50%" : align === "c" ? "50% 50%" : "100% 50%", fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.08, whiteSpace: "nowrap", color, WebkitTextStroke: `${Math.max(8, size * 0.13)}px ${edge}`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums", opacity: o }}>{text ?? words}</div>;
};
