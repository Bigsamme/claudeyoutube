import React from "react";
import { clamp01, mix } from "./math";
import { camera } from "./Rig";
import { aim, type Board, type Enter, type Pt, type World } from "./storyboard";

/** Where the anchors of each scene are on screen: fixed points, or a function of the scene's own frame (Blender track, Rig). Unknown anchors count as standing where the eye rests. */
export type Spots = Record<string, Record<string, Pt> | ((anchor: string, f: number) => Pt | undefined)>;
export const spot = (spots: Spots | undefined, scene: string, anchor: string, f: number, W: number, H: number): Pt => { const s = spots?.[scene]; return (typeof s === "function" ? s(anchor, f) : s?.[anchor]) ?? aim(W, H); };
/** The spots of drawn worlds: rigSpots(board, { scale: MAP, mechanism: SKY }), scene: its Rig's world. */
export const rigSpots = (board: Board, worlds: Record<string, World>, [W, H] = board.size): Spots =>
  Object.fromEntries(Object.entries(worlds).map(([scene, world]) => [scene, (a: string, f: number): Pt | undefined => { if (!world[a]) return undefined; const p = camera(board, scene, world, f, W, H).at(a); return [p.x, p.y]; }]));

const GROW = 2.7, SEAM = 0.2; // how far a scale-through zooms; soft edge of a pan, share of the frame
/** the shape of the smaller picture. k 0: the whole of it, 1: a soft oval inside it. Its straight edges are feathered at once, so it never looks like a card. */
const iris = (k: number): React.CSSProperties => {
  const r = (73 - 23 * k).toFixed(2), d = Math.min(13, 90 * k).toFixed(2), edge = (to: string) => `linear-gradient(${to}, transparent 0%, #000 ${d}%, #000 calc(100% - ${d}%), transparent 100%)`;
  return { maskImage: `radial-gradient(ellipse ${r}% ${r}% at 50% 50%, #000 ${(100 - 62 * k ** 0.8).toFixed(2)}%, transparent 100%), ${edge("90deg")}, ${edge("180deg")}`, maskComposite: "intersect" };
};
/** the scale a picture needs so that no border shows when its point Q is moved to P */
export const need = (Q: Pt, P: Pt, W: number, H: number) => Math.max(1, P[0] / Q[0], (W - P[0]) / (W - Q[0]), P[1] / Q[1], (H - P[1]) / (H - Q[1]));
/** moves Q towards P, as far as a scale of 1.9 can cover */
const lock = (Q: Pt, P: Pt, W: number, H: number): [Pt, number] => { let k = 1; for (let i = 0; i < 24 && need(Q, [mix(Q[0], P[0], k), mix(Q[1], P[1], k)], W, H) > 1.9; i++) k *= 0.88; const p: Pt = [mix(Q[0], P[0], k), mix(Q[1], P[1], k)]; return [p, need(Q, p, W, H)]; };
export const place = (P: Pt, A: Pt, s: number) => `translate(${(P[0] - s * A[0]).toFixed(2)}px, ${(P[1] - s * A[1]).toFixed(2)}px) scale(${s.toFixed(5)})`;

/**
 * How one scene becomes the next when both hold the same anchor. u: 0..1 through the handoff, A and B: where that anchor stands in the old and in the new picture.
 * scale_through: the camera flies into (or back out of) the anchor until the next picture is there. pan: a whip pan along the axis, the anchor's height kept. anchor_lock: the picture changes while the anchor stays put, then glides to its new place.
 * Returns the styles of the old (out) and the new (into) picture, which of the two lies on top, and the motion blur in pixels.
 */
export const handoff = (h: Enter, u: number, A: Pt, B: Pt, W: number, H: number): { out: React.CSSProperties; into: React.CSSProperties; oldOnTop: boolean; blur: Pt } => {
  const e = u * u * (3 - 2 * u), speed = Math.sin(Math.PI * u), base = { transformOrigin: "0 0" }, axis = h.axis ?? "zoom_in";
  if (h.kind === "scale_through") {
    const P: Pt = [mix(A[0], B[0], e), mix(A[1], B[1], e)], into = axis === "zoom_in";
    const old = into ? GROW ** e : GROW ** -e, now = into ? GROW ** (e - 1) : GROW ** (1 - e), k = into ? 1 - e : e, soft = iris(k);
    return { oldOnTop: !into, blur: [0, 0], out: { ...base, transform: place(P, A, into ? Math.max(old, need(A, P, W, H)) : old), ...(into ? {} : { ...soft, opacity: clamp01((1 - u) * 3.4) }) }, into: { ...base, transform: place(P, B, into ? now : Math.max(now, need(B, P, W, H))), ...(into ? { ...soft, opacity: clamp01(u * 3.4) } : {}) } };
  }
  if (h.kind === "pan") {
    const side = axis === "pan_left" || axis === "pan_right", sign = axis === "pan_right" || axis === "tilt_down" ? 1 : -1, L = (side ? W : H) * sign, lap = 4 * SEAM * e * (1 - e); // lap: how far the two overlap, softly
    const most = (side ? H : W) * 0.12, off = Math.max(-most, Math.min(most, side ? B[1] - A[1] : B[0] - A[0])), cover = (d: number) => 1 + (2 * Math.abs(d)) / (side ? H : W); // the anchor's height (or side) runs through the whole pan
    const put = (along: number, across: number) => { const s = cover(across), [x, y] = side ? [along, across] : [across, along]; return `translate(${(x - ((s - 1) * W) / 2).toFixed(2)}px, ${(y - ((s - 1) * H) / 2).toFixed(2)}px) scale(${s.toFixed(5)})`; };
    const lead = `linear-gradient(${side ? (sign > 0 ? "90deg" : "270deg") : sign > 0 ? "180deg" : "0deg"}, transparent 0%, #000 ${(lap * 100).toFixed(2)}%)`;
    return { oldOnTop: false, blur: side ? [46 * speed ** 2, 0] : [0, 60 * speed ** 2], out: { ...base, transform: put(-L * (e - lap), off * e) }, into: { ...base, transform: put(L * (1 - e), -off * (1 - e)), ...(u < 1 ? { maskImage: lead } : {}) } };
  }
  const P: Pt = [mix(A[0], B[0], e), mix(A[1], B[1], e)], [p, s] = lock(A, P, W, H), [q, t] = lock(B, P, W, H);
  return { oldOnTop: false, blur: [0, 0], out: { ...base, transform: place(p, A, s) }, into: { ...base, transform: place(q, B, t), opacity: clamp01(u * 2.6 - 0.1) } };
};

/** Motion blur for the pans, for filter: url(#whip) on whatever holds both pictures. */
export const Whip: React.FC<{ blur: Pt }> = ({ blur }) => <svg width={0} height={0} style={{ position: "absolute" }}><filter id="whip" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${blur[0].toFixed(1)} ${blur[1].toFixed(1)}`} /></filter></svg>;
