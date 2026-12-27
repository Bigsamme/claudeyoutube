import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { sans } from "../../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";

export const out3 = (t: number) => 1 - (1 - t) ** 3;
export const in2 = (t: number) => t * t;
export const lin = (t: number) => t;
export const fmt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** piecewise eased value: [[frame, value], ...] */
export const keysAt = (f: number, k: [number, number][], e?: (t: number) => number) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return mix(k[i - 1][1], k[i][1], ramp(f, k[i - 1][0], k[i][0], e));
  return k[k.length - 1][1];
};
export const shake = (f: number, at: number, amp = 14, decay = 6): [number, number] => {
  const k = amp * hit(f, at, decay);
  return k < 0.2 ? [0, 0] : [k * Math.sin(f * 2.9), k * Math.cos(f * 3.7)];
};
/** Camera group: world point (cx, cy) goes to the screen point (tx, ty), scaled by s and turned by rot degrees. */
export const Cam: React.FC<{ cx: number; cy: number; s?: number; tx?: number; ty?: number; rot?: number; children: React.ReactNode }> = ({ cx, cy, s = 1, tx = 960, ty = 540, rot = 0, children }) => (
  <g transform={`translate(${tx} ${ty}) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>
);

/** Short text on its own solid chip. x, y = centre (or left/right edge with `anchor`), pops at `at`, leaves at `out`. bg "none" = bare text. */
export const Label: React.FC<{ x: number; y: number; text: string; size?: number; at?: number; out?: number; bg?: string; ink?: string; anchor?: "left" | "center" | "right"; rot?: number; track?: string; border?: string; pad?: number }> = ({
  x, y, text, size = 44, at = -20, out, bg = "#10203A", ink = "#FFFFFF", anchor = "center", rot = 0, track = "0.02em", border, pad = 0.42,
}) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 14, 190), o = Math.min(1, s * 2) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6));
  const bare = bg === "none";
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `${anchor === "left" ? 0 : anchor === "right" ? -100 : -50}% -50%`, scale: `${0.7 + 0.3 * s}`, rotate: `${rot}deg`, transformOrigin: `${anchor === "left" ? 0 : anchor === "right" ? 100 : 50}% 50%`, opacity: o, background: bare ? undefined : bg, color: ink, border: border ? `${Math.max(3, size * 0.07)}px solid ${border}` : undefined, borderRadius: size * 0.36, padding: bare ? 0 : `${size * 0.16}px ${size * pad}px`, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: track, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", boxShadow: bare ? undefined : "0 8px 26px rgba(0,0,0,0.28)" }}>{text}</div>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -130 26 q -8 -40 34 -44 q 10 -48 62 -46 q 44 -2 58 34 q 50 -14 66 22 q 40 2 38 34 z" fill="#FFFFFF" />
    <path d="M -130 26 q 0 -14 10 -22 q 60 14 120 6 q 80 6 126 -10 q 4 12 2 26 z" fill="#BFD9EE" opacity={0.75} />
  </g>
);
export const Tree: React.FC<{ x: number; y: number; h: number; sway?: number; c?: string }> = ({ x, y, h, sway = 0, c = "#3E8B3A" }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 200}) rotate(${sway})`}>
    <path d="M -9 4 q 6 -50 2 -100 h 14 q -4 50 4 100 z" fill="#6B4526" />
    <circle cx={-34} cy={-104} r={40} fill={c} /><circle cx={36} cy={-108} r={42} fill={c} /><circle cx={0} cy={-150} r={50} fill={c} />
    <circle cx={-14} cy={-160} r={34} fill="#FFFFFF" opacity={0.16} /><circle cx={-42} cy={-112} r={22} fill="#FFFFFF" opacity={0.13} />
    <path d="M -70 -90 q 70 40 146 -8 q -14 34 -40 32 q -34 14 -66 0 q -30 2 -40 -24 z" fill="#0A3A1A" opacity={0.28} />
  </g>
);
/** Grass blades along y, between x0 and x1. */
export const Grass: React.FC<{ x0: number; x1: number; y: number; h?: number; n?: number; f?: number; seed?: string; c?: string[] }> = ({ x0, x1, y, h = 26, n = 90, f = 0, seed = "g", c = ["#5DB33D", "#3F9434", "#82CC4C"] }) => {
  const b = useMemo(() => new Array(n).fill(0).map((_, i) => ({ x: x0 + ((x1 - x0) * (i + random(seed + i))) / n, k: 0.5 + random(seed + "h" + i) * 0.8, l: random(seed + "l" + i) * 2 - 1, c: c[Math.floor(random(seed + "c" + i) * c.length)] })), [n, x0, x1, seed]);
  return <g>{b.map((q, i) => { const w = q.l * h * 0.4 + Math.sin(f / 14 + q.x / 70) * h * 0.16; return <path key={i} d={`M ${q.x - h * 0.12} ${y + 3} Q ${q.x} ${y - h * q.k * 0.6} ${q.x + w} ${y - h * q.k} Q ${q.x + h * 0.1} ${y - h * q.k * 0.5} ${q.x + h * 0.13} ${y + 3} z`} fill={q.c} />; })}</g>;
};
/** Jagged outline from a to b, for cracks and rough edges. */
export const jag = (x0: number, y0: number, x1: number, y1: number, n: number, amp: number, seed: string) => new Array(n + 1).fill(0).map((_, i) => {
  const u = i / n, L = Math.hypot(x1 - x0, y1 - y0) || 1, q = (random(seed + i) - 0.5) * 2 * amp;
  return [mix(x0, x1, u) - ((y1 - y0) / L) * q, mix(y0, y1, u) + ((x1 - x0) / L) * q] as [number, number];
});
export const line = (p: [number, number][], first = "M") => first + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

/** Glass thermometer. x, y = centre of the bulb; h = tube length; t = 0..1 filled. */
export const Thermo: React.FC<{ x: number; y: number; h: number; t: number; w?: number; color?: string; glass?: string; marks?: number }> = ({ x, y, h, t, w = 44, color = "#E8412C", glass = "#FFFFFF", marks = 10 }) => (
  <g>
    <rect x={x - w / 2 - 8} y={y - h - w / 2 - 8} width={w + 16} height={h + w} rx={w / 2 + 8} fill="#0B1420" opacity={0.35} />
    <circle cx={x} cy={y} r={w * 0.95 + 8} fill="#0B1420" opacity={0.35} />
    <rect x={x - w / 2} y={y - h - w / 2} width={w} height={h + w / 2} rx={w / 2} fill={glass} /><circle cx={x} cy={y} r={w * 0.95} fill={glass} />
    <rect x={x - w * 0.27} y={y - h * t} width={w * 0.54} height={h * t + 4} rx={w * 0.2} fill={color} /><circle cx={x} cy={y} r={w * 0.72} fill={color} />
    <circle cx={x - w * 0.24} cy={y - w * 0.24} r={w * 0.17} fill="#FFFFFF" opacity={0.6} />
    {new Array(marks + 1).fill(0).map((_, i) => <rect key={i} x={x + w * 0.5 + 12} y={y - (h * i) / marks - 2} width={i % 5 ? 14 : 26} height={4} fill={glass} opacity={0.9} />)}
    <rect x={x - w * 0.36} y={y - h} width={w * 0.1} height={h * 0.9} rx={3} fill="#FFFFFF" opacity={0.5} />
  </g>
);

type Arc = { r: number; a: number; l: number; w: number; o: number; v: number; c: string };
const arcs = (n: number, r0: number, r1: number, seed: string, cols: string[]): Arc[] => new Array(n).fill(0).map((_, i) => ({
  r: mix(r0, r1, random(seed + "r" + i)), a: random(seed + "a" + i) * TAU, l: 0.08 + random(seed + "l" + i) * 0.36, w: 0.004 + random(seed + "w" + i) * 0.014, o: 0.12 + random(seed + "o" + i) * 0.3, v: 0.4 + random(seed + "v" + i), c: cols[i % cols.length],
}));
const arcPath = (cx: number, cy: number, r: number, a: number, l: number) => `M ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} A ${r} ${r} 0 0 1 ${cx + Math.cos(a + l) * r} ${cy + Math.sin(a + l) * r}`;
/** Painted whole-Earth section to true scale: thin crust, flowing mantle, molten core, crystal ball. shown: opacity per layer [crust, upper, lower, outer, inner]. */
export const DeepEarth: React.FC<{ cx: number; cy: number; r: number; f: number; id: string; land?: boolean; crustPx?: number }> = ({ cx, cy, r, f, id, land = true, crustPx }) => {
  const m = useMemo(() => arcs(80, 0.57, 0.975, "m", ["#FFB45E", "#7A2616", "#F27A34", "#5E1C14"]), []);
  const o = useMemo(() => arcs(46, 0.21, 0.53, "o", ["#FFF1B0", "#E8791C", "#FFDB6B"]), []);
  const cr = crustPx ?? Math.max(3, r * 0.0075);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}m`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r}>
          <stop offset="0.546" stopColor="#F5813A" /><stop offset="0.66" stopColor="#D2502A" /><stop offset="0.88" stopColor="#A83A24" /><stop offset="0.9" stopColor="#B9482A" /><stop offset="0.935" stopColor="#C25A30" /><stop offset="1" stopColor="#7E3524" />
        </radialGradient>
        <radialGradient id={`${id}o`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r * 0.546}>
          <stop offset="0.3" stopColor="#FFF0A6" /><stop offset="0.6" stopColor="#FFC543" /><stop offset="0.93" stopColor="#F28C1F" /><stop offset="1" stopColor="#FFD777" />
        </radialGradient>
        <radialGradient id={`${id}i`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r * 0.192}>
          <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#FFFBE6" /><stop offset="1" stopColor="#FFE79A" />
        </radialGradient>
      </defs>
      {land ? <circle cx={cx} cy={cy} r={r + cr * 0.3} fill="none" stroke="#2F8FCB" strokeWidth={cr * 0.9} /> : null}
      {land ? [[-2.2, 1.0], [-0.7, 0.55], [0.3, 0.9], [1.6, 0.7], [2.7, 0.6]].map(([a, l], i) => <path key={i} d={arcPath(cx, cy, r + cr * 0.45, a, l)} fill="none" stroke="#58A83C" strokeWidth={cr * 1.2} strokeLinecap="round" />) : null}
      <circle cx={cx} cy={cy} r={r} fill="#4A3226" />
      <circle cx={cx} cy={cy} r={r - cr} fill={`url(#${id}m)`} />
      {m.map((q, i) => <path key={i} d={arcPath(cx, cy, r * q.r, q.a + f * 0.0011 * q.v, q.l)} fill="none" stroke={q.c} strokeWidth={r * q.w} strokeLinecap="round" opacity={q.o} />)}
      <circle cx={cx} cy={cy} r={r * 0.546} fill={`url(#${id}o)`} />
      {o.map((q, i) => <path key={i} d={arcPath(cx, cy, r * q.r, q.a - f * 0.005 * q.v, q.l * 1.4)} fill="none" stroke={q.c} strokeWidth={r * q.w * 0.8} strokeLinecap="round" opacity={q.o + 0.1} />)}
      <circle cx={cx} cy={cy} r={r * 0.23} fill="#FFF6C8" opacity={0.35 + 0.08 * Math.sin(f / 9)} />
      <circle cx={cx} cy={cy} r={r * 0.192} fill={`url(#${id}i)`} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9 + 0.3, b = a + 1.9 + (i % 3) * 0.4, q = r * 0.186; return <path key={i} d={`M ${cx + Math.cos(a) * q} ${cy + Math.sin(a) * q} L ${cx + Math.cos(b) * q} ${cy + Math.sin(b) * q}`} stroke="#E9B84E" strokeWidth={r * 0.0022} opacity={0.5} />; })}
    </g>
  );
};
/** Four-point sparkle. */
export const Spark: React.FC<{ x: number; y: number; r: number; o?: number; c?: string; rot?: number }> = ({ x, y, r, o = 1, c = "#FFFFFF", rot = 0 }) => r < 0.5 ? null : <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 34})`} d="M0 -34 L4 -4 L34 0 L4 4 L0 34 L-4 4 L-34 0 L-4 -4Z" fill={c} opacity={o} />;
export { clamp01, hit, mix, ramp, springAt, TAU };
