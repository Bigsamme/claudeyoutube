import React from "react";
import { type Pt, poly, random, TAU } from "../../../templates/remotion/shorts/scene";
export * from "../../../templates/remotion/shorts/scene";
export const AMBER = "#FFB63A", EDGE = "#0D1F22";

// The shapes of night1/tunguska30 that this example uses again.
// ---------------------------------------------------------------- the Blender cameras, so drawn marks sit on the ground of the plates (units as in templates/blender/sets/taiga.py)
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
export const lens = (loc: V, tgt: V, fov: number) => { const fw = unit(sub(tgt, loc)), rt = unit(cross(fw, [0, 0, 1])), up = cross(rt, fw), k = 960 / Math.tan((fov * Math.PI) / 360); return (p: V): Pt => { const d = sub(p, loc), z = Math.max(0.05, dot(d, fw)); return [540 + (k * dot(d, rt)) / z, 960 - (k * dot(d, up)) / z]; }; };
export const camTop = (pf: number) => { const t = pf / 30, a = ((-6 + 11 * (1 - Math.exp(-t / 2.2)) + t) * Math.PI) / 180, D = 104 - 9 * (1 - Math.exp(-t / 1.6)) - 1.1 * t, e = (61 * Math.PI) / 180; return lens([D * Math.cos(e) * Math.sin(a), -D * Math.cos(e) * Math.cos(a), D * Math.sin(e)], [0, 2, 0], 46); };
export const circle3 = (P: (p: V) => Pt, r: number, z = 0.1, n = 72) => poly(Array.from({ length: n }, (_, i) => P([Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r, z])));
/** which frame of the "top" plate the last scene shows: slowly backwards, then a fast rewind that ends on frame 0. pipeline: blender/rewind.py uses the same rule */
export const SLOW = 107;
export const back = (f: number, n: number) => f < SLOW ? 182 - f : Math.round(75 * (0.5 + 0.5 * Math.cos((Math.PI * (f - SLOW)) / (n - 1 - SLOW))));
/** dashed amber ring around the untouched middle */
export const Ring: React.FC<{ pf: number; f: number; k?: number; o?: number }> = ({ pf, f, k = 0, o = 1 }) => { const d = circle3(camTop(pf), 8.7 * (1 + 0.10 * k)); return <g fill="none" opacity={o} strokeLinejoin="round"><path d={d} stroke={EDGE} strokeWidth={20 + 8 * k} strokeDasharray="44 24" strokeDashoffset={-f * 0} opacity={0.75} /><path d={d} stroke={AMBER} strokeWidth={11 + 8 * k} strokeDasharray="44 24" /></g>; };

// ---------------------------------------------------------------- maps, all in km, same scale
const area = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const fit = (p: Pt[], km2: number): Pt[] => { const k = Math.sqrt(km2 / area(p)); return p.map(([x, y]) => [x * k, y * k]); };
const wing: Pt[] = [[0, -8], [5, -13], [12, -23], [21, -28], [30, -26], [35, -17], [33, -7], [30, -1], [33, 6], [30, 15], [22, 21], [13, 22], [6, 17], [0, 11]];
/** the flattened forest: butterfly shape, 830 sq mi */
export const FALLEN = fit([...wing, ...wing.slice(1, -1).reverse().map(([x, y]): Pt => [-x, y])], 2150);
/** Greater London, 607 sq mi (outline simplified), and the Thames through it */
const L0: Pt[] = [[-1, 21], [4, 20.5], [6.5, 17.5], [10.5, 15.5], [11.5, 12], [15, 11], [18, 13.5], [24, 14.5], [29, 12], [32.5, 9], [31, 4.5], [29.5, 0.5], [25, -1.5], [23, -4], [21, -7], [19, -10], [17.5, -15], [15, -20], [11.5, -24], [8, -24], [6, -20.5], [2, -22], [-2, -23], [-6, -20.5], [-9, -17], [-12.5, -19.5], [-16, -17], [-17, -12], [-22, -10.5], [-26, -6], [-27, -1], [-25.5, 4], [-26.5, 9], [-25, 13], [-20, 13], [-16, 14.5], [-11, 15.5], [-8, 17.5], [-5, 20]];
const lk = Math.sqrt(1572 / area(L0));
export const LONDON: Pt[] = L0.map(([x, y]) => [x * lk, -y * lk]);
export const THAMES: Pt[] = ([[-20.5, -10.5], [-16, -10], [-16.5, -6], [-13.5, -2.5], [-10, -3.5], [-7, -3], [-3.5, -2.5], [-0.5, 0], [2.5, 0.5], [4, -1], [6, 0.5], [7.5, -1.5], [11, -0.5], [15, 1.5], [19, 1], [23, -1], [27, -0.5]] as Pt[]).map(([x, y]) => [x * lk, -y * lk]);
const inside = (p: Pt, g: Pt[]) => { let c = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i][1] > p[1] !== g[j][1] > p[1] && p[0] < ((g[j][0] - g[i][0]) * (p[1] - g[i][1])) / (g[j][1] - g[i][1]) + g[i][0]) c = !c; return c; };
/** fallen trunks inside the butterfly, all pointing away from the middle: [x, y, length] km */
export const LOGS = Array.from({ length: 1150 }, (_, i): Pt => [(random(`lx${i}`) - 0.5) * 74, (random(`ly${i}`) - 0.5) * 58]).filter((p) => inside(p, FALLEN) && Math.hypot(...p) > 3.2);

// ---------------------------------------------------------------- drawn trees
/** conifer standing at 0,0, h px tall; strip 0..1: branches gone */
export const FIR = Array.from({ length: 7 }, (_, i) => { // in thousandths of the tree's height, because poly() rounds to 0.1
  const u = i / 6, w = 205 * (1 - u) ** 0.92 + 48, y = -120 - 700 * u, a = 235 - 40 * u; // y: bottom of the tier, a: its height
  const half = (m: number): Pt[] => [[m * w * 0.30, y - a * 0.60], [m * w * 0.52, y - a * 0.36], [m * w * 0.44, y - a * 0.35], [m * w * 0.80, y - a * 0.08], [m * w * 0.70, y - a * 0.08], [m * w, y + 22], [m * w * 0.60, y - 6], [m * w * 0.34, y + 26]];
  return { d: poly([[0, y - a], ...half(1), [0, y + 6], ...half(-1).reverse()]), l: poly([[0, y - a], ...half(1), [0, y + 6]]), y, w };
});
export const Trunk: React.FC<{ h: number; w?: number }> = ({ h, w = 0.032 }) => <g>
  <path d={poly([[-w * h, 0], [-w * 0.42 * h, -0.93 * h], [-w * 0.05 * h, -0.985 * h], [w * 0.42 * h, -0.94 * h], [w * h, 0]])} fill="#C9AC85" /><path d={poly([[w * 0.1 * h, 0], [w * 0.05 * h, -0.97 * h], [w * 0.42 * h, -0.94 * h], [w * h, 0]])} fill="#86684A" />
  {[0.34, 0.46, 0.57, 0.68, 0.78, 0.87].map((q, i) => <path key={i} d={`M0 ${-q * h}L${(i % 2 ? 1 : -1) * 0.055 * (1.35 - q) * h} ${-(q + 0.022) * h}`} stroke="#A58560" strokeWidth={w * 0.36 * h} strokeLinecap="round" />)}
</g>;
export const Fir: React.FC<{ h: number; tone?: number }> = ({ h, tone = 0 }) => <g><path d={poly([[-0.03 * h, 0], [-0.02 * h, -0.3 * h], [0.02 * h, -0.3 * h], [0.03 * h, 0]])} fill="#6A4E36" /><g transform={`scale(${h / 1000})`}>{FIR.map((q, i) => <g key={i}><path d={q.d} fill={["#2C6B49", "#347552", "#255E45"][tone % 3]} /><path d={q.l} fill={["#1B4C36", "#22563D", "#174433"][tone % 3]} /></g>)}</g></g>;

export const Everest: React.FC<{ x: number; y: number; h: number; w?: number }> = ({ x, y, h, w = 0.62 }) => (
  <g transform={`translate(${x} ${y}) scale(${(h * w) / 100} ${h / 100})`}>
    <path d="M -50 0 L -41 -16 L -36 -15 L -26 -39 L -21 -37 L -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 z" fill="#7C8FA8" />
    <path d="M 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 L 14 0 L 6 -28 L 12 -44 L -1 -70 z" fill="#4C5F7C" />
    <path d="M -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 16 -64 L 9 -69 L 6 -56 L 0 -67 L -5 -53 L -9 -62 L -17 -50 z" fill="#FFFFFF" /><path d="M 0 -100 L 6 -82 L 10 -84 L 16 -64 L 9 -69 L 4 -74 z" fill="#CBDCF0" />
    <path d="M -36 -15 L -26 -39 L -24 -26 L -30 -8 z M -17 -34 L -12 -50 L -9 -30 L -15 -10 z" fill="#C5D0DE" opacity={0.7} />
  </g>
);
export const Glow: React.FC<{ id: string; x: number; y: number; r: number; c?: string; o?: number }> = ({ id, x, y, r, c = "#FFE2A0", o = 0.8 }) => <><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.4" stopColor={c} stopOpacity={o * 0.45} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></>;
export const Cloud: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 0.8 }) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#FFFFFF"><ellipse cx={0} cy={0} rx={110} ry={26} /><circle cx={-42} cy={-16} r={34} /><circle cx={8} cy={-30} r={46} /><circle cx={56} cy={-12} r={30} /></g>;
/** fireball: hot core, orange lumps; r px */
export const Fire: React.FC<{ x: number; y: number; r: number; f: number; id: string; o?: number }> = ({ x, y, r, f, id, o = 1 }) => r < 1 ? null : <g opacity={o}><Glow id={id} x={x} y={y} r={r * 3.1} c="#FFD27A" o={0.75} />{[["#C4531A", 1.0], ["#F08A2C", 0.82], ["#FFC45A", 0.6], ["#FFF3CF", 0.34]].map(([c, k], j) => <path key={j} fill={c as string} d={poly(Array.from({ length: 40 }, (_, i): Pt => { const a = (i / 40) * TAU, q = r * (k as number) * (1 + 0.09 * Math.sin(a * 5 + f / 5 + j) + 0.07 * Math.sin(a * 9 - f / 4 + j * 2)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }))} />)}</g>;
/** a sixteen-storey block of flats standing at x, y */
export const Flats: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const n = 16, m = 5, fh = h / (n + 0.8), ww = w / m;
  return <g transform={`translate(${x} ${y - h})`}><rect width={w} height={h} fill="#E2CDA8" /><rect x={w * 0.8} width={w * 0.2} height={h} fill="#B99E78" /><rect x={-8} y={-10} width={w + 16} height={20} fill="#8C7455" /><rect x={w * 0.3} y={-44} width={w * 0.3} height={36} fill="#A78E6B" />
    {Array.from({ length: n * m }, (_, i) => { const a = i % m, b = Math.floor(i / m), lit = random(`fl${i}`); return b === n - 1 && a === 2 ? <rect key={i} x={a * ww + ww * 0.15} y={h - fh * 1.3} width={ww * 0.7} height={fh * 1.3} fill="#4A3524" /> : <g key={i}><rect x={a * ww + ww * 0.18} y={fh * (b + 0.32)} width={ww * 0.64} height={fh * 0.56} rx={2} fill={lit > 0.72 ? "#FFD47A" : lit > 0.35 ? "#4E7FA6" : "#3B6486"} />{a % 2 ? <rect x={a * ww + ww * 0.1} y={fh * (b + 0.78)} width={ww * 0.8} height={fh * 0.16} fill="#8C7455" /> : null}</g>; })}
  </g>;
};
