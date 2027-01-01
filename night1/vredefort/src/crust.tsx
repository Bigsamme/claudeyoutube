import React from "react";
import { usePx } from "../../../templates/remotion/Rig";
import { clamp01, lerpC, mix, type Pt, random } from "../../../templates/remotion/shorts/scene";

// The crust as a stack of layers that can be pushed down (a bowl) and pulled up (an uplift). Kilometres, y down, 0 = the old ground.
export const AMBER = "#FFB63A", INK = "#0E1318", DEEP = 24.14; // fifteen miles
/** where each layer begins, by its first depth. Amber = the rock from fifteen miles down, in every act of the film */
const BANDS: [number, string][] = [[0, "#C98F5C"], [2.2, "#A06E4C"], [5, "#7E6A66"], [8.4, "#5C6B7C"], [11.6, "#44566B"], [15.4, "#354557"], [19.2, "#4A3F48"], [22, "#F0A132"], [27, "#A34F28"], [34, "#7A3325"], [43, "#572423"], [56, "#3B191F"], [76, "#27111A"]];
export type State = { b?: number; r?: number; u?: number; uw?: number; ue?: number; p?: number; pw?: number; off?: number; shake?: number };
const bell = (x: number, w: number, e = 2.4) => Math.exp(-(Math.abs(x / w) ** e));
/** height of a layer of original depth d at x, and of the surface */
export const mover = ({ b = 0, r = 50, u = 0, uw = 26, ue = 2.4, p = 0, pw = 15, off = 0, shake = 0 }: State) => {
  const bowl = (x: number) => { const q = Math.abs(x) / Math.max(1, r); return q < 1 ? b * (1 - q * q) ** 0.8 - b * 0.09 * q ** 6 : -b * 0.09 * Math.exp(-(q - 1) * 7); };
  const lift = (d: number) => (d < 27 ? 1 : Math.max(0, 1 - (d - 27) / 66));
  const rough = (x: number) => shake * (Math.sin(x * 1.7) * 0.5 + Math.sin(x * 4.1 + 2) * 0.35);
  return { layer: (d: number, x: number) => d - off + bowl(x) * (1 - Math.min(1, d / 100)) - u * bell(x, uw, ue) * lift(d), top: (x: number) => (off ? 0 : bowl(x) - p * bell(x, pw, 1.7) + rough(x)) };
};
const n3 = (v: number) => v.toFixed(3);
const FLECK = Array.from({ length: 190 }, (_, i) => ({ x: (random(`fx${i}`) - 0.5) * 2, d: 1 + 70 * random(`fd${i}`) ** 1.4, l: 0.6 + 1.6 * random(`fl${i}`), k: random(`fk${i}`) }));
/** x0..x1: the part that is drawn. hot 0..1: melt glows on the surface. soil: colour of a thin skin on top */
export const Crust: React.FC<{ id: string; s: State; x0: number; x1: number; hot?: number; soil?: string; n?: number }> = ({ id, s, x0, x1, hot = 0, soil, n = 84 }) => {
  const px = usePx(), m = mover(s), X = Array.from({ length: n + 1 }, (_, i) => mix(x0, x1, i / n)), line = (d: number) => "M" + X.map((x) => `${n3(x)} ${n3(m.layer(d, x))}`).join("L"), top = "M" + X.map((x) => `${n3(x)} ${n3(m.top(x))}`).join("L"), mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
  const fine: [number, number][] = []; BANDS.forEach(([a], i) => { const z = BANDS[i + 1]?.[0] ?? 95, q = Math.max(2, Math.round((z - a) / 1.3)); for (let j = 1; j < Math.min(q, 7); j++) fine.push([a + ((z - a) * j) / Math.min(q, 7), j]); });
  return <g>
    <defs><clipPath id={`${id}c`}><path d={`${top}L${n3(x1)} 190L${n3(x0)} 190Z`} /></clipPath>
      <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="120"><stop offset="0" stopColor="#FF6A2A" stopOpacity="0" /><stop offset="0.45" stopColor="#FF6A2A" stopOpacity="0.28" /><stop offset="1" stopColor="#FFB04A" stopOpacity="0.75" /></linearGradient></defs>
    <g clipPath={`url(#${id}c)`}>
      <rect x={x0} y={-60} width={x1 - x0} height={260} fill={BANDS[0][1]} />
      {BANDS.map(([d, c], i) => i ? <path key={d} d={`${line(d)}L${n3(x1)} 200L${n3(x0)} 200Z`} fill={c} /> : null)}
      {fine.map(([d, j], i) => <path key={i} d={line(d)} fill="none" stroke={j % 2 ? "#0E1318" : "#FFF2DC"} strokeWidth={(j % 3 ? 2 : 4) * px} opacity={j % 2 ? 0.26 : 0.16} />)}
      {BANDS.slice(1).map(([d]) => <path key={d} d={line(d)} fill="none" stroke="#0E1318" strokeWidth={5 * px} opacity={0.42} />)}
      {[22, 27].map((d) => <path key={d} d={line(d)} fill="none" stroke="#FFE3A0" strokeWidth={5 * px} opacity={0.85} />)}
      {FLECK.map((q, i) => { const x = mid + q.x * half, a = m.layer(q.d, x), b = m.layer(q.d, x + q.l); return <path key={i} d={`M${n3(x)} ${n3(a)}L${n3(x + q.l)} ${n3(b)}`} stroke={q.k > 0.5 ? "#FFF2DC" : "#0E1318"} strokeWidth={(3 + 4 * q.k) * px} strokeLinecap="round" opacity={0.3} />; })}
      <rect x={x0} y={20} width={x1 - x0} height={180} fill={`url(#${id}g)`} />
      <path d={top} fill="none" stroke="#0E1318" strokeWidth={46 * px} opacity={0.2} />
    </g>
    {hot > 0.01 ? <><path d={top} fill="none" stroke="#FF5A1E" strokeWidth={44 * px} opacity={0.35 * hot} strokeLinejoin="round" /><path d={top} fill="none" stroke="#FF9A35" strokeWidth={20 * px} opacity={hot} strokeLinejoin="round" /><path d={top} fill="none" stroke="#FFF0B8" strokeWidth={7 * px} opacity={hot} strokeLinejoin="round" /></> : null}
    {soil ? <path d={top} fill="none" stroke={soil} strokeWidth={12 * px} opacity={1 - 0.8 * hot} /> : null}
  </g>;
};
export const bandAt = (d: number) => { let c = BANDS[0][1]; for (const [a, k] of BANDS) if (d >= a) c = k; return c; };

// ---------------------------------------------------------------- the farm, in metres (drawn 1.7 times too large inside the kilometre worlds, so that it can be seen from a little further away)
const Wheel: React.FC<{ x: number; r: number; a: number }> = ({ x, r, a }) => <g transform={`translate(${x} ${-r}) rotate(${a})`}><circle r={r} fill="#1D2126" /><circle r={r * 0.62} fill="#E9C04A" /><circle r={r * 0.2} fill="#5B4A1E" />{[0, 60, 120].map((q) => <path key={q} d={`M${-r * 0.6} 0H${r * 0.6}`} transform={`rotate(${q})`} stroke="#8A6D22" strokeWidth={r * 0.1} />)}</g>;
export const Tractor: React.FC<{ x: number; f: number }> = ({ x, f }) => { const a = f * 5, j = 0.03 * Math.sin(f * 1.3); return <g transform={`translate(${x} ${j})`}>
  <path d="M-3.4 -0.9L-5.4 -1.1L-5.9 0.15L-5.2 0.2L-4.9 -0.5L-6.9 -0.7L-7.4 0.15L-6.7 0.2L-6.4 -0.35" fill="none" stroke="#5A6470" strokeWidth={0.28} strokeLinejoin="round" />
  <path d="M-1.7 -1.2V-2.1H-0.4V-3.6H0.2L0.5 -2.2H2.9Q3.3 -2.2 3.3 -1.7V-1H-1.7Z" fill="#C9402E" /><path d="M-1.9 -3.75H0.6V-3.5H-1.9Z" fill="#8E2A20" /><path d="M-1.7 -3.6V-2.1M0.15 -3.6L0.45 -2.1" stroke="#8E2A20" strokeWidth={0.14} /><path d="M-1.5 -3.45H0L0.25 -2.3H-1.5Z" fill="#BFE3EE" opacity={0.75} />
  <circle cx={-0.8} cy={-3} r={0.27} fill="#8A5A3C" /><path d="M-1.15 -3.12Q-0.8 -3.55 -0.4 -3.1H-0.2V-3.02H-1.2Z" fill="#E8D7A8" /><path d="M-1.2 -2.1Q-1.2 -2.7 -0.8 -2.7Q-0.4 -2.7 -0.35 -2.1Z" fill="#3F7FA8" /><path d="M2.1 -2.2V-3.2" stroke="#3B4148" strokeWidth={0.18} />
  {[0, 1, 2].map((i) => { const u = ((f / 24 + i / 3) % 1); return <circle key={i} cx={2.1 - 1.6 * u} cy={-3.3 - 1.7 * u} r={0.15 + 0.35 * u} fill="#6B7178" opacity={0.4 * (1 - u)} />; })}
  <Wheel x={-1.2} r={1.25} a={a} /><Wheel x={2.5} r={0.75} a={a * 1.66} />
  {Array.from({ length: 12 }, (_, i) => { const u = (random(`du${i}`) + f / 26) % 1; return <circle key={i} cx={-6.5 - 5 * u} cy={-0.2 - 1.3 * u * random(`dv${i}`) } r={0.2 + 0.55 * u} fill="#D8B083" opacity={0.42 * (1 - u)} />; })}
</g>; };
const Bush: React.FC<{ x: number; h: number }> = ({ x, h }) => <g transform={`translate(${x} 0) scale(${h})`}><path d="M-0.04 0L-0.03 -0.5L-0.25 -0.7M0.04 0L0.03 -0.5L0.25 -0.72M0 -0.45V-0.7" stroke="#5B4433" strokeWidth={0.07} fill="none" /><path d="M-0.72 -0.62Q-0.6 -0.95 -0.2 -0.93Q0 -1.05 0.25 -0.94Q0.68 -0.94 0.74 -0.62Q0.3 -0.7 0 -0.64Q-0.4 -0.7 -0.72 -0.62Z" fill="#5E7D42" /><path d="M-0.2 -0.93Q0 -1.05 0.25 -0.94Q0.68 -0.94 0.74 -0.62Q0.4 -0.8 0 -0.84Z" fill="#7E9A54" /></g>;
const JOINTS = Array.from({ length: 54 }, (_, i) => ({ x: (random(`jx${i}`) - 0.5) * 120, y: 2 + 78 * random(`jy${i}`), a: random(`ja${i}`), l: 3 + 7 * random(`jl${i}`) }));
const FAR: [number, number][] = [[60, 16], [8, 18]];
const Joints: React.FC<{ k: number }> = ({ k }) => <g transform={`scale(${k})`}>{JOINTS.map((q, i) => <g key={i}><path d={`M${q.x} ${q.y}l${q.l} ${(q.a - 0.5) * 3}l${q.l * 0.4} ${2 + 3 * q.a}l${-q.l * 0.9} ${1.5}Z`} fill={i % 3 ? "#C67A22" : "#F6BC58"} opacity={0.4} /><path d={`M${q.x} ${q.y}l${q.l} ${(q.a - 0.5) * 3}l${q.l * 0.4} ${2 + 3 * q.a}`} fill="none" stroke="#7A4212" strokeWidth={0.13} opacity={0.6} /></g>)}</g>;
/** f: frames, for the tractor (it moves 0.055 m a frame). Origin: the middle of the field, y 0 = the ground */
export const Farm: React.FC<{ f: number; x0?: number }> = ({ f, x0 = -4 }) => {
  const t = x0 + f * 0.055;
  return <g>
    <defs><linearGradient id="fsky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-62"><stop offset="0" stopColor="#E4F1EE" /><stop offset="0.4" stopColor="#A9D5EA" /><stop offset="1" stopColor="#5FA9DA" /></linearGradient></defs><rect x={-9000} y={-9000} width={18000} height={9001} fill="url(#fsky)" />
    {FAR.map(([k, n]) => <g key={k}>{Array.from({ length: n }, (_, i) => { const x = (random(`t${k}${i}`) - 0.5) * 62 * k, h = k * (0.5 + 0.9 * random(`u${k}${i}`)); return Math.abs(x) < 34 * (k / 7) ? null : <path key={i} d={`M${x - 2.2 * h} 0Q${x - h} ${-h} ${x} ${-h * 0.95}T${x + 2.4 * h} 0Z`} fill={i % 2 ? "#8FA36A" : "#A3AF74"} />; })}</g>)}
    {[[-16, -25, 0.075], [11, -31, 0.095], [30, -22, 0.07]].map(([x, y, s]) => <g key={x} transform={`translate(${x + f * 0.012} ${y}) scale(${s})`} fill="#FFFFFF" opacity={0.92}><ellipse rx={110} ry={26} /><circle cx={-42} cy={-16} r={34} /><circle cx={8} cy={-30} r={46} /><circle cx={56} cy={-12} r={30} /></g>)}
    <path d="M-90 0Q-60 -5 -34 -3.4T8 -4.6T50 -3.2T90 -4.8V0Z" fill="#8FA36A" /><path d="M-90 0Q-70 -2.4 -40 -1.6T10 -2.4T90 -1.4V0Z" fill="#B7B573" />
    <Bush x={-17.5} h={5.4} /><Bush x={17} h={4.6} /><Bush x={27} h={6} /><Bush x={-29} h={5} />
    <g transform="translate(-10.6 0)"><path d="M-3.4 0V-2.7H3.4V0Z" fill="#F3EAD8" /><path d="M1.6 0V-2.7H3.4V0Z" fill="#D6C9B0" /><path d="M-4 -2.6L-2.7 -4.5H2.7L4 -2.6Z" fill="#9C4A34" /><path d="M-4 -2.6H4" stroke="#6E3022" strokeWidth={0.2} /><rect x={-2.6} y={-2} width={1.2} height={1.1} fill="#4E7FA6" /><rect x={-0.5} y={-2.1} width={1.1} height={2.1} fill="#6B4630" /><rect x={1.9} y={-2} width={1.1} height={1.1} fill="#3B6486" /></g>
    <g transform="translate(10.8 0)"><path d="M-1.1 0L-0.18 -8.2M1.1 0L0.18 -8.2M-0.85 -2.2H0.85M-0.6 -4.4H0.6M-0.85 -2.2L0.6 -4.4M0.85 -2.2L-0.6 -4.4M-0.6 -4.4L0.35 -6.6M0.6 -4.4L-0.35 -6.6" stroke="#6C7884" strokeWidth={0.18} fill="none" /><path d="M0 -8.2L2.6 -8.9V-7.6Z" fill="#8894A0" /><g transform={`translate(0 -8.2) rotate(${f * 3.4})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0.22 -0.2L1.75 -0.42V0.18L0.22 0.05Z" transform={`rotate(${i * 30})`} fill={i % 2 ? "#DCE4EA" : "#B9C5CF"} />)}<circle r={0.28} fill="#4B5661" /></g></g>
    <rect x={-9000} y={0} width={18000} height={1700} fill="#E5982E" /><Joints k={34} /><Joints k={6} />
    {JOINTS.map((q, i) => <g key={i}><path d={`M${q.x} ${q.y}l${q.l} ${(q.a - 0.5) * 3}l${q.l * 0.4} ${2 + 3 * q.a}l${-q.l * 0.9} ${1.5}Z`} fill={i % 3 ? "#C67A22" : "#F6BC58"} opacity={0.55} /><path d={`M${q.x} ${q.y}l${q.l} ${(q.a - 0.5) * 3}l${q.l * 0.4} ${2 + 3 * q.a}`} fill="none" stroke="#7A4212" strokeWidth={0.13} opacity={0.75} /></g>)}
    <path d="M-9000 0V1.25H-120Q-100 1.7 -80 1.3T-40 1.35T0 1.2T40 1.4T80 1.2T120 1.3H9000V0Z" fill="#5C3A26" /><path d="M-9000 0H9000V0.42H-9000Z" fill="#7B4E31" />
    {Array.from({ length: 80 }, (_, i) => { const x = -60 + i * 1.5, cut = x < t - 6; return cut ? <path key={i} d={`M${x} 0.1L${x + 0.45} -0.38L${x + 1.05} -0.24L${x + 1.5} 0.1Z`} fill="#4A2C1C" /> : <path key={i} d={`M${x + 0.3} 0V-0.55M${x + 0.9} 0V-0.7M${x + 0.3} -0.3l0.25 -0.2`} stroke="#D9BE62" strokeWidth={0.12} />; })}
    <Tractor x={t} f={f} />
  </g>;
};
export const heat = (a: string, b: string, t: number) => lerpC(a, b, clamp01(t));
export type { Pt };
