import React from "react";
import { useCurrentFrame } from "remotion";
import { Layer, Rig, useCam } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { cue } from "./film";
import { AMBER, clamp01, Cloud, Fir, lerpC, lin, Man, mix, out3, poly, ramp, random } from "./shapes";

// Two drawn worlds of the witness part: a log house forty miles from the blast, then London in the same bright night. Units: pixels at zoom 1.
const c = (p: string) => cue("witness", p);

/** The sky of that night: pale green and rose to the top, silver clouds. y0: horizon, h: height up to the zenith (world units) */
export const GlowSky: React.FC<{ id: string; y0: number; h: number; o?: number; f: number }> = ({ id, y0, h, o = 1, f }) => <g opacity={o}>
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={y0} x2={0} y2={y0 - h}>{([[0, "#FFD9A0"], [0.12, "#F7B08C"], [0.3, "#D9A6B4"], [0.5, "#9CC7B4"], [0.74, "#5FA3A6"], [1, "#2C5C7C"]] as [number, string][]).map(([p, k]) => <stop key={p} offset={p} stopColor={k} />)}</linearGradient>
  <rect x={-6000} y={y0 - h - 1500} width={12000} height={h + 2600} fill={`url(#${id})`} />
  <g fill="none" stroke="#F3FFFA" strokeLinecap="round">{Array.from({ length: 26 }, (_, i) => {
    const y = y0 - h * (0.3 + 0.62 * random(`ny${i}`)), x = (random(`nx${i}`) - 0.5) * 2600 + f * (0.5 + random(`nv${i}`)), L = 260 + 520 * random(`nl${i}`), a = 14 + 22 * random(`na${i}`);
    return <path key={i} d={`M${x - L} ${y}q${L * 0.5} ${-a} ${L} 0t${L} 0`} strokeWidth={5 + 13 * random(`nw${i}`)} opacity={0.16 + 0.3 * random(`no${i}`)} />;
  })}</g>
</g>;

// ---------------------------------------------------------------- the farmer
const YARD: World = { flattened_area: { x: -760, y: -470, z: 2.1 }, farmer_porch: { x: 0, y: -170, z: 1.36, at: [0.55, 0.57] }, thrown_farmer: { x: 420, y: -120, z: 1.5, at: [0.5, 0.6] }, glowing_sky: { x: 470, y: -1750, z: 1.15 } };
const FIRS = [[-1500, 640], [-1330, 760], [-1180, 610], [-1040, 700], [-905, 600], [230, 620], [345, 760], [470, 600], [600, 820], [735, 660], [860, 780], [990, 640], [1130, 800], [1280, 660], [1430, 780]] as const;
const BACK = Array.from({ length: 70 }, (_, i) => [-2300 + i * 66 + 30 * random(`bx${i}`), 230 + 150 * random(`bh${i}`)]);
const HILL = "M-4000 -170Q-3000 -420 -2200 -300T-900 -430T100 -300T1100 -400T2400 -280T4000 -380V400H-4000Z";

const House: React.FC<{ heat: number; night: number; bang: number; f: number }> = ({ heat, night, bang, f }) => {
  const wall = lerpC("#A9713F", "#E08A3C", heat * 0.6), dark = "#5E3B22", logs = Array.from({ length: 9 }, (_, i) => -72 - i * 42);
  return <g>
    <path d={poly([[-640, -450], [-345, -690], [-50, -450]])} fill="#8A5A34" />
    {logs.map((y, i) => <g key={i}><rect x={-610} y={y - 42} width={530} height={42} rx={14} fill={wall} stroke={dark} strokeWidth={5} /><path d={`M-596 ${y - 30}H-94`} stroke="#FFFFFF" strokeWidth={5} opacity={0.12} />{[-610, -80].map((x) => <circle key={x} cx={x} cy={y - 21} r={22} fill="#C99058" stroke={dark} strokeWidth={5} />)}</g>)}
    <rect x={-330} y={-370} width={150} height={150} fill={dark} /><rect x={-318} y={-358} width={126} height={126} fill={bang > 0 ? "#20160F" : lerpC("#8FC3D8", "#FFD08A", heat)} />
    {bang <= 0 ? <path d="M-255 -358V-232M-318 -295H-192" stroke={dark} strokeWidth={9} /> : <path d="M-318 -358l34 40l-20 30l-14 20zM-192 -232l-40 -26l12 -40l28 -14z" fill="#BFE0EE" opacity={0.8} />}
    {bang > 0 ? Array.from({ length: 22 }, (_, i) => { const t = bang, a = -0.9 + 1.5 * random(`ga${i}`), v = 9 + 15 * random(`gv${i}`), x = -255 + Math.cos(a) * v * t, y = -295 + Math.sin(a) * v * t + 0.42 * t * t; return y > 20 ? null : <path key={i} transform={`translate(${x} ${y}) rotate(${t * 23 + i * 50})`} d="M-13 -8L12 -3L-2 13Z" fill="#E4F6FF" stroke="#7FB4CC" strokeWidth={2} />; }) : null}
    <g transform={`rotate(${bang > 0 ? -7 * (1 - Math.exp(-bang / 5)) * 0 + 0.5 * Math.sin(bang * 1.8) * Math.exp(-bang / 9) : 0} -345 -450)`}><path d={poly([[-705, -425], [-345, -742], [15, -425], [-22, -412], [-345, -690], [-668, -412]])} fill="#6B4428" stroke={dark} strokeWidth={6} strokeLinejoin="round" /></g>
    <path d="M-520 -585V-760H-452V-645Z" fill="#8C8279" stroke={dark} strokeWidth={5} />
    {/* porch: deck, posts, steps */}
    <path d={poly([[-120, -395], [70, -345], [70, -322], [-120, -372]])} fill="#7A4E2D" stroke={dark} strokeWidth={5} /><rect x={42} y={-330} width={20} height={262} fill="#8A5A34" stroke={dark} strokeWidth={5} />
    <rect x={-140} y={-72} width={210} height={28} fill="#B98250" stroke={dark} strokeWidth={5} /><rect x={-140} y={-44} width={268} height={24} fill="#A06F42" stroke={dark} strokeWidth={5} /><rect x={-140} y={-20} width={326} height={24} fill="#8A5D36" stroke={dark} strokeWidth={5} />
    {night > 0 ? <rect x={-720} y={-770} width={930} height={776} fill="#12283A" opacity={0} /> : null}
  </g>;
};
const SIT = { al: [38, 78] as [number, number], ar: [30, 84] as [number, number], ll: [-82, -6] as [number, number], lr: [-76, 4] as [number, number], lean: 5 };
const SHOCKED = { al: [120, 160] as [number, number], ar: [-40, -100] as [number, number], ll: [-80, -8] as [number, number], lr: [-72, 6] as [number, number], lean: -9, head: -10 };
const FLY = { al: [130, 165] as [number, number], ar: [-120, -150] as [number, number], ll: [36, 12] as [number, number], lr: [-34, -60] as [number, number], lean: 0, head: -8 };
const LIE = { al: [105, 140] as [number, number], ar: [-28, -70] as [number, number], ll: [12, -22] as [number, number], lr: [-12, 0] as [number, number], lean: 0, head: -6 };

const Yard: React.FC = () => {
  const f = useCurrentFrame(), sud = c("suddenly"), wave = c("shock"), thr = c("throws"), heat = ramp(f, sud - 2, c("hot"), out3) * (1 - ramp(f, thr + 8, thr + 40)), night = ramp(f, c("and that") - 6, c("sky") + 6), xw = mix(-1500, 1700, (f - wave + 6) / 34), bang = f - wave - 8;
  const fly = clamp01((f - thr + 1) / 19), mx = mix(28, 430, fly), my = -72 - 230 * Math.sin(Math.PI * Math.min(1, fly * 1.06)) * (1 - fly * 0.2) + 72 * fly, rot = 92 * ramp(fly, 0, 1, lin) , burning = heat * (0.65 + 0.35 * Math.sin(f / 2.3));
  const bend = (x: number) => { const t = f - wave + 6 - ((x + 1500) / 3200) * 34; return t < 0 ? 0 : 30 * (1 - Math.exp(-t / 3)) * Math.exp(-t / 26) + 6 * Math.sin(t / 3) * Math.exp(-t / 18); };
  const shade = night * 0.46;
  return <>
    <Layer dz={3}><linearGradient id="day" gradientUnits="userSpaceOnUse" x1={0} y1={-100} x2={0} y2={-1800}><stop offset="0" stopColor="#FFE6BC" /><stop offset="0.16" stopColor="#CDE6EC" /><stop offset="0.5" stopColor="#7DB9E0" /><stop offset="1" stopColor="#3E86C4" /></linearGradient>
      <rect x={-6000} y={-2600} width={12000} height={3500} fill="url(#day)" /><GlowSky id="glow1" y0={-150} h={1500} o={night} f={f} />
      <radialGradient id="flash" gradientUnits="userSpaceOnUse" cx={-330} cy={-560} r={1250}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.22" stopColor="#FFF0C4" stopOpacity={0.95} /><stop offset="0.6" stopColor="#FF9A3C" stopOpacity={0.55} /><stop offset="1" stopColor="#FF7A2A" stopOpacity={0} /></radialGradient>
      <rect x={-6000} y={-2600} width={12000} height={3500} fill="url(#flash)" opacity={heat} /></Layer>
    <Layer dz={2}><g opacity={(1 - night) * (1 - heat * 0.6)}><Cloud x={-900} y={-620} s={1.2} /><Cloud x={-250} y={-760} s={1} o={0.7} /><Cloud x={420} y={-560} s={1.3} /><Cloud x={-1200} y={-380} s={0.8} o={0.7} /></g></Layer>
    <Layer dz={0.7}><path d={HILL} fill={lerpC(lerpC("#7FAFA6", "#C9783C", heat), "#3F6670", night)} /></Layer>
    <Layer dz={0.32}>{BACK.map(([x, h], i) => <path key={i} transform={`translate(${x} 0) rotate(${bend(x) * 0.6})`} d={`M0 ${-h - 120}L${h * 0.2} 0H${-h * 0.2}Z`} fill={lerpC(lerpC(["#3F7F62", "#357054", "#4A8A69"][i % 3], "#8A4F2A", heat * 0.8), "#1F4048", night)} />)}<rect x={-4000} y={-40} width={8000} height={400} fill={lerpC("#4E8A5C", "#22464A", night)} /></Layer>
    <Layer>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7BA94E" /><stop offset="0.35" stopColor="#5B8D42" /><stop offset="1" stopColor="#33602F" /></linearGradient>
      <path d="M-3000 -14Q-1500 -30 0 -4T3000 -18V1500H-3000Z" fill="url(#grass)" /><path d="M150 0Q330 120 260 330T520 1100H60Q40 500 90 260T-30 0Z" fill="#B99A63" opacity={0.85} />
      {Array.from({ length: 90 }, (_, i) => { const x = -1200 + 2600 * random(`gx${i}`), y = 30 + 620 * random(`gy${i}`) ** 1.4, b = bend(x) * 0.6; return <path key={i} transform={`translate(${x} ${y}) rotate(${b})`} d="M-12 0L-16 -26L-4 -4L0 -36L5 -4L17 -24L12 0Z" fill={["#8FBF55", "#467A38", "#A5CB62"][i % 3]} opacity={0.8} />; })}
      <g style={{ filter: night > 0 ? `brightness(${1 - 0.42 * night}) saturate(${1 - 0.3 * night})` : undefined }}>{FIRS.map(([x, h], i) => <g key={x} transform={`translate(${x} ${-6 + (i % 3) * 5}) rotate(${bend(x)})`}><Fir h={h} tone={i} /></g>)}</g>
      {heat > 0 ? <rect x={-3000} y={-900} width={6000} height={2400} fill="#FF8A2E" opacity={0.2 * heat} /> : null}
      <House heat={heat} night={night} bang={bang} f={f} />
      <ellipse cx={mx + (fly >= 1 ? 40 : 0)} cy={6} rx={fly > 0 ? 120 : 60} ry={13} fill="#1B2E18" opacity={0.35} />
      <radialGradient id="burn"><stop offset="0" stopColor="#FFE08A" stopOpacity={0.95} /><stop offset="0.45" stopColor="#FF8A2E" stopOpacity={0.6} /><stop offset="1" stopColor="#FF6A1A" stopOpacity={0} /></radialGradient>{burning > 0.02 && fly <= 0 ? <ellipse cx={mx + 4} cy={-165} rx={170} ry={205} fill="url(#burn)" opacity={burning} /> : null}
      {fly <= 0 ? <Man x={28} y={6} h={236} p={(f > c("hot") - 4 ? SHOCKED : SIT) as never} jacket={lerpC("#D8D2C0", "#FF8A3A", heat * 0.85)} pants="#4A4038" hair="#5A4030" t={f} /> : <g transform={`translate(${mx} ${my}) rotate(${rot} 0 -110)`}><Man x={0} y={fly >= 1 ? 62 : 0} h={236} p={(fly >= 1 ? LIE : FLY) as never} jacket="#D8D2C0" pants="#4A4038" hair="#5A4030" t={fly >= 1 ? 0 : f} /></g>}
      {heat > 0 && fly <= 0 ? Array.from({ length: 9 }, (_, i) => { const p = (random(`h${i}`) + f / 34) % 1, x = -44 + 150 * random(`hx${i}`); return <path key={i} d={`M${x} ${-150 - 190 * p}q14 -16 0 -32t0 -32`} stroke="#FFF3D0" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.75 * heat * Math.sin(Math.PI * p)} />; }) : null}
      {fly >= 1 ? Array.from({ length: 12 }, (_, i) => { const t = f - thr - 18, a = Math.PI * (1 + random(`da${i}`)); return <circle key={i} cx={440 + Math.cos(a) * (40 + 13 * t) } cy={2 + Math.sin(a) * 4 * t} r={18 + 3 * t} fill="#CDB78C" opacity={0.55 * Math.max(0, 1 - t / 16)} />; }) : null}
      <rect x={-3000} y={-1000} width={6000} height={2500} fill="#12303F" opacity={0} />
    </Layer>
    <Layer>{shade > 0 ? <rect x={-3000} y={-8} width={6000} height={1500} fill="#143242" opacity={shade} /> : null}</Layer>
    <Air xw={xw} on={f > wave - 6 && f < wave + 34} />
    <Marks><Measure /></Marks>
  </>;
};
/** the wall of air: pale curved fronts with dust and torn branches, from the left */
const Air: React.FC<{ xw: number; on: boolean }> = ({ xw, on }) => {
  const f = useCurrentFrame(); if (!on) return null;
  return <Layer><g fill="none" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} d={`M${xw - i * 130} 60Q${xw + 150 - i * 130} -500 ${xw - 90 - i * 130} -1500`} stroke="#FFFFFF" strokeWidth={34 - 9 * i} opacity={0.62 - 0.17 * i} />)}</g>
    {Array.from({ length: 46 }, (_, i) => { const x = xw - 60 - 620 * random(`ax${i}`), y = 20 - 760 * random(`ay${i}`) ** 1.6; return i % 3 ? <circle key={i} cx={x} cy={y} r={30 + 60 * random(`ar${i}`)} fill="#D9C7A0" opacity={0.3} /> : <path key={i} transform={`translate(${x} ${y}) rotate(${f * 31 + i * 47})`} d="M-34 0H34M-12 0L6 -20M6 0L24 -18M-12 0L4 18" stroke="#2F6B4A" strokeWidth={8} strokeLinecap="round" />; })}</Layer>;
};
/** how far it is: a dashed amber line from the hills to the steps while the distance is said */
const Measure: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), t = ramp(f, c("forty") - 2, c("a farmer") + 4, out3), o = 1 - ramp(f, c("sitting"), c("porch")); if (o <= 0 || t <= 0) return null;
  const a = cam.at([-760, -470]), b = cam.at([20, -330]), n = 26, P = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * t; return `${mix(a.x, b.x, u).toFixed(1)} ${(mix(a.y, b.y, u) - 330 * Math.sin(Math.PI * u)).toFixed(1)}`; }).join("L");
  return <g fill="none" strokeLinecap="round" opacity={o}><path d={`M${P}`} stroke="#0D1F22" strokeWidth={20} opacity={0.5} strokeDasharray="34 26" /><path d={`M${P}`} stroke={AMBER} strokeWidth={11} strokeDasharray="34 26" /><circle cx={a.x} cy={a.y} r={20} fill={AMBER} stroke="#0D1F22" strokeWidth={6} /></g>;
};
export const Witness: React.FC = () => <Rig world={YARD} home={{ x: -40, y: -368, z: 1.36, r: 0, o: 0 }}><Yard /></Rig>;

// ---------------------------------------------------------------- London, midnight
const m = (p: string) => cue("midnight", p);
const CITY: World = { glowing_sky: { x: 0, y: -1900, z: 0.92 }, clock_tower: { x: 40, y: -930, z: 1.02, at: [0.5, 0.42] }, newspaper: { x: 0, y: -285, z: 1.3, at: [0.5, 0.615] } };
const STONE = "#5B5A60", LIT = "#7A7374", INK = "#2B3038";
const Tower: React.FC<{ bell: number }> = ({ bell }) => <g>
  <rect x={-48} y={-840} width={176} height={600} fill={STONE} /><rect x={92} y={-840} width={36} height={600} fill={INK} opacity={0.35} />
  {[-30, -4, 22, 48, 74, 100].map((x) => <path key={x} d={`M${x} -826V-262`} stroke={INK} strokeWidth={7} opacity={0.45} />)}{[-720, -600, -480, -360].map((y) => <rect key={y} x={-54} y={y} width={188} height={12} fill={LIT} />)}
  <rect x={-66} y={-1040} width={212} height={206} fill={LIT} /><rect x={-74} y={-846} width={228} height={18} fill="#8C8280" /><rect x={-74} y={-1052} width={228} height={18} fill="#8C8280" />
  <circle cx={40} cy={-937} r={98 + 60 * (1 - bell)} fill="none" stroke={AMBER} strokeWidth={9} opacity={bell > 0 && bell < 1 ? bell : 0} />
  <circle cx={40} cy={-937} r={88} fill="#C79B45" /><circle cx={40} cy={-937} r={79} fill="#FFF4D2" />
  {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`translate(40 -937) rotate(${i * 30})`} d="M0 -74V-60" stroke={INK} strokeWidth={i % 3 ? 5 : 9} />)}
  <path d="M40 -937V-978" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M41 -930V-1004" stroke={INK} strokeWidth={7} strokeLinecap="round" /><circle cx={40} cy={-937} r={8} fill={INK} />
  <path d={poly([[-62, -1052], [-34, -1150], [114, -1150], [142, -1052]])} fill="#4B5560" /><rect x={-36} y={-1200} width={152} height={52} fill={LIT} />{[-20, 8, 36, 64, 92].map((x) => <rect key={x} x={x} y={-1194} width={14} height={40} fill={INK} />)}
  <path d={poly([[-42, -1200], [40, -1370], [122, -1200]])} fill="#4B5560" /><path d="M40 -1360V-1430" stroke="#C79B45" strokeWidth={8} /><circle cx={40} cy={-1434} r={10} fill="#C79B45" />
  {[-66, 146].map((x) => <path key={x} d={`M${x - 9} -1052L${x} -1104L${x + 9} -1052Z`} fill={LIT} />)}
</g>;
const Palace: React.FC = () => <g fill="#6A6468">
  <rect x={-1500} y={-430} width={1400} height={190} /><rect x={128} y={-400} width={1300} height={160} fill="#625D63" />
  {Array.from({ length: 24 }, (_, i) => <g key={i} transform={`translate(${-1480 + i * 58} 0)`}><path d="M0 -430L9 -476L18 -430Z" /><rect x={26} y={-390} width={14} height={110} fill="#3E4048" /></g>)}{Array.from({ length: 20 }, (_, i) => <g key={i} transform={`translate(${160 + i * 60} 0)`}><path d="M0 -400L9 -440L18 -400Z" fill="#625D63" /><rect x={26} y={-366} width={14} height={90} fill="#3E4048" /></g>)}
  <path d="M-620 -430V-760H-470V-430ZM-634 -760L-620 -830L-606 -760ZM-484 -760L-470 -830L-456 -760Z" fill="#5F5A60" />
</g>;
/** an open newspaper of 1908, seen from the reader's side of the river: masthead, columns, a picture; no readable words */
const Paper: React.FC<{ f: number; w?: number; h?: number }> = ({ f, w = 168, h = 128 }) => { const b = 3 * Math.sin(f / 9); return <g>
  <path d={`M0 ${-h / 2 + 8}Q${-w * 0.25} ${-h / 2 - 8 + b} ${-w / 2} ${-h / 2}V${h / 2}Q${-w * 0.25} ${h / 2 - 8 + b} 0 ${h / 2 + 8}Q${w * 0.25} ${h / 2 - 8 - b} ${w / 2} ${h / 2}V${-h / 2}Q${w * 0.25} ${-h / 2 - 8 - b} 0 ${-h / 2 + 8}Z`} fill="#FFFBEB" stroke="#6B6250" strokeWidth={3} />
  <path d={`M0 ${-h / 2 + 8}V${h / 2 + 8}`} stroke="#B9AE93" strokeWidth={4} /><rect x={-w / 2 + 10} y={-h / 2 + 10} width={w / 2 - 22} height={13} fill="#2F2B25" /><rect x={-w / 2 + 10} y={-h / 2 + 34} width={w / 4 - 12} height={34} fill="#857C69" />
  {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-w * 0.23} ${-h / 2 + 38 + i * 9}H-10M12 ${-h / 2 + 16 + i * 11}H${w * 0.24}M${w * 0.28} ${-h / 2 + 16 + i * 11}H${w / 2 - 9}`} stroke="#8A816F" strokeWidth={3.4} />)}
</g>; };
const Lady: React.FC<{ f: number }> = ({ f }) => <g>
  <ellipse cx={0} cy={4} rx={118} ry={15} fill="#1C2530" opacity={0.4} />
  <path d="M-34 -236C-52 -150 -92 -60 -100 0H94C84 -70 48 -150 34 -236Z" fill="#7E2F45" /><path d="M8 -236C24 -150 62 -60 94 0H40C30 -80 14 -160 4 -236Z" fill="#5E2135" /><path d="M-40 -200Q-60 -100 -66 0M-8 -210Q-14 -100 -14 0" stroke="#5E2135" strokeWidth={5} fill="none" />
  <path d="M-42 -356Q0 -374 42 -356L34 -232H-34Z" fill="#F0E4D0" /><path d="M10 -364L42 -356L34 -232H12Z" fill="#CDBCA2" /><rect x={-36} y={-246} width={72} height={16} fill="#3A1A26" />
  <rect x={-9} y={-382} width={18} height={24} fill="#DDA985" /><ellipse cx={0} cy={-404} rx={27} ry={31} fill="#E8B892" /><path d="M-29 -400Q-34 -446 0 -446T29 -400Q22 -424 0 -424T-29 -400Z" fill="#4A2A1C" />
  <path d="M-15 -404q6 5 12 0M4 -404q6 5 12 0M-6 -389q6 5 13 0" stroke="#3A221A" strokeWidth={3.4} fill="none" strokeLinecap="round" />
  <ellipse cx={0} cy={-434} rx={72} ry={14} fill="#2F3E58" /><path d="M-38 -436Q-34 -478 0 -478T38 -436Z" fill="#3C4F70" /><path d="M-38 -444H38" stroke="#E8B94A" strokeWidth={9} /><path d="M26 -462q34 -30 48 -4q-20 -2 -40 14z" fill="#F4F0E4" />
  <g transform="translate(0 -288)"><Paper f={f} /></g>
  <g fill="none" stroke="#F0E4D0" strokeWidth={24} strokeLinecap="round"><path d="M-40 -340Q-76 -300 -84 -276" /><path d="M40 -340Q76 -300 84 -276" /></g><circle cx={-85} cy={-270} r={11} fill="#E8B892" /><circle cx={85} cy={-270} r={11} fill="#E8B892" />
</g>;
const Gent: React.FC<{ f: number }> = ({ f }) => <g>
  <ellipse cx={0} cy={4} rx={80} ry={13} fill="#1C2530" opacity={0.4} /><Man x={0} y={0} h={440} jacket="#3D4654" pants="#2A2E38" hair="#6B4A33" coat t={f} p={{ al: [-22, -84], ar: [-14, -96], ll: [4, 0], lr: [-4, 0], head: 6 } as never} />
  <path d="M-48 -424h100v9h-100zM-36 -424q0 -52 38 -52t38 52z" fill="#1F232B" /><g transform="translate(66 -262) scale(0.74)"><Paper f={f + 20} w={130} /></g>
</g>;
const Lamp: React.FC = () => <g><rect x={-9} y={-560} width={18} height={560} fill="#232A33" /><rect x={-22} y={-40} width={44} height={40} fill="#232A33" /><path d="M-32 -646L-24 -570H24L32 -646Z" fill="#8FA5A6" opacity={0.8} stroke="#232A33" strokeWidth={8} /><path d="M-42 -646H42L0 -690Z" fill="#232A33" /><path d="M-40 -540H40" stroke="#232A33" strokeWidth={9} /></g>;
const City: React.FC = () => {
  const f = useCurrentFrame(), mid = m("midnight"), bell = f < mid - 2 ? 0 : 1 - clamp01((f - mid + 2) / 26);
  return <>
    <Layer dz={3}><GlowSky id="glow2" y0={-190} h={1500} f={f + 60} /></Layer>
    <Layer dz={0.5}><path d="M-3000 -330L-2000 -340V-420H-1800V-350H-1500V-470L-1460 -520L-1420 -470V-360H-900V-410H-700V-350H-260V-450H-120V-350H300V-430H420V-350H760V-480L800 -540L840 -480V-350H1300V-400H1500V-340H3000V0H-3000Z" fill="#8E8A94" opacity={0.8} /></Layer>
    <Layer>
      <Palace /><Tower bell={bell} />
      <linearGradient id="thames" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9BFA0" /><stop offset="0.5" stopColor="#A9BDB4" /><stop offset="1" stopColor="#5D8A94" /></linearGradient>
      <rect x={-3000} y={-240} width={6000} height={260} fill="url(#thames)" /><rect x={-40} y={-240} width={160} height={150} fill="#5B5A60" opacity={0.35} />
      {Array.from({ length: 46 }, (_, i) => { const x = -1100 + 2200 * random(`tx${i}`) + 10 * Math.sin(f / 12 + i), y = -230 + 130 * random(`ty${i}`); return <path key={i} d={`M${x} ${y}h${30 + 90 * random(`tl${i}`)}`} stroke={i % 2 ? "#FFF2DC" : "#4E7480"} strokeWidth={4} strokeLinecap="round" opacity={0.55} />; })}
      <rect x={-3000} y={-128} width={6000} height={26} fill="#B7AA9C" /><rect x={-3000} y={-102} width={6000} height={96} fill="#8C8279" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-1600 + i * 82 + (i % 2) * 20} -102V-6`} stroke="#6D655F" strokeWidth={5} />)}<path d="M-3000 -54H3000" stroke="#6D655F" strokeWidth={5} />
      <rect x={-3000} y={-8} width={6000} height={1200} fill="#A2958A" /><path d="M-3000 150H3000M-3000 330H3000" stroke="#7E736B" strokeWidth={7} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${(i - 13) * 120} -8L${(i - 13) * 250} 700`} stroke="#7E736B" strokeWidth={5} />)}
      <g transform="translate(-292 6)"><Lamp /></g><g transform="translate(246 0)"><Gent f={f} /></g><g transform="translate(-34 10)"><Lady f={f} /></g>
    </Layer>
  </>;
};
export const Midnight: React.FC = () => <Rig world={CITY} home={{ x: 0, y: -558, z: 1.3, r: 0, o: 0 }}><City /></Rig>;
export const yard = YARD, city = CITY;
