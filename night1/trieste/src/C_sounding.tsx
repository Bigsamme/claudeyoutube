import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { camera, Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Ghost, Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { board, cue, cueEnd } from "./film";
import { Ship } from "./Ship";
import { AMBER, EDGE, Everest, Fig, Glow, type Pt, smooth, Snow } from "./C_kit";

// An old sea chart come alive, in metres and at true scale: H.M.S. Challenger on top, the line of 1875 with 8,184 m paid out, Everest (8,849 m) standing on the same floor, and further along the trench the notch.
const DEEP = 8184, CD = 10916, LX = 13;
export const SOUNDING: World = { challenger_ship: { x: 0, y: -13, z: 11.6, at: [0.5, 0.5] }, line_end: { x: LX, y: DEEP, z: 0.088, at: [0.5, 0.8] }, challenger_deep: { x: 14000, y: CD, z: 0.079, at: [0.5, 0.72] } };
const c = (p: string) => cue("sounding", p), e = (p: string) => cueEnd("sounding", p);
const FLOOR = ([[-40000, 7900], [-26000, 8000], [-19000, 7300], [-14000, 7900], [-9000, 8184], [-5200, 8184], [-2000, 8184], [900, 8184], [2600, 8290], [4400, 8020], [6400, 8420], [8300, 8240], [10200, 8750], [11600, 9500], [12700, 10480], [13350, 10850], [14000, CD], [14600, 10870], [15200, 10520], [16200, 9500], [17400, 8800], [19400, 8420], [22000, 8700], [26000, 8200], [40000, 8000]] as Pt[]);
const INK = "#2B2118", swell = (x: number, f: number) => 1.1 * Math.sin(x / 13 + f / 22) + 0.5 * Math.sin(x / 6.1 - f / 17);
const sea = (y: number, f: number, k = 1, ph = 0) => Array.from({ length: 111 }, (_, i): Pt => { const x = -165 + i * 3; return [x, y + k * swell(x + ph, f)]; });

const MASTS: [number, number][] = [[-20, 37], [2, 41], [22, 32]];
const Challenger: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <g stroke={INK} strokeLinecap="round" fill="none">
      <path d="M-33 -7.4L-49 -12.4" strokeWidth={0.8} />
      <path d={`M-49 -12.4L-20 -36M-42 -10.3L-20 -28M-36 -8.3L-20 -20M-20 -36L2 -40M2 -40L22 -31M22 -31L34 -8M22 -20L38 -13`} strokeWidth={0.16} opacity={0.8} />
      {MASTS.map(([x, h]) => <path key={x} d={`M${x - 4.6} -6.5L${x} ${-h * 0.62}L${x + 4.6} -6.5M${x - 3} -6.5L${x} ${-h * 0.62}L${x + 3} -6.5M${x - 1.5} -6.5L${x} ${-h * 0.62}L${x + 1.5} -6.5M${x - 3.6} -11h7.2M${x - 2.8} -15h5.6M${x - 1.9} -19h3.8M${x - 1.6} ${-h * 0.62}L${x} ${-h * 0.9}L${x + 1.6} ${-h * 0.62}`} strokeWidth={0.14} opacity={0.75} />)}
      {MASTS.map(([x, h]) => <path key={x} d={`M${x} -5V${-h}`} strokeWidth={0.75} stroke="#6B4A2C" />)}
      {MASTS.map(([x, h]) => [0.42, 0.6, 0.77, 0.9].map((q, i) => { const w = (10.5 - 2 * i) * (h / 41); return <g key={`${x}${i}`}><path d={`M${x - w} ${-h * q}H${x + w}`} strokeWidth={0.42} stroke="#4A331F" /><path d={`M${x - w * 0.88} ${-h * q - 0.35}Q${x - w * 0.45} ${-h * q - 1.35} ${x} ${-h * q - 0.55}Q${x + w * 0.45} ${-h * q - 1.35} ${x + w * 0.88} ${-h * q - 0.35}Z`} fill="#F3E8CC" stroke="#A8966E" strokeWidth={0.12} /></g>; }))}
      <path d="M22 -11.5L36 -15.5" strokeWidth={0.45} stroke="#4A331F" /><path d="M22.5 -12.6Q30 -13.9 35.6 -16.2L35.8 -15.3L22.5 -11.4Z" fill="#F3E8CC" stroke="none" />
    </g>
    {/* funnel and smoke */}
    {Array.from({ length: 9 }, (_, i) => { const u = ((f / 100 + i / 9) % 1); return <circle key={i} cx={-9 + 30 * u + 5 * u * Math.sin(i * 2)} cy={-17 - 15 * u ** 0.7} r={1.1 + 5.5 * u} fill="#5B5147" opacity={0.42 * (1 - u) ** 1.2} />; })}
    <path d="M-10.3 -6V-15.6H-7.5V-6Z" fill="#E2C06A" stroke={INK} strokeWidth={0.18} /><path d="M-10.6 -17H-7.2V-15.3H-10.6Z" fill="#2A2420" /><path d="M-8.6 -6V-15.6H-7.5V-6Z" fill="#000" opacity={0.2} />
    {/* hull: clipper bow to the left, counter stern to the right */}
    <path d="M-36.5 -8.6Q-32.5 -5.6 -31.5 2.4H29Q31.5 -1.5 36.4 -4.6L36 -7.4Q12 -5.4 -10 -5.8Q-26 -6.3 -36.5 -8.6Z" fill="#221E1C" stroke="#15110E" strokeWidth={0.25} />
    <path d="M-34.2 -5.4Q-26 -3.6 -10 -3.3Q12 -3 35.4 -4.9L34 -3.5Q12 -1.4 -10 -1.7Q-26 -2 -33 -3.3Z" fill="#EFE5CB" />
    <g fill="#221E1C">{Array.from({ length: 13 }, (_, i) => <rect key={i} x={-27 + i * 4.5} y={-3.2} width={1.3} height={1.15} />)}</g><path d="M-36.5 -8.6Q-26 -6.3 -10 -5.8Q12 -5.4 36 -7.4" fill="none" stroke="#C99B45" strokeWidth={0.42} />
    <path d="M-6 -5.9V-7.6H-1V-5.8ZM8 -5.6V-7.3H14V-5.7Z" fill="#8A6038" stroke={INK} strokeWidth={0.14} /><path d="M36 -7.4V-14.5" stroke={INK} strokeWidth={0.3} /><path d={`M36 -14.4Q38.5 ${-15.2 + 0.4 * Math.sin(f / 6)} 41.5 ${-14.2 + 0.6 * Math.sin(f / 6)}V${-11.2 + 0.6 * Math.sin(f / 6)}Q38.5 ${-12.2 + 0.4 * Math.sin(f / 6)} 36 -11.4Z`} fill="#F6EFDD" stroke={INK} strokeWidth={0.12} /><path d={`M38.4 -14.8V-11.9M36 -13H41.5`} stroke="#C23A2B" strokeWidth={0.6} />
    {/* the winch and its men, the boom that holds the line clear of the side */}
    <path d={`M2 -12L${LX} -13.6`} stroke="#4A331F" strokeWidth={0.55} strokeLinecap="round" /><path d={`M2 -24L${LX} -13.6`} stroke={INK} strokeWidth={0.13} />
    <g transform="translate(4.6 -7.2)"><path d="M-1.7 1.4L-0.9 -1.2M1.7 1.4L0.9 -1.2" stroke={INK} strokeWidth={0.4} /><circle r={1.25} fill="#B07C40" stroke={INK} strokeWidth={0.22} /><g transform={`rotate(${f * 11})`}><path d="M-1.25 0H1.25M0 -1.25V1.25" stroke={INK} strokeWidth={0.18} /></g></g>
    {[[1.9, 0], [7.4, 1], [-3.4, 2], [11.2, 3], [17.4, 4], [-14, 5]].map(([x, i]) => <Fig key={i} x={x} y={-5.7} h={3.3} flip={i === 1} arm={i < 2 ? 55 + 22 * Math.sin(f / 5 + i * 3) : 8} sway={Math.sin(f / 11 + i)} look={{ top: i === 2 ? "#1F2A44" : i % 2 ? "#E9E0CC" : "#27365A", legs: i === 2 ? "#1F2A44" : "#EDE5D2", skin: "#DDA47E", hair: i === 2 ? "#1A2033" : "#3A2618" }} />)}
  </g>
);

const useDepth = () => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), a = c("It ran") - 4, b = e("eight kilometers") - 2;
  const goal = useMemo(() => [a, b].map((t) => camera(board, "sounding", SOUNDING, t, W, H)), [a, b, W, H]), cam = useCam();
  const start = mix(-11, 21, ramp(f, c("lowered") - 4, a, (t) => t * t * 0.4 + t * 0.6)); if (f <= a) return start;
  const y0 = goal[0].at([LX, 21]).y, y1 = goal[1].at([LX, DEEP]).y, o = cam.at([LX, 0]); // the weight keeps its place in the picture while the camera falls back, so it is never lost
  return f >= b ? DEEP : Math.min(DEEP, (mix(y0, y1, ramp(f, a, b)) - o.y) / o.s);
};
const Paper: React.FC = () => {
  const f = useCurrentFrame();
  return <>
    <defs><linearGradient id="soSky" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="0"><stop offset="0" stopColor="#E3CB98" /><stop offset="0.6" stopColor="#F0DFB6" /><stop offset="1" stopColor="#F9EFD3" /></linearGradient></defs>
    <rect x={-60000} y={-20000} width={120000} height={20010} fill="url(#soSky)" />
    <g fill="none" stroke="#A98C58" strokeLinecap="round" opacity={0.55}>{[[-62, -41, 1], [44, -45, 1.2], [70, -27, 0.8], [-84, -21, 0.8]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + f * 0.012} ${y}) scale(${s})`}><path d="M-15 0Q-14 -5 -8 -4Q-6 -10 1 -8Q7 -12 11 -5Q17 -5 16 0" strokeWidth={0.35} fill="#FBF3DC" /><path d="M-13 1.3H10M-8 2.6H14M-10 3.9H4" strokeWidth={0.2} /></g>)}</g>
  </>;
};
const Water: React.FC = () => {
  const f = useCurrentFrame(), z = useCam().view.z, near = clamp01((z - 0.8) / 3);
  return <>
    <defs><linearGradient id="soSea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="11200">{([[0, "#5FA39B"], [0.02, "#3F857F"], [0.08, "#2C666A"], [0.25, "#1F4B56"], [0.5, "#163843"], [0.8, "#102A36"], [1, "#0B1F2B"]] as [number, string][]).map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</linearGradient></defs>
    <path d={`${smooth(sea(0.6, f))}H60000V14000H-60000V0Z`} fill="url(#soSea)" />
    {near > 0 ? <g opacity={near} fill="none" strokeLinecap="round">{[0.6, 4, 8, 12.5, 18, 25, 33].map((y, i) => <path key={i} d={smooth(sea(y, f * (1 - i * 0.08), 1 - i * 0.08, i * 11))} stroke={i ? "#CFE6D6" : "#FFF8E4"} strokeWidth={i ? 0.24 : 0.75} opacity={i ? 0.5 - i * 0.055 : 1} strokeDasharray={i ? `${9 + i} ${5 + i * 2}` : undefined} />)}</g> : null}
  </>;
};
/** the lines of an old chart: courses from a compass point, and depth rings, all through the water */
const Chart: React.FC = () => { const px = usePx(); return <g fill="none" stroke="#D9C48E" strokeWidth={2.2 * px} opacity={0.2}>{[[-6500, 3400], [13500, 4200]].map(([x, y], j) => <g key={j}>{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <path key={i} d={`M${x} ${y}L${x + Math.cos(a) * 26000} ${y + Math.sin(a) * 26000}`} />; })}<circle cx={x} cy={y} r={900} /><circle cx={x} cy={y} r={1150} /></g>)}</g>; };
const hatch = Array.from({ length: 330 }, (_, i) => { const x = -13000 + i * 110, k = FLOOR.findIndex((p) => p[0] > x), [a, b] = [FLOOR[k - 1], FLOOR[k]], y = mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); return `M${x} ${y + 90}l${-90 - 90 * random(`h${i}`)} ${260 + 520 * random(`hh${i}`)}`; }).join("");
const Bed: React.FC = () => {
  const px = usePx(), f = useCurrentFrame(), k = ramp(f, c("One small") - 6, c("even deeper"), (t) => t), lit = springAt(f, c("It's called"), 18, 90), path = smooth(FLOOR);
  return <>
    <defs><linearGradient id="soBed" gradientUnits="userSpaceOnUse" x1="0" y1="7600" x2="0" y2="13500"><stop offset="0" stopColor="#8A6B43" /><stop offset="0.35" stopColor="#5E452B" /><stop offset="1" stopColor="#2A1D13" /></linearGradient></defs>
    <Glow id="soNotch" x={14000} y={10500} r={3300} ry={2500} c={AMBER} o={0.75 * lit} />
    <path d={path + "V22000H-40000Z"} fill="url(#soBed)" /><path d={hatch} stroke="#1E140C" strokeWidth={3 * px} opacity={0.5} strokeLinecap="round" /><path d={path} fill="none" stroke="#F0DDB0" strokeWidth={5 * px} strokeLinejoin="round" />
    {k > 0 ? <path d={smooth(FLOOR.slice(7, 17))} fill="none" stroke={AMBER} strokeWidth={9 * px} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1.01`} /> : null}
    {lit > 0 ? <path d={smooth(FLOOR.slice(12, 21))} fill="none" stroke="#FFE3A0" strokeWidth={(9 + 5 * Math.sin(f / 7)) * px} strokeLinecap="round" opacity={lit} /> : null}
  </>;
};
const Walls: React.FC = () => <path d="M-60000 5200L-22000 5600Q-15000 4300 -11000 5700T-3000 6300T3000 5700T9000 6500T13200 7600T17500 6100T24000 6700T60000 5400V20000H-60000Z" fill="#173641" opacity={0.75} />;
const Line: React.FC = () => {
  const cam = useCam(), f = useCurrentFrame(), D = useDepth(), a = cam.at([LX, -13.6]), b = cam.at([LX, D]), z = a.s, w = Math.max(1.25 * z, 20), far = 1 - clamp01((z - 0.3) / 2), hit = c("before"), puff = ramp(f, hit - 6, hit + 40, (t) => 1 - (1 - t) ** 2), hold = 1 - ramp(f, c("small"), c("southern")), S = cam.at([0, 0]), T = cam.at([14000, 4300]), on = ramp(f, c("That's where") - 74, c("That's where") - 50);
  return <Marks>
    <Ghost at={cam.at([-5300, DEEP])} h={8849} t={ramp(f, c("out for") - 6, c("before") - 4)} o={0.62 * hold} w={0.56}>{(px) => <Everest h={px} />}</Ghost>
    <path d={`M${a.x} ${a.y}V${b.y}`} stroke={EDGE} strokeWidth={8} opacity={0.4} /><path d={`M${a.x} ${a.y}V${b.y}`} stroke="#F7EBCB" strokeWidth={4} />
    {far > 0 ? <g opacity={far}>{Array.from({ length: Math.floor(D / 1000) }, (_, i) => { const q = cam.at([LX, (i + 1) * 1000]); return <path key={i} d={`M${q.x - 13} ${q.y}h26`} stroke="#F7EBCB" strokeWidth={5} strokeLinecap="round" />; })}
      <circle cx={S.x} cy={S.y - 8} r={42} fill="none" stroke="#FFF8E4" strokeWidth={5} /><g transform={`translate(${S.x} ${S.y - 2}) scale(0.95)`}><path d="M-36 -8Q-31 -5 -30 3H28Q31 -2 35 -5L35 -8Z" fill="#1A1614" /><path d="M-20 -7V-32M2 -7V-36M21 -7V-28M-30 -22H-10M-10 -25H14M12 -19H30M-27 -14H-13M-8 -15H12" stroke="#1A1614" strokeWidth={3} /></g></g> : null}
    {puff > 0 && puff < 1 ? <g opacity={(1 - puff) * 0.85} fill="#D9BE88">{Array.from({ length: 12 }, (_, i) => { const r = (random(`pf${i}`) - 0.5) * 2; return <circle key={i} cx={b.x + r * 130 * puff} cy={b.y - 46 * puff * random(`pg${i}`)} r={9 + 24 * puff} />; })}</g> : null}
    <g transform={`translate(${b.x} ${b.y}) scale(${w / 20})`}><path d="M0 -34V-24" stroke={INK} strokeWidth={4} /><path d="M-8 -24H8L10 -8Q9 0 0 3Q-9 0 -10 -8Z" fill="#4A4E55" stroke="#15110E" strokeWidth={2.4} /><path d="M-6 -21H-2L-3 -4Q-6 -5 -7 -8Z" fill="#A9B0B8" /></g>
    {on > 0 ? <g opacity={on}><path d={`M${T.x} ${T.y + 40}V${cam.at([14000, CD]).y - 26}`} stroke="#FFE3A0" strokeWidth={5} strokeDasharray="5 22" strokeDashoffset={-f * 1.6} strokeLinecap="round" /><Glow id="soTiny" x={T.x} y={T.y} r={120} o={0.75} /><circle cx={T.x} cy={T.y - 8} r={62} fill="none" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={4} strokeDasharray="14 11" strokeDashoffset={-f} /><g transform={`translate(${T.x} ${T.y}) scale(4.4)`}><Ship lamp={1} name={false} /></g></g> : null}
  </Marks>;
};
const Words: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), D = useDepth(), a = cam.at([LX, 4300]), n = cam.at([14000, CD]), t = Math.round(D); return f < c("One small") ? <Label x={1010} y={Math.max(250, Math.min(a.y, 620))} size={170} align="l" at={c("ran out") + 6} text={`${t.toString().replace(/\B(?=(\d{3})+$)/g, ",")} m`} /> : <Label x={960} y={n.y - 370} size={124} at={e("Challenger Deep") - 26} color="#FFE3A0" />; };
const Whole: React.FC = () => { const f = useCurrentFrame(), z = useCam().view.z, close = z > 1.2; return <>
  <Layer><Paper /></Layer>
  {close ? <Layer dz={0.3} o={clamp01((z - 5) / 5)}><path d={smooth(sea(-1.2, f * 0.7, 1.2, 40)) + "V60H-165Z"} fill="#7DB7AB" /></Layer> : null}
  <Layer><Water /></Layer><Layer dz={0.25}><Walls /></Layer><Layer><Chart /></Layer>
  <Snow f={f} n={50} o={0.35 * clamp01(1 - z)} k={0.1} color="#E9E2C4" />
  <Layer><Bed />{close ? <g transform={`translate(0 ${swell(0, f) * 0.8}) rotate(${1.5 * Math.sin(f / 24)})`}><Challenger f={f} /></g> : null}</Layer>
  {close ? <Layer dz={-0.06} o={clamp01((z - 5) / 5)}><path d={smooth(sea(2.6, f, 1.1, 22)) + "V90H-165Z"} fill="#3F857F" opacity={0.86} /><path d={smooth(sea(2.6, f, 1.1, 22))} fill="none" stroke="#EAF4E2" strokeWidth={0.45} opacity={0.8} /></Layer> : null}
  <Line /><Words />
</>; };
export const Sounding: React.FC = () => <Rig world={SOUNDING} ease={0.95}><Whole /></Rig>;
