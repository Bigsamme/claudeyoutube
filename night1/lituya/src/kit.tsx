import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp01, H, hit, LG, lerpC, mix, poly, type Pt, ramp, random, TAU, W } from "../../../templates/remotion/shorts/scene";
import { cue, cueEnd } from "./film";
export * from "../../../templates/remotion/shorts/scene";
export const useF = useCurrentFrame;
export const cueX = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
const R = (s: string) => random(s);

export const Sky: React.FC<{ id: string; c: string[]; h?: number }> = ({ id, c, h = H }) => <><defs><LG id={id} c={c} /></defs><rect x={-100} y={-100} width={W + 200} height={h + 100} fill={`url(#${id})`} /></>;
export const Glow: React.FC<{ id: string; x: number; y: number; r: number; ry?: number; c?: string; o?: number }> = ({ id, x, y, r, ry = r, c = "#FFC56B", o = 0.7 }) => <><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.4} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id})`} /></>;
/** smooth closed or open curve through points */
export const smooth = (p: Pt[], close = false) => { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; const n = p.length; for (let i = 0; i < (close ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; const A = !close && i === 0 ? b : a, E = !close && i === n - 2 ? c : e; d += `C${(b[0] + (c[0] - A[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - A[1]) / 6).toFixed(1)} ${(c[0] - (E[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (E[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d + (close ? "Z" : ""); };
/** lumpy foam: three tones of balls, back to front. p: [x, y, r] */
export const Foam: React.FC<{ p: [number, number, number][]; f?: number; c?: [string, string, string]; o?: number }> = ({ p, f = 0, c = ["#8FC4DB", "#CFE9F4", "#FFFFFF"], o = 1 }) => <g opacity={o}>{c.map((col, k) => <path key={k} fill={col} d={p.map(([x, y, r], i) => { const q = r * [1.12, 0.98, 0.7][k] * (1 + 0.09 * Math.sin(f / 4 + i * 2.3)), X = x + [6, 0, -r * 0.16][k], Y = y + [10, 0, -r * 0.2][k]; return `M${(X - q).toFixed(1)} ${Y.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0`; }).join("")} />)}</g>;
/** drops thrown from (x0..x1, y(x)) on arcs */
export const Spray: React.FC<{ f: number; n: number; s: string; from: (u: number) => Pt; vx?: number; vy?: number; g?: number; r?: number; c?: string; life?: number; o?: number }> = ({ f, n, s, from, vx = 7, vy = 20, g = 0.7, r = 9, c = "#FFFFFF", life = 40, o = 1 }) => <path fill={c} opacity={o} d={Array.from({ length: n }, (_, i) => { const t = (f + R(`${s}t${i}`) * life) % life, [x, y] = from(R(`${s}u${i}`)), X = x + (R(`${s}x${i}`) - 0.5) * 2 * vx * t, Y = y - vy * (0.35 + 0.65 * R(`${s}y${i}`)) * t + 0.5 * g * t * t, q = r * (0.35 + R(`${s}r${i}`)) * (1 - (t / life) * 0.7); return `M${(X - q).toFixed(1)} ${Y.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0`; }).join("")} />;

// ---------------------------------------------------------------- the mountainside. True scale: 2.004 px per metre, sea level y 1480, 524 m = y 430
export const WL = 1480, TOP = 430, PXM = (WL - TOP) / 524;
const SIL: Pt[] = [[-120, 720], [-20, 640], [70, 600], [150, 505], [235, 470], [330, 345], [420, 300], [520, 190], [600, 130], [690, 170], [760, 262], [850, 300], [930, 392], [1010, 430], [1090, 520], [1200, 590]];
const silY = (x: number) => { for (let i = 1; i < SIL.length; i++) if (x <= SIL[i][0]) return mix(SIL[i - 1][1], SIL[i][1], (x - SIL[i - 1][0]) / (SIL[i][0] - SIL[i - 1][0])); return 590; };
const shape = (x: number) => 1 - 0.5 * Math.abs((x - 600) / 620) ** 1.5 - 0.018 * (1 + Math.sin(x / 31)) - 0.014 * (1 + Math.sin(x / 13 + 2)) * clamp01(Math.abs(x - 600) / 100);
export const edge = (x: number, lv: number, f = 0, amp = 0) => WL - (WL - TOP) * lv * shape(x) + amp * (Math.sin(x / 47 + f / 5) + 0.6 * Math.sin(x / 21 - f / 3.3));
const XS = Array.from({ length: 41 }, (_, i) => -60 + i * 30);
export const edgePts = (lv: number, f = 0, amp = 0): Pt[] => XS.map((x) => [x, edge(x, lv, f, amp)]);
type Tr = { x: number; y: number; h: number };
const trees: Tr[] = []; for (let y = 200; y < WL + 10; y += 27) for (let x = -50; x < 1130; x += 31) { const X = x + (R(`tx${x},${y}`) - 0.5) * 26, Y = y + (R(`ty${x},${y}`) - 0.5) * 18; if (Y > silY(X) + 14) trees.push({ x: X, y: Y, h: 44 + 26 * R(`th${x},${y}`) }); }
export const treeD = (t: Tr, half = false) => { const w = t.h * 0.23, l = half ? 0 : -1; return `M${t.x.toFixed(0)} ${(t.y - t.h).toFixed(0)}l${(w * 0.62).toFixed(1)} ${(t.h * 0.42).toFixed(1)}h${(-w * 0.22).toFixed(1)}l${(w * 0.6).toFixed(1)} ${(t.h * 0.5).toFixed(1)}h${(half ? -w : -2 * w).toFixed(1)}` + (l ? `l${(w * 0.6).toFixed(1)} ${(-t.h * 0.5).toFixed(1)}h${(-w * 0.22).toFixed(1)}` : "") + "Z"; };
const rows = (list: Tr[]) => { const m = new Map<number, Tr[]>(); list.forEach((t) => { const k = Math.floor((t.y - 180) / 54); m.set(k, [...(m.get(k) ?? []), t]); }); return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([k, l]) => ({ k, a: l.map((t) => treeD(t)).join(""), b: l.map((t) => treeD(t, true)).join("") })); };
const HIGH = rows(trees.filter((t) => t.y < edge(t.x, 1) - 2)), LOW = rows(trees.filter((t) => t.y >= edge(t.x, 1) - 2));
const Woods: React.FC<{ r: typeof HIGH; a: [string, string]; b: [string, string]; s?: number }> = ({ r, a, b }) => <>{r.map((q) => <g key={q.k}><path d={q.a} fill={lerpC(a[0], a[1], q.k / 24)} /><path d={q.b} fill={lerpC(b[0], b[1], q.k / 24)} /></g>)}</>;
const streak = Array.from({ length: 70 }, (_, i) => { const x = R(`kx${i}`) * 1140 - 30, y0 = 440 + R(`ky${i}`) * 960, l = 60 + R(`kl${i}`) * 230; return { x, y0, l, w: 3 + 9 * R(`kw${i}`), q: (R(`kq${i}`) - 0.5) * 40, d: R(`kd${i}`) > 0.45 }; });
const flow = Array.from({ length: 64 }, (_, i) => ({ x: R(`fx${i}`) * 1140 - 30, p: R(`fp${i}`), l: 90 + R(`fl${i}`) * 200, w: 5 + R(`fw${i}`) * 14, c: R(`fc${i}`) }));
export type Light = { sky: string[]; far: string; snow: string; ta: [string, string]; tb: [string, string]; rock: string[]; sea: string[] };
export const DUSK: Light = { sky: ["#24407A", "#4F7DB5", "#A9BFD6", "#F6C79A"], far: "#5B7DA6", snow: "#E9F1FA", ta: ["#2C5560", "#0D2A33"], tb: ["#3F7470", "#1C4A48"], rock: ["#D8C6AC", "#B59F88", "#857468"], sea: ["#3C7FA6", "#16496F", "#0A2947"] };
export const DAY: Light = { sky: ["#2F8BD8", "#7CC4F0", "#CDEBF8", "#F3F8EE"], far: "#8FB4CF", snow: "#FFFFFF", ta: ["#2F6B4A", "#1B4B34"], tb: ["#458A5B", "#2C6A45"], rock: ["#DDCDB2", "#BFA98E", "#94826F"], sea: ["#3FA7C4", "#1C6F98", "#0F4468"] };
/** lv: height of the water now (0..1 = 524 m); max: highest it has been (forest below that is gone); young: 0..1 regrown pale forest; line: 0..1 glowing trimline */
export const Mountain: React.FC<{ f: number; lv: number; max: number; L?: Light; id: string; young?: number; line?: number; rising?: boolean }> = ({ f, lv, max, L = DUSK, id, young = 0, line = 0, rising = true }) => {
  const amp = lv > 0.02 ? 9 : 0, up = edgePts(lv, f, amp), cut = edgePts(max, f, rising ? amp : 0);
  const foam: [number, number, number][] = lv > 0.03 ? Array.from({ length: 58 }, (_, i) => { const x = -40 + i * 20.5 + 14 * Math.sin(f / 9 + i), c = 1 - Math.abs(x - 600) / 700; return [x, edge(x, lv, f, amp) + (R(`gy${i}`) - 0.35) * 46, (17 + 34 * R(`gr${i}`)) * (0.6 + 0.8 * c) * (rising ? 1 : 0.5)]; }) : [];
  return <g>
    <defs><LG id={`${id}r`} c={L.rock} /><LG id={`${id}w`} c={[[0, "#F4FBFF"], [0.16, "#BFE2F0"], [0.5, "#5FA9C9"], [1, L.sea[0]]]} /><LG id={`${id}s`} c={L.sea} /><LG id={`${id}hz`} c={[[0, L.sky[3]], [1, L.sky[3]]]} /><clipPath id={`${id}m`}><path d={poly([...SIL, [1200, WL + 60], [-120, WL + 60]])} /></clipPath><clipPath id={`${id}c`}><path d={poly([...cut, [1200, -200], [-100, -200]])} /></clipPath></defs>
    <Sky id={`${id}k`} c={L.sky} h={1300} />
    <path d="M -80 760 L 40 500 L 120 560 L 230 330 L 330 470 L 470 300 L 620 520 L 800 330 L 900 240 L 1010 380 L 1090 300 L 1200 480 V 1500 H -80 Z" fill={L.far} />
    <path d="M 40 500 L -10 610 L 40 580 L 66 620 L 96 544 Z M 230 330 L 150 482 L 206 440 L 232 500 L 262 440 L 300 470 L 306 436 Z M 900 240 L 838 300 L 812 372 L 872 330 L 902 400 L 930 340 L 966 366 L 976 340 Z M 1090 300 L 1040 350 L 1078 390 L 1110 360 L 1180 440 Z" fill={L.snow} />
    <g clipPath={`url(#${id}m)`}>
      <rect x={-120} y={100} width={1340} height={1480} fill={`url(#${id}r)`} />
      <path d={streak.map((s) => `M${s.x} ${s.y0}q${s.q} ${s.l / 2} ${s.q * 0.4} ${s.l}`).join("")} stroke="#6D5C52" strokeOpacity={0.38} strokeWidth={6} fill="none" strokeLinecap="round" /><path d={streak.filter((s) => s.d).map((s) => `M${s.x + 11} ${s.y0 + 8}q${s.q} ${s.l / 2} ${s.q * 0.4} ${s.l}`).join("")} stroke="#F4E6CF" strokeOpacity={0.6} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={poly([...SIL.slice(8), [1200, WL], [760, WL], [650, 900]])} fill="#1A1430" opacity={0.12} />
      {young > 0 ? <g opacity={clamp01(young * 3)} transform={`translate(0 ${(1 - young) * 34})`}><Woods r={LOW} a={["#8FC46A", "#6FAE58"]} b={["#C3E58B", "#A2D274"]} /></g> : null}
      <g clipPath={`url(#${id}c)`}><Woods r={LOW} a={L.ta} b={L.tb} /></g>
      <Woods r={HIGH} a={L.ta} b={L.tb} />
      {lv > 0.02 ? <><path d={poly([...up, [1200, WL + 60], [-100, WL + 60]])} fill={`url(#${id}w)`} opacity={rising ? 1 : 0.94} />
        <g fill="none" strokeLinecap="round">{flow.map((q, i) => { const y0 = edge(q.x, lv, f, amp), span = WL - y0, p = (q.p + (rising ? -1 : 1) * f / 46 + 50) % 1, y = y0 + 30 + p * span; return y > WL ? null : <path key={i} d={`M${q.x} ${y}q${8 * Math.sin(i)} ${q.l / 2} 0 ${q.l}`} stroke={q.c > 0.4 ? "#FFFFFF" : "#2F7FA6"} strokeWidth={q.w} opacity={0.6 * Math.sin(Math.PI * p)} />; })}</g></> : null}
    </g>
    {line > 0 ? <><path d={smooth(edgePts(1))} pathLength={1} strokeDasharray={`${line} 2`} fill="none" stroke="#FF6A1A" strokeOpacity={0.4} strokeWidth={34} /><path d={smooth(edgePts(1))} pathLength={1} strokeDasharray={`${line} 2`} fill="none" stroke="#FFF0B8" strokeWidth={11} strokeLinecap="round" /></> : null}
    <path d={wave0(f, WL)} fill={`url(#${id}s)`} /><path d={Array.from({ length: 34 }, (_, i) => { const y = WL + 26 + i * 13, x = R(`sx${i}`) * 1080 + 20 * Math.sin(f / 16 + i); return `M${x} ${y}q${30 + i} -9 ${60 + 3 * i} 0`; }).join("")} stroke="#9CCBE0" strokeOpacity={0.35} strokeWidth={5} fill="none" strokeLinecap="round" />
    {foam.length ? <><Foam p={foam} f={f} /><Foam p={Array.from({ length: 34 }, (_, i) => [R(`bx${i}`) * 1120 - 20, WL + 2 + 26 * R(`by${i}`) + 8 * Math.sin(i + f / 6), 8 + 40 * R(`bf${i}`) ** 1.8] as [number, number, number])} f={f} />
      {rising ? <><Spray f={f} n={120} s={`${id}p`} from={(u) => { const x = 60 + u * 960; return [x, edge(x, lv, f, amp)]; }} vy={17} vx={6} r={9} /><g>{Array.from({ length: 16 }, (_, i) => { const t = (f * 1.0 + R(`lt${i}`) * 44) % 44, x = 120 + R(`lx${i}`) * 860, y = edge(x, lv) - (12 + 9 * R(`lv${i}`)) * t + 0.36 * t * t; return <g key={i} transform={`translate(${x + (R(`lw${i}`) - 0.5) * 8 * t} ${y}) rotate(${R(`la${i}`) * 360 + t * (R(`ls${i}`) - 0.5) * 26})`}><path d="M-34 -4H30V5H-34Z" fill="#5B3A24" /><path d="M30 -20L54 0L30 20Z M8 -17L34 0L8 17Z" fill="#2D6250" /></g>; })}</g></> : null}</> : null}
  </g>;
};
const wave0 = (f: number, y: number) => "M" + Array.from({ length: 28 }, (_, i) => { const x = -60 + i * 45; return `${x} ${(y + 6 * Math.sin(x / 40 + f / 7) + 4 * Math.sin(x / 17 + f / 10)).toFixed(1)}`; }).join("L") + `L1200 2000L-60 2000Z`;

/** Empire State Building, base centre (0,0), H px to the antenna tip (443 m) */
export const Esb: React.FC<{ H: number; flat?: boolean }> = ({ H: h, flat }) => { const u = h / 443, bar = (w: number, y0: number, y1: number, c: string, k: string) => <g key={k}><rect x={-w * u / 2} y={-y1 * u} width={w * u} height={(y1 - y0) * u} fill={c} /><rect x={w * u * 0.18} y={-y1 * u} width={w * u * 0.32} height={(y1 - y0) * u} fill="#6E5A6B" opacity={0.45} /></g>;
  return <g>{[[128, 0, 25], [100, 25, 92], [78, 92, 118], [60, 118, 300], [48, 300, 322], [34, 322, 340], [16, 340, 368], [9, 368, 381]].map(([w, a, b], i) => bar(w, a, b, i > 5 ? "#F3E3C0" : "#E8D5B4", String(i)))}<path d={`M${-3.4 * u} ${-381 * u}L0 ${-443 * u}L${3.4 * u} ${-381 * u}Z`} fill="#D8C8B0" />
    {flat ? null : <path d={[-24, -17, -10, -3, 4, 11, 18, 25].map((x) => `M${x * u} ${-300 * u}V${-28 * u}`).join("") + [-44, -36, 34, 42].map((x) => `M${x * u} ${-90 * u}V${-4 * u}`).join("")} stroke="#6B5A66" strokeWidth={2.6 * u} strokeDasharray={`${3.4 * u} ${1.7 * u}`} />}</g>; };

/** Salmon troller, bow to the right, floating at (0,0); about 340 long at s = 1. lit: cabin lamp */
export const Boat: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean; lit?: number; stripe?: string; children?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, flip, lit = 0, stripe = "#1F5FA0", children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
    <g stroke="#3A2A22" fill="none"><path d="M-52 -50V-262" strokeWidth={9} /><path d="M-52 -60L-128 -250M-52 -60L-6 -256" strokeWidth={6} /><path d="M-52 -258L160 -76M-52 -258L-150 -44" strokeWidth={2.5} /></g>
    {children}
    <path d="M-34 -146H66L76 -50H-34Z" fill="#F7F3EA" stroke="#23304A" strokeWidth={6} /><path d="M-46 -160H78L72 -142H-44Z" fill={stripe} stroke="#23304A" strokeWidth={6} />
    {[[-22, 26], [12, 24], [44, 20]].map(([a, b]) => <rect key={a} x={a} y={-130} width={b} height={36} rx={4} fill={lerpC("#4A6C86", "#FFD76A", lit)} stroke="#23304A" strokeWidth={5} />)}
    <path d="M-158 -52L-30 -46L90 -56Q140 -62 180 -88Q166 -10 126 34H-128Q-154 14 -158 -52Z" fill="#FBF8F1" stroke="#23304A" strokeWidth={7} /><path d="M-157 -34Q0 -20 173 -62L168 -42Q0 0 -156 -14Z" fill={stripe} /><path d="M-148 6Q0 18 146 6Q138 22 126 34H-128Q-142 24 -148 6Z" fill="#B23A2A" /><path d="M-158 -52L-30 -46L90 -56Q140 -62 180 -88" fill="none" stroke="#7A4B2C" strokeWidth={9} />
    <circle cx={-52} cy={-264} r={8} fill={lerpC("#8C97A3", "#FFE9A0", lit)} />
  </g>
);
export const E: React.FC = () => null;

// ---------------------------------------------------------------- the bay from above, north-east up. Gilbert Inlet top left, spit bottom left, mouth bottom right
const BAY: Pt[] = [[664, 1478], [716, 1420], [742, 1310], [730, 1200], [752, 1080], [738, 940], [752, 800], [742, 680], [790, 600], [880, 560], [960, 490], [940, 420], [850, 440], [760, 480], [640, 498], [520, 490], [400, 452], [290, 372], [190, 330], [160, 410], [250, 490], [350, 560], [404, 640], [380, 760], [360, 900], [376, 1040], [344, 1180], [330, 1310], [352, 1400], [420, 1436], [540, 1440], [604, 1462]];
export const BAYD = smooth(BAY, true);
export const INLET: Pt = [250, 410], EDRIE: Pt = [690, 1190], BADGER: Pt = [398, 1376], SUNMORE: Pt = [500, 1396];
const hills = Array.from({ length: 60 }, (_, i) => { const x = R(`hx${i}`) * 1160 - 40, y = R(`hy${i}`) * 600 - 60; return { x, y, s: 60 + R(`hs${i}`) * 70 }; }).filter((h) => !(h.x > 270 && h.x < 830 && h.y > 400) && h.y < 470).sort((a, b) => a.y - b.y);
const inBay = (x: number, y: number) => { let q = false; for (let i = 0, j = BAY.length - 1; i < BAY.length; j = i++) { const [a, b] = BAY[i], [c, d] = BAY[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) q = !q; } return q; };
const scrub = Array.from({ length: 620 }, (_, i) => ({ x: R(`qx${i}`) * 1240 - 80, y: 560 + R(`qy${i}`) * 900, h: 36 + 22 * R(`qh${i}`) })).filter((t) => ![[-34, 10], [34, 10], [0, 26], [0, -50], [-26, -30], [26, -30]].some(([a, b]) => inBay(t.x + a, t.y + b))).sort((a, b) => a.y - b.y), SA = scrub.map((t) => treeD(t)).join(""), SB = scrub.map((t) => treeD(t, true)).join("");
export const BayMap: React.FC<{ f: number; id: string; rim?: number; front?: number; night?: number; ice?: boolean; crack?: number; slip?: number }> = ({ f, id, rim = 0, front = -1, night = 0, crack = 0, slip = 0 }) => {
  const g = (a: string, b: string) => lerpC(a, b, night), land = <g>
    <rect x={-300} y={-300} width={1700} height={1790} fill={`url(#${id}l)`} />
    {hills.map((h, i) => { const sn = h.y < 620; return <g key={i} transform={`translate(${h.x} ${h.y})`}><path d={`M0 ${-h.s}L${h.s} ${h.s * 0.7}H${-h.s}Z`} fill={g(sn ? "#8FA3B0" : "#3F7F52", sn ? "#5E7391" : "#1F4B4C")} /><path d={`M0 ${-h.s}L${h.s} ${h.s * 0.7}H${h.s * 0.1}L${-h.s * 0.12} 0Z`} fill={g(sn ? "#6F8798" : "#2F6A45", sn ? "#465B7C" : "#163B42")} />{sn ? <path d={`M0 ${-h.s}L${h.s * 0.4} ${-h.s * 0.3}L${h.s * 0.12} ${-h.s * 0.42}L${-h.s * 0.08} ${-h.s * 0.2}L${-h.s * 0.4} ${-h.s * 0.3}Z`} fill={g("#FFFFFF", "#DCE8F6")} /> : null}</g>; })}
    <path d={SA} fill={g("#2A6642", "#143F44")} /><path d={SB} fill={g("#4A8C58", "#23595A")} />
    <path d="M-60 210Q60 250 190 330L160 410Q40 380 -60 380Z M1140 350Q1040 400 958 486L940 420Q1030 330 1140 230Z" fill={g("#EAF5FB", "#C9DBEE")} stroke={g("#A9C7DA", "#8AA6C6")} strokeWidth={6} /><path d="M-40 260Q70 290 160 350M-40 320Q60 330 150 380M1120 270Q1030 340 960 440" stroke={g("#A9C7DA", "#8AA6C6")} strokeWidth={5} fill="none" />
    <path d={`M-300 1486Q200 1470 420 1482Q560 1486 650 1486L720 1500Q900 1476 1400 1490V2400H-300Z`} fill={`url(#${id}o)`} /><path d="M-300 1488Q200 1472 420 1484L640 1484" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={9} fill="none" /><path d="M690 1500Q900 1476 1400 1490" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={9} fill="none" />
    <path d={BAYD} fill="none" stroke={rim > 0 ? "#D9F07A" : g("#D8C79A", "#7C8AA0")} strokeWidth={14 + 62 * rim} strokeLinejoin="round" />{rim > 0 ? <path d={BAYD} fill="none" stroke="#9FCC5C" strokeWidth={14 + 30 * rim} opacity={0.7} /> : null}
    <path d="M640 1490L730 1500L720 1400L660 1420Z" fill={`url(#${id}b)`} />
    <path d={BAYD} fill={`url(#${id}b)`} />
    <path d={Array.from({ length: 26 }, (_, i) => `M${400 + R(`wx${i}`) * 270} ${560 + i * 34}q22 -10 44 0`).join("")} stroke="#CFEAF5" strokeOpacity={0.35} strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(${8 * Math.sin(f / 14)} 0)`} />
    <path d="M520 900Q560 868 600 896Q628 944 592 984Q546 1010 516 968Q498 930 520 900Z" fill={g("#5C9A5A", "#2A5C58")} stroke={rim > 0 ? "#D9F07A" : g("#D8C79A", "#7C8AA0")} strokeWidth={9 + 8 * rim} />
  </g>;
  return <g><defs><LG id={`${id}l`} c={[[0, g("#B9C7CF", "#7088A6")], [0.34, g("#7FA67A", "#3D6A74")], [0.5, g("#4F8F57", "#24555A")], [1, g("#5E9F5A", "#2A5D5A")]]} /><LG id={`${id}b`} c={[g("#6FC6D6", "#5F9FC4"), g("#2F8FB4", "#2A689A"), g("#1F6F9C", "#1B4A7C")]} /><LG id={`${id}o`} c={[g("#2A7FAE", "#1C4C80"), g("#0E3F6B", "#0A2448")]} /><clipPath id={`${id}u`}><path d={poly([[-300, -300], [1400, -300], ...FAULT.slice().reverse()])} /></clipPath><clipPath id={`${id}d`}><path d={poly([...FAULT, [1400, 2400], [-300, 2400]])} /></clipPath><clipPath id={`${id}y`}><path d={BAYD} /></clipPath></defs>
    {slip ? <><g clipPath={`url(#${id}d)`}><g transform={`translate(${-slip} 0)`}>{land}</g></g><g clipPath={`url(#${id}u)`}><g transform={`translate(${slip} 0)`}>{land}</g></g></> : land}
    {crack > 0 ? <><path d={poly(FAULT, false)} pathLength={1} strokeDasharray={`${crack} 2`} stroke="#3A0F12" strokeWidth={34} fill="none" strokeLinejoin="round" /><path d={poly(FAULT, false)} pathLength={1} strokeDasharray={`${crack} 2`} stroke="#FF5A1E" strokeWidth={17} fill="none" strokeLinejoin="round" /><path d={poly(FAULT, false)} pathLength={1} strokeDasharray={`${crack} 2`} stroke="#FFE28A" strokeWidth={6} fill="none" strokeLinejoin="round" /></> : null}
    {front >= 0 ? <g clipPath={`url(#${id}y)`}>{[0, 1, 2].map((k) => { const r = 60 + front * 1050 - k * 60; return r < 10 ? null : <circle key={k} cx={INLET[0] + 60} cy={INLET[1] - 10} r={r} fill="none" stroke={["#FFFFFF", "#D3EEF8", "#9CD0E6"][k]} strokeWidth={[44, 24, 14][k]} opacity={[1, 0.8, 0.6][k]} strokeDasharray={k ? "60 14" : undefined} />; })}</g> : null}
  </g>;
};
const FAULT: Pt[] = Array.from({ length: 35 }, (_, i) => { const x = -300 + i * 50; return [x, 392 + (x - 540) * 0.03 + 16 * Math.sin(i * 1.7) + (R(`ft${i}`) - 0.5) * 30] as Pt; });
export const Pin: React.FC<{ p: Pt; f: number; at: number; c?: string; s?: number }> = ({ p, f, at, c = "#FF8A1E", s = 1 }) => { if (f < at - 4) return null; const k = ramp(f, at - 4, at + 3), r = (f * 3) % 70; return <g transform={`translate(${p[0]} ${p[1] - (1 - k) * 400}) scale(${s})`}>{f > at ? <circle r={r} fill="none" stroke={c} strokeWidth={7} opacity={1 - r / 70} /> : null}<circle r={24} fill={c} stroke="#FFF7E0" strokeWidth={8} /><path d="M-11 3H13L7 11H-7ZM0 0V-14L9 -2Z" fill="#FFF7E0" /></g>; };

// ---------------------------------------------------------------- wave wall coming from the right, 33.3 px per metre: 30 m = 1000 px
export const Wall: React.FC<{ f: number; id: string; x?: number; k?: number; light?: string }> = ({ f, id, x = 0, k = 1 }) => {
  const face: Pt[] = [[-200, 1500], [120, 1494], [330, 1450], [500, 1330], [610, 1150], [668, 960], [680, 780], [640, 620], [560, 520], [470, 488]], back: Pt[] = [[470, 488], [560, 440], [690, 420], [840, 440], [1000, 500], [1300, 560]];
  const lip = [...face.slice(-4), ...back.slice(1, 5)];
  const foam: [number, number, number][] = Array.from({ length: 54 }, (_, i) => { const u = i / 53 * (lip.length - 1.001), a = Math.floor(u), v = u - a; return [mix(lip[a][0], lip[a + 1][0], v) + (R(`wx${i}`) - 0.5) * 50, mix(lip[a][1], lip[a + 1][1], v) + (R(`wy${i}`) - 0.5) * 46, 24 + 40 * R(`wr${i}`)]; });
  return <g transform={`translate(${x} ${WL * (1 - k)}) scale(1 ${k})`}>
    <defs><LG id={`${id}g`} h c={[[0, "#0E5C78"], [0.45, "#1F8FA0"], [0.62, "#0F6C86"], [1, "#0A3C5C"]]} /><LG id={`${id}t`} c={[[0, "#9BE3DC"], [0.35, "#2FA0AC"], [1, "#0B4664"]]} /></defs>
    <path d={smooth(face) + smooth(back).replace("M470.0 488.0", "") + "L1700 600V2200H-400V1500Z"} fill={`url(#${id}t)`} />
    <path d={smooth(face) + "L1700 700V1960H-200Z"} fill={`url(#${id}g)`} opacity={0.42} />
    <g fill="none" strokeLinecap="round">{Array.from({ length: 15 }, (_, i) => { const u = i / 14, sh = 26 + u * 520, p = (f * 7 + i * 90) % 1600; return <path key={i} d={smooth(face.map(([a, b], j) => [a + sh * (0.25 + 0.75 * (j / 9)), b + sh * 0.16 * (1 - j / 9) + (j > 7 ? sh * 0.42 * (j - 7) / 2 : 0)] as Pt))} stroke={i % 3 ? "#BFEDEA" : "#0A4560"} strokeOpacity={i % 3 ? 0.45 : 0.5} strokeWidth={5 + (i % 4) * 4} strokeDasharray={`${240 + i * 30} ${90 + i * 9}`} strokeDashoffset={-p} />; })}</g>
    <Foam p={foam} f={f} c={["#7FBBD0", "#D3EEF4", "#FFFFFF"]} />
    <Foam p={Array.from({ length: 14 }, (_, i) => { const t = (f * 6 + i * 60) % 840; return [470 + 30 * Math.sin(i * 3) - t * 0.05, 520 + t * 0.62, 26 * (1 - t / 900) * (0.6 + R(`dp${i}`))] as [number, number, number]; })} f={f} />
    <Spray f={f} n={70} s={`${id}s`} from={(u) => [440 + u * 480, 470]} vx={9} vy={13} r={9} />
  </g>;
};
export const SeaFront: React.FC<{ f: number; y: number; id: string; c?: string[]; amp?: number }> = ({ f, y, id, c = ["#3C8DAA", "#155074", "#0A2947"], amp = 12 }) => <><defs><LG id={id} c={c} /></defs><path d={"M" + Array.from({ length: 30 }, (_, i) => { const x = -60 + i * 42; return `${x} ${(y + amp * Math.sin(x / 90 + f / 6) + amp * 0.4 * Math.sin(x / 31 + f / 9)).toFixed(1)}`; }).join("L") + "L1200 2000L-60 2000Z"} fill={`url(#${id})`} /><path d={Array.from({ length: 30 }, (_, i) => { const x = R(`${id}x${i}`) * 1100 - 20, yy = y + 34 + i * 15; return `M${x + 24 * Math.sin(f / 14 + i)} ${yy}q${26 + i} -11 ${52 + 2 * i} 0`; }).join("")} stroke="#CDEBF5" strokeOpacity={0.32} strokeWidth={5} fill="none" strokeLinecap="round" /></>;
export const shakeT = (f: number, at: number, a: number, d = 10) => { const k = hit(f, at, d) * a; return `translate(${(Math.sin(f * 2.3) * k).toFixed(1)} ${(Math.cos(f * 2.9) * k).toFixed(1)})`; };
export { TAU };
