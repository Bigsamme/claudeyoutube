import React from "react";
import { AbsoluteFill, Easing, getStaticFiles, random, useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { sans } from "../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../templates/remotion/math";

export { clamp01, hit, mix, ramp, springAt, TAU, random, sans };
export const W = 1080, H = 1920;
export type Pt = [number, number];
export const out3 = Easing.out(Easing.cubic), in2 = Easing.in(Easing.quad), lin = (t: number) => t;
export const fmt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const poly = (p: Pt[], close = true) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + (close ? "Z" : "");
export const jag = (x0: number, y0: number, x1: number, y1: number, n: number, amp: number, seed: string): Pt[] => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, L = Math.hypot(x1 - x0, y1 - y0) || 1, q = (random(seed + i) - 0.5) * 2 * amp;
  return [mix(x0, x1, u) - ((y1 - y0) / L) * q, mix(y0, y1, u) + ((x1 - x0) / L) * q];
});
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const lerpC = (a: string, b: string, t: number) => { const p = hx(a), q = hx(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i], clamp01(t))).toString(16).padStart(2, "0")).join(""); };

export const Pic: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>{children}</svg>;
export const Bg: React.FC<{ c: string }> = ({ c }) => <AbsoluteFill style={{ background: c }} />;
export const LG: React.FC<{ id: string; c: (string | [number, string])[]; h?: boolean }> = ({ id, c, h }) => <linearGradient id={id} x1="0" y1="0" x2={h ? "1" : "0"} y2={h ? "0" : "1"}>{c.map((q, i) => typeof q === "string" ? <stop key={i} offset={i / (c.length - 1)} stopColor={q} /> : <stop key={i} offset={q[0]} stopColor={q[1]} />)}</linearGradient>;

/** One picture from scene frame a to b, entering over the one before (let that one run n frames longer). */
export const Shot: React.FC<{ a: number; b: number; enter?: "cut" | "iris" | "up" | "down" | "left" | "right" | "zoom" | "fade"; n?: number; ox?: number; oy?: number; children: (f: number) => React.ReactNode }> = ({ a, b, enter = "cut", n = 10, ox = 540, oy = 800, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const e = 1 - ramp(f, a - 1, a + n, out3);
  let x = 0, y = 0, s = 1, clip: string | undefined, o = 1;
  if (enter === "iris" && f < a + n) clip = `circle(${30 + 1700 * ramp(f, a - 1, a + n, in2)}px at ${ox}px ${oy}px)`;
  if (enter === "up") y += e * H;
  if (enter === "down") y -= e * H;
  if (enter === "left") x += e * W;
  if (enter === "right") x -= e * W;
  if (enter === "zoom") { s = 1 + 0.5 * e; o = clamp01((f - a + 1) / 5); }
  if (enter === "fade") o = clamp01((f - a + 1) / n);
  return <AbsoluteFill style={{ overflow: "hidden", clipPath: clip, opacity: o, transform: x || y || s !== 1 ? `translate(${x}px,${y}px) scale(${s})` : undefined, transformOrigin: `${ox}px ${oy}px` }}>{children(f)}</AbsoluteFill>;
};

/** Outlined text that pops in, readable on any picture. x, y: middle of the line (centre, or left/right edge with align). */
export const T: React.FC<{ x: number; y: number; size: number; at?: number; out?: number; color?: string; edge?: string; w?: number; align?: "l" | "c" | "r"; rot?: number; track?: string; children: React.ReactNode }> = ({ x, y, size, at = -99, out, color = "#FFFFFF", edge = "#0B2A44", w, align = "c", rot = 0, track = "0", children }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = at < -50 ? 1 : springAt(f, at - 1, 17, 200), o = out === undefined ? 1 : 1 - ramp(f, out, out + 6);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(${align === "l" ? 0 : align === "c" ? -50 : -100}%,-50%) rotate(${rot}deg) scale(${0.6 + 0.4 * s})`, transformOrigin: align === "l" ? "0% 50%" : align === "c" ? "50% 50%" : "100% 50%", fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: track, whiteSpace: "nowrap", color, WebkitTextStroke: `${w ?? Math.max(8, size * 0.13)}px ${edge}`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums", opacity: Math.min(1, s * 1.8) * o }}>{children}</div>;
};
/** Short label on a solid pill, centre x, y. */
export const Chip: React.FC<{ x: number; y: number; text: string; at?: number; out?: number; size?: number; bg?: string; ink?: string; rot?: number }> = ({ x, y, text, at = -30, out, size = 56, bg = "#0E2A44", ink = "#FFFFFF", rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 6)) return null;
  const s = springAt(f, at - 1, 16, 210) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, in2));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${Math.max(0.01, s)})`, background: bg, color: ink, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "0.02em", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", padding: `${size * 0.22}px ${size * 0.46}px`, borderRadius: size * 0.36, boxShadow: "0 10px 26px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.2)" }}>{text}</div>;
};

export const hasPlate = (name: string) => getStaticFiles().some((q) => q.name === `plates/${name}.mp4`);
export const Clip: React.FC<{ name: string; offset?: number; rate?: number; style?: React.CSSProperties }> = ({ name, offset = 0, rate = 1, style }) => <Plate name={name} offset={offset} rate={rate} fallback="linear-gradient(#6FB7E6,#EBCB98)" style={style} />;

/** Fat arrow from a to b that grows with t (0..1). */
export const Arrow: React.FC<{ a: Pt; b: Pt; w: number; t?: number; c: string; edge?: string; o?: number; head?: number }> = ({ a, b, w, t = 1, c, edge = "#FFFFFF", o = 1, head = 1.5 }) => {
  if (t <= 0.02) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * t, an = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, h = Math.min(L, w * head * 0.85);
  return <path transform={`translate(${a[0]} ${a[1]}) rotate(${an})`} d={`M0 ${-w / 2}H${(L - h).toFixed(1)}V${-w * head * 0.62}L${L.toFixed(1)} 0L${(L - h).toFixed(1)} ${w * head * 0.62}V${w / 2}H0Z`} fill={c} stroke={edge} strokeWidth={Math.max(3, w * 0.09)} strokeLinejoin="round" opacity={o} />;
};
/** Ruler line with end bars; t draws it from a to b. */
export const Dim: React.FC<{ a: Pt; b: Pt; t: number; c?: string; edge?: string; w?: number; bar?: number }> = ({ a, b, t, c = "#FFFFFF", edge = "#0B2A44", w = 9, bar = 34 }) => {
  if (t <= 0.01) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * t, an = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const d = `M0 ${-bar}V${bar}M0 0H${L.toFixed(1)}M${L.toFixed(1)} ${-bar}V${bar}`;
  return <g transform={`translate(${a[0]} ${a[1]}) rotate(${an})`} fill="none" strokeLinecap="round"><path d={d} stroke={edge} strokeWidth={w + 10} /><path d={d} stroke={c} strokeWidth={w} /></g>;
};
export const Sun: React.FC<{ x: number; y: number; r: number; f: number; o?: number }> = ({ x, y, r, f, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r * 2.5} fill="#FFE27A" opacity={0.16 + 0.04 * Math.sin(f / 7)} /><circle r={r * 1.75} fill="#FFE27A" opacity={0.28} />
    <g transform={`rotate(${f * 0.5})`}>{Array.from({ length: 14 }, (_, i) => <path key={i} transform={`rotate(${(i * 360) / 14})`} d={`M${-r * 0.13} ${-r * 1.14}L0 ${-r * (1.55 + 0.12 * Math.sin(f / 5 + i * 2))}L${r * 0.13} ${-r * 1.14}Z`} fill="#FFC22E" />)}</g>
    <circle r={r} fill="#FFB61C" /><circle r={r * 0.86} cx={-r * 0.06} cy={-r * 0.06} fill="#FFD95A" />
  </g>
);
/** wavy water surface from x0 to x1 at y, closed down to yb */
export const wave = (x0: number, x1: number, y: number, yb: number, f: number, amp = 7, len = 120, n = 26) => "M" + Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, i / n); return `${x.toFixed(1)} ${(y + Math.sin((x / len) * TAU + f / 7) * amp + Math.sin((x / len) * 3.7 + f / 11) * amp * 0.5).toFixed(1)}`; }).join("L") + `L${x1} ${yb}L${x0} ${yb}Z`;
/** Steam curl going up: t = 0..1 loop phase */
export const Steam: React.FC<{ f: number; n: number; x0: number; x1: number; y0: number; y1: number; r?: number; seed?: string; o?: number; c?: string }> = ({ f, n, x0, x1, y0, y1, r = 26, seed = "st", o = 0.5, c = "#FFFFFF" }) => <g fill={c}>{Array.from({ length: n }, (_, i) => { const p = (random(`${seed}${i}`) + f / (70 + 50 * random(`${seed}s${i}`))) % 1; return <circle key={i} cx={mix(x0, x1, random(`${seed}x${i}`)) + 26 * Math.sin(p * 7 + i)} cy={mix(y0, y1, p)} r={r * (0.4 + p)} opacity={o * Math.sin(Math.PI * p)} />; })}</g>;

type Limbs = { al: Pt; ar: Pt; ll: Pt; lr: Pt; lean?: number; head?: number };
export const POSE = {
  stand: { al: [12, 4], ar: [-12, -4], ll: [4, 0], lr: [-4, 0] }, up: { al: [150, 170], ar: [-150, -170], ll: [6, 0], lr: [-6, 0] },
  point: { al: [14, 6], ar: [-105, -112], ll: [5, 0], lr: [-6, 0] }, pointUp: { al: [14, 6], ar: [-140, -148], ll: [5, 0], lr: [-6, 0], head: -8 },
} satisfies Record<string, Limbs>;
/** The film's traveller (orange jacket). x, y: feet; h: px. coat: long lab coat. */
export const Man: React.FC<{ x: number; y: number; h: number; p?: Limbs; flip?: boolean; jacket?: string; pants?: string; hat?: string; skin?: string; hair?: string; t?: number; coat?: boolean; glasses?: boolean }> = ({ x, y, h, p = POSE.stand as Limbs, flip, jacket = "#F26B2A", pants = "#2E3A55", hat, skin = "#D79A72", hair = "#2C1B14", t = 0, coat, glasses }) => {
  const w = Math.sin(t / 8) * 1.6, dark = "#171B26";
  const limb = (sx: number, sy: number, a: Pt, L: Pt, wd: number, c: string, end: React.ReactNode, k = 0) => (
    <g transform={`translate(${sx} ${sy}) rotate(${a[0] + k})`}><line x1={0} y1={0} x2={0} y2={L[0]} stroke={c} strokeWidth={wd} strokeLinecap="round" />
      <g transform={`translate(0 ${L[0]}) rotate(${a[1] - a[0]})`}><line x1={0} y1={0} x2={0} y2={L[1]} stroke={c} strokeWidth={wd * 0.88} strokeLinecap="round" /><g transform={`translate(0 ${L[1]})`}>{end}</g></g></g>
  );
  const hand = <circle cx={0} cy={4} r={6.6} fill={skin} />, boot = <path d="M -7 -4 h 13 q 11 3 11 11 h -24 z" fill={dark} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${((flip ? -1 : 1) * h) / 200} ${h / 200})`}>
      {limb(7, -88, p.lr, [40, 38], 17, pants, boot)}{limb(-7, -88, p.ll, [40, 38], 17, pants, boot)}
      <g transform={`rotate(${(p.lean ?? 0) + w * 0.4} 0 -88)`}>
        <path d="M -19 -146 q 19 -9 38 0 l 1 60 q -20 7 -40 0 z" fill={jacket} />{coat ? <path d="M -20 -100 L -26 -44 Q 0 -36 26 -44 L 20 -100 Z" fill={jacket} /> : <path d="M -19.5 -108 h 39.5 v 7 h -39.5 z" fill="#FFF3C8" opacity={0.85} />}
        {coat ? <path d="M 0 -150 L 0 -42 M -8 -150 L 0 -128 L 8 -150" stroke="#8FA3B4" strokeWidth={2.4} fill="none" /> : null}
        <path d="M 6 -148 l 13 2 l 1 60 q -7 3 -14 3 z" fill="#000" opacity={0.1} />
        <g transform={`translate(0 -150) rotate(${p.head ?? 0})`}>
          <rect x={-5} y={-8} width={10} height={14} fill={skin} /><ellipse cx={0} cy={-23} rx={16.5} ry={18.5} fill={skin} /><ellipse cx={-3} cy={-21} rx={3.4} ry={5} fill="#000" opacity={0.14} />
          <circle cx={6} cy={-23} r={1.9} fill={dark} /><circle cx={13} cy={-23} r={1.7} fill={dark} /><path d="M 5 -13 q 5 3 8 0" fill="none" stroke={dark} strokeWidth={1.7} strokeLinecap="round" />
          <path d="M -17 -20 q -3 -24 18 -24 q 17 0 16 14 q -12 -6 -22 -4 q -7 3 -7 14 z" fill={hair} />
          {glasses ? <g fill="none" stroke={dark} strokeWidth={1.8}><circle cx={5} cy={-23} r={5} /><circle cx={14} cy={-23} r={4} /><path d="M -14 -24 L 0 -23" /></g> : null}
          {hat ? <path d="M -17 -30 q 0 -19 17 -19 q 17 0 17 19 z M -20 -32 h 44 v 5 h -44 z" fill={hat} /> : null}
        </g>
        {limb(-16, -139, p.al, [27, 26], 13, jacket, hand, w)}{limb(16, -139, p.ar, [27, 26], 13, jacket, hand, -w)}
      </g>
    </g>
  );
};
