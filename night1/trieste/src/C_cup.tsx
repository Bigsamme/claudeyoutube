import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp, springAt, TAU } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { cue, cueEnd } from "./film";
import { AMBER, Glow, lerpC, out3, type Pt, smooth, Snow } from "./C_kit";

// Centimetres. The outside of the steel ball on the left, hollow things on cords beside it, then the rack of a yellow research sub with the foam cup. A 14 cm cup ends up 4.9 cm tall, beside a shot glass of 5.5 cm.
export const CUP: World = { cone_window: { x: -48, y: 0, z: 12 }, hollow_things: { x: -10, y: 3, z: 24 }, foam_cup: { x: 62, y: -6.4, z: 40 }, shot_glass: { x: 69.4, y: 0, z: 58, at: [0.5, 0.83] } };
const c = (p: string) => cue("cup", p), e = (p: string) => cueEnd("cup", p), SMALL = 0.35, CX = 62;
/** 0 sunlit water .. 1 the deep */
const deep = (f: number) => mix(mix(0.5, 0.78, ramp(f, 0, 60)), 0.12, ramp(f, 78, 140)) + 0.83 * ramp(f, c("The cup that") - 6, c("the same")) - 0.33 * ramp(f, c("But now") - 20, c("shot glass"));
const Sea: React.FC = () => {
  const f = useCurrentFrame(), d = deep(f);
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${lerpC("#8FE3DC", "#125263", d)} 0%, ${lerpC("#3BB3B8", "#0C3B4C", d)} 38%, ${lerpC("#1C7F8E", "#072634", d)} 100%)` }}>
    <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.9 * (1 - d) ** 0.8 }}>{Array.from({ length: 9 }, (_, i) => { const x = -200 + i * 260 + 30 * Math.sin(f / 40 + i), w = 60 + 90 * random(`cs${i}`); return <path key={i} d={`M${x} -20H${x + w}L${x + w - 330} 1100H${x - 480}Z`} fill="#E8FFF6" opacity={0.09 + 0.05 * Math.sin(f / 23 + i * 2)} />; })}</svg>
  </AbsoluteFill>;
};
/** a thing with buckling sides: half widths down its height */
const buckle = (hw: (u: number) => number, h: number, k: number, seed: string, n = 16) => { const side = (s: number) => Array.from({ length: n + 1 }, (_, i): Pt => { const u = i / n, end = Math.sin(Math.PI * u) ** 0.6; return [s * hw(u) * (1 - k * end * (0.42 + 0.34 * random(`${seed}${s}${i}`))) + k * 0.9 * Math.sin(u * 7 + s) * end, h * (u - 0.5) * (1 - 0.13 * k)]; }); return smooth([...side(-1), ...side(1).reverse()], true); };
const pop = (f: number, at: number) => (f < at ? 0 : Math.min(1, out3(clamp01((f - at) / 7))));
const Bubbles: React.FC<{ x: number; y: number; f: number; at: number; n?: number; s?: number; seed: string; w?: number }> = ({ x, y, f, at, n = 16, s = 1, seed, w = 6 }) => f < at || f > at + 70 ? null : <g>{Array.from({ length: n }, (_, i) => { const t = f - at - 14 * random(`${seed}t${i}`); if (t < 0) return null; const r = s * (0.25 + 0.7 * random(`${seed}r${i}`)), o = clamp01(1 - t / 52); return <g key={i} opacity={o}><circle cx={x + (random(`${seed}x${i}`) - 0.5) * w + 0.4 * Math.sin(t / 4 + i)} cy={y - t * 0.42 * s * (0.7 + random(`${seed}v${i}`))} r={r} fill="#DDF9FB" fillOpacity={0.28} stroke="#F2FFFF" strokeWidth={0.14 * s} /></g>; })}</g>;
const PET = (q: number) => (q < 0.12 ? 1.5 : q < 0.3 ? mix(1.5, 4.5, (q - 0.12) / 0.18) : 4.5);
const Hollow: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), can = pop(f, c("hollow") - 1), bot = pop(f, c("there") - 1), boom = c("crushed"), glass = f < boom, u = f - boom, sway = (i: number) => 1.6 * Math.sin(f / 17 + i * 2), cord = (x: number, y: number) => <path d={`M${x + 2} -60Q${x - 1} -30 ${x} ${y}`} stroke="#E9DDBF" strokeWidth={4 * px} fill="none" />;
  return <>
    <defs>
      <radialGradient id="cuBall" cx="0.68" cy="0.3" r="0.8"><stop offset="0" stopColor="#E4EBEE" /><stop offset="0.45" stopColor="#9FAFB9" /><stop offset="1" stopColor="#3C4D59" /></radialGradient>
      <linearGradient id="cuTin" x1="0" x2="1"><stop offset="0" stopColor="#7F8E97" /><stop offset="0.28" stopColor="#F2F6F7" /><stop offset="0.55" stopColor="#A9B6BD" /><stop offset="1" stopColor="#566570" /></linearGradient>
      <radialGradient id="cuFloat" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#E9FFF0" stopOpacity={0.95} /><stop offset="0.35" stopColor="#7FD9B4" stopOpacity={0.65} /><stop offset="1" stopColor="#1F7F6B" stopOpacity={0.85} /></radialGradient>
      <linearGradient id="cuPet" x1="0" x2="1"><stop offset="0" stopColor="#C9F1FA" stopOpacity={0.75} /><stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.55} /><stop offset="1" stopColor="#6FB9CF" stopOpacity={0.7} /></linearGradient>
    </defs>
    {/* the steel ball with its small window */}
    <circle cx={-160} cy={-4} r={108} fill="url(#cuBall)" stroke="#2C3A44" strokeWidth={1} /><path d="M-160 -112Q-86 -60 -86 -4T-160 104" fill="none" stroke="#5E6F7B" strokeWidth={0.8} />
    <g transform="translate(-51.5 0)"><Glow id="cuLamp" x={4} y={0} r={26} c="#FFDFA0" o={0.6} /><path d="M-7 -15L3 -11V11L-7 15Z" fill="#7E8E99" stroke="#2C3A44" strokeWidth={0.8} />{[-11.5, -6.5, 6.5, 11.5].map((y) => <circle key={y} cx={-3.4} cy={y} r={1.1} fill="#44545F" />)}<path d="M-5 -4L3.6 -8.6Q5 0 3.6 8.6L-5 4Z" fill="#FFE7B0" stroke="#FFFFFF" strokeWidth={0.6} /></g>
    {/* tin can */}
    <g transform={`rotate(${sway(0)} -33 -60)`}>{cord(-33, -4)}<g transform="translate(-33 3)"><clipPath id="cuCanC"><path d={buckle(() => 4.6, 14, can, "can")} /></clipPath><path d={buckle(() => 4.6, 14, can, "can")} fill="url(#cuTin)" stroke="#394750" strokeWidth={0.35} /><g clipPath="url(#cuCanC)"><rect x={-5} y={-4.2} width={10} height={8.4} fill="#D0503C" /><rect x={1.6} y={-4.2} width={3.4} height={8.4} fill="#000" opacity={0.18} /></g><path d={`M-4 -2.4H4M-4 0H4`} stroke="#F6E7C8" strokeWidth={0.8} opacity={1 - can} /><ellipse cy={-7 * (1 - 0.13 * can)} rx={4.6} ry={1.1} fill="#DDE5E8" stroke="#4B5962" strokeWidth={0.3} /></g></g>
    <Bubbles x={-33} y={-3} f={f} at={c("hollow")} seed="bc" w={9} />
    {/* plastic bottle */}
    <g transform={`rotate(${sway(2)} 13 -60)`}>{cord(13, -9)}<g transform="translate(13 4)"><path d={buckle(PET, 25, bot, "bot", 22)} fill="url(#cuPet)" stroke="#E8FBFF" strokeWidth={0.4} /><clipPath id="cuBotC"><path d={buckle(PET, 25, bot, "bot", 22)} /></clipPath><rect x={-5} y={-1.5} width={10} height={7} fill="#2D7FC4" opacity={0.85} clipPath="url(#cuBotC)" /><path d="M-1.9 -14.6H1.9V-11.6H-1.9Z" transform={`translate(0 ${1.6 * bot})`} fill="#2D7FC4" /><path d={`M-2.6 -4V9`} stroke="#FFFFFF" strokeWidth={0.7} opacity={0.6 * (1 - 0.6 * bot)} strokeLinecap="round" /></g></g>
    <Bubbles x={13} y={-3} f={f} at={c("there")} seed="bb" w={9} n={18} />
    {/* glass float in its net: it goes last, all at once */}
    <g transform={`rotate(${sway(1) * (glass ? 1 : 0.4)} -10 -60)`}>{cord(-10, -7)}{glass ? <g transform={`translate(-10 3) scale(${1 - 0.03 * ramp(f, boom - 20, boom)})`}><circle r={10} fill="url(#cuFloat)" stroke="#DDFBEF" strokeWidth={0.4} /><g fill="none" stroke="#D9BE88" strokeWidth={0.55}><path d="M0 -10Q-8 0 0 10M0 -10Q8 0 0 10M0 -10V10M-9.4 -3.4Q0 1 9.4 -3.4M-9.4 3.6Q0 8 9.4 3.6" /></g><path d="M-6 -5Q-4 -7.6 -1.6 -8" stroke="#FFFFFF" strokeWidth={1.1} strokeLinecap="round" fill="none" />{f > boom - 12 ? <path d="M-2 -9L0 -4L-3 -1L2 3L1 9M0 -4L6 -3" stroke="#FFFFFF" strokeWidth={0.4} fill="none" /> : null}</g> : null}</g>
    {!glass && u < 60 ? <g transform="translate(-10 3)"><circle r={3 + 17 * out3(clamp01(u / 16))} fill="none" stroke="#FFFFFF" strokeWidth={1.4 * (1 - clamp01(u / 16))} />{Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU + random(`ga${i}`), q = u < 4 ? mix(9, 2, u / 4) : 2 + 9 * random(`gr${i}`) * out3(clamp01((u - 4) / 24)), s = 1 + 1.6 * random(`gs${i}`); return <path key={i} transform={`translate(${Math.cos(a) * q} ${Math.sin(a) * q + 0.006 * u * u}) rotate(${i * 40 + u * 6})`} d={`M${-s} 0L${s * 0.4} ${-s * 0.8}L${s} ${s * 0.5}Z`} fill={i % 3 ? "#8FE3C2" : "#E4FFF3"} stroke="#FFFFFF" strokeWidth={0.12} opacity={0.9 * clamp01((60 - u) / 25)} />; })}</g> : null}
    <Bubbles x={-10} y={2} f={f} at={boom} seed="bf" w={13} n={26} s={1.2} />
  </>;
};
const WHALE: Pt[] = [[-3.3, 0.4], [-3.1, -0.9], [-2, -1.75], [-0.5, -1.8], [0.9, -1.2], [1.9, -0.5], [2.5, -1.1], [2.5, -2.1], [3.1, -1.6], [3.7, -2.0], [3.5, -0.9], [2.9, -0.2], [2.4, 0.7], [1.2, 1.35], [-0.6, 1.55], [-2.3, 1.3], [-3.3, 0.4]];
const Whale: React.FC<{ t: number }> = ({ t }) => { const p = (a: number, b: number) => `${clamp01((t - a) / (b - a))} 1.01`; return <g transform="translate(-0.15 -6.6) scale(0.98)" fill="none" stroke="#1C4FA0" strokeWidth={0.27} strokeLinecap="round" strokeLinejoin="round"><path d={smooth(WHALE)} fill="#4E8FD8" fillOpacity={0.4 * clamp01((t - 0.75) / 0.2)} pathLength={1} strokeDasharray={p(0, 0.68)} /><path d="M-3.1 0.35Q-1.8 0.9 -0.9 0.2" pathLength={1} strokeDasharray={p(0.68, 0.76)} /><path d="M-0.6 0.7Q0 1.9 0.9 1.9Q0.6 1.1 0.1 0.6" pathLength={1} strokeDasharray={p(0.76, 0.84)} /><path d="M-1.7 -2.1Q-1.8 -3.1 -2.6 -3.2M-1.7 -2.1Q-1.6 -3.1 -0.8 -3.2" pathLength={1} strokeDasharray={p(0.84, 0.95)} />{t > 0.95 ? <circle cx={-2} cy={-0.35} r={0.17} fill="#1C4FA0" /> : null}</g>; };
const SIDE = "M-3.15 0Q0 0.75 3.15 0L4.5 -13.4H-4.5Z";
const BEADS = Array.from({ length: 70 }, (_, i) => { const y = -0.7 - 12.3 * random(`be${i}`), w = 3.0 + (-y / 14) * 1.3; return { x: (random(`bx${i}`) * 2 - 1) * w, y, r: 0.22 + 0.3 * random(`br${i}`) }; });
const Foam: React.FC<{ t: number }> = ({ t }) => <g>
  <path d={SIDE} fill="url(#cuFoam)" stroke="#A9B8BC" strokeWidth={0.1} /><g fill="none" stroke="#9FB0B6" strokeWidth={0.07} opacity={0.6}>{BEADS.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} />)}</g>
  <ellipse cy={-13.5} rx={4.75} ry={0.8} fill="#FFFFFF" stroke="#A9B8BC" strokeWidth={0.1} /><ellipse cy={-13.45} rx={4.1} ry={0.52} fill="#B9C9CD" /><path d="M-4.75 -13.5Q-4.7 -12.9 -4.45 -12.8Q0 -11.7 4.45 -12.8Q4.7 -12.9 4.75 -13.5Q0 -12.2 -4.75 -13.5Z" fill="#F6FAFA" stroke="#B7C5C9" strokeWidth={0.06} />
  <Whale t={t} />
</g>;
const Rack: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), draw = ramp(f, c("draw") - 20, e("draw on it"), (t) => t), tie = ramp(f, c("tie") - 4, e("outside")), sink = ramp(f, c("The cup that") - 4, c("is the same") + 6, (t) => t * t * (3 - 2 * t)), k = mix(1, SMALL, sink), untie = ramp(f, c("But now") - 16, c("But now") - 2), move = ramp(f, c("But now") - 4, c("shot glass") - 10), x = CX + 8.2 * move, ghost = ramp(f, c("The cup that") + 2, c("comes back")), shot = springAt(f, c("shot glass") - 6, 13, 150);
  const wi = clamp01(draw / 0.68) * (WHALE.length - 1), i = Math.min(WHALE.length - 2, Math.floor(wi)), pen: Pt = draw < 0.68 ? [mix(WHALE[i][0], WHALE[i + 1][0], wi - i), mix(WHALE[i][1], WHALE[i + 1][1], wi - i)] : [mix(-3.1, -0.8, clamp01((draw - 0.68) / 0.3)), mix(0.35, -3.2, clamp01((draw - 0.7) / 0.28))], penO = ramp(f, c("draw") - 34, c("draw") - 20) * (1 - ramp(f, e("draw on it"), e("draw on it") + 10));
  return <>
    <defs>
      <linearGradient id="cuFoam" x1="0" x2="1"><stop offset="0" stopColor="#D5E0E2" /><stop offset="0.25" stopColor="#FFFFFF" /><stop offset="0.65" stopColor="#F3F6F5" /><stop offset="1" stopColor="#B9C8CC" /></linearGradient>
      <linearGradient id="cuYel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset="0.4" stopColor="#F6BE2C" /><stop offset="1" stopColor="#B87810" /></linearGradient><linearGradient id="cuTube" x1="0" x2="1"><stop offset="0" stopColor="#C98A14" /><stop offset="0.35" stopColor="#FFDF70" /><stop offset="1" stopColor="#B07410" /></linearGradient>
      <linearGradient id="cuShot" x1="0" x2="1"><stop offset="0" stopColor="#D8F5FA" stopOpacity={0.75} /><stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.35} /><stop offset="0.75" stopColor="#BFEAF2" stopOpacity={0.35} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.75} /></linearGradient>
    </defs>
    {/* the rack of the yellow sub */}
    <rect x={51} y={-90} width={2.6} height={92} fill="url(#cuTube)" /><rect x={86} y={-90} width={2.6} height={92} fill="url(#cuTube)" /><rect x={38} y={-24} width={110} height={2.4} fill="url(#cuYel)" />
    <rect x={37} y={0} width={115} height={3.4} rx={0.8} fill="url(#cuYel)" stroke="#8A5A0C" strokeWidth={0.15} /><rect x={39} y={3.4} width={112} height={26} fill="#A56C10" /><g fill="#3B2A10">{Array.from({ length: 9 }, (_, i) => <rect key={i} x={42 + i * 12} y={6.4} width={8.4} height={13} rx={1.6} />)}</g>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={40 + i * 8} cy={1.7} r={0.42} fill="#8A5A0C" />)}
    {/* the old size stays as a ghost */}
    {ghost > 0 ? <g transform={`translate(${CX} 0)`} opacity={ghost * mix(0.55, 0.9, move)}><path d={SIDE} fill="#FFFFFF" fillOpacity={0.16} stroke="#FFFFFF" strokeWidth={5 * px} strokeDasharray={`${20 * px} ${13 * px}`} /><ellipse cy={-13.5} rx={4.75} ry={0.8} fill="none" stroke="#FFFFFF" strokeWidth={5 * px} strokeDasharray={`${20 * px} ${13 * px}`} /></g> : null}
    <ellipse cx={x + 0.6} cy={0.35} rx={4.4 * k} ry={0.7 * k} fill="#5A3A06" opacity={0.45} />
    <g transform={`translate(${x} 0) scale(${k})`}><Foam t={draw} />
      {tie > 0 && untie < 1 ? <g fill="none" stroke="#D8432E" strokeWidth={0.42} strokeLinecap="round" opacity={1 - untie}><path d="M-3.55 -3Q0 -1.6 3.6 -3" pathLength={1} strokeDasharray={`${clamp01(tie * 1.8)} 1.01`} /><path d="M-4.2 -11Q0 -9.6 4.25 -11" pathLength={1} strokeDasharray={`${clamp01(tie * 1.8 - 0.4)} 1.01`} /><path d={`M-3.55 -3L${-9.6 / k} -3.4M-4.2 -11L${-9.6 / k} -10.6`} opacity={clamp01(tie * 1.8 - 0.8)} /></g> : null}
    </g>
    {tie > 0.5 && untie < 1 ? <g stroke="#D8432E" strokeWidth={0.42} opacity={1 - untie}><path d={`M51 ${-3.4 * k}H53.8M51 ${-3.4 * k + 0.6}H53.8M51 ${-10.6 * k}H53.8M51 ${-10.6 * k + 0.6}H53.8`} /></g> : null}
    {penO > 0 ? <g opacity={penO} transform={`translate(${CX - 0.15 + pen[0]} ${-6.6 + pen[1]}) rotate(38)`}><path d="M0 0L-0.35 -1H0.35Z" fill="#1C4FA0" /><rect x={-0.62} y={-3} width={1.24} height={2.1} fill="#E8EEF2" /><rect x={-0.75} y={-11} width={1.5} height={8.2} rx={0.5} fill="#1C4FA0" /><rect x={-0.45} y={-10.4} width={0.35} height={7} rx={0.17} fill="#6FA4E8" /></g> : null}
    <Bubbles x={x} y={-5 * k} f={f} at={c("The cup that") + 6} seed="b1" n={12} s={0.55} w={7} /><Bubbles x={x} y={-3} f={f} at={c("squeezed")} seed="b2" n={26} s={0.5} w={3.6} />
    {/* the shot glass */}
    {shot > 0 ? <g transform={`translate(77.4 ${-26 * (1 - shot)})`} opacity={clamp01(shot * 3)}><ellipse cx={0.4} cy={0.2} rx={2.6} ry={0.4} fill="#5A3A06" opacity={0.4} /><path d="M-1.9 0Q0 0.4 1.9 0L2.5 -5.4H-2.5Z" fill="url(#cuShot)" stroke="#F4FFFF" strokeWidth={0.13} /><path d="M-1.9 0Q0 0.4 1.9 0L2.02 -1.2Q0 -0.8 -2.02 -1.2Z" fill="#EFFFFF" opacity={0.7} /><ellipse cy={-5.4} rx={2.5} ry={0.42} fill="#E8FCFF" fillOpacity={0.35} stroke="#FFFFFF" strokeWidth={0.15} /><path d="M-1.7 -4.6L-1.45 -1.6" stroke="#FFFFFF" strokeWidth={0.32} strokeLinecap="round" /></g> : null}
  </>;
};
const Hull: React.FC = () => <g><path d="M92 -70Q150 -74 210 -40V60H120Q78 30 78 -16Q78 -54 92 -70Z" fill="url(#cuYel)" stroke="#8A5A0C" strokeWidth={0.8} opacity={0.96} /><path d="M80 0Q84 34 120 60H210V34Q140 34 80 0Z" fill="#8A5A0C" opacity={0.45} /><circle cx={112} cy={-26} r={15} fill="#8E9AA2" stroke="#5B4310" strokeWidth={1.4} /><circle cx={112} cy={-26} r={11} fill="#17404F" /><path d="M104 -31Q107 -36 113 -36" stroke="#BFEAF2" strokeWidth={1.6} strokeLinecap="round" fill="none" /></g>;
const Words: React.FC = () => { const cam = useCam(), b = cam.at([CX, -7.6]), a = cam.at([CX + 8.2, -7.6]); return <><Label x={b.x} y={b.y} size={92} at={c("But now") + 4} /><Label i={1} x={a.x + 6} y={a.y} size={92} at={c("shot glass") - 14} color={AMBER} /></>; };
export const Cup: React.FC = () => { const f = useCurrentFrame(), d = deep(f); return <Rig world={CUP}>
  <Sea />
  <Layer><g transform="translate(3.5 0)"><Hull /></g></Layer>
  <Snow f={f} n={70} o={0.25 + 0.4 * d} up={0.8} k={8} color="#E8FFFB" />
  <Marks><g stroke="#EFFFFF" strokeLinecap="round">{(() => { const v = (f < 74 ? 1 - ramp(f, 56, 74) : 0) + ramp(f, c("The cup that") - 4, c("comes back")) * (1 - ramp(f, c("is the same"), c("same cup"))); return v <= 0 ? null : Array.from({ length: 20 }, (_, i) => { const x = 1920 * random(`dx${i}`), y = 1200 - ((f * (20 + 16 * random(`dv${i}`)) + 1300 * random(`dy${i}`)) % 1400); return <path key={i} d={`M${x} ${y}v${90 + 90 * random(`dl${i}`)}`} strokeWidth={4} opacity={0.22 * v} />; }); })()}</g></Marks>
  <Layer><Hollow /><Rack /></Layer>
  <Words />
</Rig>; };
