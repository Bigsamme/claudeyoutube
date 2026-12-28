import { loadFont } from "@remotion/google-fonts/CourierPrime";
import React from "react";
import { useCurrentFrame } from "remotion";
import { ramp, springAt } from "./math";

export const typed = loadFont("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
export const CREAM = "#F6EFDF";
/** Vertical safe area used by the case-file film, px (put the same box in qa.json as "safe"). CX is its optical centre. */
export const SAFE = { x0: 48, x1: 888, y0: 288, y1: 1248, cx: 468 };
/** Opacity: fades in at `at`, out at `out` (frames). */
export const vis = (f: number, at: number, out = 1e9) => ramp(f, at, at + 7) * (1 - ramp(f, out, out + 6));

/** Case-file label: typewriter text on its own dark strip, so it reads over any picture. x,y = left/top (or centre x with center). */
export const Chip: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode; k?: string }> = ({ x, y, at, out, size = 40, color = CREAM, center, children, k }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 18, 170);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `${center ? "-50%" : "0px"} ${(1 - s) * 18}px`, opacity: vis(f, at, out), background: "rgba(11,17,21,0.88)", borderLeft: `6px solid ${color}`, padding: "14px 22px 10px 20px", fontFamily: typed, fontSize: size, lineHeight: 1.12, color, whiteSpace: "nowrap" }}>
      {k ? <span style={{ color: "#AEBBC0" }}>{k} </span> : null}{children}
    </div>
  );
};
