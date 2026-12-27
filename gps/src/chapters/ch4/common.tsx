import React from "react";
import { cues } from "../../kit/timing";
import { serif, usePal } from "../../kit/ui";

export const { cue, end } = cues("ch4");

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
