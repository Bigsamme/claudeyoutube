import React from "react";
import { random as R } from "remotion";
import { clamp01, mix } from "../../../templates/remotion/math";

// The jet on a sunny apron, in metres: nose at x 0, tail at x 48.5, ground y 0, up is negative. The wing root is cut open so the tank shows.
const P = (d: string, fill: string, k?: React.SVGProps<SVGPathElement>) => <path d={d} fill={fill} {...k} />;
export const FUSE = "M.35 -4.35Q.1 -4.95 1.2 -5.75Q2.6 -6.7 4 -7.1Q6 -7.68 9 -7.7H34Q41 -7.7 48.2 -6.95Q48.6 -6.7 48.1 -6.3Q42 -4.2 36.5 -2.75Q33.5 -2.3 31 -2.3H6Q1.6 -2.5 .35 -4.35Z";
export const TANK = "M17.6 -2.85C18 -3.75 19.6 -4.15 21.6 -4.12C24.6 -4.05 27.4 -3.2 29.4 -2.25C26.6 -2.2 23.6 -2.02 21.2 -2.05C19.2 -2.08 17.3 -2.25 17.6 -2.85Z", T0 = -2.02, T1 = -4.14;
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><g fill="#FFFFFF"><ellipse rx={11} ry={2.6} /><circle cx={-4} cy={-1.8} r={3.4} /><circle cx={1} cy={-3.2} r={4.6} /><circle cx={5.6} cy={-1.4} r={3} /></g><ellipse cy={1.4} rx={10} ry={1.4} fill="#C9D9E8" /></g>;

export const Apron: React.FC = () => <g>
  <defs><linearGradient id="apSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F6FC0" /><stop offset="0.7" stopColor="#7DBBE8" /><stop offset="1" stopColor="#DCEFF7" /></linearGradient><linearGradient id="apGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9B5AA" /><stop offset="1" stopColor="#8B877D" /></linearGradient></defs>
  <rect x={-80} y={-90} width={220} height={90} fill="url(#apSky)" /><Cloud x={4} y={-31} s={1} /><Cloud x={40} y={-44} s={1.4} /><Cloud x={26} y={-20} s={0.6} />
  {P("M-80 0V-1.6Q-40 -3.2 -10 -1.9T30 -2.3T80 -1.7T140 -2V0Z", "#7E9E6B")}
  <g>{P("M-24 0V-7H-2V0Z", "#D8D3C6")}{P("M-24 -7H-2L-3 -8.2H-23Z", "#8C8778")}{[-22, -17.4, -12.8, -8.2].map((x) => <rect key={x} x={x} y={-5.4} width={3.6} height={2.4} fill="#6FA6C8" />)}</g>
  {P("M52 0V-20H54.6V0Z", "#CFC9BA")}{P("M49.6 -20L51 -24.6H55.6L57 -20Z", "#4C7FA3")}{P("M50.6 -24.6H56V-25.4H50.6Z", "#8C8778")}{P("M53.2 -25.4h.25v-3.4h-.25Z", "#5D594F")}
  <rect x={-80} y={0} width={220} height={60} fill="url(#apGr)" />{[0.6, 1.7, 3.4, 6, 10, 16, 25].map((y, i) => <path key={y} d={`M-80 ${y}H140`} stroke="#77736A" strokeWidth={0.05 + i * 0.03} />)}
  {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${24 + (i - 8) * 5.5} 0L${24 + (i - 8) * 26} 40`} stroke="#77736A" strokeWidth={0.1} />)}{P("M23.4 0L20 40H28L24.6 0Z", "#E6B422", { opacity: 0.85 })}
</g>;

/** fuel 0..1 is the level in the tank, ghost 0..1 the level everybody believed in */
export const Jet: React.FC<{ f: number; cut: number; fuel: number; ghost: number }> = ({ f, cut, fuel, ghost }) => {
  const y = mix(T0, T1, fuel), wave = (k: number) => 0.035 * Math.sin(f / 7 + k * 1.3), top = Array.from({ length: 27 }, (_, i) => `L${17 + i * 0.5} ${(y + wave(i)).toFixed(3)}`).join("");
  return <g>
    <ellipse cx={24} cy={0.5} rx={25} ry={0.75} fill="#3F3C38" opacity={0.45} />
    {P("M39.5 -7.3L46.2 -15.9H48.9L47 -6.9Z", "#8E1016")}{P("M39.5 -7.3L46.2 -15.9H47L42.6 -7.2Z", "#B5171E")}{P("M33.5 -7.6Q38 -7.8 40 -8.2L41.2 -7.2Z", "#8E1016")}
    <clipPath id="fus"><path d={FUSE} /></clipPath><path d={FUSE} fill="#F4F4F0" /><g clipPath="url(#fus)"><rect x={-1} y={-4.55} width={52} height={5} fill="#A9B0B6" /><rect x={-1} y={-4.95} width={52} height={0.5} fill="#B5171E" /><rect x={-1} y={-3} width={52} height={1.2} fill="#7C848B" opacity={0.6} /><rect x={-1} y={-7.8} width={52} height={0.55} fill="#FFFFFF" /></g><path d={FUSE} fill="none" stroke="#5E666D" strokeWidth={0.05} />
    {Array.from({ length: 44 }, (_, i) => { const x = 8 + i * 0.66; return Math.abs(x - 7) < 0.6 || Math.abs(x - 22.6) < 0.5 || x > 36 ? null : <rect key={i} x={x} y={-6.1} width={0.26} height={0.4} rx={0.11} fill="#24303A" />; })}
    {[6.4, 22.3, 37.4].map((x) => <rect key={x} x={x} y={-6.55} width={1} height={1.95} rx={0.16} fill="none" stroke="#8B9298" strokeWidth={0.05} />)}
    {P("M1.55 -5.95L2.7 -6.62L3.1 -5.98L1.9 -5.55Z M2.9 -6.68L3.75 -6.98L4.1 -6.1L3.3 -6.02Z", "#10151A")}
    {/* wheels */}
    <path d="M7 -2.5V-.5" stroke="#8D949A" strokeWidth={0.22} /><circle cx={7} cy={-0.47} r={0.47} fill="#17181A" /><circle cx={7} cy={-0.47} r={0.2} fill="#C9CED2" /><path d="M26.4 -2.3V-.6" stroke="#8D949A" strokeWidth={0.34} />{[25.75, 27.05].map((x) => <g key={x}><circle cx={x} cy={-0.58} r={0.58} fill="#17181A" /><circle cx={x} cy={-0.58} r={0.26} fill="#C9CED2" /></g>)}
    {/* wing: whole, then cut open */}
    <path d={TANK} fill="#8F979E" transform="translate(23.2 -3.05) scale(1.06 1.16) translate(-23.2 3.05)" /><path d={TANK} fill="#C3C9CE" opacity={1 - cut} />
    <g opacity={cut}><path d={TANK} fill="#26343F" /><clipPath id="tk"><path d={TANK} /></clipPath><g clipPath="url(#tk)">
      <path d={`M17 ${T0 + 0.3}${top}L30.5 ${T0 + 0.3}Z`} fill="#F2A51E" /><path d={`M17 ${y}${top}`} fill="none" stroke="#FFE08A" strokeWidth={0.07} />{ghost > fuel + 0.02 ? <rect x={17} y={mix(T0, T1, ghost)} width={14} height={(ghost - fuel) * (T0 - T1)} fill="#F2A51E" opacity={0.16} /> : null}
      {[19.6, 21.8, 24, 26.2].map((x) => <path key={x} d={`M${x} -4.4V-1.9`} stroke="#5D6B77" strokeWidth={0.07} />)}</g><path d={TANK} fill="none" stroke="#E9EDF0" strokeWidth={0.1} />{ghost > fuel + 0.02 ? <path d={TANK} fill="none" stroke="#FFFFFF" strokeWidth={0.06} strokeDasharray=".22 .16" /> : null}</g>
    {/* engine */}
    <path d="M17.2 -3.1L15.2 -3.05L14.6 -2.5H19.6Z" fill="#7C848B" />{P("M11.9 -2.9Q12.1 -3.28 13.2 -3.32Q16 -3.36 18 -2.75Q19.2 -2.3 18 -1.35Q16 -.66 13.2 -.72Q12.1 -.76 11.9 -1.15Z", "#E4E6E5")}{P("M11.9 -1.15Q12.1 -.76 13.2 -.72Q16 -.66 18 -1.35L18.5 -1.8Q15 -1.2 11.85 -1.6Z", "#A8AFB5")}{P("M11.9 -2.9Q12.05 -3.22 12.5 -3.29V-.75Q12.05 -.82 11.9 -1.15Q11.7 -2 11.9 -2.9Z", "#C4CACE")}{P("M18.5 -2.3L20.6 -1.98L18.5 -1.65Z", "#7C848B")}
  </g>;
};

/** the three fuel gauges in the ceiling panel, blank, with yellow tape. Middle at 0,0, about 1.7 m wide in the drawing */
export const Gauges: React.FC<{ f: number; dead: number }> = ({ f, dead }) => <g>
  <rect x={-1.02} y={-0.98} width={2.04} height={1.96} rx={0.1} fill="#3B4249" stroke="#1C2025" strokeWidth={0.05} />{[[-0.9, -0.86], [0.9, -0.86], [-0.9, 0.86], [0.9, 0.86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.04} fill="#9AA3AA" />)}
  {[-0.62, 0, 0.62].map((x, i) => { const n = dead > 0 && dead < 1 ? (Math.sin(f * 2.3 + i) > 0 ? 1 : 0.15) : 1 - dead; return <g key={i} transform={`translate(${x} -.28)`}><circle r={0.27} fill="#12161A" stroke="#9AA3AA" strokeWidth={0.03} />{Array.from({ length: 11 }, (_, j) => <path key={j} d="M0 -.24V-.19" stroke="#E9EDF0" strokeWidth={0.018} transform={`rotate(${-120 + j * 24})`} />)}<path d="M0 .04V-.18" stroke="#FFFFFF" strokeWidth={0.026} strokeLinecap="round" transform={`rotate(${mix(-120, 60 + 6 * Math.sin(f / 9 + i), 1 - dead)})`} /><circle r={0.04} fill="#E9EDF0" />
    <rect x={-0.24} y={0.36} width={0.48} height={0.25} rx={0.03} fill="#07090B" stroke="#6C757C" strokeWidth={0.02} /><g opacity={n} stroke="#7CF29C" strokeWidth={0.035} strokeLinecap="round">{[-0.13, 0, 0.13].map((q) => <path key={q} d={`M${q - 0.035} .42h.07v.13h-.07Z`} fill="none" />)}</g></g>; })}
  {[-0.62, 0, 0.62].map((x, i) => <path key={i} d={`M${x - 0.3} .74L${x + 0.28} .66L${x + 0.3} .79L${x - 0.28} .87Z`} fill="#F4C81E" opacity={dead > 0.5 ? 1 : 0} />)}
</g>;

/** a mechanic on a small platform; pull 0..1: the stick comes out of the tank */
export const Mechanic: React.FC<{ x: number; pull: number; f: number }> = ({ x, pull, f }) => { const y = mix(-2.05, -1.5, pull), hy = y + 0.1; return <g>
  <path d={`M${x} ${mix(-3.2, -2.35, pull)}V${y + 0.12}`} stroke="#F4F4F0" strokeWidth={0.055} strokeLinecap="round" /><path d={`M${x} ${mix(-3.2, -2.35, pull)}V${mix(-2.6, -1.95, pull)}`} stroke="#F2A51E" strokeWidth={0.06} strokeLinecap="round" />
  <g transform={`translate(${x + 0.42} 0)`}><path d="M-.13 -.05L-.08 -.86M.13 -.05L.08 -.86" stroke="#20457A" strokeWidth={0.17} strokeLinecap="round" /><path d="M-.2 -.05h.14M.08 -.05h.16" stroke="#17181A" strokeWidth={0.12} strokeLinecap="round" /><path d="M-.02 -.85V-1.28" stroke="#2D5FA6" strokeWidth={0.36} strokeLinecap="round" /><path d="M-.2 -.98H.17" stroke="#F4C81E" strokeWidth={0.09} />
    <path d={`M-.12 -1.34Q-.34 ${(hy - 1.35) / 2} ${-0.4} ${hy}`} stroke="#2D5FA6" strokeWidth={0.12} strokeLinecap="round" fill="none" /><circle cx={-0.41} cy={hy} r={0.075} fill="#C98F6C" /><path d="M.1 -1.34Q.32 -1.1 .1 -1.0" stroke="#24508C" strokeWidth={0.12} strokeLinecap="round" fill="none" />
    <circle cx={-0.03} cy={-1.62 + 0.004 * Math.sin(f / 9)} r={0.145} fill="#C98F6C" /><path d="M-.19 -1.64Q-.18 -1.81 -.02 -1.81Q.14 -1.8 .13 -1.6L.02 -1.66Z" fill="#E0701E" /><path d="M-.18 -1.65h-.13" stroke="#E0701E" strokeWidth={0.045} strokeLinecap="round" /></g>
</g>; };

/** a glass measuring can with fuel to a height (h in metres of the drawing), dashed ghost of what was expected */
export const Can: React.FC<{ h: number; w: number; full: number; ghost?: number; f: number; id: string }> = ({ h, w, full, ghost = 0, f, id }) => { const y = -h * full, q = Array.from({ length: 13 }, (_, i) => `L${(-w / 2 + (w * i) / 12).toFixed(3)} ${(y + 0.03 * Math.sin(f / 6 + i)).toFixed(3)}`).join(""); return <g>
  <ellipse cy={0.08} rx={w * 0.66} ry={0.24} fill="#3F3C38" opacity={0.45} /><defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#C9790E" /><stop offset="0.3" stopColor="#FFC044" /><stop offset="1" stopColor="#D98613" /></linearGradient></defs>
  <rect x={-w / 2} y={-h} width={w} height={h} rx={0.12} fill="#DDEBF2" opacity={0.42} /><path d={`M${-w / 2} 0${q}L${w / 2} 0Z`} fill={`url(#${id})`} /><path d={`M${-w / 2} ${y}${q}`} stroke="#FFF0B8" strokeWidth={0.07} fill="none" />
  {ghost > 0 ? <rect x={-w / 2 + 0.08} y={-h + 0.1} width={w - 0.16} height={h - h * full - 0.12} fill="#F2A51E" fillOpacity={0.14} stroke="#FFFFFF" strokeWidth={0.07} strokeDasharray=".24 .17" opacity={ghost} /> : null}
  {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${w / 2} ${-h * (i + 0.5) / 5}h${-w * 0.18}`} stroke="#2A3947" strokeWidth={0.045} />)}<rect x={-w / 2} y={-h} width={w} height={h} rx={0.12} fill="none" stroke="#2A3947" strokeWidth={0.1} /><path d={`M${-w * 0.36} ${-h * 0.92}V${-h * 0.1}`} stroke="#FFFFFF" strokeWidth={0.12} opacity={0.55} strokeLinecap="round" />
</g>; };
export { clamp01, R };
