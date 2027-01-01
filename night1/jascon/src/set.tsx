import React from "react";
import { random } from "remotion";
import { lerpC } from "../../../templates/remotion/shorts/scene";

// The things in the sea, in metres, y down. 0 is the sea bed. The tug is drawn upright round the middle of the cabin; the wreck is the same ship turned by 180 degrees.
export const TOP = -30.48, CY = -3.6, AIR = -4.8, FLOOR = -2.4, LINE = -3.6; // surface; middle of the cabin in the wreck; ceiling of the air pocket; what is now the floor; water line in the cabin
export const p3 = (v: number) => Number(v.toFixed(4));

/** bow view. roll: degrees. on: the ship's lamps 0..1. lit: light inside the cabin. gone: how many wall panels are torn off. inside: drawn into the rooms, in world axes round the cabin's middle, cut off at their walls */
export const Tug: React.FC<{ x: number; y: number; roll: number; on: number; lit: number; gone?: number; id: string; inside?: React.ReactNode }> = ({ x, y, roll, on, lit, gone = 0, id, inside }) => {
  const wall = lerpC("#17303A", "#86A7A0", lit), seam = lerpC("#0E2029", "#5E7F7A", lit), glass = lerpC("#10242E", "#FFD98A", on), rust = "#7A4327";
  return <g transform={`translate(${p3(x)} ${p3(y)}) rotate(${p3(roll)})`} strokeLinejoin="round">
    <defs>
      <linearGradient id={`${id}h`} x1="0" x2="1"><stop offset="0" stopColor="#10283A" /><stop offset="0.3" stopColor="#2B5F80" /><stop offset="0.62" stopColor="#23506E" /><stop offset="1" stopColor="#0C1F2E" /></linearGradient>
      <linearGradient id={`${id}r`} x1="0" x2="1"><stop offset="0" stopColor="#4A1A16" /><stop offset="0.35" stopColor="#A63A2C" /><stop offset="1" stopColor="#3E1412" /></linearGradient>
      <linearGradient id={`${id}w`} x1="0" x2="1"><stop offset="0" stopColor="#8E9A98" /><stop offset="0.35" stopColor="#D6DCD6" /><stop offset="1" stopColor="#7E8A8A" /></linearGradient>
      <clipPath id={`${id}c`}><path d="M-1.7 -1.2H1.7V1.2H-1.7ZM1.68 -.98H1.9V.98H1.68ZM1.88 -1.2H3.12V1.2H1.88ZM-3.12 -1.2H-1.88V1.2H-3.12Z" /></clipPath>
    </defs>
    {/* mast, funnels, wheelhouse */}
    <path d="M0 -4.1V-7.4M-1 -6.3H1M-.6 -5.5H.6" stroke="#C9CFC9" strokeWidth={0.13} strokeLinecap="round" /><circle cy={-7.4} r={0.15} fill={lerpC("#44505A", "#FFFFFF", on)} /><circle cx={-1} cy={-6.3} r={0.14} fill={lerpC("#3A1A1A", "#FF5A4A", on)} /><circle cx={1} cy={-6.3} r={0.14} fill={lerpC("#16321F", "#5AFF9A", on)} />
    {[-1, 1].map((s) => <g key={s}><rect x={s * 2.95 - 0.36} y={-3.7} width={0.72} height={2.3} rx={0.1} fill="#D98A1E" /><rect x={s * 2.95 - 0.36} y={-3.7} width={0.72} height={0.5} fill="#20262B" /><rect x={s * 2.95 + 0.08} y={-3.7} width={0.28} height={2.3} fill="#000" opacity={0.25} /></g>)}
    <path d="M-2.25 -1.4L-2.5 -3.95H2.5L2.25 -1.4Z" fill={`url(#${id}w)`} /><path d="M-2.75 -4.15H2.75V-3.9H-2.75Z" fill="#B7502E" />
    {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${i * 0.93 - 0.39} -3.6h.78l${-i * 0.03} 1.05h-.78z`} fill={glass} stroke="#26343B" strokeWidth={0.07} />)}<path d="M-2.3 -2.2H2.3" stroke="#26343B" strokeWidth={0.05} opacity={0.5} />
    {/* hull */}
    <path d="M-4.75 .35L-4.6 1.7Q-4.5 3.8 -2.7 4.9Q-1.1 5.65 0 5.75Q1.1 5.65 2.7 4.9Q4.5 3.8 4.6 1.7L4.75 .35Z" fill={`url(#${id}h)`} />
    <path d="M-4.56 2.55Q-4.2 4 -2.7 4.9Q-1.1 5.65 0 5.75Q1.1 5.65 2.7 4.9Q4.2 4 4.56 2.55Q0 3.35 -4.56 2.55Z" fill={`url(#${id}r)`} /><path d="M-4.57 2.5Q0 3.3 4.57 2.5" fill="none" stroke="#D9DEDC" strokeWidth={0.09} />
    <g fill="none" stroke="#071722" strokeOpacity={0.45} strokeWidth={0.035}><path d="M0 1.4V5.7M-1.6 1.4Q-1.5 4 -1 5.5M1.6 1.4Q1.5 4 1 5.5M-3.1 1.4Q-2.9 3.6 -2.1 5.1M3.1 1.4Q2.9 3.6 2.1 5.1M-4.4 1.9Q0 2.5 4.4 1.9M-3.7 4Q0 4.9 3.7 4" /></g>
    <g fill={rust} opacity={0.5}><path d="M-3.2 2.7q.1 .9 .02 1.3q-.14 -.5 -.02 -1.3M1.9 3q.12 1 0 1.6q-.14 -.7 0 -1.6M-.9 3.1q.1 .8 0 1.5q-.1 -.8 0 -1.5M3.5 2.8q.06 .6 -.06 .9q-.06 -.4 .06 -.9" /></g>
    <path d="M-4.85 .2H4.85V.5H-4.85Z" fill="#D98A1E" opacity={0} />
    {/* deckhouse, cut open */}
    <path d="M-3.3 -1.42H3.3V1.38H-3.3Z" fill={`url(#${id}w)`} stroke="#0B1A22" strokeWidth={0.05} />
    <path d="M-3.12 -1.2H-1.88V1.2H-3.12ZM1.88 -1.2H3.12V1.2H1.88Z" fill={lerpC("#0D1F28", "#4C6A6C", lit)} /><path d="M-1.7 -1.2H1.7V1.2H-1.7Z" fill={wall} /><path d="M1.68 -.98H1.9V.98H1.68Z" fill={lerpC("#0D1F28", "#4C6A6C", lit)} />
    <g clipPath={`url(#${id}c)`}>
      {[0, 1, 2, 3, 4].map((i) => { const off = (i === 2 && gone > 0) || (i === 1 && gone > 0.5); return <rect key={i} x={-1.66 + i * 0.67} y={-1.12} width={0.62} height={2.24} rx={0.03} fill={off ? "#0A161C" : lerpC(wall, "#FFFFFF", 0.05 * (i % 2))} stroke={seam} strokeWidth={0.025} />; })}
      {gone > 0 ? <path d="M-.32 -.7H.28M-.32 0H.28M-.32 .7H.28M-.02 -1.1V1.1" stroke="#3E555C" strokeWidth={0.05} /> : null}
      {/* bunk on the old floor, with blanket and pillow; basin; lamp on the old ceiling */}
      <path d="M-1.62 1.2V.42M-.52 1.2V.62" stroke="#3B2A1E" strokeWidth={0.08} /><rect x={-1.66} y={0.74} width={1.18} height={0.12} fill={lerpC("#2A1D15", "#8A5A36", lit)} /><path d="M-1.6 .74V.56Q-1 .5 -.5 .6V.74Z" fill={lerpC("#1C2B3A", "#C8573A", lit)} /><rect x={-1.6} y={0.44} width={0.34} height={0.15} rx={0.06} fill={lerpC("#33434B", "#EDEFEA", lit)} />
      <path d="M-.3 -1.2H.3L.22 -1.06H-.22Z" fill={lerpC("#33434B", "#FFE9B0", on)} />
      <path d="M1.95 -1H3.05M1.95 -.86H3.05" stroke={lerpC("#1E343D", "#A85F2E", lit)} strokeWidth={0.06} /><path d="M-3 -.9V.9M-2.8 -.9V.9M-3 .5H-2.1" stroke={lerpC("#1E343D", "#A85F2E", lit)} strokeWidth={0.08} fill="none" /><circle cx={-2.4} cy={0} r={0.26} fill={lerpC("#0B2230", "#4E8FA6", lit)} stroke="#5E6F72" strokeWidth={0.08} />
      <g transform={`rotate(${p3(-roll)})`}>{inside}</g>
    </g>
    <path d="M-1.79 -1.2V1.2M1.79 -1.2V-.98M1.79 .98V1.2" stroke="#D3DAD5" strokeWidth={0.18} /><path d="M-3.21 -1.3V1.3M3.21 -1.3V-1.02M3.21 .98V1.3M-3.3 -1.3H3.3M-3.3 1.29H3.3" stroke="#D3DAD5" strokeWidth={0.18} />
    <path d="M1.9 -.95L2.35 -.8V.86L1.9 .95Z" fill={lerpC("#22343B", "#6E8C88", lit)} stroke="#0B1A22" strokeWidth={0.03} /><path d="M3.3 -1L3.95 -1.15V1.1L3.3 1Z" fill="#8E9A98" stroke="#0B1A22" strokeWidth={0.04} />
    {/* bulwark with tyres in front of the deck */}
    <path d="M-4.85 .42L-4.7 1.75H-3.4V1.42H-4.35L-4.45 .42ZM4.85 .42L4.7 1.75H3.4V1.42H4.35L4.45 .42Z" fill="#2B5F80" /><path d="M-4.7 1.42H4.7V1.85H-4.7Z" fill="#20303B" />
    {[-4, -2.7, -1.35, 0, 1.35, 2.7, 4].map((i) => <g key={i}><circle cx={i} cy={2.06} r={0.4} fill="none" stroke="#0B0E11" strokeWidth={0.24} /><circle cx={i} cy={2.06} r={0.46} fill="none" stroke="#3A444A" strokeWidth={0.03} /></g>)}
  </g>;
};

/** water in the rooms of the tug, in world axes round the cabin's middle. y: its line; f moves the ripples */
export const RoomWater: React.FC<{ y: number; f: number; o?: number; amp?: number; col?: string }> = ({ y, f, o = 0.46, amp = 0.02, col = "#0B4A66" }) => {
  const top = Array.from({ length: 41 }, (_, i) => { const x = -1.72 + (i / 40) * 3.44; return `${i ? "L" : "M"}${p3(x)} ${p3(y + amp * (Math.sin(x * 5 + f / 9) + 0.6 * Math.sin(x * 11 - f / 6)))}`; }).join("");
  return <g><path d={`${top}L1.72 3H-1.72Z`} fill={col} opacity={o} /><path d="M-3.4 -3H-1.7V3H-3.4ZM1.7 -3H3.4V3H1.7Z" fill={col} opacity={o} /><path d={top} fill="none" stroke="#BFEFFA" strokeWidth={0.028} opacity={0.9} /></g>;
};
export const Raft: React.FC<{ x: number; y: number; t?: number }> = ({ x, y, t = 0 }) => <g transform={`translate(${p3(x)} ${p3(y)}) rotate(${p3(t)})`}><rect x={-0.72} y={-0.07} width={1.4} height={0.07} rx={0.015} fill="#B9C9C2" stroke="#33464D" strokeWidth={0.018} /><rect x={-0.62} y={0.005} width={1.4} height={0.07} rx={0.015} fill="#8FA69F" stroke="#33464D" strokeWidth={0.018} /></g>;

/** the lamp's light in the water */
export const Beam: React.FC<{ x: number; y: number; a: number; len: number; w?: number; o: number; id: string }> = ({ x, y, a, len, w = 0.4, o, id }) => <g transform={`translate(${p3(x)} ${p3(y)}) rotate(${p3(a)})`} opacity={o}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={len} y2={0}><stop offset="0" stopColor="#FFF8DC" stopOpacity={0.95} /><stop offset="0.35" stopColor="#E4F6EC" stopOpacity={0.42} /><stop offset="1" stopColor="#BFEFFA" stopOpacity={0} /></linearGradient></defs><path d={`M0 -.03L${len} ${-w * len}V${w * len}L0 .03Z`} fill={`url(#${id})`} /><path d={`M0 -.02L${len * 0.8} ${-w * len * 0.4}V${w * len * 0.4}L0 .02Z`} fill={`url(#${id})`} opacity={0.7} /><circle r={0.07} fill="#FFFDF0" /></g>;

/** sand of the sea bed. front: the bank before the wreck, else the plain behind it */
export const Bed: React.FC<{ front?: boolean }> = ({ front }) => {
  const pts = Array.from({ length: 141 }, (_, i) => { const x = -35 + i * 0.5; return `L${x} ${p3((front ? 0.12 : -0.55) + 0.14 * Math.sin(x * 0.7 + (front ? 0 : 2)) + 0.07 * Math.sin(x * 1.9) - (front ? 0.55 * Math.exp(-((Math.abs(x) - 2.7) ** 2) / 0.6) : 0))}`; }).join("");
  return <g><path d={`M-35 9${pts}L35 9Z`} fill={front ? "#1F3D45" : "#17333E"} />{front ? <g><path d={`M-35 9${pts.replace(/L(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `L${a} ${p3(Number(b) + 0.35)}`)}L35 9Z`} fill="#173039" />{Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={(random(`bx${i}`) - 0.5) * 44} cy={0.6 + 3.6 * random(`by${i}`)} rx={0.05 + 0.16 * random(`br${i}`)} ry={0.04 + 0.05 * random(`br${i}`)} fill={i % 2 ? "#3E646B" : "#0F242C"} />)}{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${(random(`rx${i}`) - 0.5) * 34} ${0.7 + i * 0.16}q.8 -.09 1.6 0t1.6 0`} stroke="#33565E" strokeWidth={0.04} fill="none" />)}</g> : null}</g>;
};
/** a cloud of silt or spray: k 0..1 */
export const Puff: React.FC<{ x: number; y: number; k: number; w: number; h: number; col?: string; n?: number; seed: string; o?: number; drops?: boolean }> = ({ x, y, k, w, h, col = "#7FA3A2", n = 34, seed, o = 0.6, drops }) => k <= 0 || k >= 1 ? null : <g><defs><radialGradient id={`${seed}g`}><stop offset="0" stopColor={col} stopOpacity={1} /><stop offset="0.45" stopColor={col} stopOpacity={0.55} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient></defs>
  {Array.from({ length: n }, (_, i) => { const s = random(`${seed}x${i}`) * 2 - 1, u = random(`${seed}y${i}`), g = 1 - (1 - k) ** 2.4; return <circle key={i} cx={p3(x + s * w * (0.35 + 0.65 * g))} cy={p3(y - h * u * g)} r={p3((0.35 + 0.8 * random(`${seed}r${i}`)) * h * 0.55 * (0.3 + 0.7 * g))} fill={`url(#${seed}g)`} opacity={o * (1 - k) ** 1.1 * (0.5 + 0.5 * u)} />; })}
  {drops ? Array.from({ length: 70 }, (_, i) => { const s = random(`${seed}a${i}`) * 2 - 1, v = 0.4 + 0.9 * random(`${seed}b${i}`); return <circle key={i} cx={p3(x + s * w * (0.2 + 1.1 * k))} cy={p3(y - h * v * (4 * k * (1 - k)) * 1.3 + 0.4 * k)} r={p3(h * 0.012 * (0.6 + 1.6 * random(`${seed}c${i}`)))} fill="#FFFFFF" opacity={0.9 * (1 - k)} />; }) : null}</g>;
export const Bubbles: React.FC<{ x: number; y: number; f: number; n?: number; rise?: number; spread?: number; r?: number; seed: string; o?: number }> = ({ x, y, f, n = 14, rise = 2, spread = 0.2, r = 0.05, seed, o = 0.8 }) => <g fill="#DDF6FB" fillOpacity={0.28} stroke="#F2FDFF" strokeWidth={r * 0.28} opacity={o}>{Array.from({ length: n }, (_, i) => { const u = (random(`${seed}u${i}`) + f / (55 + 30 * random(`${seed}v${i}`))) % 1; return <circle key={i} cx={p3(x + spread * (random(`${seed}s${i}`) - 0.5) * (0.4 + u) + 0.05 * Math.sin(f / 7 + i))} cy={p3(y - rise * u)} r={p3(r * (0.4 + random(`${seed}r${i}`)) * (0.6 + 0.8 * u))} opacity={Math.min(1, (1 - u) * 4)} />; })}</g>;

/** the closed bell of the diving ship: white steel ball in a blue frame, like the real one in the photo. Middle at x, y; about 2.6 m */
export const Bell: React.FC<{ x: number; y: number; id: string; people?: React.ReactNode; top: number }> = ({ x, y, id, people, top }) => <g transform={`translate(${p3(x)} ${p3(y)})`}>
  <defs><radialGradient id={id} cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#CBD5D6" /><stop offset="1" stopColor="#62747A" /></radialGradient><clipPath id={`${id}c`}><circle cy={-0.02} r={0.62} /></clipPath></defs>
  <path d={`M0 -1.5V${p3(top - y)}`} stroke="#DDE3E3" strokeWidth={0.05} /><path d={`M.1 -1.2Q.35 -2.4 .22 ${p3(top - y)}`} stroke="#F0BE1E" strokeWidth={0.06} fill="none" />
  <path d="M-.5 -1.4H.5L1.35 -.75V1.35H-1.35V-.75Z" fill="none" stroke="#1E3E8C" strokeWidth={0.12} strokeLinejoin="round" /><circle r={1.05} fill={`url(#${id})`} /><path d="M-1.03 .15Q0 .42 1.03 .15" fill="none" stroke="#6D7D82" strokeWidth={0.05} />
  <circle cy={-0.02} r={0.62} fill="#FFD98A" /><g clipPath={`url(#${id}c)`}>{people}</g><circle cy={-0.02} r={0.64} fill="none" stroke="#1E3E8C" strokeWidth={0.12} />
  {[-1.17, 1.17].map((q) => <g key={q}><rect x={q - 0.15} y={-0.35} width={0.3} height={1.4} rx={0.14} fill="#3F88A6" stroke="#12303E" strokeWidth={0.03} /><rect x={q - 0.05} y={-0.5} width={0.1} height={0.16} fill="#C9D3D6" /></g>)}
  <path d="M-1.4 -.72H1.4M-1.4 1.3H1.4" stroke="#2A52B0" strokeWidth={0.15} strokeLinecap="round" />
</g>;
