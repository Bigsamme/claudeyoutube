import React from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { cue, cueEnd } from "./film";
import { Glow, type Pt, smooth, Snow } from "./C_kit";

// Centimetres. The mud of the trench, shrimp-like amphipods about 5 cm long, and (squeezed together, not to scale) the long way up to the bright surface.
const HX = 16, HY = -4.4, TOP = -432, BODY = 5.4;
export const PLASTIC: World = { deep_floor: { x: -34, y: -3, z: 27, at: [0.5, 0.6] }, amphipod: { x: HX, y: HY, z: 118 }, plastic_thread: { x: HX + 0.15, y: HY - 0.35, z: 385 }, long_way_down: { x: HX, y: -212, z: 2.2 } };
const c = (p: string) => cue("plastic", p), e = (p: string) => cueEnd("plastic", p);
const N = 12, spine = (t: number): Pt => [-2.25 + 4.35 * t - 0.35 * Math.max(0, t - 0.75) * 3, 0.15 - 1.12 * Math.sin(Math.PI * (0.06 + 0.86 * t)) + 0.9 * Math.max(0, t - 0.62) ** 1.3], tall = (t: number) => 0.2 + 0.86 * Math.sin(Math.PI * clamp01(0.13 + 0.8 * t)) ** 0.9;
const off = (t: number, q: number): Pt => { const [x, y] = spine(t), [a, b] = [spine(t - 0.01), spine(t + 0.01)], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / n) * q, y + ((b[0] - a[0]) / n) * q]; };
const PLATES = Array.from({ length: N }, (_, i) => { const a = i / N, b = (i + 1.32) / N, B = Math.min(1.02, b), h = tall(a), g = tall(Math.min(1, b)), low = i > 0 && i < 8 ? 0.86 : 0.55; return smooth([off(a, -h * 0.52), off((a + B) / 2, -Math.max(h, g) * 0.57), off(B, -g * 0.52), off(B - 0.01, 0), off(B - 0.02, g * low * 0.9), off((a + B) / 2 + 0.01, h * low + 0.06), off(a + 0.01, h * low * 0.8), off(a + 0.012, 0)], true); });
const OUT = smooth([...Array.from({ length: 13 }, (_, i) => off(i / 12, -tall(i / 12) * 0.54)), ...Array.from({ length: 13 }, (_, i) => off(1 - i / 12, tall(1 - i / 12) * (1 - i / 12 > 0.68 ? 0.55 : 0.8)))], true);
const GUT = smooth(Array.from({ length: 15 }, (_, i) => off(0.05 + (i / 14) * 0.86, 0.02 + 0.05 * Math.sin(i * 1.7))));
const THREAD = smooth(Array.from({ length: 25 }, (_, i) => off(0.4 + (i / 24) * 0.26, 0.02 + 0.115 * Math.sin(i * 1.05) + 0.04 * Math.sin(i * 2.3))));
/** an amphipod, head to the left, 0,0 = the middle of its body. glass 0..1: how far one sees into it. full: the one we look at closely */
const Pod: React.FC<{ f: number; id: string; glass?: number; full?: boolean; thread?: number; tint?: string }> = ({ f, id, glass = 0, full, thread = 0, tint = "#F3DCC6" }) => {
  const legs = Array.from({ length: 7 }, (_, i) => { const t = 0.13 + i * 0.083, [x, y] = off(t, tall(t) * 0.74), w = 0.16 * Math.sin(f / 5 + i * 1.1), back = i > 3, L = back ? 0.62 + 0.13 * (i - 3) : 0.5 + 0.05 * i, s = back ? 1 : -1; return `M${x} ${y}Q${x + s * L * 0.75} ${y + L * 0.1 + w * 0.3} ${x + s * L * 0.62 + w * 0.4} ${y + L * 0.75}Q${x + s * L * 0.5 + w} ${y + L * 1.3} ${x + s * L * 0.2 + w} ${y + L * 1.75}`; }).join("");
  const swim = Array.from({ length: 3 }, (_, i) => { const [x, y] = off(0.72 + i * 0.075, 0.28), w = 0.2 * Math.sin(f / 3 + i); return `M${x} ${y}q${0.12 + w} ${0.32} ${0.32 + w} ${0.62}`; }).join(""), [tx, ty] = off(1, 0), a = 0.12 * Math.sin(f / 13);
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={legs} stroke={tint} strokeWidth={0.115} opacity={0.9} />{full ? <path d={legs} transform="translate(0.14 -0.06)" stroke="#C7AE9E" strokeWidth={0.1} opacity={0.5} /> : null}<path d={swim} stroke={tint} strokeWidth={0.1} opacity={0.75} />
    <path d={`M${tx} ${ty}l0.55 0.28M${tx} ${ty}l0.62 0.04M${tx - 0.1} ${ty + 0.1}l0.36 0.46`} stroke={tint} strokeWidth={0.12} />
    <path d={`M-2.32 -0.2Q-3.1 ${-1.05 + a} -4.3 ${-0.75 + 2 * a}M-2.38 -0.02Q-3.05 ${-0.35 + a} -3.7 ${0.25 + 2 * a}`} stroke={tint} strokeWidth={0.085} />
    <path d={OUT} fill={`url(#${id}b)`} opacity={mix(0.95, 0.5, glass)} />
    {full ? <><path d={GUT} stroke="#E8B27C" strokeWidth={0.52} opacity={0.35 + 0.2 * glass} /><path d={GUT} stroke="#8A5A33" strokeWidth={0.34} opacity={0.35 + 0.45 * glass} /><path d={GUT} stroke="#5C3A20" strokeWidth={0.26} strokeLinecap="butt" strokeDasharray="0.2 0.07 0.11 0.05 0.26 0.09" opacity={0.6 * glass} /></> : null}
    {thread > 0 ? <><path d={THREAD} stroke="#FF5A4A" strokeWidth={0.2} opacity={0.35 * clamp01(thread * 2)} /><path d={THREAD} stroke="#FF2A1F" strokeWidth={0.1} pathLength={1} strokeDasharray={`${clamp01(thread)} 1.01`} /><path d={THREAD} stroke="#FFB0A0" strokeWidth={0.024} transform="translate(-0.008 -0.016)" pathLength={1} strokeDasharray={`${clamp01(thread)} 1.01`} /></> : null}
    {full ? PLATES.map((p, i) => <path key={i} d={p} fill={`url(#${id}p)`} stroke="#FFF7EC" strokeWidth={0.028} strokeOpacity={0.85} opacity={mix(0.8, 0.42, glass)} />) : <path d={PLATES.filter((_, i) => i % 2).join("")} stroke="#FFFFFF" strokeWidth={0.05} opacity={0.4} />}
    <path d="M-2.5 0.1Q-2.72 -0.35 -2.3 -0.55Q-1.95 -0.72 -1.75 -0.5L-1.8 0.32Q-2.2 0.5 -2.5 0.1Z" fill={tint} fillOpacity={0.75} stroke="#FFF7EC" strokeWidth={0.03} /><ellipse cx={-2.22} cy={-0.2} rx={0.075} ry={0.12} fill="#C4583A" /><path d="M-2.45 0.18l-0.12 0.32M-2.28 0.28l-0.05 0.34" stroke={tint} strokeWidth={0.09} />
    {full ? <path d={smooth(Array.from({ length: 9 }, (_, i) => off(0.12 + i * 0.075, -tall(0.12 + i * 0.075) * 0.38)))} stroke="#FFFFFF" strokeWidth={0.07} opacity={0.75} /> : null}
  </g>;
};
const SWARM = Array.from({ length: 19 }, (_, i) => ({ x: -72 + i * 7.6 + 4 * random(`px${i}`), y: -2 - 9 * random(`py${i}`) ** 2, s: 0.75 + 0.7 * random(`ps${i}`), v: 0.02 + 0.05 * random(`pv${i}`), flip: random(`pf${i}`) > 0.55 })).filter((q) => Math.hypot(q.x - HX, (q.y - HY) * 1.4) > 8.5);
const FLOOR: Pt[] = Array.from({ length: 150 }, (_, i) => { const x = -600 + i * 8; return [x, 0.5 + 0.8 * Math.sin(i * 1.3) + 0.5 * Math.sin(i * 2.9)]; });
const Water: React.FC = () => <><defs><linearGradient id="plSea" gradientUnits="userSpaceOnUse" x1="0" y1={TOP} x2="0" y2="4">{([[0, "#7FE0E0"], [0.05, "#3BB0C6"], [0.2, "#17719A"], [0.42, "#0C3F63"], [0.7, "#07233A"], [0.93, "#0A2636"], [1, "#143C4C"]] as [number, string][]).map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</linearGradient><linearGradient id="plSky" gradientUnits="userSpaceOnUse" x1="0" y1={TOP - 90} x2="0" y2={TOP}><stop offset="0" stopColor="#9ED4EE" /><stop offset="1" stopColor="#F4F6E8" /></linearGradient><linearGradient id="plMud" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="26"><stop offset="0" stopColor="#B7A585" /><stop offset="0.18" stopColor="#6F6656" /><stop offset="1" stopColor="#17222B" /></linearGradient><linearGradient id="plShaft" gradientUnits="userSpaceOnUse" x1="0" y1={TOP} x2="0" y2="-150"><stop offset="0" stopColor="#E9FFF8" stopOpacity={0.4} /><stop offset="1" stopColor="#E9FFF8" stopOpacity={0} /></linearGradient></defs><rect x={-900} y={TOP - 400} width={1900} height={402} fill="url(#plSky)" /><rect x={-900} y={TOP} width={1900} height={-TOP + 40} fill="url(#plSea)" /></>;
const Surface: React.FC = () => { const f = useCurrentFrame(), w: Pt[] = Array.from({ length: 81 }, (_, i) => { const x = -600 + i * 16; return [x, TOP + 3.4 * Math.sin(x / 26 + f / 13) + 1.6 * Math.sin(x / 11 - f / 17)]; }); return <><path d={smooth(w) + `V${TOP + 14}H-600Z`} fill="#B9F1EC" opacity={0.7} /><path d={smooth(w)} fill="none" stroke="#FFFFFF" strokeWidth={2} />{Array.from({ length: 9 }, (_, i) => { const x = -420 + i * 105; return <path key={i} d={`M${x} ${TOP + 3}h34l-70 290h-70Z`} fill="url(#plShaft)" opacity={0.6 + 0.3 * Math.sin(f / 19 + i)} />; })}</>; };
type Junk = "bottle" | "bag" | "cup" | "net";
const Trash: React.FC<{ k: Junk; s: number }> = ({ k, s }) => <g transform={`scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
  {k === "bottle" ? <><path d="M-3 -17V-13Q-8 -10 -8 -4V14Q-8 18 -4 18H4Q8 18 8 14V-4Q8 -10 3 -13V-17Z" fill="#CFF3FA" fillOpacity={0.65} stroke="#FFFFFF" strokeWidth={1.3} /><rect x={-8} y={-2} width={16} height={9} fill="#2D7FC4" /><rect x={-3.8} y={-21} width={7.6} height={5} rx={1} fill="#E9483A" /><path d="M-5 -6V-3M-5 10V14" stroke="#FFFFFF" strokeWidth={1.5} /></> : null}
  {k === "bag" ? <><path d="M-12 -9Q-16 6 -9 16Q0 21 10 15Q15 4 11 -9L7 -19L4 -9Q0 -6 -4 -9L-8 -19Z" fill="#FFFFFF" fillOpacity={0.75} stroke="#FFFFFF" strokeWidth={1.2} /><path d="M-6 -4Q-9 6 -5 13M1 -4Q-1 6 2 14M7 -3Q9 5 6 11" stroke="#9FC4D0" strokeWidth={1.3} fill="none" /><circle cy={5} r={4.6} fill="#E9483A" opacity={0.8} /></> : null}
  {k === "cup" ? <><path d="M-8 -11H8L5.5 13H-5.5Z" fill="#F4F6F5" stroke="#B9C9CD" strokeWidth={0.8} /><path d="M-7 -3H7L6 5H-6Z" fill="#F2A53A" /><path d="M-9 -13H9V-10H-9Z" fill="#FFFFFF" stroke="#B9C9CD" strokeWidth={0.8} /><path d="M2 -13L6 -25" stroke="#E9483A" strokeWidth={2} /></> : null}
  {k === "net" ? <><path d="M-16 -8Q0 -16 16 -8Q19 8 6 14Q-8 18 -16 6ZM-15 -2Q0 -9 17 -1M-15 5Q0 -2 14 8M-9 -11Q-12 2 -6 14M0 -13Q-2 2 1 16M9 -11Q8 2 8 13" fill="none" stroke="#5FD0A5" strokeWidth={1.5} /></> : null}
</g>;
const JUNK: [Junk, number, number, number][] = [["bottle", -120, 28, 2.1], ["bag", 62, 52, 2.2], ["cup", -40, 84, 1.9], ["bottle", 178, 96, 1.8], ["net", -196, 128, 2.3], ["bag", -92, 158, 1.8], ["bottle", 96, 176, 1.6], ["cup", 226, 206, 1.4], ["bag", 34, 236, 1.4], ["bottle", -150, 252, 1.35], ["net", 140, 284, 1.4], ["cup", -46, 304, 1.1], ["bottle", 60, 330, 1.0], ["bag", -8, 362, 0.8]];
const Way: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), z = useCam().view.z, far = 1 - clamp01((z - 6) / 20), k = ramp(f, c("Our trash"), e("made the trip"), (t) => t), path = `M${HX} ${HY - 2}C${HX + 46} -90 ${HX - 66} -170 ${HX + 6} -262S${HX + 60} -370 ${HX + 12} ${TOP + 4}`;
  if (far <= 0) return null;
  return <g opacity={far}>{JUNK.map(([t, x, d, s], i) => { const y = TOP + d + 0.2 * (f - 300); return <g key={i} transform={`translate(${x + 7 * Math.sin(f / 31 + i * 2)} ${y}) rotate(${i * 47 + 16 * Math.sin(f / 37 + i)})`} opacity={mix(1, 0.55, d / 380)}><Trash k={t} s={s * 0.92} /></g>; })}
    <path d={path} fill="none" stroke="#FF4A3A" strokeWidth={13 * px} opacity={0.25} pathLength={1} strokeDasharray={`${k} 1.01`} strokeLinecap="round" /><path d={path} fill="none" stroke="#FF5A48" strokeWidth={5.5 * px} pathLength={1} strokeDasharray={`${k} 1.01`} strokeLinecap="round" /></g>;
};
const Bed: React.FC = () => { const f = useCurrentFrame(); return <>
  <defs>{["h", "s"].map((k) => <React.Fragment key={k}><radialGradient id={`pl${k}b`} cx="0.4" cy="0.25" r="0.9"><stop offset="0" stopColor="#FFF6E8" /><stop offset="0.5" stopColor="#EBC9B0" /><stop offset="1" stopColor="#A37E77" /></radialGradient><linearGradient id={`pl${k}p`} x1="0.2" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} /><stop offset="0.45" stopColor="#FBE6D6" stopOpacity={0.24} /><stop offset="1" stopColor="#E4B7A2" stopOpacity={0.5} /></linearGradient></React.Fragment>)}</defs>
  <Glow id="plLamp" x={mix(-30, HX, ramp(f, 0, c("Scientists")))} y={-5} r={34} ry={17} c="#A9DCEE" o={0.34} />
  <path d={smooth(FLOOR) + "V400H-600Z"} fill="url(#plMud)" /><path d={smooth(FLOOR)} fill="none" stroke="#E9DBB8" strokeWidth={0.16} opacity={0.8} />
  <g fill="#4E473B" opacity={0.6}>{Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={-90 + i * 2.8} cy={2.4 + 9 * random(`mu${i}`)} rx={0.5 + 1.6 * random(`mw${i}`)} ry={0.2 + 0.3 * random(`mh${i}`)} />)}</g>
</>; };
const Animals: React.FC = () => {
  const f = useCurrentFrame(), z = useCam().view.z, crowd = clamp01((z - 8) / 10) * (1 - 0.65 * ramp(f, c("Scientists") + 10, c("trench"))), glass = ramp(f, c("looked") - 6, c("guts") + 4), th = ramp(f, c("They found") - 2, e("plastic")), hop = Math.min(1, ramp(f, c("little"), c("animals")));
  return <>{crowd > 0 ? <g opacity={crowd}>{SWARM.map((q, i) => { const d = (q.flip ? 1 : -1) * q.v * f * 3, h = Math.abs(Math.sin(f / 17 + i * 1.9)) * 1.5; return <g key={i} transform={`translate(${q.x + d} ${q.y - h}) scale(${q.flip ? -q.s : q.s} ${q.s}) rotate(${7 * Math.sin(f / 17 + i * 1.9)})`}><Pod f={f + i * 9} id="pls" tint={i % 3 ? "#F3DCC6" : "#EBC3B0"} /></g>; })}</g> : null}
    <g transform={`translate(${HX} ${HY + 0.12 * Math.sin(f / 16) * (1 - 0.7 * glass)}) rotate(${(1 - hop) * 4 + 1.2 * Math.sin(f / 21) * (1 - glass)}) scale(${BODY / 5.4})`}><Pod f={f} id="plh" full glass={0.35 + 0.65 * glass} thread={th} /></g></>;
};
const Marker: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), z = cam.view.z, o = 1 - clamp01((z - 5) / 20), p = cam.at([HX, HY]); return o <= 0 ? null : <Marks><Glow id="plDot" x={p.x} y={p.y} r={110} c="#FF7A66" o={0.7 * o} /><circle cx={p.x} cy={p.y} r={34 + 4 * Math.sin(f / 7)} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={o} /></Marks>; };
const Word: React.FC = () => { return <Label x={1540} y={135} size={130} color="#FFC2B6" at={c("plastic") - 5} />; };
export const Plastic: React.FC = () => { const f = useCurrentFrame(); return <Rig world={PLASTIC}>
  <Layer><Water /><Surface /></Layer>
  <Snow f={f} n={80} o={0.55} up={-0.6} k={6} />
  <Layer><Bed /><Way /><Animals /></Layer>
  <Marker /><Word />
</Rig>; };
