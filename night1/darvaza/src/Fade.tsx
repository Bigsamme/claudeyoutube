import React from "react";
import { Sequence } from "remotion";
import { AbsoluteFill, Arrow, Chip, Clip, clamp01, cueX, Doors, Flame, Gas, Glow, Hole, in2, LG, mix, out3, Pic, type Pit, poly, ramp, random, Rocks, Shot, Sky, springAt, T, TAU, useF, H, W } from "./all";
import { CaptionShade } from "../../../templates/remotion/Film";
import { len } from "./film";
const { c, e } = cueX("fade");
const P: Pit = { g: 760, x0: 270, x1: 810, d: 300 };
const Pump: React.FC<{ x: number; f: number; t: number }> = ({ x, f, t }) => { const y = P.g + (1 - t) * -760; return <g transform={`translate(${x} ${y})`} stroke="#1C2A3C" strokeWidth={7} strokeLinejoin="round"><rect x={-70} y={-22} width={140} height={26} fill="#8C98A6" /><rect x={-26} y={-190} width={52} height={170} fill="#2F7FB4" />{[-160, -110, -60].map((q) => <g key={q}><rect x={-50} y={q} width={100} height={26} rx={8} fill="#F2B53A" /></g>)}<g transform={`translate(0 -204) rotate(${f * 5})`}><circle r={38} fill="none" stroke="#D8342A" strokeWidth={13} /><path d="M -38 0 H 38 M 0 -38 V 38" stroke="#D8342A" strokeWidth={9} /></g><path d={x < 540 ? "M -26 -90 H -200" : "M 26 -90 H 200"} stroke="#1C2A3C" strokeWidth={40} /><path d={x < 540 ? "M -26 -90 H -200" : "M 26 -90 H 200"} stroke="#5FA8D6" strokeWidth={26} /></g>; };
const Wells: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const s = springAt(f, a, 15, 130), suck = ramp(f, c("pulling") - 6, c("gas away")), fire = mix(0.85, 0.4, suck);
  return <Pic><Sky id="wsk" c={["#6FA8DC", "#C4D4E8", "#FBD3AE"]} h={780} /><path d="M -60 740 Q 260 660 560 720 T 1180 700 V 820 H -60 Z" fill="#D9A874" /><Rocks g={P.g} id="wrk" step={110} />
    <Hole p={P} f={f} fire={fire} id="wh" back={["#6E4030", "#8A4427", "#B2582A"]} n={16} />
    <path d="M -60 1420 C 200 1330 330 1300 540 1320 C 760 1300 900 1330 1140 1420 V 1640 H -60 Z" fill="#2B2140" stroke="#1C0E18" strokeWidth={12} /><Gas f={f} n={60} s="rs" a={(i) => [random(`ra${i}`) * 1080, 1400 + random(`rb${i}`) * 190]} b={(i) => [random(`rc${i}`) * 1080, 1400 + random(`rd${i}`) * 190]} r={17} o={0.7} />
    <g opacity={1 - 0.85 * suck}><Gas f={f} n={34} s="ru" a={(i) => [400 + random(`re${i}`) * 280, 1400]} b={(i) => [340 + random(`rf${i}`) * 400, P.g + P.d + 10]} r={14} sp={40} /></g>
    {[128, 952].map((x, k) => <g key={x}><rect x={x - 17} y={P.g} width={34} height={700 * s} fill="#8C98A6" stroke="#1C2A3C" strokeWidth={7} /><g opacity={suck}><Gas f={f} n={22} s={`wp${k}`} a={(i) => [x + (random(`wa${i}`) - 0.5) * 8, 1450]} b={() => [x, P.g]} r={10} sp={24} o={1} /><Gas f={f} n={30} s={`wq${k}`} a={(i) => [540 + (k ? 1 : -1) * random(`wb${i}`) * 200, 1360 + random(`wc${i}`) * 170]} b={() => [x, 1445]} r={15} sp={34} o={0.95} /><Arrow a={[540 + (k ? 60 : -60), 1190]} b={[x + (k ? -50 : 50), 1190]} w={44} t={suck} c="#BFF0E4" edge="#12463F" /></g><Pump x={x} f={f} t={s} /></g>)}
  </Pic>;
};
const Atom: React.FC<{ x: number; y: number; r: number; c: [string, string, string] }> = ({ x, y, r, c: [a, b, d] }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={a} stroke={d} strokeWidth={r * 0.12} /><circle cx={-r * 0.26} cy={-r * 0.28} r={r * 0.55} fill={b} opacity={0.65} /><circle cx={-r * 0.36} cy={-r * 0.4} r={r * 0.17} fill="#fff" opacity={0.9} /></g>;
const CC: [string, string, string] = ["#3C4457", "#6B7690", "#161B28"], HH: [string, string, string] = ["#E9F1F7", "#FFFFFF", "#55708A"], OO: [string, string, string] = ["#E03A2C", "#FF7D66", "#7A1410"];
const CH4: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{[45, 135, 225, 315].map((a) => <Atom key={a} x={Math.cos((a / 360) * TAU) * 98} y={Math.sin((a / 360) * TAU) * 98} r={46} c={HH} />)}<Atom x={0} y={0} r={76} c={CC} /></g>;
const CO2: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Atom x={-118} y={0} r={66} c={OO} /><Atom x={118} y={0} r={66} c={OO} /><Atom x={0} y={0} r={76} c={CC} /></g>;
const Split: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const h = c("the flames were"), one = ramp(f, h - 4, h + 12), m = c("this gas"), M = c("methane");
  return <><Pic><defs><LG id="spa" c={["#5C2A5A", "#B24A3A", "#F39A42"]} /><LG id="spb" c={["#113A48", "#1F6470", "#58A79C"]} /></defs>
      <rect width={W} height={H} fill="url(#spa)" /><Glow id="spg" x={mix(270, 540, one)} y={1180} rx={620} o={0.7} />
      <g transform={`translate(${mix(-270, 0, one)} 0)`}>{[[-190, 420], [190, 460], [-100, 640], [110, 620], [0, 820]].map(([x, q], i) => <Flame key={i} x={540 + x * mix(0.72, 1.2, one)} y={1540 + (i % 2) * 14} h={q * mix(0.88, 1.12, one)} f={f} s={`sf${i}`} w={0.5} />)}</g>
      {one < 1 ? <g transform={`translate(${one * 640} 0)`}><rect x={540} y={-10} width={620} height={H + 20} fill="url(#spb)" /><Gas f={f} n={70} s="sr" a={(i) => [700 + random(`xa${i}`) * 220, 1560]} b={(i) => [590 + random(`xb${i}`) * 450, 130 + random(`xc${i}`) * 200]} r={30} sp={52} o={0.85} /><rect x={533} y={-10} width={14} height={H + 20} fill="#FFF3D6" /></g> : null}
      <path d={poly([[-20, 1545], [200, 1525], [430, 1552], [640, 1528], [860, 1550], [1100, 1530], [1100, 1960], [-20, 1960]])} fill="#3A1C22" />
      {one > 0.6 ? [0, 1, 2, 3, 4].map((i) => { const t0 = h + 6 + i * 24, u = (f - t0) / 58; if (u < 0 || u > 1) return null; const y = mix(1500, 360, u), x = 540 + ((i * 2) % 3 - 1) * 235 + Math.sin(u * 6 + i) * 24, kk = 1 - clamp01((y - 700) / 220); return <g key={i} opacity={clamp01((1 - u) * 6)}>{kk < 1 ? <g opacity={1 - kk}><CH4 x={x} y={y} s={0.95} r={f * 2 + i * 40} /></g> : null}{kk > 0 ? <g opacity={kk}><CO2 x={x} y={y} s={0.85} r={Math.sin(f / 9 + i) * 24} /></g> : null}</g>; }) : null}
    </Pic>
    <Chip x={270} y={230} text="BURNED" at={a} out={h - 5} size={76} bg="#7A1D06" /><Chip x={810} y={230} text="LEAKED" at={a + 5} out={h - 5} size={76} bg="#0C3A40" />
    <T x={540} y={760} size={420} at={c("strange") - 2} out={h - 5} color="#FFF3D6" edge="#2A0E1C">?</T>
    <Chip x={540} y={190} text="CARBON DIOXIDE" at={c("actually")} out={M + 14} size={84} bg="#7A1D06" /><Chip x={540} y={1430} text="METHANE" at={M - 8} size={110} bg="#0F5A54" />{f > 9999 ? m : null}</>;
};
const Blocks: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const n0 = c("traps"), n1 = e("twenty-eight") - 2, n = Math.round(28 * ramp(f, n0 - 2, n1, (t) => t)), co = c("than"), s = 128;
  const Block: React.FC<{ x: number; y: number; t: number; hot: boolean; i: number }> = ({ x, y, t, hot, i }) => <g transform={`translate(${x} ${y - (1 - t) * 500})`} opacity={clamp01(t * 3)}><path d={`M 0 0 h ${s - 10} v ${s - 10} h ${-(s - 10)} Z`} fill={hot ? "#E8501A" : "#8D97A8"} stroke={hot ? "#7A1D06" : "#3C4457"} strokeWidth={7} strokeLinejoin="round" /><path d={`M 9 ${s - 22} V 9 H ${s - 22}`} stroke={hot ? "#FFC46A" : "#DCE4EE"} strokeWidth={8} fill="none" />{[0, 1, 2].map((k) => <path key={k} d={`M ${32 + k * 27} 88 q ${-13} -16 0 -30 t 0 -30`} stroke={hot ? "#FFE28A" : "#F4F7FA"} strokeWidth={8} fill="none" strokeLinecap="round" transform={`translate(0 ${Math.sin(f / 5 + k + i) * 4})`} />)}</g>;
  const zoom = 1 + 0.03 * ramp(f, a, a + 170);
  return <><Pic><defs><LG id="hb" c={["#FCE8C4", "#F7C98A", "#EFA765"]} /></defs><rect width={W} height={H} fill="url(#hb)" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${i * 140 - 20} ${1520} q 50 -120 0 -260 t 0 -260 t 0 -260 t 0 -260 t 0 -260`} stroke="#FFF3D6" strokeOpacity={0.55} strokeWidth={26} fill="none" transform={`translate(${Math.sin(f / 14 + i) * 16} ${-((f * 3) % 520)})`} />)}
      <rect x={-20} y={1330} width={1120} height={640} fill="#8A4A2E" /><rect x={-20} y={1330} width={1120} height={16} fill="#FFE2B4" opacity={0.6} />
      <g transform={`translate(540 1330) scale(${zoom}) translate(-540 -1330)`}>
        {Array.from({ length: 28 }, (_, i) => { const at = mix(n0 - 6, n1 - 3, i / 28), t = springAt(f, at, 16, 260); return t > 0 ? <Block key={i} i={i} hot x={66 + (i % 4) * s} y={1330 - s - Math.floor(i / 4) * s + 5} t={t} /> : null; })}
        {f > co - 8 ? <Block i={0} hot={false} x={796} y={1330 - s + 5} t={springAt(f, co - 6, 14, 170)} /> : null}
      </g>
      <CH4 x={320} y={mix(1210, 300, springAt(f, n0 - 6, 18, 90))} s={0.72} r={f} />{f > c("from burning") - 4 ? <>{[[-66, 330], [62, 300], [0, 470]].map(([x, q], i) => <Flame key={i} x={855 + x} y={1332} h={q * springAt(f, c("from burning") - 3, 12, 140)} f={f} s={`bb${i}`} w={0.5} />)}<Block i={0} hot={false} x={796} y={1330 - s + 5} t={1} /></> : null}{f > co - 6 ? <CO2 x={855} y={mix(-200, 1085, springAt(f, co - 4, 15, 120)) - 210 * springAt(f, c("from burning"), 14, 90)} s={0.62} r={Math.sin(f / 10) * 10} /> : null}
    </Pic>
    <T x={815} y={480} size={205} at={n0} color="#E8501A" edge="#FFF7E6">{`${Math.max(1, n)}×`}</T><T x={815} y={650} size={92} at={c("more heat")} color="#7A1D06" edge="#FFF7E6">HEAT</T>
    <Chip x={318} y={1410} text="METHANE" at={a + 2} size={70} bg="#0F5A54" /><Chip x={850} y={1410} text="CO₂" at={c("carbon")} size={70} bg="#3C4457" />
    <T x={540} y={1512} size={46} at={c("more heat") + 4} color="#FFF3D6" edge="#4A2014">same weight, over 100 years</T></>;
};
export const Fade: React.FC = () => {
  const w = c("new wells"), s = c("but here's"), b = c("and methane");
  return <AbsoluteFill><Shot a={0} b={w + 6}>{() => <><Clip name="dawn" rate={1.35} style={{ filter: "brightness(1.22) saturate(1.12)" }} /><CaptionShade strength={0.35} color="30,14,16" /></>}</Shot><Shot a={w - 3} b={s + 8} enter="up">{(q) => <><Wells f={q} a={w - 2} /><Chip x={540} y={190} text="NEW WELLS" at={w} size={92} bg="#1F5F8E" /></>}</Shot><Shot a={s - 3} b={b + 8} enter="left">{(q) => <Split f={q} a={s} />}</Shot><Shot a={b - 3} b={len("fade") + 30} enter="iris" oy={900}>{(q) => <Blocks f={q} a={b} />}</Shot></AbsoluteFill>;
};
const E1 = cueX("outro");
export const End: React.FC = () => {
  const f = useF(), L = len("outro"), o0 = E1.c("so the"), shut = E1.e("closing"), who = E1.c("who"), open = f < who - 3 ? mix(0.9, 0.05, ramp(f, o0, shut)) : mix(0.05, 1, ramp(f, who - 3, who + 13, out3)), gone = ramp(f, who + 3, who + 24, in2), late = f >= who - 6;
  return <AbsoluteFill><AbsoluteFill style={{ transform: late ? undefined : "scale(1.15)" }}>{late ? <Sequence from={who - 6}><Clip name="loop" /></Sequence> : <Clip name="dawn" offset={70} rate={0.4} />}</AbsoluteFill>
    {gone < 0.99 ? <Doors open={open} gone={gone} lit={0.85} /> : null}
    <T x={540} y={740} size={200} at={E1.c("nobody")} out={who - 5} color="#FFD84E" edge="#3A0D10">1971?</T>
    <T x={540} y={330} size={250} at={who} out={L - 12} color="#FFFFFF" edge="#3A0D10">WHO?</T></AbsoluteFill>;
};
