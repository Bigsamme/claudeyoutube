import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { H, LG, lerpC, mix, poly, type Pt, random, TAU, W, clamp01, ramp } from "../../../templates/remotion/shorts/scene";
export * from "../../../templates/remotion/shorts/scene";

/** One drawn flame standing on (x, y), three layers. h: height in px. */
export const Flame: React.FC<{ x: number; y: number; h: number; f: number; s?: string; w?: number; o?: number }> = ({ x, y, h, f, s = "a", w = 0.46, o = 1 }) => {
  if (h < 5) return null;
  const q = random(s) * 40, lay = (k: number, c: string, i: number) => {
    const hh = h * k * (1 + 0.1 * Math.sin(f / 2.7 + q + i)), b = h * w * 0.5 * (0.45 + 0.55 * k), a1 = Math.sin(f / 4 + q) * h * 0.07, a2 = Math.sin(f / 3.1 + q * 2 + i) * h * 0.11;
    return <path key={i} d={`M ${-b * 0.7} 0 C ${-b * 1.5} ${-hh * 0.3} ${-b * 0.75 + a1} ${-hh * 0.52} ${-b * 0.35 + a1} ${-hh * 0.7} Q ${a2 * 0.7} ${-hh * 0.86} ${a2} ${-hh} Q ${b * 0.55 + a1} ${-hh * 0.76} ${b * 0.6 + a1 * 0.6} ${-hh * 0.55} C ${b * 1.05} ${-hh * 0.42} ${b * 1.45} ${-hh * 0.2} ${b * 0.7} 0 Q 0 ${b * 0.35} ${-b * 0.7} 0 Z`} fill={c} />;
  };
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={o}>{lay(1, "#E33E0C", 0)}{lay(0.76, "#FF8A14", 1)}{lay(0.48, "#FFD84E", 2)}</g>;
};
export const Glow: React.FC<{ id: string; x: number; y: number; rx: number; ry?: number; c?: string; o?: number }> = ({ id, x, y, rx, ry = rx, c = "#FF7A1A", o = 0.7 }) => <><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.5" stopColor={c} stopOpacity={o * 0.38} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} /></>;
export const Sky: React.FC<{ id: string; c: string[]; h?: number }> = ({ id, c, h = H }) => <><defs><LG id={id} c={c} /></defs><rect x={-60} y={-60} width={W + 120} height={h + 60} fill={`url(#${id})`} /></>;
export const StarsS: React.FC<{ n?: number; h?: number; f: number }> = ({ n = 70, h = 760, f }) => <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={random(`ax${i}`) * W} cy={random(`ay${i}`) * h} r={1.4 + 2.6 * random(`ar${i}`)} fill="#FFF3DE" opacity={0.45 + 0.4 * Math.sin(f / 9 + i * 1.7)} />)}</>;

/** Section of the pit. g: ground line, x0..x1 rim, d: depth in px. */
export type Pit = { g: number; x0: number; x1: number; d: number };
export const pitPath = ({ g, x0, x1, d }: Pit): Pt[] => {
  const w = x1 - x0, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= 9; i++) { const u = i / 9, k = u < 0.66 ? u * 0.05 : 0.033 + (u - 0.66) * 0.42, j = (random(`pl${i}`) - 0.5) * 0.018; L.push([x0 + w * (k + (i % 9 ? j : 0)), g + d * u]); R.push([x1 - w * (k + (i % 9 ? -j : 0) * 0.8), g + d * u]); }
  return [...L, ...R.reverse()];
};
export const LAYERS = ["#D9A566", "#B9713F", "#D08A50", "#8E4A2E", "#B4683F", "#6E3728", "#874A32", "#4E2A25", "#613529", "#3A2124"];
export const Rocks: React.FC<{ g: number; id: string; cols?: string[]; step?: number }> = ({ g, id, cols = LAYERS, step = 118 }) => (
  <g>
    {cols.map((c, i) => { const y = g + i * step * (0.8 + 0.06 * i); const p: Pt[] = Array.from({ length: 13 }, (_, k): Pt => [-60 + k * 100, y + (i ? Math.sin(k * 0.9 + i * 2.1) * 13 + (random(`rk${i}${k}`) - 0.5) * 12 : 0)]); return <g key={i}><path d={poly([...p, [1160, 2000], [-60, 2000]])} fill={c} />{i ? <path d={poly(p, false)} stroke="#FFE2B4" strokeOpacity={0.22} strokeWidth={5} fill="none" /> : null}</g>; })}
    {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={random(`gx${i}`) * W} cy={g + 40 + random(`gy${i}`) * (1900 - g)} rx={6 + 16 * random(`gr${i}`)} ry={4 + 6 * random(`gr${i}`)} fill={i % 2 ? "#FFE2B4" : "#1E0F12"} opacity={0.16} />)}
    <defs><LG id={`${id}s`} c={[[0, "rgba(20,6,14,0)"], [1, "rgba(20,6,14,0.62)"]]} /></defs><rect x={-60} y={g} width={1200} height={1960 - g} fill={`url(#${id}s)`} />
  </g>
);
/** The hole itself with its fire. fire 0..1; back: colour inside the hole. */
export const Hole: React.FC<{ p: Pit; f: number; fire: number; id: string; back?: string[]; n?: number; children?: React.ReactNode }> = ({ p, f, fire, id, back = ["#4A2030", "#7E2C1C", "#D4571C"], n = 26, children }) => {
  const pts = pitPath(p), w = p.x1 - p.x0;
  return (
    <g>
      <defs><LG id={`${id}b`} c={back} /><clipPath id={`${id}c`}><path d={`${poly(pts)} M ${p.x0} ${p.g + 1} V ${p.g - 1000} H ${p.x1} V ${p.g + 1} Z`} /></clipPath></defs>
      <path d={poly(pts)} fill={`url(#${id}b)`} />
      <g clipPath={`url(#${id}c)`}>
        {[0.3, 0.52, 0.72].map((u, i) => <path key={i} d={`M ${p.x0} ${p.g + p.d * u} q ${w * 0.25} ${20 - 12 * i} ${w * 0.5} 0 t ${w * 0.5} 0`} stroke="#2A0F18" strokeOpacity={0.35} strokeWidth={13} fill="none" />)}
        {fire > 0 ? <Glow id={`${id}g`} x={(p.x0 + p.x1) / 2} y={p.g + p.d} rx={w * 0.62} ry={p.d * 1.1} o={0.95 * Math.min(1, fire * 1.5)} c="#FF9A2A" /> : null}
        {Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, k = clamp01(fire * 1.35 - random(`${id}d${i}`) * 0.35), e = Math.abs(u - 0.5) * 2, lift = Math.max(0, e - 0.66) / 0.34; return <Flame key={i} s={`${id}${i}`} f={f} x={p.x0 + w * (0.045 + 0.91 * u)} y={p.g + p.d * (1 - 0.34 * lift)} h={k * p.d * (0.34 + 0.42 * random(`${id}h${i}`)) * (1 - 0.35 * lift)} w={0.4} />; })}
        {children}
      </g>
      <path d={poly(pts, false)} fill="none" stroke="#2A1014" strokeWidth={9} strokeLinejoin="round" />
    </g>
  );
};
/** Pale raw gas: soft dots drifting from a to b along a gentle S. */
export const Gas: React.FC<{ f: number; n: number; a: (i: number) => Pt; b: (i: number) => Pt; r?: number; s: string; o?: number; c?: string; sp?: number }> = ({ f, n, a, b, r = 12, s, o = 0.85, c = "#BFF0E4", sp = 60 }) => <g fill={c}>{Array.from({ length: n }, (_, i) => { const p = (random(s + i) + f / (sp * (0.8 + 0.5 * random(`${s}v${i}`)))) % 1, A = a(i), B = b(i); return <circle key={i} cx={mix(A[0], B[0], p) + Math.sin(p * 7 + i) * 14} cy={mix(A[1], B[1], p)} r={r * (0.6 + 0.8 * random(`${s}r${i}`))} opacity={o * Math.min(1, p * 6, (1 - p) * 6)} />; })}</g>;

/** Two carved stone doors in a rock arch. open 0..1 (0 shut, 1 swung away). See-through between them. */
const Leaf: React.FC<{ left: boolean; open: number; lit: number }> = ({ left, open, lit }) => (
  <div style={{ position: "absolute", left: left ? 90 : 540, top: 230, width: 450, height: 1690, transformOrigin: left ? "0% 50%" : "100% 50%", transform: `perspective(2300px) rotateY(${(left ? -1 : 1) * 84 * open}deg)`, filter: `brightness(${mix(0.86, 0.5, open)})` }}>
    <svg width={450} height={1690} viewBox="0 0 450 1690" style={{ transform: left ? undefined : "scaleX(-1)" }}>
      <defs><LG id={`leaf${left}`} h c={["#54465A", "#857084", "#A98A8A"]} /></defs>
      <path d="M 0 1690 V 420 C 30 170 230 10 450 0 V 1690 Z" fill={`url(#leaf${left})`} />
      <path d="M 34 1650 V 440 C 62 226 236 60 416 44 V 1650 Z" fill="none" stroke="#352A3E" strokeWidth={14} /><path d="M 42 1650 V 446 C 70 236 240 72 416 56" fill="none" stroke="#D3B3A8" strokeOpacity={0.5} strokeWidth={5} />
      {[560, 960].map((y, k) => <g key={y}><rect x={82} y={y} width={290} height={330} rx={10} fill="#5E4D62" stroke="#352A3E" strokeWidth={9} /><path d={`M 82 ${y + 330} H 372 V ${y}`} fill="none" stroke="#D3B3A8" strokeOpacity={0.45} strokeWidth={6} />
        <g transform={`translate(227 ${y + 290}) scale(${k ? 0.94 : 1})`} stroke="#352A3E" strokeWidth={8} fill="#8F7884"><path d="M -78 0 C -120 -90 -50 -120 -60 -200 C -10 -170 0 -130 -6 -96 C 26 -130 34 -190 14 -250 C 100 -190 116 -70 74 0 Z" /><path d="M -30 0 C -50 -50 -8 -70 -6 -106 C 34 -76 46 -34 26 0 Z" fill="#B99A98" /></g></g>)}
      {[330, 940, 1380].map((y) => <g key={y}><path d={`M 0 ${y} H 330 l 44 26 l -44 26 H 0 Z`} fill="#2B2230" /><path d={`M 0 ${y + 5} H 326`} stroke="#8D7A86" strokeWidth={5} />{[50, 150, 250].map((x) => <circle key={x} cx={x} cy={y + 26} r={11} fill="#6E5D6C" />)}</g>)}
      <circle cx={396} cy={905} r={46} fill="none" stroke="#1E1822" strokeWidth={24} /><circle cx={396} cy={905} r={46} fill="none" stroke="#C99A5A" strokeWidth={14} />
      <path d="M 120 420 l 26 54 l -18 40 M 330 1420 l -30 60 l 22 50 l -14 60 M 300 260 l 20 46 l -12 30" stroke="#2B2230" strokeWidth={6} fill="none" />
      <path d="M 450 0 V 1690" stroke="#FFB04A" strokeWidth={22} opacity={lit} />
    </svg>
  </div>
);
export const Doors: React.FC<{ open: number; lit?: number; gone?: number }> = ({ open, lit = 0.8, gone = 0 }) => (
  <AbsoluteFill style={{ transform: gone ? `scale(${1 + gone * 1.5})` : undefined, transformOrigin: "50% 60%" }}>
    <Leaf left open={open} lit={lit} /><Leaf left={false} open={open} lit={lit} />
    <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
      <defs><LG id="arch" c={["#2B2140", "#4B3145", "#2A1826"]} /></defs>
      <path fillRule="evenodd" fill="url(#arch)" d="M -700 -900 H 1780 V 2900 H -700 Z M 96 2900 V 650 C 126 400 320 236 540 232 C 760 236 954 400 984 650 V 2900 Z" />
      <path d="M 96 2000 V 650 C 126 400 320 236 540 232 C 760 236 954 400 984 650 V 2000" fill="none" stroke="#FF9A3C" strokeOpacity={0.35 + 0.5 * open} strokeWidth={12} />
      {Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12), r = 0.5 * (1 - Math.abs(i - 6) / 6); return <path key={i} transform={`translate(${540 + Math.cos(a) * 492} ${650 - Math.sin(a) * 470}) rotate(${90 - (a * 180) / Math.PI})`} d="M -56 0 L -64 -98 L 64 -98 L 56 0 Z" fill={i % 2 ? "#6A4B5C" : "#7C5A66"} stroke="#24162A" strokeWidth={8} opacity={1 - r * 0.1} />; })}
      {[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [[2, i], [988, i]]).map(([x, i]) => <rect key={`${x}${i}`} x={x + (i % 2 ? 6 : 0)} y={680 + i * 180} width={90} height={168} rx={8} fill={i % 2 ? "#6A4B5C" : "#7C5A66"} stroke="#24162A" strokeWidth={8} />)}
    </svg>
  </AbsoluteFill>
);

/** Heat-proof silver suit with a gold visor. x, y: harness point; h: height. */
export const Suit: React.FC<{ x: number; y: number; h: number; f: number }> = ({ x, y, h, f }) => {
  const sw = Math.sin(f / 9) * 5, L = (d: string, w: number) => <><path d={d} stroke="#3B4152" strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke="#C9D3DC" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={w * 0.25} fill="none" strokeLinecap="round" transform="translate(-4 -2)" /><path d={d} stroke="#FF8A2A" strokeOpacity={0.55} strokeWidth={w * 0.24} fill="none" strokeLinecap="round" transform="translate(6 4)" /></>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw * 0.8}) scale(${h / 230})`}>
      <rect x={-34} y={-62} width={26} height={66} rx={11} fill="#D9A21E" stroke="#3B4152" strokeWidth={4} />
      {L(`M 6 34 L ${20 + sw} 74 L ${4 + sw} 116`, 25)}{L(`M -10 34 L ${-24 + sw} 76 L ${-40 + sw} 112`, 25)}
      <path d="M -27 -56 Q 0 -70 27 -56 L 25 40 Q 0 50 -25 40 Z" fill="#C9D3DC" stroke="#3B4152" strokeWidth={5} /><path d="M -16 -50 L -14 32 M 2 -20 L 10 6 M 14 -46 L 8 -24" stroke="#fff" strokeWidth={6} opacity={0.8} /><path d="M 22 -48 L 20 36" stroke="#FF8A2A" strokeWidth={7} opacity={0.6} />
      <path d="M -27 14 H 27 M -20 14 L -10 42 M 20 14 L 10 42" stroke="#D8342A" strokeWidth={8} /><circle cx={4} cy={12} r={8} fill="none" stroke="#2B2F3C" strokeWidth={5} />
      {L("M 24 -44 L 42 -70 L 12 -98", 19)}{L(`M -24 -44 L -50 -18 L ${-40 + sw} 12`, 19)}
      <path d="M -25 -62 C -34 -120 34 -120 27 -62 Q 0 -50 -25 -62 Z" fill="#DCE4EA" stroke="#3B4152" strokeWidth={5} /><rect x={-14} y={-98} width={38} height={25} rx={9} fill="#E8A51E" stroke="#3B4152" strokeWidth={4} /><path d="M -8 -92 h 14" stroke="#FFF2B8" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
export const useF = useCurrentFrame;
export { AbsoluteFill, lerpC, ramp, TAU };
