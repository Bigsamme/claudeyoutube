import React from "react";
import { mix } from "../remotion/math";
import { STUDIO } from "./palettes";
import { mixColor, sans, serif, usePal } from "./ui";

const A = STUDIO;
/** Adds up a per-frame rate, so a clock hand can change speed without jumping. Returns turns at a frame. */
export const integrate = (rate: (f: number) => number, frames: number) => {
  const sum = [0];
  for (let i = 0; i < frames; i++) sum.push(sum[i] + rate(i));
  return (f: number) => sum[Math.max(0, Math.min(frames, Math.round(f)))];
};

/** Thick arrow along x inside an <svg>. */
export const HArrow: React.FC<{ x1: number; x2: number; y: number; color: string; w?: number }> = ({ x1, x2, y, color, w = 34 }) => {
  const L = Math.abs(x2 - x1);
  if (L < 2) return null;
  const s = Math.sign(x2 - x1);
  const head = Math.min(w * 1.3, L);
  return <path d={`M${x1} ${y - w / 2}H${x2 - s * head}V${y - w}L${x2} ${y}L${x2 - s * head} ${y + w}V${y + w / 2}H${x1}Z`} fill={color} />;
};

/** Fixed-width digits, so a counting number never shimmers sideways. */
export const Digits: React.FC<{ value: string; size: number; color?: string }> = ({ value, size, color }) => {
  const pal = usePal();
  return (
    <div style={{ display: "flex", fontFamily: serif, fontSize: size, lineHeight: 1, color: color ?? pal.ink }}>
      {value.split("").map((c, i) => <span key={i} style={{ width: size * (c === "." ? 0.26 : 0.5), textAlign: "center" }}>{c}</span>)}
    </div>
  );
};

/** Brass panel toggle inside an <svg>. on: 0..1 lever position, k: scale (420x620 at 1), glow: 0..1 state caption, name: what it switches. */
export const Switch: React.FC<{ x: number; y: number; k: number; on: number; glow: number; name?: string }> = ({ x, y, k, on, glow, name = "Correction" }) => {
  const tip = mix(118, -118, on);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fontFamily={sans} fontWeight={600} textAnchor="middle">
      <defs>
        <linearGradient id="tplBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3DDA6" /><stop offset="0.5" stopColor="#D9B46C" /><stop offset="1" stopColor="#B98A45" /></linearGradient>
        <linearGradient id="tplSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8D8780" /><stop offset="0.35" stopColor="#FAF7F0" /><stop offset="1" stopColor="#77706A" /></linearGradient>
      </defs>
      <rect x={-204} y={-302} width={420} height={620} rx={26} fill={A.ink} opacity={0.18} />
      <rect x={-210} y={-310} width={420} height={620} rx={26} fill="url(#tplBrass)" stroke={A.ink} strokeWidth={4} />
      {[[-178, -278], [178, -278], [-178, 278], [178, 278]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={13} fill="#8E6A34" /><path d={`M${a - 8} ${b - 5 + i}L${a + 8} ${b + 5 - i}`} stroke={A.ink} strokeWidth={3} /></g>)}
      <text y={-212} fontSize={46} fill={A.ink}>{name}</text>
      <rect x={-46} y={-140} width={92} height={280} rx={46} fill={A.ink} />
      <path d={`M-20 0L-30 ${tip}H30L20 0Z`} fill="url(#tplSteel)" />
      <circle cy={tip} r={42} fill="url(#tplSteel)" stroke={A.ink} strokeWidth={3} />
      <text x={128} y={-88} fontSize={50} fill={A.ink} opacity={0.5 + 0.5 * on}>On</text>
      <text x={128} y={122} fontSize={50} fill={A.ink} opacity={1 - 0.5 * on}>Off</text>
      <circle cx={-128} cy={0} r={30} fill={mixColor(on, "#6B4A2A", "#7BE0A0")} stroke={A.ink} strokeWidth={5} />
      <text y={232} fontSize={46} fill={on > 0.5 ? "#1D4A2B" : "#7A1B10"} opacity={glow}>{on > 0.5 ? "Switched on" : "Switched off"}</text>
    </g>
  );
};
