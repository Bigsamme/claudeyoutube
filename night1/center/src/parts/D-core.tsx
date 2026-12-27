import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd, len } from "../film";
import { AuroraSky, Chip, Clip, comma, Full, hexMix, IronSea, LAND, landPath, n1, pathOf, Shaft, Shot, Stars, wob, type V2 } from "./D-kit";

// ---------- metal ----------
const m = (p: string) => cue("metal", p), me = (p: string) => cueEnd("metal", p);
const M = { stop: m("the rock stops"), and: m("and below it"), iron: m("mostly iron"), liquid: m("liquid metal"), deep: m("it's more than"), hot: m("and thousands of"), end: len("metal") };

const Nail: React.FC = () => {
  const f = useCurrentFrame(), a = M.liquid - 12, y = mix(-520, 330, ramp(f, a, a + 20, Easing.in(Easing.quad))) + 520 * ramp(f, a + 20, M.deep + 6, Easing.linear), surf = 700, heat = ramp(f, a + 16, a + 50), hitF = a + 14;
  const soft = ramp(f, a + 30, M.deep);
  return <g>
    <clipPath id="nlC"><path d={`M900 -600H1500V${surf - 6}Q1200 ${surf + 26} 900 ${surf - 6}Z`} /></clipPath>
    <defs><linearGradient id="nlG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="480"><stop offset="0" stopColor={hexMix("#A9B4C2", "#FF7A2E", heat)} /><stop offset="0.5" stopColor={hexMix("#8C98A8", "#FFB03A", heat)} /><stop offset="1" stopColor={hexMix("#8C98A8", "#FFF3B8", heat)} /></linearGradient></defs>
    {f > hitF ? [0, 1, 2, 3].map((i) => { const t = clamp01(((f - hitF - i * 11) % 60) / 60); return f - hitF - i * 11 < 0 ? null : <ellipse key={i} cx={1200} cy={surf + 8} rx={90 + 420 * t} ry={16 + 62 * t} fill="none" stroke="#FFF3C4" strokeWidth={9 * (1 - t)} opacity={0.9 * (1 - t)} />; }) : null}
    <g clipPath="url(#nlC)"><g transform={`translate(1200 ${y}) rotate(${4 * Math.sin(f / 9) + 8 * soft})`}>
      <path d={`M-78 0Q0 -26 78 0V30Q0 50 -78 30Z`} fill="url(#nlG)" stroke="#3B1810" strokeWidth={5} />
      <path d={`M-30 34Q${-34 - 14 * soft} 260 ${-32 - 22 * soft} 420L0 510L${32 + 22 * soft} 420Q${34 + 14 * soft} 260 30 34Z`} fill="url(#nlG)" stroke="#3B1810" strokeWidth={5} />
      <path d="M-14 46V400" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={9} strokeLinecap="round" />
      {[70, 96, 122].map((q) => <path key={q} d={`M-29 ${q}H29`} stroke="#3B1810" strokeOpacity={0.4} strokeWidth={5} />)}
    </g></g>
    {f > hitF ? <><ellipse cx={1200} cy={surf + 6} rx={90 + 50 * soft} ry={20 + 9 * soft} fill="#FFF6CE" />{Array.from({ length: 26 }, (_, i) => { const t = ((f - hitF + i * 5) % 40) / 40, vx = (random(`nx${i}`) - 0.5) * 420; return <circle key={i} cx={n1(1200 + vx * t)} cy={n1(surf - 260 * random(`ny${i}`) * t * (2 - 2 * t) * 1.6)} r={n1(8 * (1 - t))} fill={i % 2 ? "#FFE99A" : "#FFA63A"} />; })}</> : null}
  </g>;
};

const DeepSection: React.FC = () => {
  const f = useCurrentFrame(), top = 190, bot = 880, px = (bot - top) / 2260, d = ramp(f, m("two thousand") - 8, me("two thousand kilometers"), Easing.inOut(Easing.quad)), hot = ramp(f, M.hot, me("thousands of degrees"), Easing.inOut(Easing.quad));
  const inX = m("deep") - 4, y = top + (bot - top) * d;
  const swirl = (cx: number, cy: number, r: number, s: number, k: number) => pathOf(Array.from({ length: 46 }, (_, i) => { const u = i / 45, a = u * TAU * 1.9 * k + f * 0.045 * k + s; return [cx + Math.cos(a) * r * (0.15 + 0.85 * u), cy + Math.sin(a) * r * 0.62 * (0.15 + 0.85 * u)] as V2; }));
  return <AbsoluteFill style={{ background: "#F08A2A" }}><Full>
    <defs><linearGradient id="dsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E2701F" /><stop offset="0.5" stopColor="#FFB238" /><stop offset="1" stopColor="#FFEBA6" /></linearGradient><linearGradient id="dsR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A0A12" /><stop offset="1" stopColor="#6A1D1E" /></linearGradient><linearGradient id="dsT" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#C4161C" /><stop offset="0.6" stopColor="#FF7A1E" /><stop offset="1" stopColor="#FFF1A8" /></linearGradient></defs>
    <rect y={top} width={1920} height={900} fill="url(#dsG)" /><rect y={top} width={1920} height={900} fill="#FFFBE6" opacity={0.28 * hot} />
    {[[760, 390, 170, 0, 1], [1130, 560, 210, 2, -1], [720, 730, 180, 4, -1], [1440, 330, 150, 1, 1], [1480, 760, 170, 3, 1], [180, 620, 170, 5, 1], [1800, 560, 190, 2.4, -1]].map(([x, y0, r, s, k], i) => <g key={i} fill="none" strokeLinecap="round"><path d={swirl(x, y0, r, s, k)} stroke="#B8430F" strokeWidth={20} opacity={0.35} /><path d={swirl(x, y0 - 7, r, s, k)} stroke="#FFF6CE" strokeWidth={8} opacity={0.75} /></g>)}
    <path d={pathOf([[-10, -10], ...Array.from({ length: 50 }, (_, i) => [-10 + i * 40, top + 9 * wob(i * 0.8, 3)] as V2), [1950, -10]], true)} fill="url(#dsR)" stroke="#FFD27A" strokeWidth={5} />
    <path d="M-20 1100V1010Q960 860 1940 1010V1100Z" fill="#FFFDF0" /><path d="M-20 1010Q960 860 1940 1010" fill="none" stroke="#FFFFFF" strokeWidth={12} />
    <g stroke="#3B0D10" strokeWidth={8} strokeLinecap="round"><path d={`M330 ${top}V${y}`} />{Array.from({ length: 12 }, (_, i) => { const q = top + i * 200 * px; return q > y ? null : <path key={i} d={`M330 ${q}h${i % 5 === 0 ? 54 : 30}`} />; })}<path d={`M296 ${y}H364`} /></g>
    {f > inX ? <g opacity={ramp(f, inX, inX + 5)}>
      <path d={`M1086 ${top}l14 ${11 * px + 3}l14 ${-11 * px - 3}z`} fill="#1E8FD8" stroke="#FFFFFF" strokeWidth={1.5} />
      <circle cx={1100} cy={top + 2} r={mix(70, 24, springAt(f, inX, 13, 150))} fill="none" stroke="#FFFFFF" strokeWidth={6} /><path d={`M1112 ${top + 24}L1150 ${top + 74}`} stroke="#FFFFFF" strokeWidth={6} />
    </g> : null}
    {f > M.hot - 6 ? <g transform={`translate(1330 ${mix(980, 520, springAt(f, M.hot - 6, 16, 130))})`}><rect x={-46} y={-40} width={92} height={330} rx={46} fill="#FFFFFF" stroke="#3B0D10" strokeWidth={9} /><circle cy={320} r={74} fill="#FFFFFF" stroke="#3B0D10" strokeWidth={9} /><rect x={-31} y={200} width={62} height={100} fill="#FFFFFF" /><circle cy={320} r={54} fill="#C4161C" /><rect x={-22} y={290 - 300 * hot} width={44} height={20 + 300 * hot} rx={22} fill="url(#dsT)" /></g> : null}
  </Full>
    <Chip x={400} y={Math.max(320, Math.min(y - 50, 520))} align="left" at={m("two thousand") - 4} size={104} bg="#3B0D10" color="#FFEBA6">{`${comma(Math.round((2260 * d) / 10) * 10)} km`}</Chip>
    <Chip x={1150} y={300} align="left" at={inX + 5} size={42} bg="#0E3E66">MARIANA TRENCH</Chip>
    <Chip x={1240} y={690} align="right" at={m("thousands of degrees") + 6} size={64} bg="#FFFFFF" color="#A8121A">THOUSANDS OF °C</Chip>
  </AbsoluteFill>;
};

export const Metal: React.FC = () => {
  const f = useCurrentFrame(), d = ramp(f, 4, me("ninety kilometers") - 3, Easing.out(Easing.quad)), P0 = M.stop, sea = f - P0;
  return <AbsoluteFill style={{ background: "#3A0A1A" }}>
    <Shot a={0} b={P0 + 12}><Clip name="dive" frames={330} rate={1.6} alt={(p) => <Shaft p={p} speed={1.5} />} />
      <Full>{Array.from({ length: 40 }, (_, i) => { const t = ((f * (3 + 2 * random(`mv${i}`)) + i * 31) % 100) / 100, a = random(`ma${i}`) * TAU, r = 90 + 1100 * t * t; return <line key={i} x1={n1(960 + Math.cos(a) * r)} y1={n1(540 + Math.sin(a) * r)} x2={n1(960 + Math.cos(a) * r * (1 + 0.4 * t))} y2={n1(540 + Math.sin(a) * r * (1 + 0.4 * t))} stroke="#FFD3A0" strokeWidth={1 + 6 * t} strokeLinecap="round" opacity={0.7 * t} />; })}
        <Person x={1270 + 20 * Math.sin(f / 15)} y={760 + 12 * Math.sin(f / 11)} h={300} pose="fall" t={f * 1.4} rot={-10 + 10 * Math.sin(f / 19)} /></Full>
      <Chip x={150} y={330} align="left" at={6} out={P0 - 2} size={150} bg="#FFEBDD" color="#8E1029">{`${comma(d >= 1 ? 2890 : 2780 + 110 * d)} km`}</Chip>
    </Shot>
    <Shot a={P0} b={M.deep + 14} enter="iris" x={960} y={540}>
      <Clip name="coresea" frames={420} start={P0} alt={(p) => <IronSea p={p} />} />
      <Full>{f < M.liquid + 10 ? <Person x={mix(1000, 640, ramp(sea, 0, 100))} y={mix(500, 690, ramp(sea, 30, 100, Easing.inOut(Easing.quad))) + 12 * Math.sin(f / 12)} h={mix(330, 200, ramp(sea, 0, 50))} pose="fall" t={f} rot={12 * Math.sin(f / 21)} /> : null}
        {f >= M.liquid - 12 ? <Nail /> : null}</Full>
      <Chip x={150} y={300} align="left" at={m("ocean of")} out={M.deep - 2} size={120} bg="#3B0D10" color="#FFD36B" border="#FFB238">LIQUID IRON</Chip>
    </Shot>
    <Shot a={M.deep - 4} b={M.end} enter="up"><DeepSection /></Shot>
  </AbsoluteFill>;
};

// ---------- shadow ----------
const h = (p: string) => cue("shadow", p);
const NAVY = "#1C2B4A", CORAL = "#E2553D", PAPER = "#F1EBDD";
const Paper: React.FC = () => <><rect width={1920} height={1080} fill={PAPER} />{Array.from({ length: 33 }, (_, i) => <path key={i} d={`M${i * 60} 0V1080`} stroke="#9FB2C4" strokeWidth={i % 4 ? 1 : 2} opacity={0.28} />)}{Array.from({ length: 19 }, (_, i) => <path key={i} d={`M0 ${i * 60}H1920`} stroke="#9FB2C4" strokeWidth={i % 4 ? 1 : 2} opacity={0.28} />)}</>;

const TwoWaves: React.FC = () => {
  const f = useCurrentFrame(), X = 1130, stop = h("can't travel") + 3, one = h("one kind"), v = (X - 150) / (stop - 6);
  const pF = 150 + v * 1.25 * Math.max(0, f + 24), sF = Math.min(X, 150 + v * Math.max(0, f + 8)), die = ramp(f, stop, stop + 22), foc = ramp(f, one, one + 8);
  const slab = (y: number, id: string) => <g><rect x={110} y={y} width={1700} height={300} rx={34} fill="#0E1A30" opacity={0.16} transform="translate(0 14)" /><clipPath id={id}><rect x={110} y={y} width={1700} height={300} rx={34} /></clipPath><g clipPath={`url(#${id})`}><rect x={110} y={y} width={1020} height={300} fill="#CDB594" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${n1(120 + random(`${id}a${i}`) * 960)} ${n1(y + random(`${id}b${i}`) * 300)}l${n1(20 + 30 * random(`${id}c${i}`))} -12l16 16`} fill="none" stroke="#9A7D58" strokeWidth={5} strokeLinecap="round" opacity={0.5} />)}<rect x={X} y={y} width={700} height={300} fill="#F6B93E" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={pathOf(Array.from({ length: 24 }, (_, k) => [X + k * 31, y + 40 + i * 58 + 10 * Math.sin(k * 0.7 + f / 9 + i)] as V2))} fill="none" stroke="#FFE59A" strokeWidth={7} opacity={0.8} />)}</g><path d={`M${X} ${y}V${y + 300}`} stroke={NAVY} strokeWidth={7} strokeDasharray="16 12" /></g>;
  return <AbsoluteFill><Full><Paper />
    <g opacity={1 - 0.45 * foc * (1 - ramp(f, stop + 24, stop + 34))}>{slab(120, "swA")}
      {Array.from({ length: 66 }, (_, i) => { const x0 = 145 + i * 25.2, d = pF - x0, amp = d > 0 ? 19 * Math.sin(d / 23) * Math.min(1, d / 50) : 0; return <rect key={i} x={n1(x0 + amp - 5)} y={175} width={10} height={190} rx={5} fill={NAVY} opacity={d > 0 ? 0.95 : 0.35} />; })}</g>
    {slab(500, "swB")}
    <path d="M130 650H1790" stroke={NAVY} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" opacity={0.45} />
    <path d={pathOf(Array.from({ length: 200 }, (_, i) => { const x = 130 + i * 8.4, d = sF - x, past = x > X ? Math.exp(-(x - X) / 26) : 1; return [x, 650 + (d > -20 || x > X ? 96 * Math.sin((x - v * f) / 34) * clamp01((d + (x > X ? 60 : 0)) / 60) * past * (1 - die * (0.25 + 0.75 * clamp01((x - 500) / 630))) : 0)] as V2; }).filter(([x]) => x <= Math.min(sF + 10, X)))} fill="none" stroke={CORAL} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
    {f >= stop ? <g transform={`translate(${X} 650) scale(${springAt(f, stop, 11, 190)})`}><circle r={80} fill="#FFFFFF" stroke={CORAL} strokeWidth={12} /><path d="M-34 -34L34 34M34 -34L-34 34" stroke={CORAL} strokeWidth={20} strokeLinecap="round" /></g> : null}
  </Full>
    <Chip x={150} y={440} align="left" at={-20} size={46} bg={NAVY}>SQUEEZES</Chip><Chip x={150} y={830} align="left" at={-14} size={46} bg={CORAL} color="#14100F">WIGGLES</Chip>
    <Chip x={1470} y={460} at={h("liquid") - 2} size={72} bg="#7A3E00" color="#FFF1C4">LIQUID</Chip>
  </AbsoluteFill>;
};
const EC: V2 = [960, 495], ER = 405, ERC = ER * 0.546;
const pol = (deg: number, r = ER): V2 => [EC[0] + Math.sin((deg * Math.PI) / 180) * r, EC[1] - Math.cos((deg * Math.PI) / 180) * r];
const FarSide: React.FC = () => {
  const f = useCurrentFrame(), a = h("and on the"), g0 = a + 2, dur = h("that wave never") - a, sh = h("it leaves"), wedge = ramp(f, sh, h("shadow") + 2, Easing.inOut(Easing.cubic));
  const rays = [16, 30, 45, 60, 75, 89, 102].flatMap((t) => [t, -t]).map((t) => { const c = pol(t / 2, ER * (Math.cos((Math.abs(t) * Math.PI) / 360) - 0.0013 * Math.abs(t))); const e0 = pol(t); return { t, d: `M${pol(0)}Q${c} ${e0}` }; });
  const dead = [0, 9, 18, -9, -18].map((t) => { const e0: V2 = [EC[0] + Math.sin((t * 2.4 * Math.PI) / 180) * ERC, EC[1] - Math.cos((t * 2.4 * Math.PI) / 180) * ERC]; return { t, e0 }; });
  const prog = (t: number) => clamp01((f - g0) / (dur * (0.35 + 0.65 * (Math.abs(t) / 102))));
  const tr = (x0: number, y0: number, w: number, live: number) => pathOf(Array.from({ length: 80 }, (_, i) => { const u = i / 79, q = (f - live) - (1 - u) * 60; return [x0 + u * w, y0 + 2.5 * Math.sin(i * 2.1 + f / 3) + (q > 0 ? 62 * Math.exp(-q / 26) * Math.sin(q * 0.9) : 0)] as V2; }));
  const wd = pathOf([pol(104, ER - 4), ...Array.from({ length: 40 }, (_, i) => pol(104 + (152 * i) / 39, ER - 4)), ...Array.from({ length: 24 }, (_, i) => pol(238 - (116 * i) / 23, ERC))], true);
  return <AbsoluteFill><Full><Paper />
    <defs><radialGradient id="fsM"><stop offset="0.5" stopColor="#E3C39B" /><stop offset="1" stopColor="#C49B6C" /></radialGradient><radialGradient id="fsC"><stop offset="0" stopColor="#FFE9A0" /><stop offset="1" stopColor="#F2A72C" /></radialGradient><clipPath id="fsW"><circle cx={EC[0]} cy={EC[1]} r={ERC + (ER - ERC) * wedge} /></clipPath></defs>
    <ellipse cx={EC[0]} cy={EC[1] + 16} rx={ER + 8} ry={ER + 8} fill={NAVY} opacity={0.16} /><circle cx={EC[0]} cy={EC[1]} r={ER} fill="url(#fsM)" stroke={NAVY} strokeWidth={9} />
    <g clipPath="url(#fsW)"><path d={wd} fill={NAVY} opacity={0.94} /></g>
    <circle cx={EC[0]} cy={EC[1]} r={ERC} fill="url(#fsC)" stroke={NAVY} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={pathOf(Array.from({ length: 30 }, (_, k) => { const an = k * 0.17 + f * 0.02 + i * 2.1; return [EC[0] + Math.cos(an) * (70 + i * 48), EC[1] + Math.sin(an) * (70 + i * 48)] as V2; }))} fill="none" stroke="#FFF7D6" strokeWidth={9} strokeLinecap="round" opacity={0.7} />)}
    {rays.map((r) => <g key={r.t}><path d={r.d} fill="none" stroke={CORAL} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(r.t)} strokeLinecap="round" opacity={prog(r.t) > 0 ? 1 : 0} />{prog(r.t) >= 1 ? <path d={r.d} fill="none" stroke="#FFFFFF" strokeWidth={5} pathLength={1} strokeDasharray="0.05 0.28" strokeDashoffset={-((f * 0.018) % 0.33)} strokeLinecap="round" opacity={0.85} /> : null}</g>)}
    {dead.map((r) => { const p = clamp01((f - g0) / (dur * 0.5)), q = pol(0); return <g key={r.t}><path d={`M${q}L${mix(q[0], r.e0[0], p)} ${mix(q[1], r.e0[1], p)}`} stroke={CORAL} strokeWidth={9} strokeLinecap="round" opacity={0.75} />{p >= 1 ? <path d={`M${r.e0[0] - 14} ${r.e0[1] - 14}l28 28m0 -28l-28 28`} stroke={NAVY} strokeWidth={8} strokeLinecap="round" /> : null}</g>; })}
    <path d={pathOf(Array.from({ length: 18 }, (_, i) => { const an = (i / 18) * TAU, r = i % 2 ? 24 : 54 + 7 * Math.sin(f / 2); const [x, y] = pol(0); return [x + Math.cos(an) * r, y + Math.sin(an) * r] as V2; }), true)} fill={CORAL} stroke="#FFFFFF" strokeWidth={6} />
    {Array.from({ length: 23 }, (_, i) => (i + 1) * 15).map((d) => { const s = d > 180 ? d - 360 : d, near = Math.abs(s) < 103, on = near && prog(s) >= 1, [x, y] = pol(d, ER + 6), arr = g0 + dur * (0.35 + (0.65 * Math.abs(s)) / 102); return <g key={d} transform={`translate(${n1(x)} ${n1(y)}) rotate(${d}) scale(${1 + 0.5 * (on ? hit(f, arr, 8) : 0)})`}><path d="M-19 0L0 -36L19 0Z" fill={on ? CORAL : "#A9AEB8"} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /></g>; })}
    {[[115, 200, CORAL, g0 + dur * 0.62], [1445, 560, "#6A7180", 99999]].map(([x, y, col, live], i) => <g key={i}><rect x={x as number} y={(y as number) + 10} width={360} height={250} rx={24} fill={NAVY} opacity={0.18} /><rect x={x as number} y={y as number} width={360} height={250} rx={24} fill="#FFFFFF" stroke={NAVY} strokeWidth={6} /><path d={tr((x as number) + 22, (y as number) + 160, 316, live as number)} fill="none" stroke={col as string} strokeWidth={7} strokeLinejoin="round" /></g>)}
    <path d={`M475 325L${pol(-75)[0] - 30} ${pol(-75)[1]}`} stroke={NAVY} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" /><path d={`M1445 700L${pol(135, ER + 44)[0]} ${pol(135, ER + 44)[1]}`} stroke={NAVY} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" />
  </Full>
    <div style={{ position: "absolute", left: 140, top: 214, fontFamily: sans, fontWeight: 600, fontSize: 40, color: NAVY, opacity: ramp(f, a + 8, a + 13) }}>NEAR SIDE</div><div style={{ position: "absolute", left: 1470, top: 574, fontFamily: sans, fontWeight: 600, fontSize: 40, color: NAVY, opacity: ramp(f, a + 8, a + 13) }}>FAR SIDE</div>
    {f >= h("shadow") - 6 ? <div style={{ position: "absolute", left: 660, width: 600, top: 752, textAlign: "center", fontFamily: serif, fontSize: 112, lineHeight: 1.1, color: "#FFFFFF", transform: `scale(${springAt(f, h("shadow") - 6, 13, 170)})` }}>SHADOW</div> : null}
  </AbsoluteFill>;
};
export const Shadow: React.FC = () => { const a = h("and on the"); return <AbsoluteFill style={{ background: PAPER }}><Shot a={0} b={a + 12}><TwoWaves /></Shot><Shot a={a - 4} b={len("shadow")} enter="iris" x={1130} y={650}><FarSide /></Shot></AbsoluteFill>; };

// ---------- field ----------
const d = (p: string, k = 0) => cue("field", p, k), de = (p: string, k = 0) => cueEnd("field", p, k);
const F = { churn: d("as the liquid"), elec: d("it makes electricity"), mag: d("magnetic field"), reach: d("that field reaches"), shield: d("shield us"), parts: d("particles"), slip: d("when some"), poles: d("the poles"), lights: d("northern lights"), so: d("so every aurora"), conn: d("connected"), churn2: d("churning metal"), end: len("field") };
const TILT = 11;
/** Dipole line with shell L (Earth radii) on side sx, in px round 0,0. squash>0 pushes it in on the left (sunward), stretch pulls the right side into a tail. */
const line = (L0: number, sx: number, R: number, squash = 0, stretch = 0) => { const t0 = Math.asin(Math.sqrt(1 / L0)); return Array.from({ length: 49 }, (_, i) => { const t = mix(t0, Math.PI - t0, i / 48), r = L0 * Math.sin(t) ** 2, x = sx * r * Math.sin(t), y = -r * Math.cos(t); const far = Math.max(0, Math.abs(x) - 1); return [R * (sx < 0 ? x + squash * far * 0.42 : x + stretch * far * far * 0.17), R * y * (sx > 0 ? 1 - stretch * 0.05 * Math.min(4, far) : 1)] as V2; }); };
const Earth: React.FC<{ r: number; f: number; lit: number; id: string }> = ({ r, f, lit, id }) => <g>
  <defs><radialGradient id={`${id}o`} cx="0.35" cy="0.35"><stop offset="0" stopColor={hexMix("#17407A", "#49B4F0", lit)} /><stop offset="1" stopColor={hexMix("#081638", "#0F4C97", lit)} /></radialGradient><radialGradient id={`${id}a`}><stop offset="0.8" stopColor="#6FD0FF" stopOpacity={0.25 + 0.5 * lit} /><stop offset="1" stopColor="#6FD0FF" stopOpacity="0" /></radialGradient></defs>
  <circle r={r * 1.2} fill={`url(#${id}a)`} /><circle r={r} fill={`url(#${id}o)`} />
  {Object.values(LAND).map((q, i) => { const p = landPath(q, 0, 0, r, 20 - f * 0.12, 12); return p ? <path key={i} d={p} fill={hexMix("#1C4A3C", "#58B75E", lit)} stroke={hexMix("#2C6A58", "#BFEFA0", lit)} strokeWidth={r / 130} strokeLinejoin="round" /> : null; })}
  <circle r={r} fill="none" stroke="#C7F0FF" strokeWidth={r / 70} opacity={0.4 + 0.5 * lit} />
</g>;
const NIGHT = "radial-gradient(circle at 50% 48%, #1E3A78 0%, #14245A 45%, #0B1238 100%)";

const Heart: React.FC = () => {
  const f = useCurrentFrame(), beats = [2, 16, 34, 52, 70], kick = Math.max(...beats.map((q) => hit(f, q, 7))), lit = ramp(f, d("alive") - 14, d("alive") + 4), r = 335 * (1 + 0.035 * kick);
  const ecg = pathOf(Array.from({ length: 241 }, (_, i) => { const x = i * 8, g = f - (1920 - x) / 22; let y = 0; [-70, -52, -34, -16, ...beats].forEach((q) => { const t = g - q; if (t > -3 && t < 8) y += t < 0 ? 12 * (t + 3) * 0.4 : t < 1.5 ? -190 * (t / 1.5) : t < 3.5 ? mix(-190, 100, (t - 1.5) / 2) : t < 5 ? mix(100, 0, (t - 3.5) / 1.5) : 0; }); return [x, 490 + y] as V2; }));
  return <AbsoluteFill style={{ background: NIGHT }}><Full><Stars />
    <defs><radialGradient id="hrC"><stop offset="0" stopColor="#FFF7D0" /><stop offset="0.35" stopColor="#FFC04A" stopOpacity="0.95" /><stop offset="1" stopColor="#FF6A2A" stopOpacity="0" /></radialGradient></defs>
    <path d={ecg} fill="none" stroke="#FF8A5A" strokeWidth={9} strokeLinejoin="round" opacity={0.9} />
    {beats.map((q) => { const t = (f - q) / 30; return t > 0 && t < 1 ? <circle key={q} cx={960} cy={490} r={190 + 760 * t} fill="none" stroke="#FFC46A" strokeWidth={26 * (1 - t)} opacity={0.75 * (1 - t)} /> : null; })}
    <g transform="translate(960 490)"><Earth r={r} f={f} lit={lit} id="hrE" /><circle r={185 * (1 + 0.3 * kick)} fill="url(#hrC)" opacity={0.72 + 0.28 * kick} /></g>
  </Full></AbsoluteFill>;
};

const Dynamo: React.FC = () => {
  const f = useCurrentFrame(), z = mix(2.35, 1, ramp(f, F.elec + 26, F.mag - 2, Easing.inOut(Easing.cubic))) + 0.25 * (1 - ramp(f, F.churn, F.churn + 14)), R = 300, rc = R * 0.546, ri = R * 0.192;
  const el = ramp(f, F.elec, F.elec + 10), g = ramp(f, d("that makes earth's") , de("magnetic field") - 2, Easing.out(Easing.cubic));
  const cols = [-0.74, -0.4, 0.4, 0.74, 0];
  return <AbsoluteFill style={{ background: NIGHT }}><Full><Stars />
    <defs><radialGradient id="dyM"><stop offset="0.5" stopColor="#D8532A" /><stop offset="1" stopColor="#7C2526" /></radialGradient><radialGradient id="dyC"><stop offset="0" stopColor="#FFE48A" /><stop offset="1" stopColor="#E8861F" /></radialGradient><radialGradient id="dyI" cx="0.4" cy="0.35"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE9B0" /></radialGradient><clipPath id="dyK"><circle r={rc - 2} /></clipPath></defs>
    <g transform={`translate(960 490) scale(${z}) rotate(${TILT})`}>
      {[1.55, 2.1, 3, 4.6].flatMap((L0) => [-1, 1].map((s) => { const p = line(L0, s, R); return <g key={`${L0}${s}`} fill="none"><path d={pathOf(p)} stroke="#6FE9FF" strokeWidth={15} opacity={g > 0 ? 0.18 : 0} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} /><path d={pathOf(p)} stroke="#9CF3FF" strokeWidth={6} opacity={g > 0 ? 1 : 0} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} />{g >= 1 ? <path d={pathOf(p)} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="0.02 0.18" strokeDashoffset={-(f * 0.006) % 0.2} /> : null}</g>; }))}
      <circle r={R * 1.05} fill="#6FD0FF" opacity={0.3} /><circle r={R} fill="url(#dyM)" stroke="#3E8AD0" strokeWidth={9} />
      {Array.from({ length: 40 }, (_, i) => { const a = random(`dq${i}`) * TAU, r = mix(rc + 14, R - 18, random(`dw${i}`)); return <path key={i} d={`M${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}q14 -8 30 0`} fill="none" stroke={i % 2 ? "#FFB079" : "#571319"} strokeWidth={5} strokeLinecap="round" opacity={0.35} />; })}
      <circle r={rc} fill="url(#dyC)" stroke="#FFF1B8" strokeWidth={4} />
      <g clipPath="url(#dyK)">{cols.map((q, k) => { const cx = q * rc * 0.98, hh = Math.sqrt(1 - Math.min(0.92, q * q)) * rc * 0.93; if (k === 4) return null; return <g key={k}>
        <rect x={cx - 22} y={-hh} width={44} height={2 * hh} rx={20} fill="#B5410F" opacity={0.5} />
        {Array.from({ length: 11 }, (_, i) => { const y = -hh + ((i + ((f * 0.045) % 1)) / 11) * 2 * hh, dir = k % 2 ? 1 : -1, sw = 7 * Math.sin(f / 9 + i); return <path key={i} d={`M${n1(cx - 25 * dir)} ${n1(y - 6)}Q${n1(cx + sw)} ${n1(y + 15)} ${n1(cx + 25 * dir)} ${n1(y + 3)}`} fill="none" stroke={i % 2 ? "#FFF3B8" : "#FF7A24"} strokeWidth={6.5} strokeLinecap="round" />; })}</g>; })}
        {Array.from({ length: 30 }, (_, i) => { const a = random(`dz${i}`) * TAU + f * 0.03, r = mix(ri + 12, rc - 8, random(`dy${i}`)); return <circle key={i} cx={n1(Math.cos(a) * r)} cy={n1(Math.sin(a) * r)} r={3.4} fill="#FFFBE0" opacity={0.8} />; })}</g>
      <circle r={ri} fill="url(#dyI)" stroke="#FFFFFF" strokeWidth={3} />
      {el > 0 ? Array.from({ length: 9 }, (_, i) => { const st = Math.floor((f + i * 2) / 4), a = random(`za${i}${st}`) * TAU, on = random(`zo${i}${st}`) < 0.7; if (!on) return null; let x = Math.cos(a) * (ri + 14), y = Math.sin(a) * (ri + 14); const p: V2[] = [[x, y]]; for (let k = 0; k < 6; k++) { x += Math.cos(a) * 17 + (random(`zx${i}${st}${k}`) - 0.5) * 26; y += Math.sin(a) * 17 + (random(`zy${i}${st}${k}`) - 0.5) * 26; p.push([x, y]); } return <g key={i} opacity={el} fill="none" strokeLinejoin="round"><path d={pathOf(p)} stroke="#2A6BFF" strokeWidth={12} opacity={0.55} /><path d={pathOf(p)} stroke="#FFFFFF" strokeWidth={4.5} /></g>; }) : null}
    </g>
  </Full>
    <Chip x={1500} y={250} at={d("electricity")} out={F.mag - 6} size={64} bg="#173BB0">ELECTRICITY</Chip>
  </AbsoluteFill>;
};

const Shield: React.FC = () => {
  const f = useCurrentFrame(), out = ramp(f, F.reach, d("space") - 4, Easing.inOut(Easing.cubic)), inn = ramp(f, F.slip - 4, F.poles - 6, Easing.inOut(Easing.cubic));
  const R = 300, cz = mix(mix(1, 0.25, out), 1.12, inn), ex = mix(mix(960, 1130, out), 960, inn), ey = 490, wind = ramp(f, F.reach + 26, F.shield), comp = wind * (1 - 0.3 * inn);
  const RR = R * cz, nose = ex - RR * 3.9, B = (x: number) => (x < nose ? 0 : RR * 2.05 * Math.sqrt((x - nose) / RR) * 0.98);
  const sun = -260 + 210 * out - 900 * inn, slip = clamp01((f - F.slip - 6) / 20), pole = ramp(f, F.poles - 6, F.poles + 10);
  const rnd = useMemo(() => Array.from({ length: 170 }, (_, i) => ({ y: (random(`wy${i}`) - 0.5) * 1150, t: random(`wt${i}`), s: 0.8 + 0.5 * random(`ws${i}`), r: 3.5 + 4 * random(`wr${i}`) })), []);
  return <AbsoluteFill style={{ background: NIGHT }}><Full><Stars />
    <defs><radialGradient id="shS"><stop offset="0.55" stopColor="#FFF6C8" /><stop offset="0.72" stopColor="#FFC23F" /><stop offset="0.76" stopColor="#FF8A2A" stopOpacity="0.55" /><stop offset="1" stopColor="#FF8A2A" stopOpacity="0" /></radialGradient><linearGradient id="shB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7FF0FF" stopOpacity="0.4" /><stop offset="0.5" stopColor="#3FA8FF" stopOpacity="0.14" /><stop offset="1" stopColor="#3FA8FF" stopOpacity="0" /></linearGradient></defs>
    <circle cx={sun} cy={490} r={440} fill="url(#shS)" />
    {wind > 0.02 && inn < 1 ? (() => { const pts = Array.from({ length: 50 }, (_, i) => { const x = nose + ((2100 - nose) * (i / 49) ** 1.7); return [x, B(x)] as V2; }); return <g opacity={wind * (1 - inn)}><path d={pathOf([...pts.map(([x, y]) => [x, ey - y] as V2).reverse(), ...pts.map(([x, y]) => [x, ey + y] as V2)])} fill="url(#shB)" stroke="#8FF3FF" strokeWidth={7 + 8 * hit(f, F.shield, 12)} strokeOpacity={0.85} /></g>; })() : null}
    {[1.55, 2.1, 3, 4.6, 7].flatMap((L0) => [-1, 1].map((s) => { const p = line(L0, s, RR, comp * (L0 > 2.5 ? 1 : 0.3), comp * (L0 > 2.5 ? 0.8 : 0.1)); return <path key={`${L0}${s}`} d={pathOf(p)} transform={`translate(${ex} ${ey}) rotate(${TILT * (1 - 0.6 * comp)})`} fill="none" stroke="#9CF3FF" strokeWidth={mix(4, 6, inn)} opacity={L0 > 5 ? out : 0.9} />; }))}
    <g transform={`translate(${ex} ${ey}) rotate(${TILT})`}><Earth r={RR} f={f} lit={0.85} id="shE" />
      {inn > 0.4 ? [-1, 1].map((s) => <g key={s} transform={`translate(0 ${s * RR * 0.9})`} opacity={ramp(f, F.poles - 14, F.poles)}>{Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU, hh = (46 + 34 * Math.sin(i * 1.9 + f / 6)) * (0.4 + 0.6 * pole); return <path key={i} d={`M${n1(Math.cos(a) * RR * 0.36)} ${n1(Math.sin(a) * RR * 0.09)}v${n1(s * hh)}`} stroke={i % 4 ? "#5CFFB0" : "#B98CFF"} strokeWidth={15} strokeLinecap="round" opacity={0.75} />; })}<ellipse rx={RR * 0.36} ry={RR * 0.09} fill="none" stroke="#C9FFE2" strokeWidth={9} /></g>) : null}</g>
    {inn < 1 ? rnd.map((q, i) => { const lead = F.reach + 34 + q.t * 50, t = (f - lead) * 0.0125 * q.s; if (t < 0) return null; const x = mix(120, 2050, t % 1), y0 = q.y, bb = B(x), sg = y0 < 0 ? -1 : 1, y = ey + sg * Math.sqrt(y0 * y0 + bb * bb * 1.12 * wind); return y < -20 || y > 1100 ? null : <g key={i} opacity={1 - inn}><path d={`M${n1(x)} ${n1(y)}l-26 ${n1(-sg * Math.min(14, bb > 0 ? 9 : 0))}`} stroke="#FFB84A" strokeWidth={q.r} strokeLinecap="round" opacity={0.6} /><circle cx={n1(x)} cy={n1(y)} r={n1(q.r)} fill="#FFE9A0" /></g>; }) : null}
    {slip > 0 ? [2.1, 3, 4.6].flatMap((L0) => [-1, 1].map((s) => { const p = line(L0, s, RR, comp * 0.3, comp * 0.1); return <g key={`${L0}${s}`} transform={`translate(${ex} ${ey}) rotate(${TILT * (1 - 0.6 * comp)})`}>{Array.from({ length: 12 }, (_, i) => { const u = ((f - F.slip) * 0.022 + i / 12) % 1, k = Math.round((i % 2 ? 24 - u * 23 : 24 + u * 23)), [x, y] = p[k]; return <circle key={i} cx={n1(x)} cy={n1(y)} r={9} fill="#FFE07A" stroke="#FF8A2A" strokeWidth={3} opacity={slip} />; })}</g>; })) : null}
  </Full>
    <Chip x={ex + 30} y={800} at={F.shield} out={F.slip - 6} size={84} bg="#0B5A78" border="#8FF3FF">SHIELD</Chip>
    <Chip x={150} y={860} align="left" at={F.parts} out={F.slip - 6} size={52} bg="#FFE9A0" color="#5A2600">SUN PARTICLES</Chip>
  </AbsoluteFill>;
};

const AuroraDown: React.FC = () => {
  const f = useCurrentFrame(), a = F.lights - 14, pan = ramp(f, d("is connected") - 6, F.churn2 - 4, Easing.inOut(Easing.cubic)), lineT = ramp(f, d("is connected") + 2, F.churn2 + 6, Easing.inOut(Easing.quad)), LX = 1240, y0 = 330, y1 = 1570;
  const y = mix(y0, y1, lineT), wig = (yy: number) => LX + 16 * Math.sin(yy / 60 + f / 6);
  return <AbsoluteFill style={{ background: "#0A1240" }}><div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${-760 * pan}px)` }}>
    <div style={{ position: "absolute", left: 0, top: 1360, width: 1920, height: 500, overflow: "hidden" }}><div style={{ position: "absolute", left: 0, top: -390, width: 1920, height: 1080 }}><Clip name="coresea" frames={420} start={d("is connected") - 6} offset={318} alt={(p) => <IronSea p={p} ceiling={false} />} /></div></div>
    <Clip name="aurora" frames={240} start={a} alt={(p) => <AuroraSky p={p} />} />
    <svg width={1920} height={1900} style={{ position: "absolute" }}>
      <defs><linearGradient id="adR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4B5A66" /><stop offset="0.12" stopColor="#5C3A34" /><stop offset="0.5" stopColor="#8E2F28" /><stop offset="1" stopColor="#D8602A" /></linearGradient><linearGradient id="adL" gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y1}><stop offset="0" stopColor="#7DFFC0" /><stop offset="0.5" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE07A" /></linearGradient></defs>
      {pan > 0 ? <g><path d={pathOf([...Array.from({ length: 50 }, (_, i) => [-10 + i * 40, 1022 + 12 * wob(i * 0.7, 2)] as V2), ...Array.from({ length: 50 }, (_, i) => [1950 - i * 40, 1400 + 16 * wob(i * 0.7, 6)] as V2)], true)} fill="url(#adR)" /><path d={pathOf(Array.from({ length: 50 }, (_, i) => [-10 + i * 40, 1022 + 12 * wob(i * 0.7, 2)] as V2))} fill="none" stroke="#EAF7FF" strokeWidth={16} /><path d={pathOf(Array.from({ length: 50 }, (_, i) => [-10 + i * 40, 1400 + 16 * wob((49 - i) * 0.7, 6)] as V2))} fill="none" stroke="#FFE08A" strokeWidth={10} />
        {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${n1(random(`ax${i}`) * 1900)} ${n1(1070 + 290 * random(`ay${i}`))}q40 -16 ${n1(60 + 90 * random(`aw${i}`))} 0`} fill="none" stroke={i % 2 ? "#FFB079" : "#3C0F14"} strokeWidth={8} strokeLinecap="round" opacity={0.35} />)}</g> : null}
      {f > a + 4 ? <g><ellipse cx={420} cy={925} rx={90} ry={14} fill="#06142C" opacity={0.45} /><Person x={420} y={922} h={270} pose={f > F.so ? "lookup" : "point"} t={f} /></g> : null}
      {lineT > 0 ? <g fill="none" strokeLinecap="round"><path d={pathOf(Array.from({ length: 60 }, (_, i) => { const yy = mix(y0, y, i / 59); return [wig(yy), yy] as V2; }))} stroke="#0A1A2A" strokeWidth={26} opacity={0.45} /><path d={pathOf(Array.from({ length: 60 }, (_, i) => { const yy = mix(y0, y, i / 59); return [wig(yy), yy] as V2; }))} stroke="url(#adL)" strokeWidth={11} />
        {Array.from({ length: 9 }, (_, i) => { const yy = mix(y1, y0, ((f * 0.02 + i / 9) % 1)); return yy > y ? null : <circle key={i} cx={wig(yy)} cy={yy} r={11} fill="#FFFFFF" />; })}
        <circle cx={wig(y)} cy={y} r={20 + 5 * Math.sin(f / 3)} fill="#FFFFFF" />{lineT >= 1 ? [0, 1, 2].map((i) => { const t = ((f - F.churn2 + i * 12) % 36) / 36; return <ellipse key={i} cx={wig(y1)} cy={y1} rx={40 + 420 * t} ry={8 + 80 * t} stroke="#FFF6CE" strokeWidth={12 * (1 - t)} opacity={1 - t} />; }) : null}</g> : null}
    </svg></div>
  </AbsoluteFill>;
};
export const Field: React.FC = () => <AbsoluteFill style={{ background: "#0B1238" }}>
  <Shot a={0} b={F.churn + 12}><Heart /></Shot>
  <Shot a={F.churn - 4} b={F.reach + 1} enter="zoom" y={490}><Dynamo /></Shot>
  <Shot a={F.reach} b={F.lights + 6}><Shield /></Shot>
  <Shot a={F.lights - 14} b={F.end} enter="iris" x={960} y={200} dur={18}><AuroraDown /></Shot>
</AbsoluteFill>;
