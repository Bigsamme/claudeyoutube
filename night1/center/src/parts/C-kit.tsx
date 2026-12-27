import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolateColors, random, useCurrentFrame } from "remotion";
import { sans } from "../../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Rock } from "../../../../templates/remotion/Strata";

export type Pt = [number, number];
export const out3 = Easing.out(Easing.cubic);
export const in2 = Easing.in(Easing.quad);
export const col = (t: number, cs: string[]) => interpolateColors(clamp01(t), cs.map((_, i) => i / (cs.length - 1)), cs);
export const pts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
export const line = (p: Pt[], close = true) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + (close ? "Z" : "");

export const S: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o }}>{children}</svg>
);

type Move = "iris" | "fromBottom" | "fromTop" | "zoom" | "cut";
/**
 * One picture on the scene clock, visible from frame a to b. enter: how it arrives (n frames); exit: how it leaves during its last n frames.
 * Overlap neighbours by n and give "fromBottom" with exit "up" (or "fromTop" with "down") for one unbroken camera move. ox, oy: centre of iris and zoom.
 */
export const Shot: React.FC<{ a: number; b: number; enter?: Move; exit?: "up" | "down" | "zoom"; n?: number; m?: number; ox?: number; oy?: number; ex?: number; ey?: number; shake?: number; children: React.ReactNode }> = ({
  a, b, enter = "cut", exit, n = 12, m, ox = 800, oy = 480, ex, ey, shake = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const e = ramp(f, a - 1, a + n), q = exit ? ramp(f, b - (m ?? n) - 1, b) : 0;
  let y = 0, s = 1, clip: string | undefined, o = 1;
  if (enter === "iris" && e < 1) clip = `circle(${20 + 1750 * ramp(f, a - 2, a + n, in2)}px at ${ox}px ${oy}px)`;
  if (enter === "fromBottom") y += (1 - e) * 1080;
  if (enter === "fromTop") y -= (1 - e) * 1080;
  if (enter === "zoom") { s = 1.5 - 0.5 * e; o = clamp01((f - a + 1) / 6); }
  if (exit === "up") y -= q * 1080;
  if (exit === "down") y += q * 1080;
  if (exit === "zoom") s = 1 + 5 * ramp(f, b - (m ?? n) - 1, b, Easing.in(Easing.cubic));
  const dx = shake * Math.sin(f * 2.9), dy = shake * Math.cos(f * 3.7);
  return (
    <AbsoluteFill style={{ overflow: "hidden", clipPath: clip, opacity: o }}>
      <AbsoluteFill style={{ overflow: y ? "hidden" : undefined, transform: `translate(${dx}px, ${y + dy}px) scale(${s * (shake > 0.05 ? 1 + shake / 480 : 1)})`, transformOrigin: `${ex ?? ox}px ${ey ?? oy}px` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Camera over a world bigger than the screen: world point (x, y) sits at the middle of the screen, magnified by s. */
export const Cam: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(960px,540px) scale(${s}) translate(${-x}px,${-y}px)` }}>{children}</div>
);

const TONE = {
  ice: ["#EAF7FF", "#0A2C52"], navy: ["#081634", "#FFFFFF"], hot: ["#3A0D08", "#FFE2B0"], blue: ["#0D47B8", "#FFFFFF"], teal: ["#063F48", "#D9FFFA"],
} as const;
/** Short label on a solid pill, centred on x, y. Lands on `at`, leaves at `out`. */
export const Chip: React.FC<{ text: string; x: number; y: number; at: number; out?: number; size?: number; tone?: keyof typeof TONE; rot?: number }> = ({ text, x, y, at, out, size = 48, tone = "navy", rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 7)) return null;
  const s = springAt(f, at - 1, 15, 200) * (out === undefined ? 1 : 1 - ramp(f, out, out + 7, in2));
  const [bg, ink] = TONE[tone];
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${Math.max(0.01, s)})`, background: bg, color: ink, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "0.02em", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", padding: `${size * 0.24}px ${size * 0.5}px`, borderRadius: size * 0.36, boxShadow: "0 12px 34px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.18)" }}>{text}</div>
  );
};

/** Endless rock face: overlapping copies of one painted tile, blended at the joins, scrolled by y px. */
const LAP = 160, STEP = 1080 - LAP;
export const JOIN: React.CSSProperties = { maskImage: `linear-gradient(transparent, #000 ${LAP}px)`, WebkitMaskImage: `linear-gradient(transparent, #000 ${LAP}px)` };
export const RockRun: React.FC<{ y: number; palette: string[]; seed?: number; band?: number; contrast?: number }> = ({ y, palette, seed = 3, band = 170, contrast = 0.8 }) => {
  const k = Math.floor(y / STEP);
  return <>{[k - 1, k, k + 1].map((i) => <Rock key={i} width={1920} height={1080} palette={palette} seed={seed} band={band} contrast={contrast} style={{ top: Math.round(i * STEP - y), ...JOIN }} />)}</>;
};

export const EMBER = ["#3A1610", "#5A2416", "#74321B", "#48190F", "#8A4320", "#2E100D"];
export const OLIVE = ["#3E4A22", "#54602A", "#6B7434", "#475423", "#7C8440", "#36401E"];
export const DEEPBLUE = ["#0A2358", "#0F3274", "#16428E", "#0C2A66", "#1D52A6", "#081C48"];
export const ICE = ["#2C6E9E", "#6FB6DC", "#BDE6F8", "#FFFFFF"];
export const SAPPHIRE = ["#0A2A8C", "#1450D0", "#3F8CF5", "#A9DBFF"];
export const BROWN = ["#4A3524", "#7A5C3E", "#A98A63", "#DCC7A2"];

export const Star: React.FC<{ x: number; y: number; r: number; o?: number; c?: string }> = ({ x, y, r, o = 1, c = "#FFFFFF" }) => r <= 0.5 ? null : (
  <path transform={`translate(${x} ${y}) scale(${r / 34})`} d="M0 -34 L3.5 -3.5 L34 0 L3.5 3.5 L0 34 L-3.5 3.5 L-34 0 L-3.5 -3.5Z" fill={c} opacity={o} />
);

/** Rough eight-sided crystal, lit from the upper left. h: half height px; a: turn in radians; lit 0..1: dark stone to bright. */
export const Gem: React.FC<{ x: number; y: number; h: number; a?: number; tilt?: number; pal?: string[]; lit?: number; w?: number; o?: number; rot?: number }> = ({ x, y, h, a = 0, tilt = 0.28, pal = ICE, lit = 1, w = 0.74, o = 1, rot = 0 }) => {
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const P = (vx: number, vy: number, vz: number) => { const x1 = vx * Math.cos(a) + vz * Math.sin(a), z1 = -vx * Math.sin(a) + vz * Math.cos(a); return [x1 * h, (vy * ct - z1 * st) * h, (vy * st + z1 * ct) * h]; };
  const T = P(0, -1, 0), B = P(0, 1, 0), E = [P(w, 0, 0), P(0, 0, w), P(-w, 0, 0), P(0, 0, -w)];
  const F = [0, 1, 2, 3].flatMap((i) => [[T, E[i], E[(i + 1) % 4]], [B, E[(i + 1) % 4], E[i]]]).map((t) => {
    const u = t[1].map((v, i) => v - t[0][i]), v = t[2].map((q, i) => q - t[0][i]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const c = [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3), L = Math.hypot(...n) || 1, sg = n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0 ? -1 : 1;
    n = n.map((q) => (q * sg) / L);
    return { t, n, front: n[2] > 0, l: clamp01(0.42 + 0.55 * (-0.5 * n[0] - 0.62 * n[1] + 0.35 * n[2])) };
  }).sort((p, q) => Number(p.front) - Number(q.front));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o} strokeLinejoin="round">
      {F.map((k, i) => { const c = col(k.l * mix(0.3, 1, lit), [mix(0, 1, lit) < 0.5 ? "#1A1418" : pal[0], ...pal]); return <polygon key={i} points={pts(k.t.map((p) => [p[0], p[1]] as Pt))} fill={c} stroke={c} strokeWidth={h * 0.045} opacity={k.front ? 0.9 : 1} />; })}
      {F.filter((k) => k.front).map((k, i) => <polygon key={i} points={pts(k.t.map((p) => [p[0] * 0.98, p[1] * 0.98] as Pt))} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(1, h * 0.012)} opacity={0.65 * lit} />)}
    </g>
  );
};

/** Many-sided stone seen from above. n sides; wob 0 = cut gem, 0.25 = natural grain. */
export const Facet: React.FC<{ x: number; y: number; r: number; n?: number; wob?: number; pal?: string[]; a?: number; seed?: string; t?: number }> = ({ x, y, r, n = 8, wob = 0, pal = ICE, a = 0, seed = "g", t = 0 }) => {
  const R = Array.from({ length: n }, (_, i) => 1 - wob * random(`${seed}${i}`)), q = (k: number, i: number, off = 0): Pt => { const j = ((i % n) + n) % n, an = a + ((i + off) / n) * TAU; return [Math.cos(an) * r * k * R[j], Math.sin(an) * r * k * R[j]]; };
  const sh = (i: number, k: number) => col(0.45 + 0.4 * Math.sin(a + (i / n) * TAU + 2.4) + 0.2 * Math.sin(i * 2.7 + k + t / 9), pal);
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => <polygon key={i} points={pts([q(1, i), q(1, i + 1), q(0.56, i, 0.5)])} fill={sh(i, 0)} stroke={sh(i, 0)} strokeWidth={1.5} />)}
      {Array.from({ length: n }, (_, i) => <polygon key={i} points={pts([q(1, i), q(0.56, i, 0.5), q(0.56, i - 1, 0.5)])} fill={sh(i, 2)} stroke={sh(i, 2)} strokeWidth={1.5} />)}
      <polygon points={pts(Array.from({ length: n }, (_, i) => q(0.56, i, 0.5)))} fill={col(0.72 + 0.14 * Math.sin(t / 11), pal)} />
      <polygon points={pts([q(0.5, 0, 0.5), q(0.5, 1, 0.5), q(0.5, Math.floor(n / 2), 0.5)])} fill="#FFFFFF" opacity={0.28} />
    </g>
  );
};

/** Slow glowing motes. up: px per frame. */
export const Motes: React.FC<{ f: number; n?: number; c?: string; up?: number; seed?: string; o?: number }> = ({ f, n = 36, c = "#FFFFFF", up = 0.6, seed = "m", o = 0.6 }) => {
  const m = useMemo(() => Array.from({ length: n }, (_, i) => [0, 1, 2, 3].map((k) => random(`${seed}${i}-${k}`))), [n, seed]);
  return <g fill={c}>{m.map(([a, b, r, s], i) => <circle key={i} cx={a * 1920 + 26 * Math.sin(f / 40 + i)} cy={((((b * 1160 - f * up * (0.5 + s)) % 1160) + 1160) % 1160) - 40} r={1.4 + r * 3.4} opacity={o * (0.4 + 0.6 * Math.abs(Math.sin(f / 23 + i * 1.7)))} />)}</g>;
};

/** Jittered grid of rock facets filling a box: polygons with a seeded light value, for walls that change colour cell by cell. */
export const cells = (x0: number, y0: number, w: number, h: number, nx: number, ny: number, seed: string) => {
  const p = (i: number, j: number): Pt => [x0 + ((i + (i > 0 && i < nx ? (random(`${seed}x${i},${j}`) - 0.5) * 0.75 : 0)) * w) / nx, y0 + ((j + (j > 0 && j < ny ? (random(`${seed}y${i},${j}`) - 0.5) * 0.75 : 0)) * h) / ny];
  return Array.from({ length: nx * ny }, (_, k) => { const i = k % nx, j = Math.floor(k / nx), q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; return { d: line(q), ridge: line([q[0], q[2]], false), l: random(`${seed}l${k}`), c: [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2] as Pt }; });
};

/** Lit sphere fill: put <Ball id c0 c1 c2/> in the svg, then fill="url(#id)". */
export const Ball: React.FC<{ id: string; c: [string, string, string] }> = ({ id, c }) => (
  <radialGradient id={id} cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor={c[0]} /><stop offset="0.45" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient>
);

/** Rotate a 3D point about the vertical axis by a, then tilt; returns x, y, depth. */
export const turn = ([x, y, z]: number[], a: number, tilt: number): [number, number, number] => {
  const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
  return [x1, y * Math.cos(tilt) - z1 * Math.sin(tilt), y * Math.sin(tilt) + z1 * Math.cos(tilt)];
};

/** Expanding shock rings from a point. */
export const Rings: React.FC<{ f: number; at: number[]; x: number; y: number; c?: string; v?: number; w?: number; life?: number }> = ({ f, at, x, y, c = "#FFFFFF", v = 16, w = 10, life = 50 }) => (
  <g fill="none" stroke={c}>{at.filter((a) => f >= a && f < a + life).map((a) => { const p = (f - a) / life; return <circle key={a} cx={x} cy={y} r={20 + (f - a) * v} strokeWidth={w * (1 - p * 0.6)} opacity={(1 - p) ** 1.3 * 0.9} />; })}</g>
);

export const flash = (f: number, at: number, k = 0.7) => <AbsoluteFill style={{ background: "#FFFFFF", opacity: k * hit(f, at, 3), pointerEvents: "none" }} />;

// Land outlines as [lon, lat], hand-simplified.
export const SAMERICA: Pt[] = [[-77.5, 8.5], [-75.5, 10.8], [-72, 12.2], [-71.5, 11], [-70, 12], [-68, 10.6], [-64, 10.5], [-61.8, 10.7], [-60, 8.5], [-57, 6], [-54, 5.8], [-51.5, 4.2], [-50, 1.8], [-50, 0], [-48.5, -0.7], [-44.5, -2.3], [-41.5, -2.9], [-38.5, -3.7], [-36.5, -5.1], [-35.2, -5.5], [-34.8, -7.5], [-35.3, -9.5], [-37, -11], [-38.5, -13], [-39, -15.5], [-39.2, -18], [-40, -20], [-41, -22], [-43.2, -23], [-45.5, -23.8], [-48, -25.3], [-48.6, -28], [-50, -30], [-52.2, -32.2], [-53.5, -34], [-56, -34.9], [-58.2, -34], [-57.2, -36.3], [-58, -38.2], [-62, -39], [-62.5, -41], [-65, -41], [-63.8, -42.7], [-65.4, -45], [-67.4, -46.2], [-65.8, -47.9], [-69, -50.5], [-68.4, -52.4], [-66, -54.8], [-69, -55.3], [-73, -53.3], [-75.3, -50.5], [-75.5, -47], [-73, -44], [-73.7, -40], [-73.3, -37], [-71.6, -33], [-71.4, -30], [-70.5, -25], [-70.2, -19], [-72.5, -17], [-76.2, -14], [-78.5, -9.5], [-81, -6], [-81.2, -4.3], [-80, -3], [-80.9, -2], [-80, 0.5], [-78.7, 1.6], [-77.3, 3.8], [-77.5, 6.8]];
export const BRAZIL: Pt[] = [...SAMERICA.slice(11, 35), [-53.5, -33], [-55.8, -30.9], [-57.6, -30.2], [-55.7, -28], [-53.8, -27], [-54.6, -25.5], [-54.3, -24], [-55.8, -22.3], [-58, -20.5], [-57.5, -18], [-60, -16.3], [-60.2, -13.7], [-65, -11.8], [-65.3, -9.8], [-68.5, -11], [-70.6, -11], [-70.6, -9.5], [-73.2, -9.4], [-74, -7.4], [-73, -5], [-70, -4.3], [-69.4, -1], [-70, 0.6], [-69.8, 1.7], [-67.2, 1.9], [-66.3, 0.8], [-64, 1.6], [-64.5, 4], [-62.7, 3.7], [-60.7, 5.2], [-59.8, 3.5], [-59, 1.4], [-56.5, 1.9], [-54, 2.2], [-52.6, 2.3]];
export const AFRICA: Pt[] = [[-6, 35.5], [10, 37], [11, 33.5], [20, 31], [25, 31.7], [32.5, 31], [35, 28], [37, 21], [43, 12], [51, 11.8], [47, 4], [40, -3], [40.5, -11], [35, -20], [35, -24], [32, -29], [27, -33.8], [18.5, -34.3], [15, -27], [12, -17], [13.5, -9], [9, -1], [9.5, 4], [4, 6.3], [-4, 5], [-8, 4.5], [-13, 8.5], [-17, 14.7], [-16.5, 21], [-10, 30]];
export const EUROPE: Pt[] = [[-9, 37], [-9, 43], [-2, 43.5], [-4, 48], [4, 52], [8, 57], [20, 55], [30, 60], [40, 60], [40, 45], [28, 41], [22, 37], [15, 38], [12, 44], [3, 42], [0, 38]];
export const PACIFIC_LAND: Pt[][] = [
  [[138, -17.5], [141, -17], [141, -13], [142.5, -10.8], [143.8, -14.3], [145.4, -15], [146.3, -18.9], [149, -20.5], [150.8, -23.5], [153.1, -25.5], [153.6, -28.5], [152.5, -32.3], [150.8, -34.8], [150, -37.4], [147, -38], [144.5, -38.2], [138, -35.5]],
  [[144.8, -40.8], [148.2, -40.9], [148, -43], [146.5, -43.6], [145.3, -42.5]],
  [[172.8, -34.5], [174.8, -36.4], [175.8, -36.8], [178.4, -37.7], [177, -39.6], [175.2, -41.5], [173.9, -39.4], [174.7, -38]],
  [[172.7, -40.6], [174.2, -41.5], [172.8, -43.7], [170.7, -45.9], [168.4, -46.6], [166.6, -45.8], [170.5, -43], [172, -41.2]],
  [[138, -2], [141, -2.7], [145, -4.3], [147.8, -6.2], [150.8, -10.4], [147, -9], [143, -9], [141, -9.1], [138, -8]],
  [[163.9, -20.1], [167, -22.2], [166.4, -22.4], [163.8, -20.6]],
];
/** Globe projection; points behind the edge slide onto it. */
export const globe = (p: Pt[], cx: number, cy: number, r: number, lon0: number, lat0: number): Pt[] => p.map(([lo, la]) => {
  const l = ((lo - lon0) * TAU) / 360, a = (la * TAU) / 360, b = (lat0 * TAU) / 360, x = Math.cos(a) * Math.sin(l), y = Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(l), z = Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a) * Math.cos(l), k = z < 0 ? 1 / Math.hypot(x, y) : 1;
  return [cx + x * k * r, cy - y * k * r];
});
