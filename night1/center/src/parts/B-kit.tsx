import React, { useMemo } from "react";
import { AbsoluteFill, getStaticFiles, random, useCurrentFrame } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { Plate } from "../../../../templates/remotion/Film";
import { hit, ramp, springAt, TAU } from "../../../../templates/remotion/math";

// latin-ext is needed for the Č and Ć in Mohorovičić
export const sansX = loadSans("normal", { weights: ["600"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const serifX = loadSerif("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] }).fontFamily;

export const W = 1920, H = 1080;
export const Stage: React.FC<{ children: React.ReactNode; opacity?: number; style?: React.CSSProperties }> = ({ children, opacity = 1, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity, ...style }}>{children}</svg>
);

/** Text that pops in on frame `at`, centred on x, y (align moves the anchor). bg gives it a solid chip. */
export const Chip: React.FC<{
  x: number; y: number; at: number; out?: number; size?: number; bg?: string; fg?: string; border?: string; rot?: number; serif?: boolean;
  align?: "left" | "center" | "right"; stamp?: boolean; track?: string; children: React.ReactNode;
}> = ({ x, y, at, out, size = 44, bg, fg = "#fff", border, rot = 0, serif, align = "center", stamp, track = "0.03em", children }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 6)) return null;
  const s = springAt(f, at - 1, 15, 200), o = Math.min(1, s * 2) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6));
  const k = stamp ? 1 + 0.9 * hit(f, at, 2.2) : 0.75 + 0.25 * s;
  const tx = align === "left" ? 0 : align === "right" ? -100 : -50;
  return (
    <div style={{
      position: "absolute", left: x, top: y, whiteSpace: "nowrap", fontFamily: serif ? serifX : sansX, fontWeight: serif ? 400 : 600, fontSize: size, lineHeight: 1.1, letterSpacing: track,
      fontVariantNumeric: "tabular-nums", color: fg, background: bg, padding: bg || border ? `${size * 0.2}px ${size * 0.42}px` : 0, borderRadius: stamp ? 10 : size * 0.4,
      border: border ? `${Math.max(4, size * 0.07)}px solid ${border}` : undefined, boxShadow: bg && !stamp ? "0 10px 30px rgba(0,0,0,0.28)" : undefined,
      transform: `translate(${tx}%, -50%) rotate(${rot}deg) scale(${k})`, transformOrigin: align === "left" ? "0% 50%" : align === "right" ? "100% 50%" : "50% 50%", opacity: o,
    }}>{children}</div>
  );
};

/** Smooth closed or open path through points. */
export const curve = (p: number[][], close = false) => {
  const n = p.length, g = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d + (close ? "Z" : "");
};
export const poly = (p: number[][], close = true) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + (close ? "Z" : "");
/** Jagged blob for rocks and rubble. */
export const rockPath = (seed: string, r: number, n = 9, rough = 0.28) =>
  poly(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = r * (1 - rough * random(`${seed}${i}`)); return [Math.cos(a) * q, Math.sin(a) * q]; }));

/** Hot solid rock that creeps: the drawn stand-in for the `mantle` plate, and the full-frame wall in the mantle beats. */
export const MantleFlow: React.FC<{ id: string; f: number }> = ({ id, f }) => {
  const cols = ["#6E7431", "#C4662A", "#59602B", "#8E8238", "#A8501F", "#4C5528", "#D88A35", "#737A34", "#8F4A20", "#5D672E", "#B8762F", "#474F26", "#A65A24"];
  const line = (i: number) => (x: number) => -220 + i * 118 + 70 * Math.sin(x / 310 + i * 0.55 - f / 95) + 34 * Math.sin(x / 135 + i * 1.3 - f / 60) + x * 0.09;
  return (
    <Stage>
      <defs>
        <radialGradient id={`${id}v`} cx="0.45" cy="0.42" r="0.75"><stop offset="0" stopColor="#FFC46A" stopOpacity="0.3" /><stop offset="0.6" stopColor="#5A2A10" stopOpacity="0.05" /><stop offset="1" stopColor="#1C1206" stopOpacity="0.6" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="#5D672E" />
      {cols.map((c, i) => {
        const top = line(i), xs = Array.from({ length: 25 }, (_, k) => k * 84 - 40);
        const d = curve(xs.map((x) => [x, top(x)]));
        return (
          <g key={i}>
            <path d={`${d}L2000 1400L-60 1400Z`} fill={c} />
            {[22, 48, 76].map((o, k) => <path key={k} d={d} transform={`translate(0 ${o})`} fill="none" stroke={k % 2 ? "#20180A" : "#FFE2A0"} strokeOpacity={k % 2 ? 0.2 : 0.13} strokeWidth={k === 1 ? 13 : 5} />)}
            {i % 3 === 1 ? <><path d={d} fill="none" stroke="#FF7A1E" strokeOpacity={0.35} strokeWidth={24} /><path d={d} fill="none" stroke="#FFD27A" strokeWidth={5 + 2 * Math.sin(f / 14 + i)} strokeOpacity={0.9} /></> : <path d={d} fill="none" stroke="#1E1608" strokeOpacity={0.4} strokeWidth={7} />}
          </g>
        );
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const x = (random(`gx${i}`) * 2100 + f * 0.7) % 2100 - 90, k = Math.floor(random(`gk${i}`) * 13), y = line(k)(x) + 20 + random(`gy${i}`) * 80;
        return <ellipse key={i} cx={x} cy={y} rx={8 + 16 * random(`gr${i}`)} ry={5 + 6 * random(`gr${i}`)} transform={`rotate(${random(`ga${i}`) * 40 - 10} ${x} ${y})`} fill={i % 3 ? "#A9B44C" : "#8E2C1C"} opacity={0.55} />;
      })}
      <rect width={W} height={H} fill={`url(#${id}v)`} />
    </Stage>
  );
};
/** The Blender `mantle` plate when it exists, else the drawn wall. */
export const MantleWall: React.FC<{ id: string; f: number; offset?: number }> = ({ id, f, offset = 0 }) =>
  getStaticFiles().some((q) => q.name === "plates/mantle.mp4") ? <Plate name="mantle" offset={offset} /> : <MantleFlow id={id} f={f} />;

/** Fine dust, sparks or embers drifting over a frame. dy: px per frame (negative = up). */
export const Motes: React.FC<{ seed: string; n?: number; f: number; dy?: number; dx?: number; color?: string; size?: number; opacity?: number; top?: number; bottom?: number }> = ({ seed, n = 40, f, dy = -1, dx = 0.3, color = "#FFF", size = 4, opacity = 0.5, top = 0, bottom = H }) => {
  const s = useMemo(() => Array.from({ length: n }, (_, i) => [random(`${seed}x${i}`), random(`${seed}y${i}`), random(`${seed}s${i}`)]), [seed, n]);
  const h = bottom - top;
  return <>{s.map(([x, y, k], i) => {
    const py = (((y * h + f * dy * (0.5 + k)) % h) + h) % h;
    return <circle key={i} cx={(((x * W + f * dx * (0.4 + k) + 14 * Math.sin(f / 20 + i)) % W) + W) % W} cy={top + py} r={size * (0.4 + k * 0.8)} fill={color} opacity={opacity * (0.4 + 0.6 * Math.abs(Math.sin(f / 17 + i))) * Math.min(1, py / 60, (h - py) / 60)} />;
  })}</>;
};
export const Fill: React.FC<{ bg: string; o?: number }> = ({ bg, o = 1 }) => <AbsoluteFill style={{ background: bg, opacity: o }} />;
