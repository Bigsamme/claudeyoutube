import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../../templates/remotion/Hud";
import { Person, type Outfit } from "../../../../templates/remotion/Person";
import { Rock } from "../../../../templates/remotion/Strata";
import { cue, cueEnd } from "../film";
import { Hills } from "./A-open";
import { Cloud, Grass, hit, jag, keysAt, Label, line, mix, out3, ramp, shake, Spark, springAt, Thermo, Tree } from "./A-kit";

const GREY = ["#6E6259", "#857668", "#5B5149", "#948270", "#75675A", "#4F463F"];
export const HOT = ["#8A3A1C", "#B5501F", "#6E2A16", "#C9672A", "#9A4220", "#5A2012"];
const SX = 700, SW = 190; // shaft

const Root: React.FC<{ d: string; w: number; t: number }> = ({ d, w, t }) => t <= 0 ? null : <><path d={d} fill="none" stroke="#3B2412" strokeWidth={w + 7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} /><path d={d} fill="none" stroke="#B98A55" strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} /></>;

export const Soil: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("soil", p), e = (p: string) => cueEnd("soil", p);
  const [so, ro, pi, th, rk, st, ab] = [c("soil"), c("roots"), c("pipes"), c("then"), c("solid"), c("starts"), c("about")];
  const M = [2950, 3650, 4350], tm = [c("twenty-five") + 2, c("for every"), e("go down") - 14];
  const yc = keysAt(f, [[10, -170], [so - 6, 300], [ro - 4, 480], [ro + 10, 930], [pi - 3, 1000], [pi + 9, 1400], [th + 2, 1450], [rk + 3, 2060], [ab, 2350], [tm[0], M[0] - 60], [tm[0] + 12, M[0] + 20], [tm[1], M[1] - 60], [tm[1] + 12, M[1] + 20], [tm[2], M[2] - 60], [324, M[2] + 40]], Easing.inOut(Easing.quad));
  const Y = (w: number) => w - yc + 540; // world to screen
  const dig = ramp(f, 34, 50), py = dig < 1 ? mix(0, Math.max(60, yc + 130), dig) : yc + 130, px = mix(SX - 150, SX, ramp(f, 30, 42));
  const [hx, hy] = shake(f, rk, 22, 7), deg = Math.min(1, ramp(f, st - 4, tm[0]) * 0.34 + ramp(f, tm[0] + 8, tm[1]) * 0.33 + ramp(f, tm[1] + 8, tm[2]) * 0.33);
  const bits = useMemo(() => new Array(120).fill(0).map((_, i) => ({ x: random("ix" + i) * 1920, y: 60 + random("iy" + i) * 1650, r: 5 + random("ir" + i) ** 2 * 32, c: i % 4, a: random("ia" + i) * 180 })), []);
  const bite = f < 14 ? ramp(f, 2, 14, Easing.in(Easing.cubic)) : 1 - 0.5 * Math.abs(Math.sin((f - 14) / 7));
  const drop = ((f - pi) % 22) / 22;
  const step = f >= tm[2] - 2 ? 75 : f >= tm[1] - 2 ? 50 : 25;
  const layer = (y: number, a: number, col: string, k: number) => <path key={y} d={`M -20 ${y} ${new Array(8).fill(0).map((_, i) => `q 60 ${(i % 2 ? a : -a) * (0.6 + random(k + "w" + i) * 0.8)} 122 0 t 122 0`).join(" ")} V 1760 H -20 z`} fill={col} />;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#66BDF2 0%, #FFE9C2 70%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${hx}px ${hy}px` }}>
        {Y(1700) < 1090 ? [0, 1, 2].map((i) => <Rock key={i} width={1960} height={1700} palette={i ? HOT : GREY} seed={5 + i} band={150} contrast={0.8} style={{ left: -20, top: Y(1690 + i * 1420), maskImage: i ? "linear-gradient(transparent, #000 300px)" : undefined }} />) : null}
        <Svg>
          <defs>
            <linearGradient id="so-h" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={Y(1700)} y2={Y(4600)}><stop offset="0" stopColor="#FF6A1E" stopOpacity={0} /><stop offset="0.3" stopColor="#FF6A1E" stopOpacity={0.08} /><stop offset="1" stopColor="#FF4A10" stopOpacity={0.55} /></linearGradient>
            <linearGradient id="so-s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#0E0906" /><stop offset="0.3" stopColor="#33221A" /><stop offset="0.75" stopColor="#4A3325" /><stop offset="1" stopColor="#1C120C" /></linearGradient>
            <radialGradient id="so-l"><stop offset="0" stopColor="#FFF3B8" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF3B8" stopOpacity={0} /></radialGradient>
          </defs>
          {Y(0) > -500 ? <g transform={`translate(0 ${Y(0)})`}>
            <circle cx={1350} cy={-470} r={90} fill="#FFF6C8" /><circle cx={1350} cy={-470} r={170} fill="#FFF6C8" opacity={0.3} />
            <Cloud x={300 + f * 0.6} y={-520} s={1.1} /><Cloud x={980 + f * 0.4} y={-420} s={0.75} /><Hills f={f} y={0} />
          </g> : null}
          <g transform={`translate(0 ${Y(0)})`}>
            {Y(1740) > 0 ? <g>
              <rect x={-20} y={0} width={1960} height={1715} fill="#5B3A22" />
              {layer(110, 14, "#7A4F2D", 1)}{layer(420, 26, "#94633A", 2)}{layer(820, 22, "#A8764A", 3)}{layer(1180, 26, "#8D6A4C", 4)}{layer(1520, 30, "#79604C", 5)}
              {bits.map((q, i) => <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a})`}><ellipse rx={q.r} ry={q.r * 0.68} fill={["#C9B08D", "#4A2F1C", "#9C8F84", "#D8C7A6"][q.c]} opacity={0.85} /><ellipse cx={-q.r * 0.2} cy={-q.r * 0.2} rx={q.r * 0.5} ry={q.r * 0.25} fill="#FFFFFF" opacity={0.18} /></g>)}
              {[[1010, 430, 0], [330, 560, 2], [1380, 690, 4]].map(([x, y, k], i) => { const w = (u: number) => `${x + u * 210 + Math.sin(f / 9 + k) * 12} ${y + Math.sin(u * 7 + f / 5 + k) * 24}`; return <g key={i} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M ${[0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(w).join("L")}`} stroke="#5A1E1E" strokeWidth={36} /><path d={`M ${[0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(w).join("L")}`} stroke="#EE8E86" strokeWidth={28} /><path d={`M ${w(0.42)} L ${w(0.56)}`} stroke="#C9605E" strokeWidth={29} /><circle cx={Number(w(1).split(" ")[0]) + 2} cy={Number(w(1).split(" ")[1]) - 5} r={4} fill="#2A0E0E" /></g>; })}
              {[["M 1220 0 C 1200 200 1260 420 1180 640 S 1120 960 1160 1180", 44, 0], ["M 1200 420 C 1100 520 1060 640 960 720 S 880 860 850 1010", 26, 5], ["M 1225 380 C 1330 480 1340 640 1450 740 S 1500 940 1470 1090", 28, 4], ["M 1175 660 C 1280 760 1300 860 1310 1020", 18, 9], ["M 1020 670 C 1010 800 1040 860 1010 990", 13, 11], ["M 1420 710 C 1520 720 1600 700 1700 780", 14, 10], ["M 1165 840 C 1090 900 1080 960 1050 1100", 12, 12], ["M 300 0 C 320 260 240 480 330 760 S 270 980 300 1120", 26, 3], ["M 300 520 C 420 600 440 720 540 800", 14, 9], ["M 290 640 C 180 720 140 820 90 960", 16, 8]].map(([d, w, k], i) => <Root key={i} d={d as string} w={w as number} t={i === 0 || i === 7 ? ramp(f, so + 2, ro + 14, out3) : ramp(f, ro - 7 + (k as number) * 0.8, ro + 10 + (k as number), out3)} />)}
              {/* cable, then the water pipe */}
              <g transform={`translate(${(1 - springAt(f, pi - 5, 15, 130)) * 1900} 0)`}><path d="M -20 1290 q 240 30 480 0 t 480 0 t 480 0 t 560 0" fill="none" stroke="#1E1A16" strokeWidth={34} /><path d="M -20 1287 q 240 30 480 0 t 480 0 t 480 0 t 560 0" fill="none" stroke="#FFC53A" strokeWidth={22} /></g>
              <g transform={`translate(${(1 - springAt(f, pi - 3, 15, 130)) * -1900} 0)`}><rect x={-20} y={1410} width={1960} height={116} fill="#2E7E9A" /><rect x={-20} y={1422} width={1960} height={26} fill="#9ADBEA" /><rect x={-20} y={1494} width={1960} height={32} fill="#1A5468" />{[180, 1010, 1500].map((x) => <g key={x}><rect x={x} y={1396} width={74} height={144} rx={10} fill="#246A84" /><rect x={x} y={1412} width={74} height={22} fill="#B9E9F2" />{[1450, 1500].map((y) => <circle key={y} cx={x + 37} cy={y} r={9} fill="#123C4C" />)}</g>)}
                {f > pi ? <><path transform={`translate(1047 ${1545 + drop * drop * 190}) scale(${Math.min(1, drop * 4)})`} d="M 0 -26 C 6 -14 18 -4 18 8 A 18 18 0 0 1 -18 8 C -18 -4 -6 -14 0 -26 z" fill="#8FE3FF" stroke="#0E5A7A" strokeWidth={3} /><ellipse cx={1047} cy={1690} rx={90} ry={16} fill="#3E8FB0" opacity={0.7} /></> : null}</g>
              <rect x={-20} y={-6} width={1960} height={36} fill="#3F8F33" /><rect x={-20} y={-8} width={1960} height={14} fill="#7CC94B" />
            </g> : null}
            <rect x={-20} y={1690} width={1960} height={3200} fill="url(#so-h)" />
            {Y(1690) < 1100 && Y(1690) > -80 ? <path d={`${line(jag(-20, 1692, 1940, 1692, 34, 24, "rt"))} L 1940 1740 L -20 1740 z`} fill="#3E352E" /> : null}
            {/* shaft */}
            {dig > 0 ? <g><path d={`M ${SX - SW / 2} -4 ${jag(SX - SW / 2, 0, SX - SW / 2, 5200, 90, 9, "s1").filter((p) => p[1] < py + 34).map((p) => `L ${p[0]} ${p[1]}`).join(" ")} L ${SX - SW / 2 + 12} ${py + 40} Q ${SX} ${py + 62} ${SX + SW / 2 - 12} ${py + 40} ${jag(SX + SW / 2, 0, SX + SW / 2, 5200, 90, 9, "s2").filter((p) => p[1] < py + 34).reverse().map((p) => `L ${p[0]} ${p[1]}`).join(" ")} L ${SX + SW / 2} -4 z`} fill="url(#so-s)" stroke="#1C110A" strokeWidth={6} />
              <circle cx={SX + 20} cy={py - 160} r={300} fill="url(#so-l)" />
              <path d={`M ${SX} ${Math.min(-300, py)} V ${py - 150}`} stroke="#F4E3C0" strokeWidth={7} /><path d={`M ${SX} ${py - 300} L ${SX - 24} ${py - 130} M ${SX} ${py - 300} L ${SX + 24} ${py - 130}`} stroke="#F4E3C0" strokeWidth={5} /></g> : null}
            {Y(0) > -500 && dig > 0 ? <g stroke="#5A3A1E" strokeWidth={18} strokeLinecap="round"><path d={`M ${SX - 170} 0 L ${SX} ${-330 * dig} L ${SX + 170} 0`} fill="none" /><circle cx={SX} cy={-318 * dig} r={24} fill="#D9482F" stroke="#5A1E10" strokeWidth={6} /></g> : null}
            {Y(0) > -200 ? <><Tree x={1220} y={6} h={430} sway={Math.sin(f / 20)} /><Tree x={300} y={6} h={330} sway={Math.sin(f / 17)} c="#5AA044" /><Grass x0={-10} x1={SX - SW / 2 - 6} y={2} h={42} n={56} f={f} seed="so1" /><Grass x0={SX + SW / 2 + 6} x1={1930} y={2} h={42} n={100} f={f} seed="so2" /></> : null}
            <Person x={px} y={py} h={300} pose={dig > 0 && dig < 1 ? "fall" : dig >= 1 ? (f > st ? "lookdown" : "stand") : "lookdown"} t={f} rot={dig >= 1 ? 3 * Math.sin(f / 11) : 0} />
            {f < 44 ? <g opacity={1 - ramp(f, 36, 43)}><g transform={`translate(${SX - 26} ${mix(-120, 40, bite)}) rotate(${mix(-22, -8, bite)})`}><rect x={-9} y={-330} width={18} height={270} rx={8} fill="#C98F4E" /><rect x={-42} y={-342} width={84} height={20} rx={10} fill="#8A5A2A" /><path d="M -58 -66 H 58 V 20 Q 40 84 0 104 Q -40 84 -58 20 z" fill="#C7D0D8" stroke="#5F6C78" strokeWidth={6} /><path d="M -34 -50 V 30" stroke="#FFFFFF" strokeWidth={9} opacity={0.6} /></g></g> : null}
            {f >= 13 && f < 62 ? new Array(34).fill(0).map((_, i) => { const u = f - 13 - (i % 3) * 10; if (u < 0 || u > 26) return null; const a = -1.57 + (random("q" + i) - 0.35) * 1.5, v = 13 + random("qv" + i) * 17; return <path key={i} transform={`translate(${SX + Math.cos(a) * v * u} ${-10 + Math.sin(a) * v * u + 0.8 * u * u}) rotate(${u * 12}) scale(${0.6 + random("qs" + i)})`} d="M -18 -4 L -4 -16 L 16 -8 L 14 12 L -10 14 z" fill={["#6B4327", "#94633A", "#4E9E37"][i % 3]} />; }) : null}
            {M.map((y, i) => { const on = ramp(f, tm[i] - 8, tm[i] + 2, out3); return on > 0 ? <g key={y}><path d={`M ${SX + SW / 2 + 6} ${y} h ${430 * on}`} stroke="#FFF3CF" strokeWidth={9} strokeDasharray="30 18" /><path d={`M ${SX - SW / 2 - 6} ${y} h ${-600 * on}`} stroke="#FFF3CF" strokeWidth={9} strokeDasharray="30 18" /></g> : null; })}
          </g>
          {f >= rk - 2 && f < rk + 26 ? new Array(26).fill(0).map((_, i) => { const u = f - rk + 2, a = -Math.PI * random("z" + i), v = 9 + 20 * random("zv" + i); return <circle key={i} cx={random("zx" + i) * 1600 + Math.cos(a) * v * u} cy={Y(1690) + Math.sin(a) * v * u + 0.7 * u * u} r={5 + 13 * random("zr" + i)} fill={i % 2 ? "#5B5149" : "#A89686"} />; }) : null}
          {f >= st - 6 ? <g transform={`translate(${(1 - springAt(f, st - 6, 14, 120)) * 900} 0)`}><Thermo x={1360} y={800} h={480} t={0.08 + 0.86 * deg} w={58} /></g> : null}
        </Svg>
        {M.map((y, i) => <Label key={y} x={330} y={Y(y) - 62} text={`${i + 1} km`} size={76} at={tm[i] - 6} bg="#2A120A" ink="#FFE3B0" />)}
      </AbsoluteFill>
      {f >= tm[0] - 4 ? <Label x={1056} y={250} text={`+${step} °C`} size={108} at={f >= tm[2] - 2 ? tm[2] - 2 : f >= tm[1] - 2 ? tm[1] - 2 : tm[0] - 4} bg={step === 75 ? "#C22A12" : step === 50 ? "#B5480F" : "#8A5A10"} /> : null}
    </AbsoluteFill>
  );
};

const CREW: Outfit = { jacket: "#2D6FB0", pants: "#2B3040", hat: "#F4F4F0", skin: "#6B4229" };
const AFRICA = [[-6,36],[10,37],[11,33],[20,31],[32,31],[35,27],[39,18],[43,12],[51,12],[48,5],[41,-2],[39,-7],[40,-15],[35,-20],[35,-25],[31,-30],[27,-34],[19,-35],[15,-27],[12,-17],[13,-8],[9,-1],[9,4],[4,6],[-7,4],[-13,8],[-17,14],[-17,21],[-10,30]];
const ZAF = [[17,-29],[20,-28.4],[20,-25],[23,-25.5],[26,-24.8],[29.5,-22.2],[31.3,-22.4],[32,-26.8],[32.8,-28],[30,-31.5],[27,-34],[19,-35],[17.5,-32]];
/** Underground gallery seen along its length. cool: icy blue paint instead of glowing orange. */
const Gallery: React.FC<{ f: number; cool?: boolean }> = ({ f, cool }) => {
  const cols = cool ? ["#0E3350", "#17527A", "#2476A0", "#3C9CC2", "#74C4DC"] : ["#4A160A", "#7E2A10", "#B24516", "#DE6A1E", "#FF9A38"];
  const rings = [[1160, 640], [820, 470], [570, 330], [380, 225], [235, 145]];
  return (
    <g>
      <rect x={-40} y={-40} width={2000} height={1160} fill={cols[0]} />
      {rings.map(([a, b], k) => { const p: string[] = []; for (let i = 0; i <= 30; i++) { const t = Math.PI + (i / 30) * Math.PI, q = 1 + (random(`gy${k}-${i}`) - 0.5) * 0.17; p.push(`${900 + Math.cos(t) * a * q} ${620 + Math.sin(t) * b * q * 1.12}`); } return <g key={k}><path d={`M ${p.join("L")} L ${900 + a} ${620 + (b - 140) * 0.75} H ${900 - a} z`} fill={cols[k]} stroke={cool ? "#0A2438" : "#3A0E06"} strokeWidth={5} strokeOpacity={0.45} />
        {new Array(13).fill(0).map((_, i) => { const t = Math.PI * (1.04 + 0.92 * random(`gf${k}${i}`)), x = 900 + Math.cos(t) * a * 0.9, y = 620 + Math.sin(t) * b, z = a * 0.09; return <path key={i} d={`M ${x} ${y} l ${z} ${z * 0.3} l ${-z * 0.5} ${z * 0.8} l ${-z * 0.9} ${-z * 0.3} z`} fill={i % 2 ? "#FFFFFF" : "#000000"} opacity={0.09} />; })}</g>; })}
      <path d="M -40 1100 V 930 L 760 655 H 1040 L 1960 930 V 1100 z" fill={cool ? "#1B4A68" : "#6E2410"} />
      {new Array(9).fill(0).map((_, i) => { const u = ((i + (f * 0)) / 9) ** 1.9, y = 662 + u * 440, w = 130 + u * 780; return <rect key={i} x={900 - w / 2} y={y} width={w} height={6 + u * 30} fill={cool ? "#0C2A3E" : "#3A1408"} opacity={0.85} />; })}
      {[-1, 1].map((d) => <path key={d} d={`M ${900 + d * 38} 660 L ${900 + d * 330} 1100 h 34 L ${900 + d * 38 + 6} 660 z`} fill={cool ? "#BFE4F2" : "#FFC27A"} />)}
      {[[640, 330, 1], [1180, 330, 1], [740, 440, 0.55], [1075, 440, 0.55]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M 0 -60 V -20" stroke="#1A0E08" strokeWidth={7} /><circle r={90} fill={cool ? "#D9F6FF" : "#FFD98A"} opacity={0.25 + 0.05 * Math.sin(f / 4 + i * 2)} /><circle r={24} fill="#FFF6D2" /><path d="M -30 -14 Q 0 -44 30 -14 z" fill="#1A0E08" /></g>)}
    </g>
  );
};
const Headframe: React.FC<{ x: number; y: number; h: number; f: number; run?: number }> = ({ x, y, h, f, run = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 240})`} strokeLinecap="round">
    <path d="M 60 0 L 230 0 L 40 -200" fill="none" stroke="#2A1D18" strokeWidth={15} /><path d="M 140 0 L 26 -150 M 185 0 L 60 -110" stroke="#2A1D18" strokeWidth={7} />
    <path d="M -44 0 L -34 -214 H 34 L 44 0" fill="none" stroke="#2A1D18" strokeWidth={14} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-43 + i * 2} ${-i * 43} L ${41 - i * 2} ${-(i + 1) * 43} M ${43 - i * 2} ${-i * 43} L ${-41 + i * 2} ${-(i + 1) * 43}`} stroke="#4A3228" strokeWidth={6} />)}
    <g transform={`translate(0 -222) rotate(${f * 19 * run})`}><circle r={38} fill="none" stroke="#C2401A" strokeWidth={11} />{[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d="M -36 0 H 36" stroke="#C2401A" strokeWidth={6} />)}</g>
    <rect x={235} y={-86} width={150} height={88} fill="#8C4A2E" /><path d="M 225 -86 L 310 -122 L 395 -86 z" fill="#5A2A1C" />{[252, 294, 336].map((q) => <rect key={q} x={q} y={-62} width={26} height={26} fill="#FFD36B" />)}
  </g>
);

export const Mine: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string, n = 0) => cue("mine", p, n), e = (p: string) => cueEnd("mine", p);
  const [four, gold, mp, sa, rock, six, ice, no, th] = [e("four kilometers") + 1, c("gold"), c("mponeng"), c("south africa"), c("the rock"), c("sixty-six"), c("ice"), c("no human"), c("deeper")];
  const fall = ramp(f, -10, four - 1, Easing.inOut(Easing.quad)), cy = mix(330, 838, fall);
  const zoom = ramp(f, rock - 1, rock + 7, Easing.in(Easing.cubic)), inside = f >= rock + 7, last = f >= no - 2;
  const temp = 66 * ramp(f, rock + 2, e("sixty-six") - 1, out3), cold = ramp(f, ice - 4, c("shift") + 12, Easing.inOut(Easing.quad));
  const [hx, hy] = shake(f, four, 13), rad = cold * 2300, down = ramp(f, no - 2, no + 26, out3);
  const AX = (l: number) => 1240 + l * 5.6, AY = (l: number) => 520 - l * 5.6;
  if (!inside) return (
    <AbsoluteFill style={{ background: "#7E2A10", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "840px 842px", transform: `translate(${hx}px, ${hy}px) scale(${1 + zoom * 7})` }}>
        <Rock width={1960} height={1100} palette={HOT} seed={12} band={130} contrast={0.75} style={{ left: -20 }} />
        <Svg>
          <defs><linearGradient id="mi-s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F59A3E" /><stop offset="1" stopColor="#FFE3A0" /></linearGradient><linearGradient id="mi-h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3A1408" stopOpacity={0.45} /><stop offset="0.5" stopColor="#FF6A1E" stopOpacity={0.05} /><stop offset="1" stopColor="#FF7A1E" stopOpacity={0.6} /></linearGradient><radialGradient id="mi-l"><stop offset="0" stopColor="#FFE08A" stopOpacity={0.85} /><stop offset="1" stopColor="#FFB040" stopOpacity={0} /></radialGradient></defs>
          <rect x={-20} y={300} width={1960} height={800} fill="url(#mi-h)" />
          <path d="M -20 -20 H 1940 V 296 Q 1500 280 1100 300 T 400 300 T -20 296 z" fill="url(#mi-s)" /><circle cx={230} cy={210} r={64} fill="#FFF3C4" /><circle cx={230} cy={210} r={130} fill="#FFF3C4" opacity={0.3} />
          <path d="M -20 300 L 160 250 H 300 L 420 296 L 1300 296 L 1420 236 H 1640 L 1760 290 L 1940 270 V 320 H -20 z" fill="#C9742E" opacity={0.75} />
          <path d="M -20 292 Q 500 278 960 294 T 1940 290 V 322 H -20 z" fill="#8A5A22" />
          {/* gold reef */}
          <path d="M 330 640 L 620 700 L 900 786 L 1250 870 L 1960 1010" fill="none" stroke="#5A2A08" strokeWidth={34} opacity={0.6} /><path d="M 330 640 L 620 700 L 900 786 L 1250 870 L 1960 1010" fill="none" stroke="#FFC53A" strokeWidth={14 + 9 * hit(f, gold, 12)} strokeDasharray="46 12 20 9" />
          {f > gold - 3 ? [[420, 660], [720, 728], [1010, 814], [1190, 856], [520, 680], [1420, 906]].map(([x, y], i) => <Spark key={i} x={x} y={y} r={62 * (hit(f, gold + i * 3, 10) + 0.4 * Math.max(0, Math.sin(f / 6 + i * 1.7)))} c="#FFF6C8" rot={f * 2} />) : null}
          <rect x={580} y={296} width={84} height={620} fill="#160A06" /><path d="M 600 296 V 912 M 644 296 V 912" stroke="#6B4A34" strokeWidth={5} />
          {[470, 610, 740].map((y, i) => <path key={y} d={`M 660 ${y} h ${[150, 210, 130][i]} v 44 h ${-[150, 210, 130][i]} z M 584 ${y + 26} h ${-[120, 90, 160][i]} v -44 h ${[120, 90, 160][i]} z`} fill="#241009" />)}
          <path d="M 580 806 H 1090 q 18 60 0 110 H 580 z" fill="#241009" /><ellipse cx={860} cy={866} rx={280} ry={70} fill="url(#mi-l)" />
          {[720, 850, 980].map((x) => <circle key={x} cx={x} cy={822} r={8} fill="#FFF6D2" />)}
          <Person x={800} y={912} h={74} outfit={CREW} pose="walk" t={f} /><Person x={920} y={912} h={74} outfit={CREW} pose="point" t={f} />
          <path d={`M 622 74 V ${cy - 50}`} stroke="#F4E3C0" strokeWidth={4} />
          <g transform={`translate(622 ${cy})`}><circle r={100} fill="url(#mi-l)" /><rect x={-36} y={-50} width={72} height={116} rx={6} fill="#FFC53A" stroke="#3A1E08" strokeWidth={6} /><rect x={-26} y={-34} width={52} height={92} fill="#4A2A10" /><Person x={-2} y={58} h={84} t={f} /></g>
          <Headframe x={622} y={300} h={225} f={f} run={f < four ? 1 : 0} />
          <g stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round"><path d={`M 480 304 V ${cy + 66}`} />{[0, 1, 2, 3, 4].map((i) => 304 + i * 150 < cy + 68 ? <path key={i} d={`M ${i % 4 ? 462 : 446} ${304 + i * 150} H 480`} /> : null)}</g>
          {f > sa - 8 ? <g transform={`translate(${(1 - springAt(f, sa - 8, 14, 130)) * 900} 0)`}><path d={`M ${AFRICA.map(([a, b]) => `${AX(a)} ${AY(b)}`).join("L")} z`} fill="#2A1208" transform="translate(10 14)" opacity={0.5} /><path d={`M ${AFRICA.map(([a, b]) => `${AX(a)} ${AY(b)}`).join("L")} z`} fill="#FFE9C2" stroke="#3A1408" strokeWidth={8} strokeLinejoin="round" /><path d={`M ${ZAF.map(([a, b]) => `${AX(a)} ${AY(b)}`).join("L")} z`} fill="#D9482F" /><circle cx={AX(27.4)} cy={AY(-26.4)} r={14 + 46 * (((f - sa + 60) % 24) / 24)} fill="none" stroke="#D9482F" strokeWidth={5} opacity={1 - ((f - sa + 60) % 24) / 24} /><circle cx={AX(27.4)} cy={AY(-26.4)} r={12} fill="#FFFFFF" stroke="#3A1408" strokeWidth={5} /></g> : null}
        </Svg>
        <Label x={300} y={mix(330, 838, fall) - 10} text={`${(4 * ramp(f, -4, four - 2)).toFixed(f >= four - 2 ? 0 : 1)} km`} size={104} at={-20} out={rock - 2} bg="#2A0E06" ink="#FFE3B0" />
        <Label x={1130} y={150} text="MPONENG" size={104} at={mp - 3} out={rock - 2} bg="#2A1208" ink="#FFC53A" border="#FFC53A" track="0.08em" />
        <Label x={1360} y={812} text="SOUTH AFRICA" size={58} at={sa - 2} out={rock - 2} bg="#D9482F" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
  if (!last) return (
    <AbsoluteFill style={{ background: "#4A160A", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "900px 560px", scale: `${1.05 + 0.0006 * (f - rock) + 0.25 * (1 - ramp(f, rock + 7, rock + 19, out3))}` }}>
        <Svg>
          <defs><clipPath id="mi-c"><path d={(() => { const p: string[] = []; for (let i = 0; i <= 50; i++) { const a = (i / 50) * Math.PI * 2, q = rad * (1 + 0.06 * Math.sin(a * 7 + f / 6) + 0.04 * Math.sin(a * 13 - f / 5)); p.push(`${400 + Math.cos(a) * q} ${640 + Math.sin(a) * q * 0.8}`); } return `M ${p.join("L")} z`; })()} /></clipPath></defs>
          <Gallery f={f} />
          <rect x={-40} y={-40} width={2000} height={1160} fill="#FF7A1E" opacity={0.1 + 0.1 * Math.sin(f / 5) + 0.25 * hit(f, six + 8, 16)} />
          {new Array(20).fill(0).map((_, i) => { const u = (random("hh" + i) + f * 0.011) % 1; return <path key={i} d={`M ${random("hx" + i) * 1900} ${1000 - u * 900} q 26 -36 0 -72 t 0 -72`} fill="none" stroke="#FFD98A" strokeWidth={6} strokeLinecap="round" opacity={0.4 * Math.sin(u * Math.PI) * (1 - cold)} />; })}
          {cold > 0 ? <g clipPath="url(#mi-c)"><Gallery f={f} cool /></g> : null}
          <Person x={1060} y={900} h={400} outfit={CREW} pose={f > c("survive") ? "point" : "lookdown"} flip t={f} /><Person x={760} y={930} h={450} pose={f > ice ? "lookup" : "stand"} t={f} />
          {cold < 0.6 ? [0, 1, 2, 3, 4].map((i) => { const u = ((f + i * 9) % 34) / 34; return <path key={i} transform={`translate(${[815, 700, 1010, 1100, 835][i]} ${[590, 610, 620, 640, 640][i] + u * u * 130}) scale(${1.1 - u * 0.4})`} d="M 0 -14 C 3 -8 9 -2 9 5 A 9 9 0 0 1 -9 5 C -9 -2 -3 -8 0 -14 z" fill="#BFEFFF" opacity={1 - u} />; }) : null}
          <g transform={`translate(${-700 * (1 - springAt(f, c("pump") - 8, 15, 120))} 0)`}><path d="M -40 210 H 330 Q 420 210 420 300 V 350" fill="none" stroke="#1C3646" strokeWidth={112} /><path d="M -40 210 H 330 Q 420 210 420 300 V 350" fill="none" stroke="#5FA5C4" strokeWidth={92} /><path d="M -40 188 H 330 Q 440 190 442 300 V 350" fill="none" stroke="#CDEFFA" strokeWidth={14} /><rect x={352} y={336} width={136} height={44} rx={8} fill="#2C5F78" /></g>
          {f > ice - 5 ? <g><path d={`M 372 380 Q 400 ${mix(400, 700, ramp(f, ice - 5, ice + 5))} 330 ${mix(390, 980, ramp(f, ice - 5, ice + 5))} H ${540} Q 460 700 468 380 z`} fill="#A9E4F7" opacity={0.85} />
            {new Array(46).fill(0).map((_, i) => { const u = (f - ice + 5 - i * 0.7) / 16; if (u < 0) return null; const k = u % 1, x = 420 + (random("ic" + i) - 0.5) * (70 + 200 * k), y = 380 + k * k * 560, s = 12 + 20 * random("iz" + i); return <g key={i} transform={`translate(${x} ${y}) rotate(${k * 200 + i * 40})`}><rect x={-s} y={-s} width={s * 2} height={s * 2} rx={5} fill="#E4F9FF" stroke="#6BB8D6" strokeWidth={3} /><path d={`M ${-s * 0.5} ${-s * 0.4} h ${s * 0.8}`} stroke="#FFFFFF" strokeWidth={5} /></g>; })}
            {new Array(30).fill(0).map((_, i) => { const t = ramp(f, ice + 6 + i * 1.5, ice + 14 + i * 1.5), s = 20 + 26 * random("pz" + i); return <rect key={i} x={430 + (random("px" + i) - 0.5) * (240 + i * 26) - s} y={950 - random("py" + i) * 50 - s * t} width={s * 2 * t} height={s * 1.6 * t} rx={6} fill={i % 2 ? "#DDF6FF" : "#A6DDF2"} stroke="#5AA7C6" strokeWidth={3} />; })}</g> : null}
        </Svg>
      </AbsoluteFill>
      <Svg><Thermo x={1420} y={800} h={470} w={60} t={mix(temp / 80, 0.42, cold)} color={cold > 0.5 ? "#2B8FD0" : "#E8412C"} /></Svg>
      <Label x={1120} y={180} text={`${Math.round(temp)} °C`} size={150} at={rock + 7} out={c("shift") - 6} bg="#FFF3CF" ink="#B5280C" />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: "#3A1408", overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `0 ${mix(-420, 0, down)}px` }}>
        <Rock width={1960} height={1600} palette={HOT} seed={21} band={140} contrast={0.85} style={{ left: -20, top: 0 }} />
        <Svg>
          <defs><linearGradient id="ml-h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2A0E06" stopOpacity={0.7} /><stop offset="0.55" stopColor="#2A0E06" stopOpacity={0.15} /><stop offset="1" stopColor="#FF6A1E" stopOpacity={0.55} /></linearGradient><linearGradient id="ml-c" x1="0" x2="1"><stop offset="0" stopColor="#FFF6C2" stopOpacity={0.85} /><stop offset="1" stopColor="#FFF6C2" stopOpacity={0} /></linearGradient></defs>
          <rect x={-20} y={0} width={1960} height={1100} fill="url(#ml-h)" />
          <path d={`${line(jag(560, -60, 560, 250, 6, 12, "k1"))} ${line(jag(380, 270, 340, 640, 7, 20, "k2"), "L")} L 1330 640 ${line(jag(1330, 640, 1270, 270, 7, 20, "k3"), "L")} ${line(jag(740, 250, 740, -60, 6, 12, "k4"), "L")} z`} fill="#1A0B07" stroke="#FF9A48" strokeWidth={7} strokeOpacity={0.55} />
          <path d="M 340 640 H 1330 L 1322 610 H 350 z" fill="#5A2A14" />
          <g transform={`rotate(${6 * Math.sin(f / 16)} 800 330)`}><path d="M 800 322 L 1330 220 V 560 z" fill="url(#ml-c)" /></g>
          <path d="M 480 640 v -300 h 340 v 300" fill="none" stroke="#6B4526" strokeWidth={0} />
          {[420, 1240].map((x) => <g key={x}><rect x={x} y={300} width={34} height={340} fill="#8A5A2E" /><rect x={x + 22} y={300} width={12} height={340} fill="#5A3818" /></g>)}<rect x={396} y={272} width={890} height={36} fill="#9A6A38" />
          <Person x={760} y={640} h={300} pose={f > th - 4 ? "lookdown" : "stand"} t={f} />
          <g transform="translate(610 640)"><rect x={-60} y={-74} width={120} height={60} rx={6} fill="#4F6470" /><path d="M -60 -74 l 24 -26 l 28 12 l 26 -18 l 42 32 z" fill="#FFC53A" /><circle cx={-32} cy={-10} r={14} fill="#1A1210" /><circle cx={32} cy={-10} r={14} fill="#1A1210" /></g>
          <path d={`M ${760 - 900 * ramp(f, th - 4, th + 12, out3)} 648 H ${760 + 1200 * ramp(f, th - 4, th + 12, out3)}`} stroke="#FFFFFF" strokeWidth={13} opacity={f > th - 4 ? 1 : 0} />
          {f > th ? new Array(9).fill(0).map((_, i) => <path key={i} d={`M ${130 + i * 170} ${880 + 8 * Math.sin(f / 8 + i)} l 26 26 l 26 -26`} fill="none" stroke="#FFE3B0" strokeWidth={8} strokeLinecap="round" opacity={0.5 * ramp(f, th + 10, th + 20)} />) : null}
        </Svg>
      </AbsoluteFill>
      <Label x={800} y={770} text="DEEPEST HUMANS EVER" size={92} at={th - 2} bg="#FFC53A" ink="#2A0E06" />
    </AbsoluteFill>
  );
};
