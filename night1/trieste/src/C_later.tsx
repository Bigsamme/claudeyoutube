import React from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam } from "../../../templates/remotion/Rig";
import type { World } from "../../../templates/remotion/storyboard";
import { cue, cueEnd } from "./film";
import { AMBER, CAMERON, Fig, Glow, lin, out3, PICCARD, type Pt, smooth, Snow, someone, WALSH } from "./C_kit";

// One tall world: the moon on top, the sea, and the deepest floor. Distances are not to scale; people and subs are (66 units a metre).
const TOP = -1560, R = 620, FL = 2600, GAP = 84, MAN = 118;
export const LATER: World = { open_deck: { x: 0, y: 0, z: 1, at: [0.5, 0.56] }, the_moon: { x: 0, y: TOP, z: 1, at: [0.5, 0.36] }, deep_floor: { x: 0, y: FL, z: 1, at: [0.5, 0.7] } };
const c = (p: string) => cue("later", p), e = (p: string) => cueEnd("later", p);
const Astro: React.FC<{ s: number; f: number; i: number }> = ({ s, f, i }) => <g transform={`scale(${s})`}>
  <rect x={-23} y={-88} width={46} height={42} rx={8} fill="#A9B2BC" /><path d="M-15 -48L-18 -8H-3L0 -34L3 -8H18L15 -48Z" fill="#EEF1F3" stroke="#8B97A3" strokeWidth={2} /><path d="M-22 -9H-2V0H-23ZM2 -9H22L23 0H2Z" fill="#C4CCD3" />
  <g stroke="#EEF1F3" strokeWidth={12} strokeLinecap="round"><path d={`M-17 -80L-29 -58L${-27 + 3 * Math.sin(f / 9 + i)} -42`} fill="none" /><path d={i % 4 === 1 ? `M17 -80L31 -92L${36 + 3 * Math.sin(f / 6)} -110` : "M17 -80L29 -58L27 -42"} fill="none" /></g>
  <path d="M-19 -86Q0 -94 19 -86L17 -44Q0 -39 -17 -44Z" fill="#F7F9FA" stroke="#8B97A3" strokeWidth={2} /><rect x={-9} y={-74} width={18} height={12} rx={2} fill="#6F7E8C" /><circle cy={-104} r={18} fill="#FFFFFF" stroke="#8B97A3" strokeWidth={2} /><path d="M-13 -108Q0 -118 13 -108Q15 -96 9 -93Q0 -90 -9 -93Q-15 -96 -13 -108Z" fill="#D99A2B" /><path d="M-8 -107Q-3 -111 2 -110" stroke="#FFF0C0" strokeWidth={3} strokeLinecap="round" fill="none" />
</g>;
const CRATERS = Array.from({ length: 26 }, (_, i) => { const a = random(`ma${i}`) * 6.283, q = Math.sqrt(random(`mq${i}`)) * 0.88; return { x: Math.cos(a) * q * R, y: Math.sin(a) * q * R, r: 16 + 62 * random(`mr${i}`) ** 2 }; });
const MARIA = [[-250, -190, 250, 170, 1], [-60, -330, 130, 80, 2], [240, 250, 190, 150, 3], [330, -210, 110, 130, 4], [-330, 110, 150, 120, 5], [60, 40, 120, 70, 6]].map(([x, y, a, b, k]) => smooth(Array.from({ length: 14 }, (_, i): Pt => { const t = (i / 14) * 6.283, q = 0.82 + 0.36 * random(`mm${k}${i}`); return [x + Math.cos(t) * a * q, y + Math.sin(t) * b * q]; }), true)).join("");
const Sky: React.FC = () => <><defs><linearGradient id="laSky" gradientUnits="userSpaceOnUse" x1="0" y1="-2600" x2="0" y2="0"><stop offset="0" stopColor="#040817" /><stop offset="0.55" stopColor="#0D1B3C" /><stop offset="1" stopColor="#2B4A78" /></linearGradient></defs><rect x={-4000} y={-6000} width={8000} height={6020} fill="url(#laSky)" /></>;
const Stars: React.FC = () => { const f = useCurrentFrame(); return <>{Array.from({ length: 120 }, (_, i) => <circle key={i} cx={(random(`zx${i}`) - 0.5) * 2600} cy={-1700 + random(`zy${i}`) * 1750} r={1 + 2.2 * random(`zr${i}`) ** 2} fill="#EAF2FF" opacity={0.4 + 0.35 * random(`zo${i}`) + 0.2 * Math.sin(f / 11 + i)} />)}</>; };
const Moon: React.FC = () => {
  const f = useCurrentFrame(), up = 1080 * (1 - ramp(f, -14, c("followed") + 50, out3)), t0 = c("Twelve") - 5, t1 = e("walked");
  return <g transform={`translate(0 ${TOP + R + up})`}>
    <defs><radialGradient id="laMoon" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFDF2" /><stop offset="0.45" stopColor="#DAD8CE" /><stop offset="1" stopColor="#7F8490" /></radialGradient><clipPath id="laDisc"><circle r={R} /></clipPath></defs>
    <Glow id="laHalo" x={0} y={0} r={R * 1.75} c="#BFD4F5" o={0.75} /><circle r={R} fill="url(#laMoon)" />
    <g clipPath="url(#laDisc)"><path d={MARIA} fill="#8E929C" opacity={0.42} />{CRATERS.map((k, i) => <g key={i}><circle cx={k.x} cy={k.y} r={k.r} fill="#8F929A" opacity={0.45} /><path d={`M${k.x - k.r} ${k.y}A${k.r} ${k.r} 0 0 0 ${k.x + k.r} ${k.y}`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.5} /></g>)}</g>
    {Array.from({ length: 12 }, (_, i) => { const at = t0 + ((t1 - t0) * i) / 11, s = springAt(f, at, 13, 190), a = (i - 5.5) * 11.2; return s <= 0 ? null : <g key={i} transform={`rotate(${a}) translate(0 ${-R + 6 - 90 * (1 - s)})`} opacity={clamp01(s * 3)}><ellipse cy={2} rx={34} ry={7} fill="#4A4E58" opacity={0.5} /><Astro s={1.06} f={f} i={i} /></g>; })}
  </g>;
};
const wave = (f: number, y: number, a: number, q: number): Pt[] => Array.from({ length: 61 }, (_, i) => { const x = -2400 + i * 80; return [x, y + a * Math.sin(x / 130 + f / q) + a * 0.5 * Math.sin(x / 61 - f / 19)]; });
const Ocean: React.FC = () => {
  const f = useCurrentFrame(), shine = ramp(f, 0, 90);
  return <>
    <defs><linearGradient id="laSea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={FL}>{([[0, "#2F6C97"], [0.1, "#174A74"], [0.35, "#0B2A4A"], [0.75, "#071A31"], [1, "#0C2A42"]] as [number, string][]).map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</linearGradient><linearGradient id="laShaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFE4FF" stopOpacity={0.4} /><stop offset="1" stopColor="#CFE4FF" stopOpacity={0} /></linearGradient></defs>
    <path d={smooth(wave(f, 0, 15, 14)) + `V${FL + 900}H-2400Z`} fill="url(#laSea)" /><path d={smooth(wave(f, 0, 15, 14))} fill="none" stroke="#DCEBFF" strokeWidth={5} opacity={0.8} />
    {[60, 130, 215, 310].map((y, i) => <path key={y} d={smooth(wave(f + i * 50, y, 12 - i * 2, 17 + i * 3))} fill="none" stroke="#9CC2E6" strokeWidth={3} opacity={0.35 - i * 0.07} strokeDasharray="140 90" />)}
    <g opacity={shine}>{[-420, -150, 110, 380].map((x, i) => <path key={x} d={`M${x - 46} 10H${x + 60}L${x * 1.5 + 190} 1050H${x * 1.5 - 170}Z`} fill="url(#laShaft)" opacity={0.6 + 0.3 * Math.sin(f / 23 + i)} />)}{Array.from({ length: 22 }, (_, i) => { const w = 40 + 160 * random(`gl${i}`), y = 6 + i * 13; return <path key={i} d={`M${(random(`gx${i}`) - 0.5) * (260 + i * 30) - w / 2 + 12 * Math.sin(f / 8 + i)} ${y}h${w}`} stroke="#FFF9E4" strokeWidth={6} strokeLinecap="round" opacity={(0.75 - i * 0.026) * (0.6 + 0.4 * Math.sin(f / 6 + i * 2))} />; })}</g>
  </>;
};
const Walls: React.FC = () => <><path d={`M-3000 900Q-1500 1000 -1250 1500T-980 2350T-560 ${FL + 100}V4200H-3000Z`} fill="#0A2036" /><path d={`M3000 800Q1700 950 1330 1450T960 2300T600 ${FL + 90}V4200H3000Z`} fill="#0A2036" /></>;
/** Deepsea Challenger, 7.3 m tall, dives upright: green slab, the ball at its foot, a wall of lamps. 0,0 = its foot */
const Green: React.FC<{ f: number }> = ({ f }) => <g>
  <path d="M-52 -70L-330 210H60L30 -60Z" fill="url(#laBeam)" opacity={0.55} />
  <rect x={-34} y={-484} width={74} height={420} rx={30} fill="url(#laGreen)" stroke="#2C5A12" strokeWidth={3} /><path d="M10 -470Q38 -462 38 -440V-104Q36 -76 14 -68Z" fill="#1F4A0C" opacity={0.35} /><path d="M-34 -400H40M-34 -300H40M-34 -200H40" stroke="#2C5A12" strokeWidth={3} opacity={0.6} />
  <rect x={-50} y={-410} width={18} height={190} rx={5} fill="#DDE8D2" />{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-44} cy={-396 + i * 27} r={8} fill="#FFFBE0" />)}<path d="M-38 -170L-108 -150L-150 -176" stroke="#C3CDD2" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx={-152} cy={-178} r={12} fill="#FFFBE0" />
  <path d="M-30 -80H36L30 -24H-22Z" fill="#3A4A52" /><circle cx={2} cy={-52} r={39} fill="url(#laSteel)" stroke="#33424C" strokeWidth={3} /><circle cx={-20} cy={-46} r={12} fill="#FFE3A0" stroke="#33424C" strokeWidth={3} /><path d="M-26 -14L-32 0M30 -14L36 0" stroke="#3A4A52" strokeWidth={7} strokeLinecap="round" /><path d="M-4 -484V-506" stroke="#C3CDD2" strokeWidth={5} /><circle cx={-4} cy={-508} r={5 + 2 * Math.sin(f / 4)} fill="#FF6A4A" />
</g>;
/** the white sub of 2019, 4.6 m long and 3.7 m high: a tall white cushion with the ball below. 0,0 = its foot */
const White: React.FC<{ f: number }> = ({ f }) => <g>
  <path d="M-70 -60L-330 170H40L-10 -50Z" fill="url(#laBeam)" opacity={0.5} />
  <path d="M-128 -232Q-150 -228 -152 -190V-92Q-150 -60 -118 -58H118Q150 -60 152 -92V-190Q150 -228 128 -232Q0 -250 -128 -232Z" fill="url(#laWhite)" stroke="#7D8C98" strokeWidth={3} /><path d="M-150 -118Q0 -100 152 -118V-92Q150 -60 118 -58H-118Q-150 -60 -152 -92Z" fill="#93A4B0" opacity={0.55} /><path d="M-60 -238V-60M60 -238V-60" stroke="#A9B7C1" strokeWidth={3} />
  <rect x={-26} y={-262} width={52} height={24} rx={7} fill="#E9EEF1" stroke="#7D8C98" strokeWidth={3} />{[-116, 116].map((x) => <g key={x}><ellipse cx={x} cy={-196} rx={17} ry={26} fill="#2B3A45" /><path d={`M${x - 15} ${-196 + 14 * Math.sin(f)}L${x + 15} ${-196 - 14 * Math.sin(f)}`} stroke="#DCE5EA" strokeWidth={5} /></g>)}
  <circle cy={-48} r={42} fill="url(#laSteel)" stroke="#33424C" strokeWidth={3} />{[-24, 2].map((x) => <circle key={x} cx={x - 4} cy={-44} r={9} fill="#FFE3A0" stroke="#33424C" strokeWidth={3} />)}<path d="M-104 -60V-4H-60M104 -60V-4H60" stroke="#C3CDD2" strokeWidth={7} fill="none" strokeLinecap="round" /><circle cx={-128} cy={-70} r={9} fill="#FFFBE0" /><circle cx={-100} cy={-70} r={9} fill="#FFFBE0" />
</g>;
const key = (f: number, K: Pt[]) => { for (let i = 0; i < K.length - 1; i++) if (f < K[i + 1][0]) return mix(K[i][1], K[i + 1][1], ramp(f, K[i][0], K[i + 1][0])); return K[K.length - 1][1]; };
// who stands where: 0 Walsh, 1 Piccard, 2 Cameron, then the others from the middle outwards
const SLOT = [12, 13, 14, ...Array.from({ length: 27 }, (_, i) => i).filter((i) => i < 12 || i > 14).sort((a, b) => Math.abs(a - 13) - Math.abs(b - 13) || a - b)], WHO = [WALSH, PICCARD, CAMERON, ...Array.from({ length: 24 }, (_, i) => someone(i))];
const when = (i: number) => (i < 2 ? -99 : i === 2 ? c("alone") + 6 : i < 5 ? c("came") + (i - 3) * 7 : i < 7 ? c("do it") + 6 + (i - 5) * 6 : mix(c("Even so"), c("twenty-seven") + 2, (i - 7) / 19));
const BED: Pt[] = [[-3000, FL - 60], [-2000, FL + 6], [-1300, FL + 14], [-700, FL + 4], [0, FL + 2], [700, FL + 6], [1300, FL + 12], [2000, FL], [3000, FL - 70]];
const Bottom: React.FC = () => {
  const f = useCurrentFrame(), green = key(f, [[c("It took") + 6, -1500], [c("alone"), 0], [c("twenty twelve") + 14, 0], [c("twenty twelve") + 56, -1500]]), white = key(f, [[c("twenty nineteen") - 12, -1300], [c("came") + 2, 0], [c("sub one"), 0], [c("could"), -720], [c("do it") + 5, 0], [c("again and") + 8, 0], [c("again and") + 34, -1500]]), n = WHO.filter((_, i) => f >= when(i)).length;
  return <>
    <defs><linearGradient id="laMud" gradientUnits="userSpaceOnUse" x1="0" y1={FL - 40} x2="0" y2={FL + 500}><stop offset="0" stopColor="#C9B58E" /><stop offset="0.12" stopColor="#8D7E66" /><stop offset="0.5" stopColor="#40434A" /><stop offset="1" stopColor="#141E2A" /></linearGradient>
      <linearGradient id="laGreen" x1="0" x2="1"><stop offset="0" stopColor="#C4F04A" /><stop offset="0.45" stopColor="#7CCB2A" /><stop offset="1" stopColor="#3F8A17" /></linearGradient><linearGradient id="laWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#E6ECF0" /><stop offset="1" stopColor="#A9B7C1" /></linearGradient><radialGradient id="laSteel" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#F2F6F8" /><stop offset="1" stopColor="#6B7B87" /></radialGradient><linearGradient id="laBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C4" stopOpacity={0.65} /><stop offset="1" stopColor="#FFF3C4" stopOpacity={0} /></linearGradient></defs>
    <Glow id="laPool" x={0} y={FL - 90} r={mix(620, 1500, ramp(f, c("Then in"), c("twenty-two")))} ry={430} c="#A9D8F0" o={0.55} />
    <g transform={`translate(330 ${FL + 8 + green})`}>{green > -1490 ? <Green f={f} /> : null}</g>
    <g transform={`translate(${mix(-400, -640, ramp(f, c("Even so") - 20, c("Even so") + 20))} ${FL + 8 + white})`} opacity={ramp(f, c("Then in"), c("Then in") + 3, lin)}>{f > c("Then in") ? <White f={f} /> : null}</g>
    <path d={smooth(BED) + `V${FL + 1500}H-3000Z`} fill="url(#laMud)" /><path d={smooth(BED)} fill="none" stroke="#F4E3BC" strokeWidth={5} opacity={0.85} />
    <g fill="#5E5647" opacity={0.6}>{Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={(random(`rk${i}`) - 0.5) * 2600} cy={FL + 26 + 120 * random(`ry${i}`)} rx={10 + 30 * random(`rw${i}`)} ry={4 + 6 * random(`rh${i}`)} />)}</g>
    {WHO.slice(0, n).map((L, i) => { const s = springAt(f, when(i), 14, 200), x = (SLOT[i] - 13) * GAP; return <g key={i} opacity={clamp01(s * 3)}><ellipse cx={x} cy={FL + 9} rx={32} ry={7} fill="#241D14" opacity={0.5} /><Fig x={x} y={FL + 8 - 70 * (1 - s)} h={MAN} look={L} sway={Math.sin(f / 15 + i * 1.7)} arm={i === 2 && f < c("Then in") ? 30 : 0} /></g>; })}
  </>;
};
const Words: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), m = cam.at([0, TOP + 400]), b = cam.at([0, FL - 300]);
  if (f < c("before a third")) return <Label x={m.x} y={Math.min(m.y, 850)} size={118} at={c("Twelve")} />;
  if (f < c("It took")) return <Label x={960} y={Math.max(300, b.y)} size={128} at={c("ever")} />;
  if (f < c("Even so")) return <Label x={620} y={270} size={170} color={AMBER} at={c("It took")} text={`${Math.round(52 * ramp(f, c("It took"), e("fifty-two") - 1, out3))} YEARS`} />;
  return <Label x={960} y={400} size={200} color={AMBER} at={c("Even so") + 2} text={`${WHO.filter((_, i) => f >= when(i)).length} PEOPLE`} />;
};
export const Later: React.FC = () => { const f = useCurrentFrame(), z = useDeep(f); return <Rig world={LATER} ease={0.9}>
  <Layer><Sky /></Layer><Layer dz={1.4}><Stars /></Layer>
  <Layer><Moon /><Ocean /></Layer>
  <Layer dz={0.2}><Walls /></Layer>
  <Snow f={f} n={70} o={0.5 * z} up={-0.5} />
  <Layer><Bottom /></Layer>
  <Words />
</Rig>; };
const useDeep = (f: number) => ramp(f, c("before a third") + 14, c("bottom"));
