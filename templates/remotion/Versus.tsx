import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { clamp01, mix } from "./math";

/**
 * The wrong guess and the truth in ONE picture: two versions of the same world under the same camera, with a glowing edge between them that sweeps across. Put it inside a Rig, so both move together and nothing jumps.
 * guess, truth: the two versions (Layers, MapDive, anything). t: 0 only the guess, 1 only the truth; stop at 0.5 to let people compare. from: the side the truth comes from. tint: how grey and pale the guess looks (0 off).
 * Names of the two sides: the beat's label ("EXPECTED / FOUND") with <Label i={0}/> and <Label i={1}/>.
 */
export const Versus: React.FC<{ guess: React.ReactNode; truth: React.ReactNode; t: number; from?: "left" | "right" | "top" | "bottom"; color?: string; tint?: number }> = ({ guess, truth, t, from = "right", color = "#FFC21A", tint = 0.55 }) => {
  const { width: W, height: H } = useVideoConfig(), k = clamp01(t), side = from === "left" || from === "right", p = (from === "right" || from === "bottom" ? 1 - k : k) * 100, a = `${p}%`;
  const cut = from === "right" ? `inset(0 0 0 ${a})` : from === "left" ? `inset(0 ${100 - p}% 0 0)` : from === "bottom" ? `inset(${a} 0 0 0)` : `inset(0 0 ${100 - p}% 0)`, live = k > 0 && k < 1 ? 1 : 0;
  return (
    <AbsoluteFill>
      {k < 1 ? <AbsoluteFill style={{ filter: tint ? `saturate(${mix(1, 0.25, tint)}) brightness(${mix(1, 1.12, tint)}) contrast(${mix(1, 0.85, tint)})` : undefined }}>{guess}</AbsoluteFill> : null}
      {k > 0 ? <AbsoluteFill style={{ clipPath: k < 1 ? cut : undefined }}>{truth}</AbsoluteFill> : null}
      <div style={{ position: "absolute", opacity: live, background: "#FFFFFF", boxShadow: `0 0 26px 9px ${color}`, ...(side ? { left: (W * p) / 100 - 3, top: -20, width: 6, height: H + 40 } : { top: (H * p) / 100 - 3, left: -20, height: 6, width: W + 40 }) }} />
    </AbsoluteFill>
  );
};
