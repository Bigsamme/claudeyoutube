import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { cue } from "./film";
import { AMBER, Glow, Ground, lin, out3, type Pt, type Relief, Snow } from "./C_kit";

// Metres, straight down on the deep sea floor. An American football field is 109.7 x 48.8 m; a thousandth of a percent of it is 0.05 square metres, a circle 26 cm across: the dinner plate (27 cm) is drawn at true size.
const L = 109.7, B = 48.8, YD = 0.9144, PX: Pt = [4.4, 3.1], PLATE = 0.135;
export const FIELD: World = { long_way_down: { x: -16, y: 8, z: 40 }, lamp_spots: { x: 0, y: 0, z: 15.2 }, football_field: { x: 0, y: 0, z: 15.4 }, dinner_plate: { x: PX[0], y: PX[1], z: 1500, at: [0.5, 0.56] } };
const c = (p: string) => cue("field", p);
const WIDE: Relief = { w: 1600, h: 960, seed: 21, size: 120, cols: ["#0A1722", "#10273A", "#193B50", "#2B5568"], ridge: 0.3, relief: 0.9 }, NEAR: Relief = { w: 1500, h: 900, seed: 8, size: 130, cols: ["#0D1E2B", "#143044", "#1E465C", "#336275"], ridge: 0.2, relief: 0.8 }, PALE: Relief = { w: 1600, h: 960, seed: 21, size: 120, cols: ["#6B6A5C", "#94907A", "#BDB696", "#E3DAB8"], ridge: 0.3, relief: 0.9 };
/** the first lamp wanders over the floor */
const lamp = (f: number): Pt => { const t = f / 60; return [mix(-16, 26, ramp(f, 10, 250, lin)) + 3 * Math.sin(t * 1.7), mix(8, -7, ramp(f, 40, 240)) + 4 * Math.sin(t * 1.25)]; };
const DIVES = Array.from({ length: 64 }, (_, i) => { const a = random(`da${i}`) * 6.283, q = Math.sqrt(random(`dq${i}`)); return { x: Math.cos(a) * q * 56, y: Math.sin(a) * q * 27, r: 0.7 + 1.1 * random(`dr${i}`), at: 0 }; }).sort((a, b) => random(`o${a.x}`) - random(`o${b.x}`)).map((d, i) => ({ ...d, at: i / 64 }));
const Lit: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), p = cam.at(lamp(f)), o = 1 - ramp(f, c("the dives"), c("cameras") + 10), r = (1.9 + 0.1 * Math.sin(f / 5)) * p.s, m = `radial-gradient(circle ${r * 1.7}px at ${p.x}px ${p.y}px, #000 0%, #000 45%, transparent 100%)`; return o <= 0 ? null : <AbsoluteFill style={{ opacity: o, maskImage: m, WebkitMaskImage: m }}><Ground look={PALE} x={-110} y={-66} ww={220} /></AbsoluteFill>; };
const Spots: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), a = c("dives") - 14, b = c("fifty-eight"), pull = c("It came"), done = c("one thousandth"), away = 1 - ramp(f, c("the dives"), c("cameras") + 10), l = lamp(f);
  return <>
    <defs><radialGradient id="fiSpot"><stop offset="0" stopColor="#FFF3CC" /><stop offset="0.45" stopColor="#F5DFA4" stopOpacity={0.8} /><stop offset="1" stopColor="#F2C766" stopOpacity={0} /></radialGradient></defs>
    {away > 0 ? <g opacity={away}>
      <path d={Array.from({ length: 44 }, (_, i) => { const q = lamp(Math.max(0, f - (43 - i) * 6)); return `${i ? "L" : "M"}${q[0].toFixed(2)} ${q[1].toFixed(2)}`; }).join("")} fill="none" stroke="#D9CFA6" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.2} />
    </g> : null}
    <Glow id="fiLamp" x={l[0]} y={l[1]} r={7} c="#FFE9B4" o={0.55 * away} />
    {f < done + 14 ? DIVES.map((d, i) => { const t = mix(a, b, d.at); if (f < t) return null; const flash = Math.exp(-(f - t) / 13), go = ramp(f, pull + i * 0.18, done - 4 + i * 0.1, (u) => u * u * (3 - 2 * u)), o = mix(0.16 + 0.84 * flash, 0.85, ramp(f, pull - 8, pull + 6)), s = d.r * (1 + 0.7 * flash) * mix(1, 0.4, go) * 1.55; return <circle key={i} cx={mix(d.x, PX[0], go) + 5 * Math.sin(go * Math.PI) * (i % 2 ? 1 : -1)} cy={mix(d.y, PX[1], go) + 3 * Math.sin(go * Math.PI)} r={s} fill="url(#fiSpot)" opacity={o * (1 - ramp(f, done, done + 14))} />; }) : null}
    {f > done - 10 ? <Glow id="fiOne" x={PX[0]} y={PX[1]} r={mix(5.5, 2.6, ramp(f, c("If the"), c("were")))} c="#FFE9B4" o={0.9 * springAt(f, done - 8, 14, 120) * clamp01((90 - 1 / px) / 60)} /> : null}
  </>;
};
/** the little sub that carries the lamp, from above */
const Sub: React.FC = () => { const f = useCurrentFrame(), o = 1 - ramp(f, c("the dives"), c("cameras") + 10), [x, y] = lamp(f), [u, v] = lamp(f - 3), a = (Math.atan2(y - v, x - u) * 180) / Math.PI; return o <= 0 ? null : <g opacity={o} transform={`translate(${x} ${y}) rotate(${a}) translate(-3.6 0)`}><path d="M1.6 -0.5L3.4 -1.7V1.7L1.6 0.5Z" fill="#FFF0C4" opacity={0.35} /><ellipse cx={0.3} cy={0.5} rx={2} ry={1} fill="#02070D" opacity={0.4} /><rect x={-1.9} y={-0.95} width={3.4} height={1.9} rx={0.8} fill="#F6BE2C" stroke="#7A4F08" strokeWidth={0.1} /><rect x={-1.5} y={-1.3} width={2.2} height={0.4} rx={0.2} fill="#DDE5E8" /><rect x={-1.5} y={0.9} width={2.2} height={0.4} rx={0.2} fill="#DDE5E8" /><circle cx={0.2} r={0.5} fill="#8E5E0C" /><circle cx={1.45} cy={-0.45} r={0.24} fill="#FFFBE0" /><circle cx={1.45} cy={0.45} r={0.24} fill="#FFFBE0" /></g>; };
const DIGIT: Record<string, string> = { "1": "M0.3 0.25L0.55 0V1.6M0.2 1.6H0.9", "2": "M0.1 0.35Q0.15 0 0.55 0Q1 0 1 0.45Q1 0.8 0.1 1.6H1", "3": "M0.1 0.25Q0.25 0 0.55 0Q0.98 0 0.98 0.4Q0.98 0.76 0.45 0.76Q1 0.76 1 1.18Q1 1.6 0.55 1.6Q0.2 1.6 0.08 1.32", "4": "M0.75 1.6V0L0.05 1.1H1", "5": "M0.95 0H0.2L0.12 0.7Q0.95 0.45 1 1.08Q1 1.6 0.52 1.6Q0.2 1.6 0.06 1.35", "0": "M0.55 0Q1 0 1 0.8Q1 1.6 0.55 1.6Q0.1 1.6 0.1 0.8Q0.1 0 0.55 0Z" };
const Field: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), on = ramp(f, c("If the") + 2, c("were")), draw = ramp(f, c("If the") + 6, c("football") + 4, (t) => t), w = Math.max(0.12, 3.4 * px), nums = ramp(f, c("were"), c("field"));
  const marks = useMemo(() => { let s = ""; for (let i = 1; i < 100; i++) if (i % 5) for (const y of [-B / 2 + 0.6, -3, 3, B / 2 - 0.6]) s += `M${(i - 50) * YD} ${y - 0.32}v0.64`; return s; }, []);
  if (f < c("If the")) return null;
  return <g fill="none" stroke="#F2F6EC" strokeWidth={w}>
    <rect x={-L / 2} y={-B / 2} width={L} height={B} fill="#1F6B3A" stroke="none" opacity={0.5 * on} />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={(i * 10 - 50) * YD} y={-B / 2} width={5 * YD} height={B} fill="#7FD08A" stroke="none" opacity={0.13 * on} />)}
    {[-1, 1].map((s) => <rect key={s} x={s > 0 ? 50 * YD : -L / 2} y={-B / 2} width={10 * YD} height={B} fill={s > 0 ? "#234E86" : "#8A2F2A"} stroke="none" opacity={0.6 * on} />)}
    <rect x={-L / 2} y={-B / 2} width={L} height={B} strokeWidth={w * 2.2} pathLength={1} strokeDasharray={`${draw} 1.01`} />
    {Array.from({ length: 21 }, (_, i) => { const x = (i * 5 - 50) * YD, k = clamp01(draw * 2.2 - Math.abs(i - 10) * 0.11); return <path key={i} d={`M${x} ${-B / 2}V${-B / 2 + B * k}`} strokeWidth={i % 10 === 0 ? w * 1.7 : w} opacity={0.92} />; })}
    <path d={marks} opacity={nums} />
    <g opacity={nums} strokeWidth={Math.max(0.3, 4.5 * px)} strokeLinecap="round" strokeLinejoin="round">{[10, 20, 30, 40, 50, 60, 70, 80, 90].flatMap((n) => { const s = String(n > 50 ? 100 - n : n), x = (n - 50) * YD; return [1, -1].map((q) => <g key={`${n}${q}`} transform={`translate(${x} ${q * (B / 2 - 8)}) rotate(${q > 0 ? 0 : 180}) scale(1.75)`}><path d={DIGIT[s[0]]} transform="translate(-1.35 -0.8)" strokeWidth={0.2} /><path d={DIGIT["0"]} transform="translate(0.25 -0.8)" strokeWidth={0.2} /></g>); })}</g>
    {[-1, 1].map((s) => <path key={s} d={`M${(s * L) / 2} -2.82V2.82M${(s * L) / 2} 0h${s * 1.8}M${(s * L) / 2} -2.82h${-s * 1.4}M${(s * L) / 2} 2.82h${-s * 1.4}`} stroke="#FFD23F" strokeWidth={Math.max(0.2, 6 * px)} strokeLinecap="round" opacity={nums} />)}
  </g>;
};
// grass, only drawn when the camera is near: blades of 4 to 8 cm round the plate
const BLADES = ["#1C5A33", "#2A7843", "#3E9A57", "#134326"].map((col, k) => ({ col, d: Array.from({ length: 520 }, (_, i) => { const x = PX[0] + (random(`bx${k},${i}`) - 0.5) * 1.5 * (1 + 1.6 * random(`bs${k},${i}`) ** 3), y = PX[1] + (random(`by${k},${i}`) - 0.5) * 1 * (1 + 1.6 * random(`bs${k},${i}`) ** 3), a = -1.57 + (random(`ba${k},${i}`) - 0.5) * 2.1, q = 0.045 + 0.05 * random(`bl${k},${i}`), t = 0.006; return `M${(x - t).toFixed(4)} ${y.toFixed(4)}Q${(x + Math.cos(a) * q * 0.4).toFixed(4)} ${(y + Math.sin(a) * q * 0.7).toFixed(4)} ${(x + Math.cos(a) * q).toFixed(4)} ${(y + Math.sin(a) * q).toFixed(4)}Q${(x + Math.cos(a) * q * 0.4 + t).toFixed(4)} ${(y + Math.sin(a) * q * 0.6).toFixed(4)} ${(x + t).toFixed(4)} ${y.toFixed(4)}Z`; }).join("") }));
const Near: React.FC = () => {
  const f = useCurrentFrame(), z = useCam().view.z, o = clamp01((z - 90) / 260), [x, y] = PX, R = PLATE; if (f < c("were")) return null;
  return <>
    <defs>
      <radialGradient id="fiChina" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#EEF1F0" /><stop offset="1" stopColor="#B9C4C6" /></radialGradient><radialGradient id="fiMud" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stopColor="#F1E6C4" /><stop offset="0.65" stopColor="#CDBF98" /><stop offset="1" stopColor="#9A8C6C" /></radialGradient>
      <radialGradient id="fiNight" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={Math.max(0.78, 760 / z)}><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.3} /><stop offset="0.3" stopColor="#FFE9A8" stopOpacity={0.12} /><stop offset="0.5" stopColor="#04140F" stopOpacity={0.35} /><stop offset="1" stopColor="#020B0C" stopOpacity={0.82} /></radialGradient>
    </defs>
    {o > 0 ? <g opacity={o}><rect x={x - 30} y={y - 20} width={60} height={40} fill="#164A2B" />{BLADES.map((b) => <path key={b.col} d={b.d} fill={b.col} />)}<rect x={x - 30} y={y - 20} width={60} height={40} fill="url(#fiNight)" /></g> : null}
    <ellipse cx={x + 0.016} cy={y + 0.022} rx={R * 1.06} ry={R * 1.05} fill="#020B08" opacity={0.55 * o} />
    <circle cx={x} cy={y} r={R} fill="url(#fiChina)" stroke="#8FA0A3" strokeWidth={0.0012} /><circle cx={x} cy={y} r={R * 0.93} fill="none" stroke="#3F6E9A" strokeWidth={0.0035} /><circle cx={x} cy={y} r={R * 0.7} fill="url(#fiMud)" stroke="#AEB9BB" strokeWidth={0.003} />
    {o > 0 ? <g opacity={o} fill="none" stroke="#8F8160" strokeWidth={0.0022} strokeLinecap="round"><path d={`M${x - 0.07} ${y + 0.02}q0.02 -0.03 0.045 -0.012t0.05 -0.012t0.035 -0.022M${x - 0.04} ${y - 0.05}q0.02 0.012 0.04 0M${x + 0.01} ${y + 0.055}q0.015 -0.012 0.035 -0.004`} />{Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, q = 0.088 * Math.sqrt(random(`mq${i}`)); return <circle key={i} cx={x + Math.cos(a) * q} cy={y + Math.sin(a) * q} r={0.0012 + 0.0024 * random(`mr${i}`)} fill="#8F8160" stroke="none" opacity={0.7} />; })}</g> : null}
    {o > 0 ? <path d={`M${x - 0.115} ${y - 0.03}A0.119 0.119 0 0 1 ${x - 0.03} ${y - 0.115}`} fill="none" stroke="#FFFFFF" strokeWidth={0.006} strokeLinecap="round" opacity={0.9 * o} /> : null}
  </>;
};
const Ring: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), p = cam.at(PX), z = cam.view.z, o = springAt(f, c("one thousandth") - 2, 14, 150) * (1 - clamp01((z - 60) / 160)), t = ramp(f, c("one thousandth") - 2, c("percent"), out3); return o <= 0 ? null : <Marks><circle cx={p.x} cy={p.y} r={mix(150, 54, t)} fill="none" stroke={AMBER} strokeWidth={6} opacity={o} /><circle cx={p.x} cy={p.y} r={7} fill="#FFF6DA" opacity={o} /></Marks>; };
const Words: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), p = cam.at(PX); return f < c("If the") ? <Label x={960} y={Math.max(200, p.y - 270)} size={210} at={c("one thousandth") - 4} /> : <Label x={960} y={150} size={120} at={c("we've")+ 8} />; };
const World_: React.FC = () => { const f = useCurrentFrame(), z = useCam().view.z; return <>
  <Ground look={WIDE} x={-110} y={-66} ww={220} />
  {z > 19 && z < 200 ? <Ground look={NEAR} x={-52} y={-24} ww={104} o={clamp01((z - 19) / 14) * 0.7} /> : null}
  <Lit />
  <Layer><Spots /><Sub /><Field /><Near /></Layer>
  <Snow f={f} n={60} o={0.4 * (1 - ramp(f, c("If the"), c("were")))} up={-0.25} k={8} />
  <Ring /><Words />
</>; };
export const FieldAct: React.FC = () => <Rig world={FIELD}><World_ /></Rig>;
