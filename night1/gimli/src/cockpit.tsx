import React from "react";
import { random as R } from "remotion";
import { clamp01, mix } from "../../../templates/remotion/math";

// The flight deck from behind the two pilots. World units = pixels of a 1080x1920 picture, middle at x 540. The glass shows whatever is passed as `out`.
const P = (d: string, fill: string, k?: React.SVGProps<SVGPathElement>) => <path d={d} fill={fill} {...k} />;
export const PANES = ["M-40 470L250 420L262 780L-40 800Z", "M282 416L528 396V772L292 780Z", "M552 396L798 416L788 780L552 772Z", "M830 420L1120 470V800L818 780Z"];
const SCREENS: [number, number, number, number][] = [[118, 1000, 128, 118], [118, 1130, 128, 118], [470, 990, 140, 118], [470, 1120, 140, 118], [834, 1000, 128, 118], [834, 1130, 128, 118]];

/** clouds and evening light, or the ground with the runway */
export const SkyOut: React.FC<{ f: number }> = ({ f }) => <g>
  <rect x={-400} y={100} width={1900} height={900} fill="url(#ckSky)" /><circle cx={880} cy={600} r={420} fill="url(#ckSun)" />
  {Array.from({ length: 26 }, (_, i) => { const y = 640 + 11 * i, s = 0.5 + i * 0.09, x = ((R(`kx${i}`) * 1700 + f * s * 0.35 * (i % 2 ? 1 : -1)) % 1900) - 400; return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={150} ry={26} fill={i % 3 ? "#F3C7A6" : "#E3AE98"} /><circle cx={-48} cy={-16} r={36} fill="#F8D6B6" /><circle cx={22} cy={-28} r={46} fill="#FBE2C6" /><ellipse cy={16} rx={150} ry={18} fill="#B58A92" opacity={0.6} /></g>; })}
</g>;
const HZ = 560; // horizon
/** near 0..1: how close the runway has come */
export const FieldOut: React.FC<{ f: number; near: number; tilt?: number }> = ({ near, tilt = 0 }) => {
  const s = mix(0.8, 1.25, near), y0 = HZ + 118 * s, y1 = HZ + 34 * s, x = 398, w = 46 * s;
  return <g transform={`rotate(${tilt} 540 600)`}>
    <rect x={-500} y={-100} width={2100} height={HZ + 100} fill="url(#ckSky)" /><circle cx={300} cy={HZ - 46} r={330} fill="url(#ckSun)" /><circle cx={300} cy={HZ - 46} r={26} fill="#FFF6DC" />
    <rect x={-500} y={HZ} width={2100} height={700} fill="#66743F" /><rect x={-500} y={HZ} width={2100} height={26} fill="#A89A6C" opacity={0.7} />
    {Array.from({ length: 46 }, (_, i) => { const u = R(`gy${i}`) ** 2, y = HZ + 14 + 420 * u, k = 0.2 + 1.8 * u, X = 540 + (R(`gx${i}`) - 0.5) * 2200; return <path key={i} d={`M${X} ${y}h${220 * k}l${-30 * k} ${46 * k}h${-230 * k}Z`} fill={["#7C8648", "#8C7F49", "#566A38", "#9A8E56"][i % 4]} opacity={0.75} />; })}
    <path d={`M-500 ${HZ + 5}h2100`} stroke="#4C5A35" strokeWidth={9} strokeDasharray="60 14 110 22 30 9" opacity={0.7} />
    <path d={`M${x - w * 0.34} ${y1}h${w * 0.68}L${x + w} ${y0}H${x - w}Z`} fill="#CFC6B4" /><path d={`M${x} ${y1 + 4}V${y0 - 3}`} stroke="#FFFFFF" strokeWidth={4 * s} strokeDasharray={`${9 * s} ${7 * s}`} />
    <path d={`M${x + w * 1.25} ${y0 - 24 * s}l${40 * s} 2l${-10 * s} ${-20 * s}l${-24 * s} 0Z`} fill="#A99F8B" /><path d={`M${x - w * 1.1} ${y1 + 14 * s}h${-26 * s}v${-8 * s}h${26 * s}Z`} fill="#8E4B3C" />
  </g>;
};

const Pilot: React.FC<{ x: number; flip?: boolean; f: number; reach: number; shirt?: string }> = ({ x, flip, f, reach }) => {
  const b = 2.5 * Math.sin(f / 21 + x), m = flip ? -1 : 1;
  return <g transform={`translate(${x} ${b}) scale(${m} 1)`}>
    {/* arm towards the wheel or the book */}
    <path d={`M118 1330Q${mix(150, 190, reach)} ${mix(1400, 1420, reach)} ${mix(120, 128, reach)} ${mix(1290, 1492, reach)}`} stroke="#C9D2DC" strokeWidth={62} strokeLinecap="round" fill="none" /><circle cx={mix(120, 118, reach)} cy={mix(1282, 1500, reach)} r={34} fill="#C98F6C" />
    <path d="M-150 1920Q-172 1420 -118 1300Q-70 1236 0 1232Q70 1236 118 1300Q172 1420 150 1920Z" fill="#DDE3EA" /><path d="M-150 1920Q-172 1420 -118 1300Q-92 1268 -58 1250Q-92 1500 -70 1920Z" fill="#A9B4C2" />
    <path d="M-124 1304l74 -36l8 30l-70 38Z M124 1304l-74 -36l-8 30l70 38Z" fill="#1C2536" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${72 + i * 12} ${1284 + i * 6}l-7 24`} stroke="#E8B93A" strokeWidth={6} />)}
    <path d="M-34 1160H34V1256Q0 1282 -34 1256Z" fill="#B87F5F" /><path d="M-52 1262Q0 1296 52 1262L44 1236Q0 1262 -44 1236Z" fill="#F4F7FA" />
    <ellipse cy={1100} rx={82} ry={98} fill="#C98F6C" /><path d={flip ? "M-86 1120Q-100 985 0 984Q100 985 86 1120Q70 1184 0 1186Q-70 1184 -86 1120Z" : "M-86 1112Q-98 990 0 988Q98 990 86 1112Q66 1166 0 1168Q-66 1166 -86 1112Z"} fill={flip ? "#2A1D16" : "#5C5148"} /><path d="M-60 1020Q-20 994 40 1006" stroke="#FFFFFF" strokeWidth={9} opacity={0.14} fill="none" strokeLinecap="round" />
    <path d="M-92 1098Q-92 966 0 964Q92 966 92 1098" stroke="#15181D" strokeWidth={15} fill="none" /><rect x={-108} y={1076} width={34} height={64} rx={15} fill="#22272E" /><rect x={74} y={1076} width={34} height={64} rx={15} fill="#22272E" />
  </g>;
};
const Seat: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 0)`}>{P("M-190 1960V1520Q-186 1400 -120 1392H120Q186 1400 190 1520V1960Z", "#39322F")}{P("M-164 1960V1530Q-160 1424 -104 1418H104Q160 1424 164 1530V1960Z", "#4C4340")}<path d="M-120 1500H120M-126 1600H126M-126 1700H126" stroke="#39322F" strokeWidth={9} /></g>;
const Dial: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => <g transform={`translate(${x} ${y})`}><circle r={r + 6} fill="#0B0D10" /><circle r={r} fill="#1A1D20" stroke="#F0D9A0" strokeWidth={3} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${-r + 4}v${i % 3 ? 5 : 9}`} stroke="#F6E6BE" strokeWidth={3} transform={`rotate(${i * 30})`} />)}<path d={`M0 6V${-r + 9}`} stroke="#FFC21A" strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} /><circle r={5} fill="#FFC21A" /></g>;

/** the open book at x 700, y 1330. turn: pages that have flown over (0..n), blank 0..1: the wanted page is empty */
export const BOOK: [number, number] = [556, 1400];
const Book: React.FC<{ turn: number; blank: number }> = ({ turn, blank }) => { const u = turn % 1; return <g transform={`translate(${BOOK[0]} ${BOOK[1]}) rotate(-3)`}>
  <path d="M-196 -122H196V132H-196Z" fill="#9E2A22" /><path d="M-184 -114Q-90 -134 0 -108V120Q-90 96 -184 118Z" fill="#F4EEDF" /><path d="M184 -114Q90 -134 0 -108V120Q90 96 184 118Z" fill="#FBF6EA" /><path d="M0 -108V120" stroke="#B9AE97" strokeWidth={5} />
  {[...Array(7)].map((_, i) => <path key={i} d={`M-164 ${-84 + i * 25}Q-88 ${-98 + i * 25} -20 ${-82 + i * 25}`} stroke="#8D8674" strokeWidth={i === 0 ? 11 : 6} fill="none" opacity={0.75} />)}
  <g opacity={1 - blank}>{[...Array(7)].map((_, i) => <path key={i} d={`M20 ${-82 + i * 25}Q88 ${-98 + i * 25} ${120 + 44 * R(`bl${i}`)} ${-86 + i * 25}`} stroke="#8D8674" strokeWidth={i === 0 ? 11 : 6} fill="none" opacity={0.75} />)}</g>
  <g opacity={blank}><path d="M24 -88Q92 -106 164 -90V94Q92 78 24 96Z" fill="none" stroke="#C4392B" strokeWidth={7} strokeDasharray="18 13" /><g transform="translate(94 2) rotate(-14) scale(.62)" fill="none" stroke="#8E8570" strokeWidth={9} strokeDasharray="14 9"><path d="M-84 0Q-70 -13 60 -12L84 -40L92 -38L84 0Q80 12 -60 12Q-82 10 -84 0Z" /><path d="M-18 6L34 46H52L22 6" /></g></g>
  {turn > 0 && u > 0 && blank < 0.5 ? <path d={`M0 -108Q${90 * Math.cos(u * Math.PI)} ${-134 - 60 * Math.sin(u * Math.PI)} ${184 * Math.cos(u * Math.PI)} ${-114 - 70 * Math.sin(u * Math.PI)}V${118 - 70 * Math.sin(u * Math.PI)}Q${90 * Math.cos(u * Math.PI)} ${96 - 60 * Math.sin(u * Math.PI)} 0 120Z`} fill="#FFFDF4" stroke="#CFC5AE" strokeWidth={3} /> : null}
</g>; };

export const Cockpit: React.FC<{ f: number; on: (i: number) => number; out: React.ReactNode; book?: React.ReactNode; turn?: number; blank?: number; withBook?: boolean; wheel?: number; reach?: number; over?: React.ReactNode }> = ({ f, on, out, turn = 0, blank = 0, withBook, wheel = 0, reach = 0, over }) => {
  const lit = SCREENS.reduce((a, _, i) => a + on(i), 0) / 6;
  return <g>
    <defs>
      <linearGradient id="ckSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E6FAE" /><stop offset="0.45" stopColor="#8FA9CC" /><stop offset="0.75" stopColor="#F0BE8C" /><stop offset="1" stopColor="#F6CF9C" /></linearGradient>
      <radialGradient id="ckSun"><stop offset="0" stopColor="#FFF2CF" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FFD08A" stopOpacity={0.5} /><stop offset="1" stopColor="#FFB865" stopOpacity={0} /></radialGradient>
      <linearGradient id="ckWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2128" /><stop offset="0.35" stopColor="#3C3B3D" /><stop offset="0.5" stopColor="#4A413A" /><stop offset="0.62" stopColor="#23262C" /><stop offset="1" stopColor="#14171C" /></linearGradient>
      <linearGradient id="ckPan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#545A60" /><stop offset="1" stopColor="#33383E" /></linearGradient>
      <clipPath id="ckGlass">{PANES.map((d, i) => <path key={i} d={d} />)}</clipPath>
    </defs>
    <rect x={-700} y={-700} width={2500} height={3400} fill="url(#ckWall)" />
    <g clipPath="url(#ckGlass)">{out}{over}<path d="M300 380L430 380L330 800H180Z M900 380L950 380L870 800H800Z" fill="#FFFFFF" opacity={0.07} /></g>
    {PANES.map((d, i) => <path key={i} d={d} fill="none" stroke="#14171B" strokeWidth={20} strokeLinejoin="round" />)}{PANES.map((d, i) => <path key={i} d={d} fill="none" stroke="#D9A878" strokeWidth={4} opacity={0.55} strokeLinejoin="round" />)}
    {/* overhead panel */}
    <path d="M250 -700H830L760 330Q540 296 320 330Z" fill="#2B3036" /><path d="M276 -700H804L738 300Q540 272 342 300Z" fill="#3A4047" />
    {Array.from({ length: 72 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8, y = 262 - r * 62, w = 350 + r * 11, x = 540 + ((c - 3.5) / 7.4) * w, k = R(`ov${i}`); return k < 0.25 ? <circle key={i} cx={x} cy={y} r={13} fill="#14171B" stroke="#7C858D" strokeWidth={3} /> : k < 0.8 ? <g key={i}><rect x={x - 15} y={y - 12} width={30} height={24} rx={4} fill="#191C20" /><rect x={x - 11} y={y - 8} width={22} height={10} rx={2} fill={k > 0.62 && lit < 0.6 ? "#E8931E" : "#55606A"} opacity={k > 0.62 && lit < 0.6 ? 0.65 + 0.35 * Math.sin(f / 5 + i) : 1} /></g> : <path key={i} d={`M${x} ${y + 12}v-22`} stroke="#C9D0D6" strokeWidth={8} strokeLinecap="round" />; })}
    {/* instrument board */}
    <path d="M-300 868Q540 806 1380 868V960H-300Z" fill="#101317" /><path d="M-300 930Q540 884 1380 930V1420H-300Z" fill="url(#ckPan)" /><path d="M-300 930Q540 884 1380 930V962Q540 916 -300 962Z" fill="#0B0D10" opacity={0.6} />
    {SCREENS.map(([x, y, w, h], i) => { const o = on(i), [cx, cy] = [x + w / 2, y + h / 2]; return <g key={i}><rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx={12} fill="#1C2025" /><rect x={x} y={y} width={w} height={h} rx={7} fill="#050709" /><path d={`M${x + 8} ${y + 8}h${w * 0.5}L${x + 8} ${y + h * 0.7}Z`} fill="#FFFFFF" opacity={0.06} />
      <g opacity={o}>{i === 0 || i === 4 ? <><rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill="#8A5A2C" /><rect x={x + 6} y={y + 6} width={w - 12} height={(h - 12) * 0.5} fill="#3E8AD6" /><path d={`M${cx - 34} ${cy}h24l10 9l10 -9h24`} stroke="#FFE66B" strokeWidth={6} fill="none" /></> : i === 2 || i === 3 ? <>{[0, 1].map((j) => <g key={j}><circle cx={x + 40 + j * 60} cy={y + 44} r={22} fill="none" stroke="#57E08A" strokeWidth={6} strokeDasharray="100 38" /><path d={`M${x + 40 + j * 60} ${y + 44}l14 -12`} stroke="#FFFFFF" strokeWidth={5} /></g>)}<path d={`M${x + 18} ${y + 88}h44M${x + 78} ${y + 88}h44`} stroke="#57E08A" strokeWidth={8} /></> : <><path d={`M${cx - 48} ${cy + 30}A52 52 0 0 1 ${cx + 48} ${cy + 30}`} stroke="#E9F2F5" strokeWidth={5} fill="none" /><path d={`M${cx} ${cy + 44}L${cx - 8} ${cy - 6}L${cx + 26} ${cy - 40}`} stroke="#E268D8" strokeWidth={6} fill="none" /><path d={`M${cx} ${cy + 30}l-9 18h18Z`} fill="#FFFFFF" /></>}</g>
    </g>; })}
    {[[330, 1040, 30], [404, 1040, 30], [330, 1120, 30], [404, 1120, 30]].map(([x, y, r], i) => <Dial key={i} x={x} y={y} r={r} a={[-60 + f * 0.25, 40 - f * 0.6, 12 * Math.sin(f / 15), 130 + f * 0.1][i]} />)}
    {[[680, 1040], [752, 1040], [680, 1120], [752, 1120]].map(([x, y], i) => <g key={i}><rect x={x - 28} y={y - 26} width={56} height={52} rx={8} fill="#1F2429" /><circle cx={x} cy={y} r={14} fill="#4A525A" /></g>)}
    {/* pedestal, levers pulled back */}
    <path d="M420 1262H660L704 1960H376Z" fill="#2A2F35" /><path d="M438 1278H642L668 1700H412Z" fill="#3B4249" />{[486, 594].map((x) => <g key={x}><path d={`M${x} 1700V1560`} stroke="#0F1114" strokeWidth={14} /><rect x={x - 26} y={1520} width={52} height={40} rx={12} fill="#D9DDE0" /></g>)}
    {/* control wheels */}
    {[232, 848].map((x) => <g key={x} transform={`translate(${x} 1290) rotate(${wheel})`}><path d="M0 0V120" stroke="#15181C" strokeWidth={34} transform={`rotate(${-wheel})`} /><path d="M-104 -56V20Q-100 44 -70 44H70Q100 44 104 20V-56" stroke="#15181C" strokeWidth={30} fill="none" strokeLinecap="round" /><rect x={-34} y={14} width={68} height={56} rx={12} fill="#22272D" /></g>)}
    {withBook ? <Book turn={turn} blank={blank} /> : null}
    <Pilot x={232} f={f} reach={0} /><Pilot x={848} flip f={f + 30} reach={withBook ? 1 : reach} /><Seat x={232} /><Seat x={848} />
    <rect x={-700} y={820} width={2500} height={1900} fill="#0A0E16" opacity={0.34 * (1 - lit)} style={{ pointerEvents: "none" }} />
    {withBook ? <circle cx={BOOK[0]} cy={BOOK[1]} r={330} fill="url(#ckSun)" opacity={0.32 * clamp01(1 - lit)} /> : null}
  </g>;
};
/** a slim sailplane from behind, one wing low */
export const Glider: React.FC<{ s: number; o: number }> = ({ s, o }) => <g transform={`scale(${s})`} opacity={o}><g fill="#FFFFFF" stroke="#24303C" strokeWidth={5} style={{ paintOrder: "stroke fill" }}><path d="M-300 -26Q-150 -2 0 4Q150 -2 300 -26L300 -20Q150 10 0 15Q-150 10 -300 -20Z" /><ellipse cy={10} rx={17} ry={23} /><path d="M-3 4L-1.5 -74H1.5L3 4Z" /><path d="M-54 -74Q0 -80 54 -74V-70Q0 -74 -54 -70Z" /><path d="M-11 4Q0 -12 11 4Z" fill="#9FC4E6" /></g></g>;
