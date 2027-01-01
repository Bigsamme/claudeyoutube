import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import type { World } from "../../../templates/remotion/storyboard";
import { Marks } from "../../../templates/remotion/Scale";
import { cue } from "./film";
import { Ship } from "./Ship";
import { AMBER, Glow, lerpC, poly, type Pt, smooth, Snow } from "./C_kit";

// Section through the sea floor. Not to scale: heights are stretched so that a crease can be seen at all. The Pacific plate comes from the right (east) and dives to the left (west).
export const TRENCH: World = { whole_way: { x: 40, y: 330, z: 1.12 }, the_hole: { x: 40, y: 420, z: 1.5 }, pacific_plate: { x: 1750, y: 400, z: 1 }, the_bend: { x: 20, y: 700, z: 0.92 }, the_crease: { x: 6, y: 560, z: 2.1, at: [0.5, 0.6] } };
const c = (p: string) => cue("trench", p), FLOOR = 240, X0 = 820, R = 1100, END = 0.96, SB = R * END, S0 = 916, THICK = 300;
/** a point in the plate: s along its top (0 where the bend begins, 916 at the crease), d below its top */
const at = (s: number, d: number, sag = 0): Pt => {
  if (s <= 0) return [X0 - s, FLOOR - 24 * Math.exp(-(((s + 190) / 170) ** 2)) + sag * Math.exp(-(((s + 980) / 620) ** 2)) + d];
  const a = Math.min(s, SB) / R, k = Math.max(0, s - SB), x = X0 - R * Math.sin(a) - k * Math.cos(END), y = FLOOR - 24 * Math.exp(-(((s + 190) / 170) ** 2)) + R * (1 - Math.cos(a)) + k * Math.sin(END);
  return [x + d * Math.sin(a), y + d * Math.cos(a)];
};
const line = (d: number, a: number, b: number, sag: number): Pt[] => { const n = Math.max(2, Math.ceil((b - a) / 45)); return Array.from({ length: n + 1 }, (_, i) => at(mix(a, b, i / n), d, sag)); };
const WARM = ["#7E5444", "#96593F", "#AE643B", "#C97638", "#E39345"], COLD = ["#5B7389", "#4F667B", "#43586C", "#394C5F", "#33424F"], DEPTHS = [30, 78, 130, 186, 243, THICK];
const LAND: Pt[] = [[-3600, 205], [-2500, 222], [-1700, 236], [-1300, 214], [-1090, 118], [-985, 22], [-925, -30], [-880, -34], [-815, 14], [-715, 128], [-570, 226], [-420, 300], [-270, 372], [-130, 470], [-40, 556], [6, 600]];
const Rocks: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), go = 0.35 * f + 1.7 * Math.max(0, f - c("moving") + 40), cold = ramp(f, c("Old rock") - 60, c("cold") + 10), sag = 46 * springAt(f, c("heavy") - 8, 9, 60), tip = mix(1240, 2650, ramp(f, c("bends") - 12, c("the Earth") + 6, (t) => t)), A = -3000, bend = ramp(f, c("right where") - 6, c("leaves") + 6), swirl = f * 1.1;
  const cracks = useMemo(() => Array.from({ length: 48 }, (_, i) => ({ s: -3100 + i * 122 + 60 * random(`ck${i}`), l: 120 + 170 * random(`cl${i}`), j: random(`cj${i}`) })), []);
  const mod = (s: number) => ((s + 3100 + go) % (48 * 122)) - 3100;
  const top = (d: number) => line(d, A, tip, sag), band = (a: number, b: number) => poly([...top(a), ...top(b).reverse()]);
  const under: Pt[] = [...LAND, ...line(0, S0, 1230, 0).slice(1), [-420, 742], [-900, 640], [-2000, 610], [-3600, 600]];
  const arrows = (f > c("moving") - 20 ? ramp(f, c("moving") - 20, c("moving")) : 0) * (1 - ramp(f, c("Up to") - 14, c("Up to")) + ramp(f, c("So where"), c("meets")) - ramp(f, c("right where") - 8, c("right where") + 8));
  return <>
    <defs>
      <linearGradient id="trMantle" gradientUnits="userSpaceOnUse" x1="0" y1="480" x2="0" y2="1700"><stop offset="0" stopColor="#5E2A1B" /><stop offset="0.3" stopColor="#A5421C" /><stop offset="0.7" stopColor="#E07B26" /><stop offset="1" stopColor="#FFC45C" /></linearGradient>
      <linearGradient id="trLand" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="760"><stop offset="0" stopColor="#8C8A76" /><stop offset="0.35" stopColor="#6B6C62" /><stop offset="0.7" stopColor="#54504A" /><stop offset="1" stopColor="#6E4334" /></linearGradient>
      <clipPath id="trUnder"><path d={smooth(LAND) + poly(under.slice(LAND.length - 1), false).replace("M", "L") + "Z"} /></clipPath>
      <clipPath id="trPlate"><path d={band(0, THICK)} /></clipPath>
    </defs>
    <rect x={-3600} y={440} width={8200} height={1700} fill="url(#trMantle)" />
    <g fill="none" stroke="#FFD08A" strokeLinecap="round" opacity={0.3}>{Array.from({ length: 26 }, (_, i) => { const x = -1900 + (i % 13) * 420 + 60 * random(`mx${i}`), y = 720 + Math.floor(i / 13) * 300 + 120 * random(`my${i}`), w = 120 + 120 * random(`mw${i}`), q = 24 * Math.sin((swirl + i * 40) / 30); return <path key={i} d={`M${x - w} ${y + q}q${w / 2} ${-44} ${w} 0t${w} 0`} strokeWidth={9 + 10 * random(`ms${i}`)} strokeDasharray={`${w * 0.8} ${w * 0.55}`} strokeDashoffset={-swirl * (1 + (i % 3) * 0.3)} />; })}</g>
    <path d={smooth(LAND) + poly(line(0, A, S0, sag).reverse(), false).replace("M", "L") + "V100H-3600Z"} fill="url(#trSea)" />
    {/* the small Mariana plate */}
    <g clipPath="url(#trUnder)"><rect x={-3600} y={-60} width={4200} height={980} fill="url(#trLand)" />{[34, 82, 146, 220, 300, 390].map((q, i) => <path key={i} d={smooth(LAND.map(([x, y]) => [x - q * 0.25, mix(y, 420, i * 0.12) + q]))} fill="none" stroke={i % 2 ? "#3A3732" : "#A6A08A"} strokeWidth={i % 2 ? 10 : 6} opacity={0.35} />)}
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${-2100 + i * 62} ${330 + 210 * random(`lk${i}`)}l${20 * random(`lx${i}`)} ${40 + 40 * random(`lz${i}`)}`} stroke="#2E2B28" strokeWidth={5} opacity={0.4} strokeLinecap="round" />)}</g>
    <path d="M-925 -30L-880 -34L-815 14L-850 20L-985 22Z" fill="#5F8A54" /><path d={smooth(LAND)} fill="none" stroke="#D3DAC9" strokeOpacity={0.75} strokeWidth={4 * px} />
    {/* the Pacific plate */}
    <path d={band(0, THICK)} fill="#241A18" stroke="#1A1312" strokeWidth={10} />
    {DEPTHS.slice(0, -1).map((d, i) => <path key={d} d={band(d, DEPTHS[i + 1] + 2)} fill={lerpC(WARM[i], COLD[i], cold * 1.6 - i * 0.14)} />)}
    <path d={band(0, 32)} fill={lerpC("#4A3C38", "#2B3742", cold)} /><path d={band(0, 9)} fill={lerpC("#C9B49A", "#BFD0D8", cold)} />
    <g clipPath="url(#trPlate)" strokeLinecap="round" fill="none">
      <path d={cracks.map((k) => { const s = mod(k.s); if (s > tip - 20) return ""; const p = [36, 36 + k.l * 0.35, 36 + k.l * 0.7, 36 + k.l].map((d, i) => at(s + (i % 2 ? 1 : -1) * 16 * k.j, d, sag)); return poly(p, false); }).join("")} stroke="#171B22" strokeWidth={6} opacity={0.42} />
      <path d={cracks.map((k, i) => { const s = mod(k.s + 60), d = 60 + 200 * k.j; if (s > tip - 80) return ""; return poly([at(s - 26 - 20 * (i % 3), d, sag), at(s + 30, d + 4, sag)], false); }).join("")} stroke="#FFFFFF" strokeWidth={9} opacity={0.13} />
      {cold > 0 ? <path d={poly(top(30), false)} stroke="#DDF3FF" strokeWidth={10} opacity={0.55 * cold} /> : null}
    </g>
    {tip > 1300 ? <path d={poly([at(tip - 200, 0), at(tip, 0), at(tip, THICK), at(tip - 200, THICK)])} fill="#F08A2C" opacity={0.38} /> : null}
    {Array.from({ length: 9 }, (_, i) => { const s = ((i * 640 + go) % 5760) - 3000, q = 1 - ramp(s, 560, 760); if (q <= 0) return null; const [x, y] = at(s, 3, sag); return <path key={i} d={`M${x - 78} ${y + 4}Q${x - 26} ${y - 8} ${x - 8} ${y - 44 * q}Q${x + 6} ${y - 50 * q} ${x + 18} ${y - 34 * q}Q${x + 34} ${y - 4} ${x + 84} ${y + 4}Z`} fill={lerpC("#8E7A6A", "#6F8596", cold)} />; })}
    <path d={poly(line(0, A, S0, sag), false)} fill="none" stroke="#E6F2F6" strokeOpacity={0.85} strokeWidth={4 * px} />
    {/* where it goes */}
    {arrows > 0 ? <g opacity={arrows}>{Array.from({ length: 11 }, (_, i) => { const s = ((i * 470 + go * 1.5) % 5170) - 2700; if (s > tip - 120) return null; const [x, y] = at(s, 150, sag), [x2, y2] = at(s + 10, 150, sag), a = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI; return <path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d="M-120 -24H30V-62L122 0L30 62V24H-120Z" fill={AMBER} stroke="#3A2410" strokeWidth={9} strokeLinejoin="round" />; })}</g> : null}
    {/* the weight of old rock */}
    {f > c("heavy") - 34 && f < c("So where") + 14 ? <g opacity={ramp(f, c("Cold rock"), c("Cold rock") + 10) * (1 - ramp(f, c("So where"), c("So where") + 12))}>{[-560, -100, 360].map((q) => <path key={q} transform={`translate(${1750 + q} ${590 + sag + 9 * Math.sin(f / 5)}) rotate(90)`} d="M-26 -20H40V-46L112 0L40 46V20H-26Z" fill="#CFE8F5" stroke="#23333F" strokeWidth={8} strokeLinejoin="round" />)}</g> : null}
    {/* the crease */}
    {bend > 0 ? <><Glow id="trGlow" x={6} y={560} r={300 * bend} c={AMBER} o={0.5} />{[LAND.slice(-6).reverse(), line(0, 330, S0, 0).reverse()].map((p, i) => <path key={i} d={smooth(p)} fill="none" stroke={AMBER} strokeWidth={11 * px} strokeLinecap="round" pathLength={1} strokeDasharray={`${bend} 1.01`} />)}</> : null}
  </>;
};
const Sea: React.FC = () => {
  const f = useCurrentFrame(), wave = (y: number, a: number, q: number) => { let s = `M-3600 ${y}`; for (let x = -3600; x < 4600; x += 60) s += `q15 ${-a * (1 + 0.5 * Math.sin(x / 210 + f / q))} 30 0t30 0`; return s; };
  return <>
    <defs><linearGradient id="trSky" gradientUnits="userSpaceOnUse" x1="0" y1="-420" x2="0" y2="0"><stop offset="0" stopColor="#5C86A3" /><stop offset="1" stopColor="#CFE0E4" /></linearGradient><linearGradient id="trSea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="620"><stop offset="0" stopColor="#3C9CC0" /><stop offset="0.12" stopColor="#1F719B" /><stop offset="0.4" stopColor="#0F4468" /><stop offset="0.7" stopColor="#092C4A" /><stop offset="1" stopColor="#061B31" /></linearGradient></defs>
    <rect x={-3600} y={-900} width={8200} height={910} fill="url(#trSky)" /><rect x={-3600} y={0} width={8200} height={640} fill="url(#trSea)" /><path d={wave(1, 9, 12) + "V26H-3600Z"} fill="#8FD0E2" opacity={0.75} />
    <g fill="#BFEAF5">{Array.from({ length: 22 }, (_, i) => { const x = -1800 + i * 210 + 90 * random(`sh${i}`), w = 26 + 50 * random(`sw${i}`); return <path key={i} d={`M${x} 4L${x + w} 4L${x + w - 90} 330L${x - 190} 330Z`} opacity={0.05 + 0.03 * Math.sin(f / 19 + i)} />; })}</g>
  </>;
};
const Tiny: React.FC = () => {
  const cam = useCam(), f = useCurrentFrame(), p = cam.at([40, 190 + f * 0.17]), k = 3.4 + 0.5 * Math.sin(f / 14);
  return <Marks><Glow id="trShip" x={p.x} y={p.y} r={120 * Math.sqrt(p.s)} c="#FFE3A0" o={0.6} /><circle cx={p.x} cy={p.y - 8} r={64 * Math.sqrt(p.s)} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={4} strokeDasharray="16 12" strokeDashoffset={-f} /><g transform={`translate(${p.x} ${p.y}) scale(${3.9 * Math.sqrt(p.s)})`}><Ship lamp={0.8 + 0.06 * k} shade={0.1} name={false} /></g></Marks>;
};
const Old: React.FC = () => { const cam = useCam(), [x, y] = at(-930, 150, 20), p = cam.at([x, y]); return <Label x={960} y={p.y} size={112} at={c("Up to") + 4} />; };
export const Trench: React.FC = () => { const f = useCurrentFrame(); return <Rig world={TRENCH}>
  <Layer><Sea /></Layer><Layer><Rocks /></Layer>
  <Snow f={f} n={60} o={0.4} up={-0.4} />
  <Tiny /><Old />
</Rig>; };
