import React, { useId } from "react";
import { useVideoConfig } from "remotion";
import { sans } from "./fonts";
import { clamp01, ramp } from "./math";
import { type At, inside, useBeat, usePx } from "./Rig";

// Comparisons that stand IN the scene, on its own ground, instead of on a card of their own. All sizes are true: `at` says how many pixels one unit is at that spot.
// at: cam.at("anchor") in a Rig, track(json, "anchor", f) on a Blender shot. Use them inside an svg that fills the frame (<Marks>), not inside a Layer.
// Their numbers belong to the beat's text layer: they are only written in beats that carry a label, never beside captions.

const LIGHT = "#F4EFE4", AMBER = "#F2B33D", DARK = "#0E1318";
export const Marks: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>{children}</svg>;
const plain = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const num = { fontFamily: sans, fontWeight: 600, fontVariantNumeric: "tabular-nums", paintOrder: "stroke fill", stroke: DARK, WebkitTextStroke: `9px ${DARK}` } as const; // svg text draws `stroke`; the QA gate reads the outline from the other one

/** A known thing as a pale ghost at true size, standing on the ground at `at`. h: its real height (same unit as the world). children: draws it for a height in pixels, foot at 0,0, pointing up (Burj, Eiffel, a person). t: 0..1, it builds itself up from the ground. When the camera gets so close that it is far taller than the frame, it fades. */
export const Ghost: React.FC<{ at: At; h: number; t: number; o?: number; w?: number; children: (px: number) => React.ReactNode }> = ({ at, h, t, o = 0.6, w = 0.5, children }) => {
  const id = useId().replace(/\W/g, ""), { height } = useVideoConfig(), H = h * at.s, up = clamp01(t), seen = clamp01(2 - H / height); if (up <= 0 || H < 3 || seen <= 0) return null;
  return (
    <g transform={`translate(${at.x.toFixed(2)} ${at.y.toFixed(2)})`} opacity={seen}>
      <ellipse rx={H * w * 0.62 * up} ry={H * w * 0.09 * up} fill={LIGHT} opacity={0.22 * o} />
      <clipPath id={id}><rect x={-H} y={-H * 1.04 * up} width={2 * H} height={H * 1.04 * up + 8} /></clipPath>
      <g clipPath={`url(#${id})`} opacity={o} style={{ filter: "grayscale(1) brightness(1.75) contrast(0.8) drop-shadow(0 0 2.5px rgba(255,255,255,0.95))" }}>{children(H)}</g>
      {up < 1 ? <path d={`M${-H * w * 0.6} ${-H * 1.04 * up}H${H * w * 0.6}`} stroke={AMBER} strokeWidth={5} strokeLinecap="round" /> : null}
    </g>
  );
};

/** A ruler that grows out of the ground: up for height, down (down) for depth. at: its foot. len: how far it goes, step: distance of the numbered marks, parts: small marks between them (all in world units). t: 0..1 grown. show: writes the numbers, e.g. (v) => `${v / 1000} km`. side: 1 marks to the right, -1 to the left. */
export const Ruler: React.FC<{ at: At; len: number; step: number; parts?: number; t: number; down?: boolean; side?: 1 | -1; color?: string; show?: (v: number) => string; size?: number }> = ({ at, len, step, parts = 5, t, down, side = 1, color = LIGHT, show = plain, size = 40 }) => {
  const { text } = useBeat(), { width: W, height: H } = useVideoConfig(), g = clamp01(t), L = len * g * at.s, d = down ? 1 : -1, small = step / parts; if (g <= 0) return null;
  const n = Math.floor((len * g) / small + 1e-6), y = (v: number) => at.y + d * v * at.s, gap = small * at.s, seen = (v: number) => y(v) > -60 && y(v) < H + 60;
  return (
    <g stroke={color} strokeLinecap="round" fill="none">
      <path d={`M${at.x} ${at.y}V${at.y + d * L}`} stroke={DARK} strokeWidth={14} opacity={0.5} /><path d={`M${at.x} ${at.y}V${at.y + d * L}`} strokeWidth={6} />
      <path d={`M${at.x - 15} ${at.y + d * (L - 17)}L${at.x} ${at.y + d * L}L${at.x + 15} ${at.y + d * (L - 17)}`} strokeWidth={6} stroke={AMBER} strokeLinejoin="round" />
      {Array.from({ length: n }, (_, i) => i + 1).filter((i) => seen(i * small) && (i % parts === 0 || gap > 7)).map((i) => { const big = i % parts === 0; return <path key={i} d={`M${at.x} ${y(i * small)}h${side * (big ? 40 : 20)}`} strokeWidth={big ? 6 : 3.5} />; })}
      {text.layer === "label" ? Array.from({ length: Math.floor((len * g) / step + 1e-6) }, (_, i) => (i + 1) * step).filter(seen).map((v) => <text key={v} x={at.x + side * 54} y={y(v) + size * 0.35} textAnchor={side > 0 ? "start" : "end"} fontSize={size} fill={color} strokeWidth={9} opacity={inside(y(v), size * 0.6, W, H)} style={num}>{show(v)}</text>) : null}
    </g>
  );
};

/** The outline of a known area laid on the ground at true size (a city, a country, a lake). d: closed path in world units; use it INSIDE a Layer. t: 0..1, the line is drawn, then the area fills. */
export const Footprint: React.FC<{ d: string; t: number; color?: string; fill?: number; width?: number }> = ({ d, t, color = LIGHT, fill = 0.2, width = 7 }) => {
  const px = usePx(), line = clamp01(t / 0.75), area = clamp01((t - 0.6) / 0.4); if (line <= 0) return null;
  return <g strokeLinejoin="round" fill="none"><path d={d} fill={color} fillOpacity={fill * area} stroke={DARK} strokeOpacity={0.55} strokeWidth={(width + 8) * px} pathLength={1} strokeDasharray={`${line} 1.01`} /><path d={d} stroke={color} strokeWidth={width * px} pathLength={1} strokeDasharray={`${line} 1.01`} /></g>;
};

/** A dashed level through the scene at an anchor's height (tree line, sea level, the layer the drill has reached), with a notch at the anchor. from, to: how far it runs on screen (by itself across all of it). t: 0..1 drawn. */
export const Level: React.FC<{ at: At; t: number; from?: number; to?: number; color?: string }> = ({ at, t, from = 0, to: end, color = AMBER }) => {
  const { width } = useVideoConfig(), to = end ?? width, k = ramp(clamp01(t), 0, 1); if (k <= 0) return null;
  return <g strokeLinecap="round"><path d={`M${at.x + (from - at.x) * k} ${at.y}H${at.x + (to - at.x) * k}`} stroke={DARK} strokeWidth={11} opacity={0.4} strokeDasharray="26 20" /><path d={`M${at.x + (from - at.x) * k} ${at.y}H${at.x + (to - at.x) * k}`} stroke={color} strokeWidth={5} strokeDasharray="26 20" /><circle cx={at.x} cy={at.y} r={11} fill={color} stroke={DARK} strokeWidth={4} /></g>;
};
