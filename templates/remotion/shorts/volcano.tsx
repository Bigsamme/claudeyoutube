import React from "react";
import { AbsoluteFill, Freeze, random, useCurrentFrame } from "remotion";
import { clamp01, H, hit, mix, out3, ramp, S, TAU, W } from "./globe";

/** Rising ash column in flat shaded balls. x, y: vent; h: height; w: width at the top. */
export const Ash: React.FC<{ x: number; y: number; w: number; h: number; f: number; n?: number; seed?: string; dark?: string; light?: string; glow?: string; lean?: number }> = ({ x, y, w, h, f, n = 46, seed = "a", dark = "#5B5057", light = "#A2949A", glow = "#FF7A2A", lean = 0.1 }) => {
  const p = Array.from({ length: n }, (_, i) => {
    const k = (i / n + f / 260) % 1, q = (random(`${seed}q${Math.floor(i / n + f / 260)}${i}`) - 0.5) * 2, r = w * mix(0.1, 0.27, k ** 0.8) * (0.8 + 0.4 * random(`${seed}r${i}`));
    return { k, i, r: r * Math.min(1, k / 0.05) * Math.min(1, (1 - k) / 0.06), X: x + q * w * mix(0.05, 0.5, k ** 1.4) + lean * w * k * k * 2 + Math.sin(f / 16 + i) * 3, Y: y - h * k };
  }).sort((a, b) => b.k - a.k);
  return (
    <g>
      {p.map((b) => <circle key={b.i} cx={b.X} cy={b.Y} r={b.r * 1.05} fill={dark} />)}
      {p.map((b) => <g key={b.i}><circle cx={b.X} cy={b.Y} r={b.r * 0.94} fill={b.i % 2 ? dark : "#6B5E65"} /><circle cx={b.X - b.r * 0.22} cy={b.Y - b.r * 0.24} r={b.r * 0.62} fill={light} opacity={0.55} /><circle cx={b.X - b.r * 0.34} cy={b.Y - b.r * 0.38} r={b.r * 0.3} fill="#fff" opacity={0.18} />{b.k < 0.3 ? <circle cx={b.X} cy={b.Y} r={b.r} fill={glow} opacity={0.75 * (1 - b.k / 0.3)} /> : null}</g>)}
    </g>
  );
};

/** Drawn volcano. x, y: middle of the base; w, h: size. */
export const Mount: React.FC<{ x: number; y: number; w: number; h: number; f: number; id: string; lava?: number; a?: string; b?: string }> = ({ x, y, w, h, f, id, lava = 1, a = "#8A6656", b = "#3E2E33" }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 200} ${h / 100})`}>
    <defs><linearGradient id={`${id}m`} x1="0" x2="1" y1="0" y2="0.3"><stop offset="0" stopColor={a} /><stop offset="0.5" stopColor={mixHex(a, b)} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <path d="M -100 0 C -60 -14 -34 -58 -18 -98 L -9 -92 L 0 -96 L 8 -91 L 17 -99 C 32 -58 62 -14 100 0 Z" fill={`url(#${id}m)`} />
    {[-60, -36, -12, 16, 40, 66].map((q, i) => <path key={q} d={`M ${q * 0.2} -84 C ${q * 0.35} -58 ${q * 0.7} -26 ${q} -3 C ${q * 0.62 + 4} -28 ${q * 0.4 + 5} -58 ${q * 0.2} -84 Z`} fill="#000" opacity={0.13 + (i % 2) * 0.07} />)}
    <path d="M -100 0 C -76 -5 -60 -13 -48 -26 Q -36 -16 -24 -20 Q -8 -10 6 -18 Q 24 -12 34 -20 Q 44 -14 50 -25 C 62 -13 78 -5 100 0 Z" fill="#5E8B45" opacity={0.9} />
    {lava > 0 ? [[-6, -26], [3, 6], [9, 34]].map(([p, q], i) => <path key={i} d={`M ${p} -92 C ${p * 1.4} -66 ${q * 0.7} -52 ${q} ${-24 - i * 7}`} fill="none" stroke={i % 2 ? "#FFB03A" : "#FF6A1E"} strokeWidth={3.4 + Math.sin(f / 4 + i) * 0.6} strokeLinecap="round" opacity={lava} />) : null}
  </g>
);
const mixHex = (a: string, b: string) => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const [m, n] = [p(a), p(b)]; return `rgb(${m.map((v, i) => Math.round((v + n[i]) / 2)).join(",")})`; };

/** Coconut palm. x, y: foot; h: px. */
export const Palm: React.FC<{ x: number; y: number; h: number; f: number; flip?: boolean; dark?: string; leaf?: string; leaf2?: string }> = ({ x, y, h, f, flip, dark = "#6B4A30", leaf = "#2F7D3E", leaf2 = "#5DAE4A" }) => {
  const sw = Math.sin(f / 22 + x) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${((flip ? -1 : 1) * h) / 300} ${h / 300})`}>
      <path d="M -9 0 C -4 -90 8 -180 44 -262 L 54 -258 C 24 -176 12 -90 11 0 Z" fill={dark} />
      {Array.from({ length: 11 }, (_, i) => { const t = (i + 1) / 12; return <path key={i} d={`M ${-8 + 50 * t * t} ${-262 * t} q 9 4 17 0`} stroke="#000" strokeOpacity={0.25} strokeWidth={3} fill="none" />; })}
      <g transform={`translate(49 -260) rotate(${sw})`}>
        {[-168, -140, -196, -105, -72, -38, -8, 22].map((a, i) => { const L = 128 - (i % 3) * 14; return <g key={a} transform={`rotate(${a + sw * (i % 2 ? 1.4 : 0.6)})`}><path d={`M 0 0 Q ${L * 0.5} -34 ${L} ${a > -90 ? 26 : -26} Q ${L * 0.5} ${a > -90 ? 6 : -58} 0 0 Z`} fill={i % 2 ? leaf : leaf2} /><path d={`M 0 0 Q ${L * 0.5} ${a > -90 ? -14 : -44} ${L} ${a > -90 ? 26 : -26}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={2} fill="none" /></g>; })}
        {[[-6, 8], [7, 10], [0, 16]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={8} fill="#7A4E2A" />)}
      </g>
    </g>
  );
};

/** Old scene is pushed up and out while the new one follows from below (n frames). */
export const PushUp: React.FC<{ from: React.FC; last: number; n?: number; children: React.ReactNode }> = ({ from: Old, last, n = 11, children }) => {
  const f = useCurrentFrame(), t = ramp(f, -1, n);
  return <AbsoluteFill style={{ overflow: "hidden" }}><AbsoluteFill style={{ translate: `0px ${(1 - t) * H}px` }}>{children}</AbsoluteFill>{t < 1 ? <AbsoluteFill style={{ translate: `0px ${-t * H}px` }}><Freeze frame={last}><Old /></Freeze></AbsoluteFill> : null}</AbsoluteFill>;
};
/** Camera flies through a point of the old scene into the new one. */
export const FlyIn: React.FC<{ from: React.FC; last: number; x: number; y: number; n?: number; zoom?: number; children: React.ReactNode }> = ({ from: Old, last, x, y, n = 12, zoom = 6, children }) => {
  const f = useCurrentFrame(), t = ramp(f, -1, n, (k) => k * k), o = 1 - ramp(f, n * 0.45, n);
  return <AbsoluteFill>{children}{o > 0 ? <AbsoluteFill style={{ scale: `${Math.exp(Math.log(zoom) * t)}`, transformOrigin: `${x}px ${y}px`, opacity: o }}><Freeze frame={last}><Old /></Freeze></AbsoluteFill> : null}</AbsoluteFill>;
};

/** Horizontal wave marks that grow towards the viewer (sea seen at an angle). */
export const SeaLines: React.FC<{ y0: number; y1: number; f: number; n?: number; color?: string; op?: number; seed?: string }> = ({ y0, y1, f, n = 90, color = "#fff", op = 0.4, seed = "s" }) => <>{Array.from({ length: n }, (_, i) => {
  const t = random(`${seed}y${i}`) ** 1.6, y = mix(y0 + 4, y1, t), s = mix(0.12, 1.5, t), x = ((random(`${seed}x${i}`) * (W + 200) + f * s * 1.1) % (W + 200)) - 100;
  return <path key={i} d={`M ${x} ${y} q ${20 * s} ${-13 * s} ${42 * s} 0 q ${20 * s} ${11 * s} ${40 * s} 0`} fill="none" stroke={color} strokeOpacity={op * (0.6 + 0.4 * Math.sin(f / 9 + i))} strokeWidth={5 * s} strokeLinecap="round" />;
})}</>;

/** Brass dial. ang: needle degrees from straight up. crack 0..1. */
export const Dial: React.FC<{ x: number; y: number; r: number; ang: number; id: string; crack?: number; marks?: number; from?: number; to?: number; glint?: number }> = ({ x, y, r, ang, id, crack = 0, marks = 30, from = -120, to = 120, glint = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 200})`}>
    <defs>
      <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0B0" /><stop offset="0.3" stopColor="#C89234" /><stop offset="0.55" stopColor="#7A4E14" /><stop offset="0.8" stopColor="#E0B050" /><stop offset="1" stopColor="#6B430F" /></linearGradient>
      <radialGradient id={`${id}f`} cx="40%" cy="34%" r="80%"><stop offset="0" stopColor="#FFFBEE" /><stop offset="0.7" stopColor="#F3E3BC" /><stop offset="1" stopColor="#CDB27A" /></radialGradient>
    </defs>
    <circle r={200} cx={5} cy={12} fill="#000" opacity={0.28} /><circle r={200} fill={`url(#${id}b)`} /><circle r={184} fill="none" stroke="#5A380C" strokeWidth={3} /><circle r={172} fill="#5A380C" /><circle r={167} fill={`url(#${id}f)`} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + 0.39; return <g key={i} transform={`translate(${Math.cos(a) * 187} ${Math.sin(a) * 187})`}><circle r={6} fill="#8A5E1C" /><path d="M -4 0 H 4" stroke="#3B2408" strokeWidth={1.6} transform={`rotate(${i * 50})`} /></g>; })}
    {Array.from({ length: marks + 1 }, (_, i) => { const big = i % 10 === 0, mid = i % 5 === 0, a = mix(from, to, i / marks); return <line key={i} x1={0} x2={0} y1={-156} y2={big ? -128 : mid ? -136 : -144} stroke={i / marks > 0.83 ? "#B3261A" : "#2A1D10"} strokeWidth={big ? 5 : 2.4} transform={`rotate(${a})`} />; })}
    <g transform={`translate(5 8) rotate(${ang})`} opacity={0.22}><path d="M -5 34 L 0 -146 L 5 34 Z" /></g>
    <g transform={`rotate(${ang})`}><path d="M -6 40 L -1.4 -148 L 1.4 -148 L 6 40 Z" fill="#A81F12" /><circle cy={42} r={11} fill="#A81F12" /></g>
    <circle r={16} fill={`url(#${id}b)`} stroke="#5A380C" strokeWidth={2} />
    {crack > 0 ? <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">{Array.from({ length: 11 }, (_, i) => {
      const g = (i / 11) * TAU + random(`${id}g${i}`) * 0.4, o = [96, -62], L = 290 * crack * (0.5 + 0.5 * random(`${id}l${i}`)); let s = `M ${o[0]} ${o[1]}`;
      for (let k = 1; k <= 6; k++) { const q = (L * k) / 6, j = (random(`${id}j${i}${k}`) - 0.5) * 0.35, X = o[0] + Math.cos(g + j) * q, Y = o[1] + Math.sin(g + j) * q; if (Math.hypot(X, Y) > 166) break; s += ` L ${X.toFixed(1)} ${Y.toFixed(1)}`; }
      return <g key={i}><path d={s} stroke="#3B2A18" strokeOpacity={0.55} strokeWidth={3.4} transform="translate(1.5 2)" /><path d={s} strokeWidth={2.2} /></g>;
    })}<path d="M 80 -76 L 98 -84 L 114 -70 L 112 -50 L 96 -42 L 80 -52 Z" strokeWidth={2} /></g> : null}
    <path d="M -132 -70 A 150 150 0 0 1 -40 -144 L -30 -122 A 126 126 0 0 0 -110 -60 Z" fill="#fff" opacity={0.3 + glint * 0.4} />
  </g>
);

/** Small burst of straight sparks. */
export const Sparks: React.FC<{ x: number; y: number; f: number; at: number; r?: number; color?: string; n?: number }> = ({ x, y, f, at, r = 180, color = "#FF8A1E", n = 14 }) => {
  if (f < at || f > at + 14) return null;
  const k = out3(clamp01((f - at) / 13));
  return <>{Array.from({ length: n }, (_, i) => { const g = (i / n) * TAU + random(`sp${i}`), L = r * (0.5 + 0.5 * random(`sl${i}`)); return <line key={i} x1={x + Math.cos(g) * L * k * 0.55} y1={y + Math.sin(g) * L * k * 0.55} x2={x + Math.cos(g) * L * k} y2={y + Math.sin(g) * L * k} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - k} />; })}</>;
};
void hit; void S;
