import React from "react";
import { blend, clamp01, Glow, mix, path, Put, type Pt, random, TAU, useUid } from "./B_sea";

// Things of part B, each drawn in its own small units and placed with <Put>. Metres unless a comment says otherwise.
const J = "round" as const;

/** two-storey house, 7 m to the ridge, foot at 0,0 */
export const House: React.FC = () => <g strokeLinejoin={J}>
  <path d="M-4.2 0V-5H4.2V0Z" fill="#F3EDE0" stroke="#6C7680" strokeWidth={0.09} /><path d="M1.7 0V-5H4.2V0Z" fill="#CFCBC2" /><path d="M-4.9 -4.9L-2.9 -7H2.9L4.9 -4.9Z" fill="#B5604A" stroke="#6C4A44" strokeWidth={0.09} /><path d="M2 -7.55H2.8V-6.4H2Z" fill="#8F5A4C" /><path d="M-4.2 -2.62H4.2" stroke="#A9A79F" strokeWidth={0.12} />
  {[-2.9, -0.1, 2.7].map((x) => <g key={x}><rect x={x - 0.55} y={-4.35} width={1.1} height={1.2} fill="#6FA2BC" stroke="#FFFFFF" strokeWidth={0.13} /><path d={`M${x} -4.35v1.2`} stroke="#FFFFFF" strokeWidth={0.08} /></g>)}
  {[-2.9, 2.7].map((x) => <g key={x}><rect x={x - 0.6} y={-1.85} width={1.2} height={1.2} fill="#6FA2BC" stroke="#FFFFFF" strokeWidth={0.13} /><path d={`M${x} -1.85v1.2`} stroke="#FFFFFF" strokeWidth={0.08} /></g>)}
  <rect x={-0.6} y={-2.05} width={1.05} height={2.05} fill="#3E6B66" stroke="#FFFFFF" strokeWidth={0.1} /><circle cx={0.25} cy={-1} r={0.07} fill="#FFE3A0" />
</g>;

/** a diver, body length about 1.8 (plus fins), hips at 0,0, head up, looking right. gauge 0..1: the arm lifts the gauge before the mask. tanks: how many side tanks besides the back ones */
export const Diver: React.FC<{ f: number; gauge?: number; tanks?: number; kick?: number; suit?: string; trim?: string; hold?: boolean }> = ({ f, gauge = 0, tanks = 0, kick = 1, suit = "#1E2B3A", trim = "#F28C3A", hold }) => {
  const w = Math.sin(f / 6) * 17 * kick, limb = (a: number, b: number, l1: number, l2: number, th: number, col: string, end: React.ReactNode) => <g transform={`rotate(${a})`}><path d={`M0 0V${l1}`} stroke={col} strokeWidth={th} strokeLinecap={J} /><g transform={`translate(0 ${l1}) rotate(${b})`}><path d={`M0 0V${l2}`} stroke={col} strokeWidth={th * 0.82} strokeLinecap={J} /><g transform={`translate(0 ${l2})`}>{end}</g></g></g>;
  const fin = (c: string) => <path d="M-0.06 -0.02H0.07L0.16 0.52Q0.02 0.6 -0.12 0.5Z" fill={c} transform="rotate(-14)" />, hand = <circle r={0.05} cy={0.03} fill="#D99A78" />;
  const lit = blend(suit, "#9FC4D8", 0.28);
  return <g strokeLinejoin={J}>
    {limb(8 - w, 14 + w * 0.6, 0.42, 0.42, 0.15, blend(suit, "#000000", 0.35), fin(blend(trim, "#000000", 0.3)))}
    {/* tanks on the back */}
    {(tanks ? [0, 0.17] : [0]).map((d) => <g key={d} transform={`translate(${-0.25 - d} 0)`}><rect x={-0.1} y={-0.62} width={0.2} height={0.66} rx={0.09} fill={d ? "#7E8E98" : "#C9D3D8"} /><rect x={-0.045} y={-0.7} width={0.09} height={0.1} fill="#58656E" /><path d="M-0.1 -0.42h0.2M-0.1 -0.1h0.2" stroke="#3B464E" strokeWidth={0.035} /></g>)}
    <path d="M-0.17 -0.66Q0.02 -0.76 0.17 -0.62L0.15 0.02Q0 0.1 -0.14 0.02Z" fill={suit} /><path d="M0.04 -0.7Q0.13 -0.68 0.17 -0.62L0.15 0.02L0.06 0.05Z" fill={lit} opacity={0.6} /><path d="M-0.17 -0.22H0.17M-0.13 -0.62L0.12 -0.2" stroke={trim} strokeWidth={0.05} />
    {Array.from({ length: tanks }, (_, i) => <g key={i} transform={`translate(${0.2 + 0.13 * i} ${-0.14 + 0.05 * i}) rotate(${7 + i * 5})`}><rect x={-0.075} y={-0.3} width={0.15} height={0.62} rx={0.07} fill={["#E8C24A", "#58A0B8", "#D8DEE2", "#C96A4A"][i % 4]} stroke="#22303A" strokeWidth={0.02} /><rect x={-0.035} y={-0.37} width={0.07} height={0.08} fill="#4A555D" /></g>)}
    {limb(-5 + w, 10 - w * 0.5, 0.42, 0.42, 0.16, suit, fin(trim))}
    {/* head */}
    <path d="M-0.08 -0.68V-0.78H0.07V-0.66Z" fill={suit} /><ellipse cx={0.01} cy={-0.89} rx={0.14} ry={0.16} fill={suit} /><path d="M0.03 -0.99H0.16V-0.85H0.05Z" fill="#8FDCEB" stroke="#F4F7F8" strokeWidth={0.025} /><path d="M0.06 -0.85L0.15 -0.84L0.12 -0.77Z" fill="#D99A78" /><rect x={0.12} y={-0.83} width={0.09} height={0.07} rx={0.02} fill="#2B343B" /><path d="M0.14 -0.8Q0.3 -0.62 0.02 -0.6T-0.24 -0.62" fill="none" stroke="#11181E" strokeWidth={0.035} />
    {/* arm with the gauge */}
    <g transform="translate(0.05 -0.58)">{hold ? limb(-128, -28, 0.3, 0.3, 0.12, lit, hand) : limb(mix(-20, -52, gauge), mix(-18, -96, gauge), 0.3, 0.27, 0.12, lit, <>{hand}{gauge > 0.02 ? <g transform="translate(0.02 0.09)"><circle r={0.1} fill="#10181E" /><circle r={0.075} fill="#F6F1DE" /><path d="M0 0L0.045 -0.04" stroke="#D2402E" strokeWidth={0.022} strokeLinecap={J} /></g> : null}</>)}</g>
  </g>;
};
export const Bubbles: React.FC<{ x: number; y: number; f: number; s?: number; n?: number; o?: number; seed?: string }> = ({ x, y, f, s = 1, n = 16, o = 0.8, seed = "b" }) => <g opacity={o}>{Array.from({ length: n }, (_, i) => { const u = (random(`${seed}${i}`) + f / 62) % 1, r = (4 + 11 * random(`${seed}r${i}`)) * s * (0.6 + 0.7 * u); return <g key={i} transform={`translate(${(x + Math.sin(u * 9 + i) * 16 * s + (random(`${seed}x${i}`) - 0.5) * 50 * s * (0.3 + u)).toFixed(1)} ${(y - u * 430 * s).toFixed(1)})`} opacity={1 - u}><circle r={r} fill="#CFF3FA" opacity={0.28} /><circle r={r} fill="none" stroke="#E9FCFF" strokeWidth={1.8} /><circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.2} fill="#FFFFFF" /></g>; })}</g>;

/** the steel ball of 1934: 1.45 m wide, middle at 0,0, two faces in its windows, cable up */
export const Bathysphere: React.FC<{ f: number; lamp?: number }> = ({ f, lamp = 1 }) => {
  const id = useUid(), face = (x: number, hat: string, look: number) => <g transform={`translate(${x} 0.01)`}><ellipse cy={0.03} rx={0.075} ry={0.095} fill="#E8B48E" /><path d="M-0.085 -0.01A0.085 0.09 0 0 1 0.085 -0.01Q0 -0.05 -0.085 -0.01Z" fill={hat} /><circle cx={-0.028 + look} cy={0.025} r={0.011} fill="#1B1410" /><circle cx={0.03 + look} cy={0.025} r={0.011} fill="#1B1410" /><path d="M-0.02 0.08Q0 0.09 0.022 0.08" stroke="#8A4E3A" strokeWidth={0.012} fill="none" /></g>;
  return <g strokeLinejoin={J}>
    <defs><radialGradient id={id} cx="0.34" cy="0.26" r="0.9"><stop offset="0" stopColor="#DDE9F0" /><stop offset="0.4" stopColor="#8FA6B5" /><stop offset="1" stopColor="#26374A" /></radialGradient><clipPath id={`${id}a`}><circle cx={-0.27} cy={0} r={0.135} /></clipPath><clipPath id={`${id}b`}><circle cx={0.24} cy={0} r={0.135} /></clipPath></defs>
    <path d="M-0.55 0.84H0.55M-0.42 0.84L-0.3 0.6M0.42 0.84L0.3 0.6" stroke="#8A6B4A" strokeWidth={0.1} strokeLinecap={J} />
    <path d="M-0.16 -0.68L-0.1 -0.9H0.1L0.16 -0.68Z" fill="#6E828F" /><circle cy={-0.93} r={0.07} fill="none" stroke="#B8C8D2" strokeWidth={0.045} />
    <circle r={0.725} fill={`url(#${id})`} stroke="#1B2836" strokeWidth={0.03} /><path d="M-0.7 -0.2Q0 -0.42 0.7 -0.2" fill="none" stroke="#5B7080" strokeWidth={0.02} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-0.56 + i * 0.14} cy={0.46 - 0.12 * ((i - 4) / 4) ** 2} r={0.022} fill="#D7E3EA" />)}
    {[-0.27, 0.24].map((x) => <g key={x}><circle cx={x} r={0.21} fill="#5E7382" stroke="#1B2836" strokeWidth={0.025} /><circle cx={x} r={0.15} fill={blend("#0D1A28", "#FFCE78", 0.9 * lamp)} />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x + 0.18 * Math.cos((i / 8) * TAU)} cy={0.18 * Math.sin((i / 8) * TAU)} r={0.014} fill="#DCE7EE" />)}</g>)}
    <g clipPath={`url(#${id}a)`}>{face(-0.27, "#6B4A33", 0.01 * Math.sin(f / 19))}<path d="M-0.4 0.16Q-0.27 0.07 -0.14 0.16V0.2H-0.4Z" fill="#4E5F3E" /></g><g clipPath={`url(#${id}b)`}>{face(0.24, "#2C2320", 0.012 * Math.sin(f / 23 + 1))}<path d="M0.11 0.16Q0.24 0.07 0.37 0.16V0.2H0.11Z" fill="#7A3E34" /></g>
  </g>;
};

/** the front part of the Titanic as she lies: 0 = where she broke, prow at x = 142, mud at y = 0, everything above it negative */
const HULLB = "M2 3L0 -4L4 -9L1 -13L6 -18.5L9 -23.5L40 -21.6L84 -20.2L100 -20.4L101 -22.8L128 -24L143 -26L141.5 -14L139 -5L138 4Z";
export const TitanicBow: React.FC<{ id: string }> = ({ id }) => <g strokeLinejoin={J} strokeLinecap={J}>
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5E8EC" /><stop offset="0.5" stopColor="#8DB0BC" /><stop offset="1" stopColor="#46697A" /></linearGradient>
  {/* decks: officers' house, bridge, collapsed rooms towards the break */}
  <path d="M10 -23L12 -27L22 -29.5L30 -31H70L72 -29.5H83V-20H10Z" fill="#7FA2AF" /><path d="M26 -31L28 -33.8H64L66 -31Z" fill="#A9C6CF" /><path d="M66 -31V-33.2H78V-29.5H72Z" fill="#96B6C0" />
  <g fill="#16303F">{Array.from({ length: 17 }, (_, i) => <rect key={i} x={15 + i * 3.9} y={-28.2 + (i < 4 ? (4 - i) * 0.9 : 0)} width={2.2} height={2.1} rx={0.3} />)}{Array.from({ length: 19 }, (_, i) => <rect key={i} x={13 + i * 3.6} y={-24.8} width={1.8} height={1.6} rx={0.3} />)}</g>
  {/* where the funnels stood, the fallen mast, cranes */}
  <ellipse cx={36} cy={-33.8} rx={4.4} ry={0.9} fill="#16303F" /><ellipse cx={58} cy={-33.8} rx={4.4} ry={0.9} fill="#16303F" /><path d="M112 -23L78 -33" stroke="#B9D3DA" strokeWidth={1.1} /><path d="M97 -21V-26L103 -29M91 -21V-25.5L86 -28.5" stroke="#9DBCC6" strokeWidth={0.7} fill="none" />
  <path d={HULLB} fill={`url(#${id})`} /><path d="M2 3L0 -4L4 -9L1 -13L6 -18.5L9 -23.5L15 -23L13 -14L17 -8L14 3Z" fill="#0F2430" opacity={0.6} />
  <path d="M9 -23.5L40 -21.6L84 -20.2L100 -20.4L101 -22.8L128 -24L143 -26" fill="none" stroke="#F2FBFC" strokeWidth={0.8} /><path d="M12 -18.6L60 -17L100 -17L141 -20.5" fill="none" stroke="#5B7F8E" strokeWidth={0.4} />
  <g fill="#17313F">{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={20 + i * 3.4} cy={-14.6 - (i > 22 ? (i - 22) * 0.16 : 0)} r={0.5} />)}{Array.from({ length: 28 }, (_, i) => <circle key={i} cx={24 + i * 3.6} cy={-10.8} r={0.46} />)}</g>
  {/* railing of the prow, anchor, rust hanging down */}
  <path d="M104 -25.6L128 -26.8L143.5 -28.8M104 -24.4L128 -25.5L143.4 -27.4" fill="none" stroke="#DDEFF2" strokeWidth={0.3} /><path d={Array.from({ length: 14 }, (_, i) => `M${104 + i * 3} ${-22.9 - i * 0.24}v-2.9`).join("")} stroke="#DDEFF2" strokeWidth={0.32} />
  <path d="M131 -17.5V-13.6M129.3 -14.8Q131 -12.6 132.8 -14.8M130 -17.5H132" fill="none" stroke="#1B3443" strokeWidth={0.7} />
  <path d={Array.from({ length: 40 }, (_, i) => { const x = 18 + i * 3; return `M${x.toFixed(1)} ${(-20 - (x > 100 ? 1.6 + (x - 100) * 0.07 : 0)).toFixed(1)}v${(2 + 6 * random(`ru${i}`)).toFixed(1)}`; }).join("")} stroke="#C98A5A" strokeWidth={0.55} opacity={0.6} />
</g>;
/** the stern, 105 m, a ruin: break at x = 105, propeller end at 0 */
export const TitanicStern: React.FC<{ id: string }> = ({ id }) => <g strokeLinejoin={J} strokeLinecap={J}>
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4CDD4" /><stop offset="1" stopColor="#3D5E6E" /></linearGradient>
  <path d="M104 3L107 -5L101 -10L104 -15L96 -14L92 -19L84 -16L78 -21L66 -17L58 -20L44 -18.5L30 -21L20 -23L6 -23.5L-3 -22L3 -12L7 -4L9 3Z" fill={`url(#${id})`} /><path d="M104 3L107 -5L101 -10L104 -15L96 -14L90 -8L93 3Z" fill="#0F2430" opacity={0.6} />
  <path d="M96 -14L92 -19L84 -16L78 -21L66 -17L58 -20L44 -18.5L30 -21L20 -23L6 -23.5L-3 -22" fill="none" stroke="#EAF6F8" strokeWidth={0.7} /><path d="M88 -17L82 -27M72 -18L76 -26L68 -24M52 -19L49 -29M36 -20L41 -27L30 -26" stroke="#9DBCC6" strokeWidth={0.8} fill="none" />
  <g fill="#17313F">{Array.from({ length: 19 }, (_, i) => <circle key={i} cx={14 + i * 4.1} cy={-12 + 1.4 * Math.sin(i)} r={0.55} />)}</g><path d="M1 -6L-5 -8M1 -5L-4 -1M1 -5.5L4 -11" stroke="#A98A5A" strokeWidth={1.4} />
</g>;

/** a destroyer escort, 93 m, broken in two on a ledge; keel at y = 0, middle at x = 0, bow left */
export const Warship: React.FC<{ id: string }> = ({ id }) => {
  const grad = `url(#${id})`;
  return <g strokeLinejoin={J} strokeLinecap={J}>
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-22" x2="0" y2="1"><stop offset="0" stopColor="#F0F2FF" /><stop offset="0.55" stopColor="#A9ABD8" /><stop offset="1" stopColor="#565488" /></linearGradient>
    <g transform="translate(-3 0) rotate(2.5)">
      <path d="M-46.5 -8.8L-43 0H-2L1 -2.5L-2 -4.4L0.5 -6.8L-10 -6.6L-30 -7.2Z" fill={grad} /><path d="M-46.5 -8.8L-30 -7.2L-10 -6.6L0.5 -6.8" fill="none" stroke="#FFFFFF" strokeWidth={0.45} />
      <path d="M-24 -7V-10H-19V-13.2H-12.5V-10H-6V-6.6Z" fill={grad} /><path d="M-18 -13.2V-15H-14V-13.2" fill="#CDCDF0" /><path d="M-11 -10V-25M-14 -21H-8M-13 -18H-9M-11 -25L-20 -13" stroke="#E4E6FF" strokeWidth={0.45} fill="none" />
      <path d="M-34 -7.2V-9.4H-31V-7.2ZM-33 -8.7L-38.5 -10M-27.5 -7.1V-10.6H-24.8V-7.1ZM-27 -10L-32 -11.2" fill="#CDCDF0" stroke="#E4E6FF" strokeWidth={0.45} /><g fill="#26234C">{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-38 + i * 5} cy={-4.6} r={0.42} />)}<path d="M-17.8 -12H-13.6V-11H-17.8Z" /></g>
      <path d="M1 -2.5L-2 -4.4L0.5 -6.8L-5 -6.7L-6 -3L-4 0H-2Z" fill="#1A1738" opacity={0.75} />
    </g>
    <g transform="translate(10 0.6) rotate(-5)">
      <path d="M0 -6.6L2.4 -4.8L-0.4 -2.8L2 0H34L37.5 -3L38 -5.6L20 -6Z" fill={grad} /><path d="M0 -6.6L20 -6L38 -5.6" fill="none" stroke="#FFFFFF" strokeWidth={0.45} /><path d="M4 -6.4V-9H8V-13H11.5V-9H16V-6.2Z" fill={grad} /><path d="M20 -7.4H27M20 -8.2H27" stroke="#CDCDF0" strokeWidth={0.9} /><path d="M30 -5.8V-8H33V-5.8ZM32.4 -7.4L37.6 -8.6" fill="#CDCDF0" stroke="#E4E6FF" strokeWidth={0.45} />
      <path d="M0 -6.6L2.4 -4.8L-0.4 -2.8L2 0H6L7 -3L5 -6.4Z" fill="#1A1738" opacity={0.75} /><path d="M35 -1L39 0.4M36 -0.5V2" stroke="#A9ABD8" strokeWidth={0.6} />
    </g>
  </g>;
};

/** a snailfish, centimetres, 27 long, middle at 0,0, head to the right; swim: running number */
export const Snailfish: React.FC<{ swim: number; detail?: boolean; lit?: number }> = ({ swim, detail = true, lit = 1 }) => {
  const id = useUid(), N = 30, xs = Array.from({ length: N + 1 }, (_, i) => 13.3 - (i / N) * 27), mid = (x: number) => { const u = clamp01((8 - x) / 22); return 2.1 * u ** 1.6 * Math.sin(swim / 7 - u * 5.2); };
  const half = (x: number) => { const u = (13.3 - x) / 27; return 4.1 * Math.min(1, Math.sqrt(u / 0.13)) * (u < 0.26 ? 1 : Math.max(0.05, 1 - ((u - 0.26) / 0.76) ** 0.85)); };
  const up = xs.map((x): Pt => [x, mid(x) - half(x)]), dn = xs.map((x): Pt => [x, mid(x) + half(x) * (x > 2 ? 1.12 : 1)]);
  const smooth = (p: Pt[]) => p.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join("L"), body = `M${smooth(up)}L${smooth([...dn].reverse())}Z`, from = 11;
  const fin = (sg: number, k: number) => xs.slice(from).map((x, i): Pt => { const u = i / (N - from), c = sg < 0 ? up[from + i] : dn[from + i]; return [x - 0.5, c[1] + sg * k * (Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.05)) * 1.9 + 0.25) * (1 + 0.1 * Math.sin(i * 1.7 + swim / 5))]; });
  const rays = (sg: number) => xs.slice(from).map((_, i) => { const a = sg < 0 ? up[from + i] : dn[from + i], b = fin(sg, 1)[i]; return `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`; }).join("");
  const flap = Math.sin(swim / 9) * 9, plume = (n: number, len: number) => Array.from({ length: n }, (_, i) => { const a = ((-150 + (i / (n - 1)) * 118) * Math.PI) / 180, l = len * (0.72 + 0.28 * Math.sin((i / (n - 1)) * Math.PI)) * (1 + 0.06 * Math.sin(swim / 6 + i)); return [Math.cos(a) * l, -Math.sin(a) * l] as Pt; });
  const P = plume(12, 7.4);
  return <g strokeLinejoin={J} strokeLinecap={J}>
    <defs><linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#FFF1EE" /><stop offset="0.35" stopColor="#F9D3D2" /><stop offset="0.75" stopColor="#E9B4C2" stopOpacity={0.85} /><stop offset="1" stopColor="#D9A2C0" stopOpacity={0.55} /></linearGradient><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} /><stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="1" stopColor="#7A3F78" stopOpacity={0.5} /></linearGradient><radialGradient id={`${id}g`}><stop offset="0" stopColor="#D8566A" stopOpacity={0.8} /><stop offset="1" stopColor="#E88A94" stopOpacity={0} /></radialGradient></defs>
    {[-1, 1].map((sg) => <g key={sg}><path d={`M${smooth(sg < 0 ? up.slice(from) : dn.slice(from))}L${smooth(fin(sg, 1).reverse())}Z`} fill="#F6CBD8" opacity={0.5} />{detail ? <path d={rays(sg)} stroke="#FFF0F2" strokeWidth={0.1} opacity={0.65} /> : null}</g>)}
    <path d={body} fill={`url(#${id}b)`} opacity={0.93} />
    <path d={`M${smooth(xs.slice(7, 29).map((x): Pt => [x, mid(x) - half(x) * 0.12]))}`} fill="none" stroke="#C97C93" strokeWidth={0.32} opacity={0.6} strokeDasharray="0.55 0.3" />
    <ellipse cx={3.6} cy={1.5} rx={4.4} ry={2.6} fill={`url(#${id}g)`} /><ellipse cx={6.4} cy={0.2} rx={1.7} ry={1.3} fill={`url(#${id}g)`} />
    <path d={body} fill={`url(#${id}s)`} />
    {detail ? <g fill="none" stroke="#C2707F" strokeWidth={0.09} opacity={0.55}><path d="M9.6 -2.4Q6 -3 2 -2M5 -2.7Q4 -1.6 1 -1.2M8 2.6Q5 3.4 1.5 2.4M4.5 3.1Q3.6 2 0.5 1.6" /></g> : null}
    {/* gill, mouth, nostril, pores, eye */}
    <path d="M6.6 -0.4Q5.7 1.1 6.7 2.6" fill="none" stroke="#B86A80" strokeWidth={0.24} opacity={0.75} /><path d="M13.1 0.9Q11.9 1.9 10.2 1.7" fill="none" stroke="#A4566C" strokeWidth={0.26} /><circle cx={12.1} cy={-0.7} r={0.17} fill="#A4566C" />
    {detail ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={11.6 - i * 1.25} cy={2.75 + 0.35 * Math.sin(i * 0.9 + 0.5)} r={0.15} fill="#C2788C" />) : null}
    <circle cx={9.8} cy={-1.35} r={0.98} fill="#FFFFFF" opacity={0.6} /><circle cx={9.85} cy={-1.35} r={0.68} fill="#0D0A14" /><circle cx={10.1} cy={-1.6} r={0.2} fill="#FFFFFF" />
    {/* feathery breast fin */}
    <g transform={`translate(5.9 1.8) rotate(${(8 + flap).toFixed(1)})`}><path d={`M0 0L${smooth(P)}Z`} fill="#FBE0E6" opacity={0.6} /><path d={P.map(([x, y]) => `M0 0Q${(x * 0.6 + 0.3).toFixed(2)} ${(y * 0.45).toFixed(2)} ${(x * 1.08).toFixed(2)} ${(y * 1.08).toFixed(2)}`).join("")} fill="none" stroke="#FFFFFF" strokeWidth={0.17} opacity={0.9} /><path d="M0 0.2Q1.2 3.4 0.5 6.4M0.3 0.2Q2.2 3 2.1 5.6" fill="none" stroke="#FFEFF2" strokeWidth={0.2} /></g>
    {lit > 0 ? <path d={`M${smooth(up.slice(0, 24))}`} fill="none" stroke="#FFF6DA" strokeWidth={0.26} opacity={0.9 * lit} /> : null}
  </g>;
};

/** a folded protein, 2 units wide, middle at 0,0. bent: 0 in shape, 1 squeezed crooked */
const FOLD = (() => { const out: { p: [number, number, number]; h: number }[] = [], ax: Pt[] = [[-0.62, 0.2], [-0.2, -0.42], [0.24, 0.42], [0.62, -0.18]]; ax.forEach(([x, z], k) => { const n = 30, d = k % 2 ? -1 : 1; for (let i = 0; i < n; i++) { const a = i * 0.86; out.push({ p: [x + 0.19 * Math.cos(a), d * mix(0.72, -0.72, i / (n - 1)), z + 0.19 * Math.sin(a)], h: k }); } const q = ax[k + 1]; if (q) for (let i = 1; i < 7; i++) { const u = i / 7; out.push({ p: [mix(x, q[0], u), -d * (0.72 + 0.26 * Math.sin(Math.PI * u)), mix(z, q[1], u)], h: -1 }); } }); return out; })();
export const Protein: React.FC<{ f: number; bent: number }> = ({ f, bent }) => {
  const a = f / 70, c = Math.cos(a), s = Math.sin(a), q = FOLD.map(({ p: [x, y, z], h }, i) => { const X = mix(x, 1.12 * x + 0.34 * Math.sin(3.1 * y + 1.2) + 0.13 * Math.sin(i * 1.3), bent), Y = mix(y, 0.5 * y + 0.38 * Math.sin(2.6 * x + 0.6) + 0.12 * Math.cos(i * 0.9), bent), Z = mix(z, 0.75 * z + 0.3 * Math.sin(2.2 * y), bent); return { x: X * c + Z * s, y: Y, z: -X * s + Z * c, h }; });
  const col = ["#FF9D5C", "#FFD166", "#F2708B", "#B58CFF"], seg = q.slice(1).map((b, i) => ({ a: q[i], b, z: (q[i].z + b.z) / 2, h: b.h < 0 || q[i].h < 0 ? -1 : b.h, i })).sort((m, n) => m.z - n.z);
  return <g strokeLinecap={J}>{seg.map(({ a: p, b, z, h, i }) => { const d = `M${p.x.toFixed(3)} ${p.y.toFixed(3)}L${b.x.toFixed(3)} ${b.y.toFixed(3)}`, w = h < 0 ? 0.075 : 0.125, k = clamp01(0.5 + z * 0.62); return <g key={i}><path d={d} stroke="#1C0A20" strokeWidth={w + 0.045} opacity={0.8} /><path d={d} stroke={blend("#4A1E46", h < 0 ? "#F3E3DA" : col[h], 0.35 + 0.65 * k)} strokeWidth={w} /><path d={d} stroke="#FFFFFF" strokeWidth={w * 0.25} opacity={0.4 * k} transform="translate(-0.02 -0.03)" /></g>; })}</g>;
};
/** the helper molecule: a small green cluster, about 2 units wide */
export const Helper: React.FC = () => <g><g stroke="#1F6B46" strokeWidth={0.3}><path d="M0 0L0.8 0.45M0 0L-0.8 0.45M0 0L0 -0.85" /></g><circle cx={0.8} cy={0.45} r={0.42} fill="#35B277" /><circle cx={-0.8} cy={0.45} r={0.42} fill="#35B277" /><circle cy={-0.85} r={0.42} fill="#8FF0B4" /><circle r={0.5} fill="#5FDC98" /><circle cx={-0.15} cy={-0.17} r={0.15} fill="#FFFFFF" opacity={0.8} /></g>;

/** airliner, 70 m, nose left, middle at 0,0 */
export const Airliner: React.FC<{ id: string }> = ({ id }) => <g strokeLinejoin={J}>
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#E4ECF2" /><stop offset="1" stopColor="#8FA5B8" /></linearGradient>
  <path d="M24 -2.4L31.5 -12.5H35.6L33 -1.5Z" fill="#E4703A" /><path d="M8 -1L20 -6.5L23 -6.2L16 0Z" fill="#A9BAC8" />
  <path d="M-35 0.7Q-33.5 -2.9 -26 -3.1H24L35 -1.6Q35.6 -0.9 34 -0.4L22 2.9H-26Q-34 2.9 -35 0.7Z" fill={`url(#${id})`} /><path d="M-32.8 -1.3Q-31 -2.6 -28.6 -2.7V-1.3Z" fill="#26415A" />
  <g fill="#3D5C78">{Array.from({ length: 34 }, (_, i) => <rect key={i} x={-25 + i * 1.45} y={-1.25} width={0.7} height={1} rx={0.3} />)}</g><path d="M-30 0.9H29" stroke="#E4703A" strokeWidth={0.55} />
  <path d="M-9 1.2L13 9.6L18.5 9.8L6 1Z" fill="#C6D2DC" stroke="#8FA5B8" strokeWidth={0.3} /><path d="M26 -0.8L34.5 2.6H37.5L32 -1.2Z" fill="#B5C4D0" /><path d="M-6.5 3.6Q-7 6.6 -5 6.8H1.5L3.4 5.2L1.5 3.6Z" fill="#8298AA" /><ellipse cx={-6} cy={5.2} rx={0.8} ry={1.6} fill="#2D3F50" />
</g>;

/** iron weight with a ring, 2 wide, 2 high, foot at 0,0 */
export const Weight: React.FC<{ id: string }> = ({ id }) => <g strokeLinejoin={J}><linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7E8B97" /><stop offset="0.35" stopColor="#4A5561" /><stop offset="1" stopColor="#1B222A" /></linearGradient><circle cy={-1.72} r={0.2} fill="none" stroke="#8D9AA6" strokeWidth={0.1} /><path d="M-0.92 0L-0.62 -1.42Q-0.6 -1.54 -0.46 -1.54H0.46Q0.6 -1.54 0.62 -1.42L0.92 0Z" fill={`url(#${id})`} stroke="#B9C6D0" strokeWidth={0.025} /><path d="M-0.86 -0.05L-0.58 -1.4" stroke="#E6EEF4" strokeWidth={0.04} opacity={0.7} /></g>;

/** the thing on the mud, 30 cm long, units: cm, middle at 0,0. k 0: something flat (a fish? a stain?), 1: a sea cucumber. haze: how much of it the mud still hides */
export const Shape: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const id = useUid(), n = 48, e = k * k * (3 - 2 * k), rim = Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a), fish: Pt = [15 * c * (c < 0 ? 1 : 0.96), 4.7 * s * (1 - 0.34 * Math.max(0, -c) ** 2 * 1.6) + (c < -0.86 ? Math.sign(s) * 0.7 : 0)], cu: Pt = [15 * Math.sign(c) * Math.abs(c) ** 0.55, 3.7 * Math.sign(s) * Math.abs(s) ** 0.72 - 1.9]; return [mix(fish[0], cu[0], e) + 0.16 * Math.sin(i * 2.7), mix(fish[1], cu[1], e) + 0.2 * Math.sin(i * 3.9)]; });
  const d = "M" + rim.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z";
  return <g strokeLinejoin={J} strokeLinecap={J}>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blend("#B9A98C", "#E9A0A8", e)} /><stop offset="0.5" stopColor={blend("#9C8A6E", "#C2607A", e)} /><stop offset="1" stopColor={blend("#6F604B", "#5E2746", e)} /></linearGradient>
    <ellipse cx={0.5} cy={mix(1.2, 2.2, e)} rx={15.8} ry={mix(5.4, 3, e)} fill="#2E2417" opacity={0.42} />
    {e > 0.35 ? <g stroke="#B75672" strokeWidth={0.75} opacity={clamp01((e - 0.35) * 2.4)}>{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${-12.6 + i * 1.8} 1.1q${0.3 * Math.sin(f / 8 + i)} 0.8 ${0.4 * Math.sin(f / 8 + i)} 1.6`} />)}</g> : null}
    <path d={d} fill={`url(#${id})`} />
    <g opacity={1 - e}><path d={`M${rim.slice(3, 21).map(([x, y]) => `${(x * 0.84).toFixed(2)} ${(y * 0.7).toFixed(2)}`).join("L")}`} fill="none" stroke="#6F604B" strokeWidth={0.28} opacity={0.6} strokeDasharray="0.7 0.6" /><path d="M-11 0Q0 -0.8 11 0" fill="none" stroke="#7C6B52" strokeWidth={0.35} opacity={0.5} />{[[4, -1.6], [-3, 1.3], [8, 1.2], [-7, -1], [0.6, 2.2]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={1.1} ry={0.6} fill="#7C6B52" opacity={0.45} />)}</g>
    {e > 0.3 ? <g opacity={clamp01((e - 0.3) * 2)}>{Array.from({ length: 11 }, (_, i) => { const x = -11.5 + i * 2.3, l = 2.1 + 0.8 * Math.sin(i * 2.3); return <path key={i} d={`M${x} ${-5.1 + 0.4 * Math.sin(i)}q${0.4 * Math.sin(f / 11 + i)} ${-l * 0.6} ${0.7 * Math.sin(f / 11 + i)} ${-l}`} stroke="#F2B6BE" strokeWidth={0.85} fill="none" />; })}<path d="M-12.5 -4.4Q0 -5.6 12.5 -4.4" fill="none" stroke="#FFDDE0" strokeWidth={0.5} opacity={0.7} />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M14.4 ${-2.9 + i * 0.45}q1.4 ${(i - 3) * 0.3} 2.3 ${(i - 3) * 0.55 + 0.25 * Math.sin(f / 7 + i)}`} stroke="#F6C6C8" strokeWidth={0.42} fill="none" />)}</g> : null}
  </g>;
};
export { Glow, path, Put };
