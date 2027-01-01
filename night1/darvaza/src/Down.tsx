import React from "react";
import { AbsoluteFill, Chip, cueX, Flame, Glow, LG, mix, out3, Pic, poly, type Pt, ramp, random, Shot, springAt, Suit, T, TAU, H, W } from "./all";
import { len } from "./film";
const { c, e } = cueX("down");
const Wall: React.FC<{ off: number; left: boolean; tone: string[]; w: number; s: string }> = ({ off, left, tone, w, s }) => {
  const N = 26, S = 150, p: Pt[] = Array.from({ length: N }, (_, i) => { const k = i + Math.floor(off / S) - 3, y = (i - 3) * S - (off % S); return [w + (random(`${s}${k}`) - 0.5) * 110 + (k % 3 === 0 ? 50 : 0), y]; });
  return <g transform={left ? undefined : `translate(${W} 0) scale(-1 1)`}><path d={poly([[-20, -500], ...p, [-20, 3500]])} fill={tone[0]} />{p.slice(0, -1).map((q, i) => { const k = i + Math.floor(off / S) - 3; return <g key={k}><path d={`M -20 ${q[1]} L ${q[0]} ${q[1]} L ${p[i + 1][0]} ${p[i + 1][1]} L -20 ${p[i + 1][1]} Z`} fill={tone[1 + (((k % 3) + 3) % 3)]} /><path d={`M ${q[0]} ${q[1]} L ${p[i + 1][0]} ${p[i + 1][1]}`} stroke="#FFB04A" strokeWidth={9} strokeLinecap="round" /><path d={`M -20 ${q[1] + 8} L ${q[0] - 8} ${q[1] + 6}`} stroke="#2A0E12" strokeWidth={8} opacity={0.55} /></g>; })}</g>;
};
const Drop: React.FC<{ f: number }> = ({ f }) => {
  const off = 300 + 9 * f, dn = c("went down"), y = mix(560, 800, ramp(f, 0, dn + 20)) + Math.sin(f / 6) * 8;
  return <Pic><defs><LG id="dbk" c={["#2A1236", "#7A2320", "#E0601A", "#FFB53A"]} /></defs><rect width={W} height={H} fill="url(#dbk)" />
    {Array.from({ length: 24 }, (_, i) => <Flame key={i} s={`fb${i}`} f={f} x={(i / 23) * 1080} y={1560 + 40 * (i % 3)} h={(240 + 330 * random(`fbh${i}`)) * (0.8 + 0.004 * f)} o={0.75} />)}
    <Wall off={off * 0.6} left tone={["#5A2420", "#6E2E24", "#5E261F", "#7C382A"]} w={210} s="wl2" /><Wall off={off * 0.6} left={false} tone={["#5A2420", "#6E2E24", "#5E261F", "#7C382A"]} w={190} s="wr2" />
    <Glow id="dg" x={540} y={1750} rx={820} ry={760} c="#FFB53A" o={0.8} />
    <path d={`M 540 -20 Q ${540 + Math.sin(f / 9) * 14} ${y / 2} 540 ${y - 60}`} stroke="#1B1420" strokeWidth={18} fill="none" /><path d={`M 540 -20 Q ${540 + Math.sin(f / 9) * 14} ${y / 2} 540 ${y - 60}`} stroke="#F2E4C4" strokeWidth={9} strokeDasharray="22 8" strokeDashoffset={-f * 3} fill="none" />
    <Suit x={540} y={y} h={620} f={f} />
    <Wall off={off * 1.25} left tone={["#321018", "#47181C", "#391218", "#54201F"]} w={95} s="wl1" /><Wall off={off * 1.25} left={false} tone={["#321018", "#47181C", "#391218", "#54201F"]} w={85} s="wr1" />
    {Array.from({ length: 20 }, (_, i) => <Flame key={i} s={`ff${i}`} f={f} x={(i / 19) * 1140 - 30} y={1990} h={330 + 380 * random(`ffh${i}`)} />)}
    {Array.from({ length: 34 }, (_, i) => { const p = (random(`em${i}`) + f / (50 + 40 * random(`ev${i}`))) % 1; return <circle key={i} cx={random(`ex${i}`) * W + 30 * Math.sin(p * 8 + i)} cy={mix(1700, 60, p)} r={3 + 5 * random(`er${i}`)} fill="#FFD84E" opacity={1 - p} />; })}
  </Pic>;
};
const Visor: React.FC<{ f: number; a: number }> = ({ f, a }) => { const z = 1 + 0.1 * ramp(f, a, a + 50); return <Pic><defs><LG id="vb" c={["#3A1430", "#A83A1C", "#FFA030"]} /><LG id="hood" h c={["#8A95A5", "#F4F8FB", "#AEB9C6", "#6E7686"]} /><LG id="vis" c={["#6A2A10", "#D4751A", "#FFD55A"]} /><clipPath id="vc"><rect x={262} y={560} width={556} height={420} rx={130} /></clipPath></defs><rect width={W} height={H} fill="url(#vb)" />
  {Array.from({ length: 12 }, (_, i) => <Flame key={i} s={`vf${i}`} f={f} x={i * 98} y={1990} h={700 + 620 * random(`vh${i}`)} o={0.7} />)}
  <g transform={`translate(540 860) rotate(${Math.sin(f / 10) * 2}) scale(${z}) translate(-540 -860)`}>
    <path d="M -40 1960 C -20 1560 130 1420 300 1330 H 780 C 950 1420 1100 1560 1120 1960 Z" fill="url(#hood)" stroke="#2B2F3C" strokeWidth={14} />{[[170, 1500, 260, 1900], [910, 1500, 820, 1900], [420, 1420, 380, 1900], [680, 1420, 720, 1900]].map((q, i) => <path key={i} d={`M ${q[0]} ${q[1]} L ${q[2]} ${q[3]}`} stroke={i % 2 ? "#FF8A2A" : "#fff"} strokeWidth={22} opacity={0.65} />)}
    <path d="M 160 1360 C 100 900 130 330 540 310 C 950 330 980 900 920 1360 Q 540 1470 160 1360 Z" fill="url(#hood)" stroke="#2B2F3C" strokeWidth={14} />
    <path d="M 250 430 Q 200 640 214 900 M 330 370 Q 380 460 540 470 M 860 520 Q 900 700 880 1100 M 240 1180 Q 540 1290 850 1180" stroke="#fff" strokeWidth={16} opacity={0.75} fill="none" strokeLinecap="round" /><path d="M 905 620 Q 940 880 900 1300" stroke="#FF8A2A" strokeWidth={26} opacity={0.7} fill="none" strokeLinecap="round" />
    <rect x={236} y={534} width={608} height={472} rx={150} fill="#3B4152" /><rect x={262} y={560} width={556} height={420} rx={130} fill="url(#vis)" />
    <g clipPath="url(#vc)">{Array.from({ length: 11 }, (_, i) => <Flame key={i} s={`vr${i}`} f={f} x={270 + i * 54} y={1000} h={170 + 210 * random(`vq${i}`)} />)}<path d="M 262 560 H 560 L 380 980 H 262 Z" fill="#fff" opacity={0.16} /></g>
    <path d="M 330 620 Q 350 596 420 592" stroke="#FFF7D0" strokeWidth={20} strokeLinecap="round" fill="none" />
    <rect x={430} y={1070} width={220} height={150} rx={50} fill="#4A5264" stroke="#2B2F3C" strokeWidth={12} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${476 + i * 43} 1100 v 90`} stroke="#20242E" strokeWidth={14} strokeLinecap="round" />)}
  </g></Pic>; };
const Bug: React.FC<{ x: number; y: number; r: number; s: number; c1: string; c2: string; f: number; i: number }> = ({ x, y, r, s, c1, c2, f, i }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d={`M -84 0 ${[1, 2, 3, 4, 5].map((k) => `Q ${-84 - k * 34 + 17} ${(k % 2 ? 1 : -1) * 34 * Math.sin(f / 2.4 + i + k * 0.4)} ${-84 - k * 34} ${8 * Math.sin(f / 2.4 + i + k)}`).join(" ")}`} stroke={c2} strokeWidth={9} fill="none" strokeLinecap="round" /><rect x={-88} y={-38} width={176} height={76} rx={38} fill={c1} stroke={c2} strokeWidth={9} /><path d="M -52 -16 H 40" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.65} /><circle cx={-24} cy={10} r={9} fill={c2} /><circle cx={24} cy={13} r={12} fill={c2} opacity={0.8} /></g>;
const Soil: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const live = c("living") - 6, z = ramp(f, live - 8, live + 8), up = springAt(f, a, 15, 120), R = mix(60, 465, z);
  return <><Pic><defs><LG id="sb" c={["#173A45", "#2F6E70", "#C9894A"]} /><LG id="soil" c={["#8A4B2A", "#5A2C1E", "#3A1C18"]} /><radialGradient id="agar"><stop offset="0" stopColor="#FFF3C8" /><stop offset="1" stopColor="#F2B765" /></radialGradient><clipPath id="tube"><path d="M 400 520 V 1300 A 140 140 0 0 0 680 1300 V 520 Z" /></clipPath><clipPath id="ln"><circle cx={540} cy={820} r={R} /></clipPath></defs><rect width={W} height={H} fill="url(#sb)" />
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={random(`bo${i}`) * W} cy={random(`bp${i}`) * 1500 + Math.sin(f / 20 + i) * 20} r={40 + 80 * random(`bq${i}`)} fill="#FFD9A0" opacity={0.08} />)}
    <g transform={`translate(0 ${(1 - up) * 1500}) rotate(${(1 - up) * 14 + Math.sin(f / 14) * 1.5} 540 1200)`}>
      <path d="M 400 520 V 1300 A 140 140 0 0 0 680 1300 V 520 Z" fill="#E8FAFF" opacity={0.35} />
      <g clipPath="url(#tube)"><rect x={380} y={800} width={320} height={700} fill="url(#soil)" />{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={400 + random(`so${i}`) * 280} cy={mix(808, 1440, random(`sp${i}`))} r={6 + 17 * random(`sq${i}`)} fill={["#C98A52", "#3A1C18", "#A35E34", "#E8B06A"][i % 4]} opacity={0.85} />)}{Array.from({ length: 14 }, (_, i) => { const y = 300 + ((f * 26 + i * 97) % 560); return f < a + 26 && y < 800 ? <circle key={i} cx={470 + random(`fa${i}`) * 140} cy={y} r={13} fill="#A35E34" /> : null; })}</g>
      <path d="M 400 520 V 1300 A 140 140 0 0 0 680 1300 V 520" fill="none" stroke="#F4FDFF" strokeWidth={13} /><rect x={376} y={490} width={328} height={44} rx={22} fill="#F4FDFF" /><path d="M 432 590 V 1290" stroke="#fff" strokeWidth={20} strokeLinecap="round" opacity={0.65} />
      <path d="M 1140 1130 C 950 1030 840 1010 700 1030 C 660 1040 660 1100 700 1106 L 800 1112 C 690 1130 660 1140 664 1176 C 668 1206 700 1206 800 1190 C 700 1220 672 1236 684 1270 C 700 1300 760 1280 830 1262 C 930 1290 1040 1330 1140 1400 Z" fill="#C9D3DC" stroke="#3B4152" strokeWidth={11} strokeLinejoin="round" /><path d="M 1140 1190 C 1040 1130 960 1100 880 1090" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
    {z > 0 ? <g><circle cx={540} cy={820} r={R + 34} fill="#1D2B38" /><circle cx={540} cy={820} r={R + 20} fill="#D9A83E" /><circle cx={540} cy={820} r={R} fill="url(#agar)" />
      <g clipPath="url(#ln)">{Array.from({ length: 26 }, (_, i) => <path key={i} transform={`translate(${random(`gx${i}`) * 1000 + 40} ${360 + random(`gy${i}`) * 920}) rotate(${random(`gz${i}`) * 360}) scale(${0.6 + random(`gw${i}`)})`} d="M -40 -20 L 10 -44 L 46 -8 L 24 36 L -30 30 Z" fill={i % 2 ? "#A35E34" : "#7A3F24"} opacity={0.42} />)}
        {Array.from({ length: 11 }, (_, i) => { const w = f / 26 + i * 2.1, k = i / 11, r = 90 + 300 * Math.sqrt(random(`br${i}`)), A = k * TAU + 0.25 * Math.sin(w); return <Bug key={i} i={i} f={f} x={540 + Math.cos(A) * r + 30 * Math.sin(w * 1.7)} y={830 + Math.sin(A) * r + 26 * Math.cos(w * 1.3)} r={(random(`bt${i}`) * 360) + 24 * Math.sin(w)} s={0.72 + 0.4 * random(`bs${i}`)} c1={["#37B58A", "#5B8DEF", "#E0569B"][i % 3]} c2={["#0F5A44", "#1D3C8C", "#7C1B4E"][i % 3]} />; })}</g>
      <path d={`M ${540 - R * 0.8} ${820 - R * 0.3} A ${R * 0.88} ${R * 0.88} 0 0 1 ${540 - R * 0.1} ${820 - R * 0.86}`} stroke="#fff" strokeWidth={24} strokeLinecap="round" fill="none" opacity={0.6} /></g> : null}
  </Pic><T x={540} y={220} size={190} at={c("living") + 4} color="#B9FFD9" edge="#0B3B33">ALIVE</T><Chip x={540} y={1420} text="BACTERIA" at={c("bacteria")} size={84} bg="#0F5A44" /></>;
};
export const Down: React.FC = () => {
  const v = c("in a heat-proof"), s = c("and the soil");
  return <AbsoluteFill><Shot a={0} b={v + 6}>{(q) => <><Drop f={q} /><T x={540} y={215} size={200} at={c("thirteen") - 10} edge="#2A0E1C">2013</T></>}</Shot><Shot a={v - 3} b={s + 8} enter="zoom" oy={620}>{(q) => <Visor f={q} a={v} />}</Shot><Shot a={s - 4} b={len("down") + 30} enter="iris" oy={770}>{(q) => <Soil f={q} a={s} />}</Shot></AbsoluteFill>;
};
void out3; void e;
