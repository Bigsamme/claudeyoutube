import React from "react";
import { useVideoConfig } from "remotion";
import { sans } from "./fonts";
import { clamp01, ramp } from "./math";
import { type At, inside, useBeat } from "./Rig";
import { Ghost, Level, Marks } from "./Scale";

const LIGHT = "#F4EFE4", AMBER = "#FFC21A", DARK = "#0E1318";
/** as many decimals as the distance of the marks needs, so that no two marks ever read the same */
const digits = (v: number, step: number) => { const [a, b] = v.toFixed(Math.max(0, -Math.floor(Math.log10(step) + 1e-9))).split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b ? `.${b}` : ""); };
/** 1, 2 or 5 times a power of ten, so that the marks stand at least `room` pixels apart */
const stepFor = (px: number, room: number) => { const raw = room / Math.max(1e-9, px), p = 10 ** Math.floor(Math.log10(raw)); return p * ([1, 2, 5, 10].find((k) => k * p >= raw) ?? 10); };

/**
 * A depth or height gauge without a box: a rail at the edge of the picture whose marks lie at the TRUE height of each value in the scene, so they run past as the camera falls, and thin out as it pulls back.
 * at: where a value stands on screen, e.g. (km) => track(json, [0, 0, -km], f) on a Blender shot or (m) => cam.at([0, m]) in a Rig. to: how far the scale goes. value: what has been reached now (tie it to the words with ramp); an amber line grows to it.
 * x: the rail. side: 1 marks to the right, -1 to the left. unit: written after every number. t: 0..1 slides in. Its numbers belong to the beat's text layer: they are written only in beats with a label, never beside captions.
 */
export const DepthAxis: React.FC<{ at: (v: number) => At; to: number; value: number; x?: number; side?: 1 | -1; unit?: string; t?: number; size?: number; room?: number }> = ({ at, to, value, x = 78, side = 1, unit = "m", t = 1, size = 38, room = 190 }) => {
  const { width: W, height: H } = useVideoConfig(), { text } = useBeat(), o = clamp01(t); if (o <= 0) return null;
  const top = at(0), end = at(to), s = Math.abs(end.y - top.y) / to, big = stepFor(s, room), small = big / 5, y0 = Math.max(-20, Math.min(top.y, end.y)), y1 = Math.min(H + 20, Math.max(top.y, end.y)), now = at(value).y;
  const seen = Array.from({ length: Math.min(4000, Math.floor(to / small + 1e-6) + 1) }, (_, i) => i).map((i) => ({ i, v: i * small, y: top.y + ((end.y - top.y) * i * small) / to })).filter((m) => m.y > -40 && m.y < H + 40), num = { fontFamily: sans, fontWeight: 600, fontVariantNumeric: "tabular-nums", paintOrder: "stroke fill", stroke: DARK, WebkitTextStroke: `9px ${DARK}` } as const;
  return (
    <Marks><g opacity={o} transform={`translate(${(side * (1 - o) * -90).toFixed(1)} 0)`} strokeLinecap="round" fill="none">
      {y1 > y0 ? <><path d={`M${x} ${y0}V${y1}`} stroke={DARK} strokeWidth={12} opacity={0.45} /><path d={`M${x} ${y0}V${y1}`} stroke={LIGHT} strokeWidth={4} opacity={0.75} /></> : null}
      {seen.map(({ i, y }) => <path key={i} d={`M${x} ${y.toFixed(1)}h${side * (i % 5 ? 18 : 40)}`} stroke={LIGHT} strokeWidth={i % 5 ? 3 : 5} opacity={i % 5 ? 0.6 : 0.95} />)}
      {value > 0 ? <><path d={`M${x} ${Math.max(-20, Math.min(H + 20, top.y))}V${Math.max(-20, Math.min(H + 20, now))}`} stroke={AMBER} strokeWidth={9} />{now > -30 && now < H + 30 ? <path d={`M${x} ${now}l${side * 30} -17v34Z`} fill={AMBER} stroke={DARK} strokeWidth={3} strokeLinejoin="round" /> : null}</> : null}
      {text.layer === "label" ? seen.filter((m) => m.i % 5 === 0 && m.i > 0).map(({ i, v, y }) => <text key={i} x={x + side * 54} y={y + size * 0.35} textAnchor={side > 0 ? "start" : "end"} fontSize={size} fill={v <= value ? AMBER : LIGHT} strokeWidth={9} opacity={inside(y, size * 0.6, W, H)} style={num}>{`${digits(v, big)} ${unit}`}</text>) : null}
    </g></Marks>
  );
};

/**
 * A known thing beside the subject, in the scene, at true size: the pale ghost rises from the ground, a level line leaves its tip, and an amber bracket marks what is left up to `of`.
 * foot: where it stands (track or cam.at). h: its real height, of: the height or depth it is compared with, from the same foot, both in world units. t: 0..1, tied to the words. w: its width as a share of its height. gapX: where the bracket stands on screen, from the foot. children: draws it for a height in pixels, foot at 0,0.
 */
export const Projection: React.FC<{ foot: At; h: number; of?: number; t: number; w?: number; o?: number; gapX?: number; children: (px: number) => React.ReactNode }> = ({ foot, h, of, t, w = 0.6, o = 0.6, gapX = 0, children }) => {
  const up = clamp01(t / 0.7), tip = foot.y - h * foot.s, goal = of === undefined ? tip : foot.y - of * foot.s, k = ramp(clamp01((t - 0.65) / 0.35), 0, 1), x = foot.x + gapX, y = tip + (goal - tip) * k;
  return (
    <Marks>
      <Ghost at={foot} h={h} t={up} o={o} w={w}>{children}</Ghost>
      {of !== undefined && k > 0 ? <><Level at={{ x, y: tip, s: foot.s }} t={k} from={foot.x - h * foot.s * w * 0.5} to={x + 40} /><path d={`M${x} ${tip}V${y}M${x - 20} ${y}H${x + 20}`} stroke={DARK} strokeWidth={15} strokeLinecap="round" opacity={0.5} /><path d={`M${x} ${tip}V${y}M${x - 20} ${y}H${x + 20}`} stroke={AMBER} strokeWidth={7} strokeLinecap="round" /></> : null}
    </Marks>
  );
};
