import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, mix, TAU } from "./math";

// You are there: pieces that turn any shot (a Blender plate, a Rig, a photo) into the eyes of one person. For survival stories, caves, wrecks, storms. None of them writes text.

const sway = (f: number, seed: string, slow = 1) => [0.31, 0.53, 0.87].reduce((a, w, i) => a + Math.sin((f / 30) * w * slow * TAU + random(`${seed}${i}`) * TAU) / (i + 1.4), 0);
/** The unsteady camera of a person. amount: 1 calm, 2 afraid, 4 running or shaken. steps: footsteps a second (0: standing). jolts: scene frames at which something hits. */
export const Handheld: React.FC<{ amount?: number; steps?: number; jolts?: number[]; children: React.ReactNode }> = ({ amount = 1, steps = 0, jolts = [], children }) => {
  const f = useCurrentFrame(), { width: W } = useVideoConfig(), u = (W / 1080) * amount, w = (f / 30) * steps * Math.PI, j = jolts.reduce((a, at) => a + (f >= at ? Math.exp(-(f - at) / 5) * Math.cos((f - at) * 1.9) : 0), 0);
  const x = 5.5 * u * sway(f, "x") + (steps ? 9 * u * Math.sin(w) : 0) + 16 * u * j, y = 6.5 * u * sway(f, "y", 0.8) - (steps ? 12 * u * Math.abs(Math.sin(w)) : 0) + 34 * u * j, r = 0.16 * amount * sway(f, "r", 0.7) + (steps ? 0.22 * amount * Math.sin(w) : 0) + 0.9 * j;
  return <AbsoluteFill style={{ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${1.035 + 0.028 * amount})` }}>{children}</AbsoluteFill>;
};

/** Darkness with one torch beam. x, y: middle of the light (px), r: its radius. dark: 0..1. on: 0..1 (flicker it by hand to let the battery die). Specks drift through the beam; colour: warm lamp or cold LED. */
export const Torch: React.FC<{ x: number; y: number; r?: number; dark?: number; on?: number; color?: string; specks?: number }> = ({ x, y, r = 430, dark = 0.96, on = 1, color = "255,226,176", specks = 60 }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), a = x + 14 * sway(f, "tx"), b = y + 12 * sway(f, "ty"), R = r * (0.985 + 0.015 * sway(f, "tr", 2)), k = dark;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${a}px ${b}px, rgba(2,4,8,${k * (1 - on)}) 0px, rgba(2,4,8,${k * (1 - 0.88 * on)}) ${R * 0.5}px, rgba(2,4,8,${k * (1 - 0.45 * on)}) ${R * 0.85}px, rgba(2,4,8,${k}) ${R * 1.35}px)` }} />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: on, background: `radial-gradient(circle at ${a}px ${b}px, rgba(${color},0.24) 0px, rgba(${color},0.11) ${R * 0.5}px, rgba(${color},0) ${R}px)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>{Array.from({ length: specks }, (_, i) => { const t = f / 30, X = (random(`sx${i}`) * W + t * 22 * (random(`sv${i}`) - 0.5) + W) % W, Y = (random(`sy${i}`) * H + t * 16 * (random(`sw${i}`) - 0.3) + H) % H, d = clamp01(1 - Math.hypot(X - a, Y - b) / R); return d > 0 ? <circle key={i} cx={X} cy={Y} r={1.4 + 3.2 * random(`ss${i}`) ** 2} fill={`rgb(${color})`} opacity={0.6 * d * on} /> : null; })}</svg>
    </AbsoluteFill>
  );
};

const HOLE = "M540 250C840 235 985 330 1000 640C1012 900 905 1075 735 1085C640 1090 600 985 540 985C480 985 440 1090 345 1085C175 1075 68 900 80 640C95 330 240 235 540 250Z";
/**
 * What the person looks through. kind: "mask" a diver's mask, "goggles" snow goggles, "frost" ice creeping in from the edges, "water" the water line rising up the picture. k: 0..1 how much (fogged by breath, frosted over, risen).
 * breath: breaths a minute; the glass fogs and clears with it. Keep the subject inside the middle of the frame.
 */
export const Visor: React.FC<{ kind: "mask" | "goggles" | "frost" | "water"; k?: number; breath?: number }> = ({ kind, k = 0.5, breath = 18 }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), puff = Math.max(0, Math.sin((f / 30 / 60) * breath * TAU)) ** 2;
  if (kind === "water") {
    const y = H * (1 - k), wave = (p: number) => Array.from({ length: 25 }, (_, i) => { const x = (i / 24) * W; return `${x} ${y + 13 * Math.sin(x / 130 + f / 7 + p) + 7 * Math.sin(x / 57 - f / 5 + p)}`; }).join("L");
    return <svg width={W} height={H} style={{ position: "absolute" }}><defs><linearGradient id="pov-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E7F92" stopOpacity={0.62} /><stop offset="1" stopColor="#04222F" stopOpacity={0.94} /></linearGradient></defs><path d={`M${wave(0.9)}L${W} ${H + 20}L0 ${H + 20}Z`} fill="#0B3B4B" opacity={0.4} transform="translate(0 -14)" /><path d={`M${wave(0)}L${W} ${H + 20}L0 ${H + 20}Z`} fill="url(#pov-water)" /><path d={`M${wave(0)}`} stroke="#DFF6FA" strokeWidth={5} fill="none" opacity={0.8} /></svg>;
  }
  if (kind === "frost") return (
    <AbsoluteFill><AbsoluteFill style={{ background: `radial-gradient(ellipse ${mix(95, 46, k)}% ${mix(90, 40, k)}% at 50% 44%, rgba(225,240,250,0) 45%, rgba(225,240,250,${0.35 + 0.5 * k}) 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }} stroke="#F2FAFF" strokeLinecap="round" fill="none">{Array.from({ length: 90 }, (_, i) => { const a = random(`fa${i}`) * TAU, ex = Math.cos(a), ey = Math.sin(a), q = Math.min(W / 2 / Math.max(0.001, Math.abs(ex)), H / 2 / Math.max(0.001, Math.abs(ey))), x = W / 2 + ex * q, y = H / 2 + ey * q, len = (90 + 330 * random(`fl${i}`)) * clamp01(k * 1.6 - random(`fd${i}`) * 0.6), t = a + Math.PI + (random(`ft${i}`) - 0.5) * 0.9; return len < 4 ? null : <g key={i} opacity={0.5} strokeWidth={2.5}><path d={`M${x} ${y}l${Math.cos(t) * len} ${Math.sin(t) * len}`} />{[0.25, 0.45, 0.65].map((p) => [1, -1].map((s) => <path key={`${p}${s}`} d={`M${x + Math.cos(t) * len * p} ${y + Math.sin(t) * len * p}l${Math.cos(t + s * 1.05) * len * 0.26 * (1 - p)} ${Math.sin(t + s * 1.05) * len * 0.26 * (1 - p)}`} />))}</g>; })}</svg></AbsoluteFill>
  );
  const snow = kind === "goggles", Y = H / 1920;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox="0 0 1080 1920" preserveAspectRatio="none" style={{ position: "absolute" }}>
        <defs><radialGradient id="pov-fog" cx="0.5" cy="0.75" r="0.75"><stop offset="0" stopColor="#E9F3F5" stopOpacity={0.55 * k * (0.35 + 0.65 * puff)} /><stop offset="1" stopColor="#E9F3F5" stopOpacity={0.08 * k} /></radialGradient></defs>
        <g transform={`translate(0 ${120 * Y}) translate(540 660) scale(1.06 1.38) translate(-540 -660)`}><path d={HOLE} fill="url(#pov-fog)" /><path d={`M-900 -1200H2000V2800H-900Z${HOLE}`} fillRule="evenodd" fill={snow ? "#1B2027" : "#07090C"} /><path d={HOLE} fill="none" stroke={snow ? "#E8862E" : "#22303A"} strokeWidth={26} /><path d={HOLE} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.22} /><path d="M190 420C250 330 360 300 470 292" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.2} /></g>
      </svg>
    </AbsoluteFill>
  );
};
