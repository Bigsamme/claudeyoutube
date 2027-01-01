import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { DepthAxis } from "../../../templates/remotion/Gauge";
import { Fluid, type Sim } from "../../../templates/remotion/Fluid";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Man, type Pose, WALSH } from "../../../templates/remotion/PosedMan";
import { Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Ghost, Marks, Ruler } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { AMBER, cx, Label, lin, MINER, MINER2, Miner, run, stand, WHO } from "./kit";
import leak from "./sims/leak.json";

// The lake, the salt under it and the mine, in metres, y down. Lake bed 3.05 m, working level at 396 m (1,300 ft), rooms 24.4 m high. The other levels are only drawn, never named.
const FT = 0.3048, BED = 10 * FT, FLOOR = 408.4, ROOF = FLOOR - 24.4, WET = { x: 0, lift: 62, house: 84 };
export const MINE = { empty_water: { x: 0, y: 1, z: 26 }, basketball_hoop: { x: 2.35, y: 1.0, z: 205 }, drill_pipe: { x: 0.9, y: 15, z: 70 }, tunnel_lamps: { x: 24, y: 397, z: 17 }, salt_dome: { x: 128, y: 236, z: 1.95 }, tall_tunnel: { x: WET.house, y: 393, z: 31 }, roof_leak: { x: 7, y: 395, z: 33 }, electrician: { x: 21.7, y: FLOOR - 1.35, z: 290 }, elevator_cage: { x: WET.lift - 0.6, y: FLOOR - 2.9, z: 138 } } satisfies World;
const LEVELS: [number, number, number, number][] = [[238, 20, 48, 250], [300, 20, 34, 300], [ROOF, 24.4, -12, 330], [462, 24.4, 20, 290]]; // roof, height, from, to
const SALT = "M-130 960C-115 800 -104 700 -95 620C-90 470 -70 330 -52 200C-44 130 -34 88 10 68C70 46 190 46 250 74C312 104 330 220 352 360C366 460 380 540 388 620C396 700 410 820 420 960Z";

const Earth: React.FC = () => {
  const px = usePx(), far = px > 0.25, near = px < 0.09;
  const seams = useMemo(() => Array.from({ length: 64 }, (_, i) => { const y = 78 + i * 8.6, a = 9 + 7 * random(`sa${i}`), b = random(`sb${i}`) * 6; return { y, d: Array.from({ length: 24 }, (_, j) => { const x = -100 + j * 22; return `${j ? "L" : "M"}${x} ${(y + a * Math.sin(x / 47 + b) + 3 * Math.sin(x / 13 + i)).toFixed(1)}`; }).join(""), w: 0.3 + 1.3 * random(`sw${i}`), dark: random(`sd${i}`) > 0.55 }; }), []);
  const grit = useMemo(() => Array.from({ length: 620 }, (_, i) => { const y = 4 + 410 * random(`gy${i}`), x = -11 + 24 * random(`gx${i}`); return { x, y, r: 0.04 + 0.16 * random(`gr${i}`) ** 2, l: random(`gl${i}`) > 0.5 }; }), []);
  return <>
    <defs><linearGradient id="clay" x1="0" y1="3" x2="0" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6A4A30" /><stop offset="0.03" stopColor="#7C5A3A" /><stop offset="0.07" stopColor="#59514A" /><stop offset="0.3" stopColor="#3C4048" /><stop offset="1" stopColor="#1E232C" /></linearGradient>
      <linearGradient id="salt" x1="0" y1="50" x2="0" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#C9C3BE" /><stop offset="0.35" stopColor="#A9AEBB" /><stop offset="0.7" stopColor="#8089A0" /><stop offset="1" stopColor="#4C566E" /></linearGradient><clipPath id="saltclip"><path d={SALT} /></clipPath></defs>
    <path d="M-900 -2L-420 -1L-330 3L330 3.05L352 0L470 -9L900 -6V1100H-900Z" fill="url(#clay)" />
    {[9, 17, 27, 40, 58].map((y, i) => <path key={y} d={`M-900 ${y}Q-300 ${y + 5} -60 ${y - 1}T430 ${y + 2}T900 ${y}v${3 + i * 1.6}Q430 ${y + 9} 200 ${y + 4}T-900 ${y + 5}Z`} fill={["#8C6A45", "#4B3B30", "#94805F", "#4A4744", "#6E675D"][i]} opacity={0.7} />)}
    <path d={SALT} fill="url(#salt)" stroke="#E9DFD0" strokeWidth={Math.max(0.8, 4 * px)} /><g clipPath="url(#saltclip)">{seams.map((s, i) => <path key={i} d={s.d} stroke={s.dark ? "#4E566A" : "#E4E6EC"} strokeWidth={s.w} opacity={s.dark ? 0.35 : 0.3} fill="none" />)}</g>
    {far ? null : grit.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.l ? "#F4EFE4" : "#15181F"} opacity={0.3} />)}
    {near ? Array.from({ length: 90 }, (_, i) => <path key={i} d={`M${-4 + 9 * random(`px${i}`)} ${3.2 + 22 * random(`py${i}`)}q.2 .1 .5 .02`} stroke={i % 2 ? "#3A281B" : "#B08A5C"} strokeWidth={0.05} fill="none" opacity={0.7} />) : null}
  </>;
};
const Lamp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={6} fill="url(#glow)" /><rect x={-0.5} y={-0.3} width={1} height={0.5} fill="#FFF3CF" /></g>;
const Rooms: React.FC = () => <>
  <defs><radialGradient id="glow"><stop offset="0" stopColor="#FFDE93" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FFC25A" stopOpacity={0.35} /><stop offset="1" stopColor="#FFB040" stopOpacity={0} /></radialGradient><linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2530" /><stop offset="0.6" stopColor="#5A4638" /><stop offset="1" stopColor="#8C6A46" /></linearGradient></defs>
  {LEVELS.map(([y, h, a, b], k) => <g key={k}>
    <rect x={a} y={y} width={b - a} height={h} fill="url(#room)" />
    {Array.from({ length: 40 }, (_, i) => { const x = a + ((b - a) * (i + 0.5)) / 40; return <path key={i} d={`M${x - 5} ${y}l${2 + 3 * random(`c${k}${i}`)} ${0.5 + 1.1 * random(`d${k}${i}`)}l${4 * random(`e${k}${i}`)} -1.3M${x - 4} ${y + h}l2 ${-0.25 - 0.5 * random(`g${k}${i}`)}l3 .6`} fill="#8089A0" stroke="#8089A0" strokeWidth={0.3} />; })}
    {/* pillars of salt standing behind, and the ones that carry the roof */}
    {Array.from({ length: 9 }, (_, i) => a + 24 + i * 38).filter((x) => x < b - 10).map((x, i) => <path key={i} d={`M${x} ${y}h15q-1.6 ${h / 2} 0 ${h}h-15q1.6 ${-h / 2} 0 ${-h}Z`} fill={["#6B6F80", "#737789"][i % 2]} opacity={0.5} />)}
    {k === 2 ? [146, 212, 276].map((x) => <path key={x} d={`M${x} ${y - 1}h24q-3 ${h / 2 + 1} 0 ${h + 2}h-24q3 ${-h / 2 - 1} 0 ${-h - 2}Z`} fill="#98A0B2" stroke="#C7CCD8" strokeWidth={0.4} />) : [0.33, 0.62, 0.86].map((u) => <rect key={u} x={mix(a, b, u)} y={y - 1} width={22} height={h + 2} fill={k < 2 ? "#A9AEBB" : "#7E879D"} />)}
    {Array.from({ length: Math.floor((b - a) / 22) }, (_, i) => <Lamp key={i} x={a + 11 + i * 22} y={y + 2.6} s={k === 2 ? 1.25 : 1.6} />)}
  </g>)}
</>;
/** the salt close to the working level: crystals under the floor and over the roof, tool marks on the wall, a loader, pipes along the wall */
const Close: React.FC = () => {
  const px = usePx(), bits = useMemo(() => Array.from({ length: 1500 }, (_, i) => { const x = -14 + 140 * random(`bx${i}`), dn = random(`bd${i}`) > 0.35, y = dn ? FLOOR + 0.25 + 13 * random(`by${i}`) ** 1.7 : ROOF - 1 - 12 * random(`by${i}`), s = 0.12 + 0.5 * random(`bs${i}`) ** 2, q = random(`bq${i}`) * 3; return { k: i % 3, d: `M${x.toFixed(2)} ${y.toFixed(2)}l${(s * Math.cos(q)).toFixed(2)} ${(s * Math.sin(q) * 0.7).toFixed(2)}l${(-s * 0.5).toFixed(2)} ${(s * 0.55).toFixed(2)}Z` }; }), []);
  const wall = useMemo(() => Array.from({ length: 420 }, (_, i) => { const x = -11 + 88 * random(`ax${i}`), y = FLOOR - 0.3 - 11 * random(`ay${i}`), l = 0.5 + 2.2 * random(`al${i}`); return { k: i % 3, d: `M${x.toFixed(2)} ${y.toFixed(2)}q${(l / 2).toFixed(2)} ${(-0.16 - 0.2 * random(`aq${i}`)).toFixed(2)} ${l.toFixed(2)} 0` }; }), []);
  if (px > 0.2) return null;
  return <>{[0, 1, 2].map((k) => <path key={k} d={bits.filter((b) => b.k === k).map((b) => b.d).join("")} fill={["#E6E9F0", "#59627A", "#C3C9D6"][k]} opacity={0.6} />)}{[0, 1, 2].map((k) => <path key={k} d={wall.filter((b) => b.k === k).map((b) => b.d).join("")} stroke={["#C79A68", "#2A2228", "#8D7A74"][k]} strokeWidth={0.05 + 0.02 * k} fill="none" opacity={0.5} />)}
    <path d={`M-11 ${FLOOR - 4.6}H${WET.lift - 2.6}M-11 ${FLOOR - 4.3}H${WET.lift - 2.6}`} stroke="#1D1A20" strokeWidth={0.11} />{Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${-4 + i * 5.4} ${FLOOR - 4.6})`}><path d="M0 -.3V.6" stroke="#8B7A68" strokeWidth={0.12} /><circle cy={0.75} r={1.5} fill="url(#glow)" /><circle cy={0.75} r={0.13} fill="#FFF3CF" /></g>)}
    <g transform={`translate(33 ${FLOOR})`}><path d="M0 -.7H6.4L7 -1.9H4.9V-3.1H2.6V-1.9H0Z" fill="#D89A1E" stroke="#6E4A0A" strokeWidth={0.07} /><path d="M2.9 -2.85H4.6V-1.95H2.9Z" fill="#26313A" /><path d="M-2.1 -.1L0 -1.6L.3 -.8L-1 -.05Z" fill="#8B929A" />{[1.3, 5.3].map((x) => <g key={x}><circle cx={x} cy={-0.62} r={0.66} fill="#17181C" /><circle cx={x} cy={-0.62} r={0.28} fill="#D89A1E" /></g>)}</g></>;
};
/** the shaft with its cage, from the surface down */
const Lift: React.FC<{ up: number; f: number; full: number }> = ({ up, f, full }) => {
  const y = FLOOR - up, far = usePx() > 0.25;
  return <g><rect x={WET.lift - 2.6} y={-4} width={5.2} height={FLOOR + 4} fill="#1A1C24" opacity={far ? 0.95 : 0.9} /><path d={`M${WET.lift - 2.3} -4V${FLOOR}M${WET.lift + 2.3} -4V${FLOOR}`} stroke="#8B93A2" strokeWidth={0.16} />{Array.from({ length: far ? 0 : 14 }, (_, i) => <path key={i} d={`M${WET.lift - 2.3} ${FLOOR - i * 2.2}h4.6`} stroke="#4B5262" strokeWidth={0.1} />)}
    <path d={`M${WET.lift} -4V${y - 5.6}`} stroke="#C9CED8" strokeWidth={0.1} /><g transform={`translate(${WET.lift} ${y})`}><path d="M-1 -4.6L0 -5.8L1 -4.6" stroke="#F0B02A" strokeWidth={0.16} fill="none" /><rect x={-2.1} y={-4.6} width={4.2} height={4.6} fill="#FFDB8E" opacity={0.95} /><rect x={-2.1} y={-4.6} width={4.2} height={4.6} fill="none" stroke="#F0B02A" strokeWidth={0.24} /><path d="M-2.1 -2.9H2.1M-2.1 0H2.1" stroke="#B27A12" strokeWidth={0.14} />
      <g opacity={full > 0 ? 1 : 0}>{[-1.45, -0.75, 0, 0.72, 1.4].slice(0, Math.ceil(full * 5)).map((x, i) => <Miner key={i} who={WHO[i % 3]} pose={stand(x, -0.08, i % 2 ? 1 : -1)} lamp={0} blink={(f + i * 13) % 70 > 66} />)}</g><path d="M-2.1 -1.25H2.1M-2.1 -.7H2.1" stroke="#F0B02A" strokeWidth={0.07} /></g></g>;
};
const HEAD = (x: number) => <g transform={`translate(${x} -3)`} stroke="#2E333C" strokeWidth={1.3} fill="none"><path d="M-9 0L-2.5 -30H2.5L9 0M-7 -9H7M-5 -18H5M-2.5 -30L5 -18L-7 -9L9 0" /><circle cy={-31} r={3.4} /></g>;

/** water, hoop and player: the lake is as deep as the hoop is high */
const Shallow: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const px = usePx(), s = springAt(f, a - 8, 15, 90), X = 3.15, jump = Math.max(0, Math.sin((f - a) / 9)) * 0.28, P: Pose = { hip: [1.95, BED - 0.9 - jump], lean: 8, dir: 1, hands: [[2.2, BED - 2.1 - jump], [2.42, BED - 2.25 - jump]], feet: [[1.85, BED - 0.04 - jump * 0.8], [2.1, BED - 0.02 - jump * 0.9]], elbows: [1, 1], nod: -20 };
  return <>
    <defs><linearGradient id="lake" x1="0" y1="0" x2="0" y2={BED} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#B98A52" /><stop offset="1" stopColor="#6F4A28" /></linearGradient></defs>
    <rect x={-330} y={0} width={662} height={BED + 0.05} fill="url(#lake)" />
    {px < 0.09 ? Array.from({ length: 70 }, (_, i) => { const x = -14 + 30 * random(`mx${i}`) + Math.sin(f / 40 + i) * 0.2, y = 0.15 + 2.8 * random(`my${i}`); return <circle key={i} cx={x} cy={y} r={0.012 + 0.03 * random(`mr${i}`)} fill="#F3DDB4" opacity={0.5} />; }) : null}
    {s > 0 ? <g opacity={Math.min(1, s * 1.5)} transform={`translate(0 ${(1 - s) * 2.2})`}>
      <path d={`M${X + 0.55} ${BED}V-.3H${X + 0.1}`} stroke="#E8ECF0" strokeWidth={0.12} fill="none" /><rect x={X} y={-1.0} width={0.07} height={1.12} fill="#FFFFFF" stroke="#C4322A" strokeWidth={0.03} /><path d={`M${X} 0H${X - 0.5}`} stroke="#FF6A1A" strokeWidth={0.055} strokeLinecap="round" /><path d={`M${X - 0.48} .03l.08 .42M${X - 0.03} .03l-.08 .42M${X - 0.4} .03l.2 .42M${X - 0.14} .03l-.2 .42M${X - 0.28} .03v.42M${X - 0.44} .2h.38`} stroke="#FFFFFF" strokeWidth={0.018} fill="none" />
      <Man who={{ ...WALSH, top: "#D23A28", topDark: "#9A2216", legs: "#F4EFE4", legsDark: "#CFC8BA", skin: "#8F5A3C", hair: "#1A1210" }} pose={P} /><g transform={`translate(2.5 ${BED - 2.42 - jump}) rotate(${f * 4})`}><circle r={0.12} fill="#E8792B" /><path d="M-.12 0H.12M0 -.12V.12M-.085 -.085Q0 0 -.085 .085M.085 -.085Q0 0 .085 .085" stroke="#3A1E10" strokeWidth={0.014} fill="none" /></g>
    </g> : null}
    <path d={`M-330 0${Array.from({ length: 120 }, (_, i) => `L${-12 + i * 0.22} ${(0.035 * Math.sin(i * 0.9 + f / 7)).toFixed(3)}`).join("")}L332 0`} stroke="#F7E7C6" strokeWidth={Math.max(0.03, 3 * px)} fill="none" />
    <rect x={-330} y={0} width={662} height={BED} fill="#9A6A38" opacity={px < 0.09 ? 0.16 : 0} />
  </>;
};
const Pipe: React.FC = () => { const px = usePx(), w = Math.max(0.18, 4.5 * px); return <><rect x={-w * 1.9} y={BED} width={w * 3.8} height={ROOF - BED} fill="#12141A" opacity={0.75} /><rect x={-w} y={BED - 1.2} width={2 * w} height={ROOF - BED + 1.2} fill="#AEB6BF" /><rect x={-w} y={BED - 1.2} width={w * 0.6} height={ROOF - BED + 1.2} fill="#F0F4F7" />{px < 0.12 ? Array.from({ length: 42 }, (_, i) => <rect key={i} x={-w * 1.35} y={5.5 + i * 9} width={w * 2.7} height={0.75} fill="#79828C" stroke="#2C3138" strokeWidth={0.03} />) : null}</>; };
const Flats: React.FC<{ h: number }> = ({ h }) => { const w = h * 0.72; return <g><rect x={-w / 2} y={-h} width={w} height={h} fill="#8A98A5" /><rect x={-w / 2} y={-h * 1.02} width={w} height={h * 0.03} fill="#5E6B77" />{Array.from({ length: 8 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={`${r}${c}`} x={-w / 2 + w * (0.09 + c * 0.176)} y={-h * (0.965 - r * 0.122)} width={w * 0.115} height={h * 0.07} fill="#3C4A57" />))}{Array.from({ length: 8 }, (_, r) => <path key={r} d={`M${-w / 2} ${-h * (r / 8)}H${w / 2}`} stroke="#5E6B77" strokeWidth={h * 0.006} />)}</g>; };

const Scene: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("mine"), up = 9 * ramp(f, c("elevator") + 2, c("elevator") + 34, (t) => t * t), IN = c("pouring"), wet = ramp(f, IN, c("muddy") + 6, lin), full = ramp(f, c("rushed"), c("elevator"), lin);
  const turn = c("raised") - 4, E = f < turn ? { ...stand(21.4, FLOOR, -1, 0), hands: [[21.0, FLOOR - 1.2], [21.1, FLOOR - 1.05]] as [[number, number], [number, number]] } : null, wave = Math.sin((f - turn) / 3.2), go = Math.max(0, f - c("everyone") + 2) / 30;
  return <>
    <Rooms /><Close /><Lift up={up} f={f} full={full} />
    {/* people at work */}
    {Array.from({ length: 16 }, (_, i) => { const x0 = 30 + i * 7.4 + 3 * random(`wx${i}`), late = f > c("raised") + i, d: 1 | -1 = x0 > WET.lift ? -1 : 1, x = late ? x0 + d * ((f - c("raised") - i) / 30) * 8.5 : x0, gone = (d > 0 && x > WET.lift - 1.6) || (d < 0 && x < WET.lift + 1.6); return gone ? null : <Miner key={i} who={WHO[i % 3]} pose={late ? run(x, FLOOR, f / 2.6 + i, d) : stand(x, FLOOR, i % 2 ? 1 : -1, 0.25 + 0.25 * Math.sin(f / 8 + i))} lamp={1} />; })}
    {wet > 0 ? <path d={`M-12 ${FLOOR}V${FLOOR - 0.95 * wet}${Array.from({ length: 90 }, (_, i) => `L${-12 + i * 0.95} ${(FLOOR - (0.62 * wet + 0.1 * Math.sin(i * 1.3 - f / 3) + 0.05 * Math.sin(i * 3.1 - f / 2)) * clamp01((wet * 88 - i) / 9 + (f > c("raised") ? 1 : 0))).toFixed(2)}`).join("")}V${FLOOR}Z`} fill="#6E4826" stroke="#C99F68" strokeWidth={0.045} /> : null}
    {E ? <Miner who={MINER} pose={E} /> : f < c("everyone") ? <Miner who={MINER} pose={{ ...stand(21.4, FLOOR, 1, 0), hands: [[21.25, FLOOR - 1.2], [21.75 + 0.22 * wave, FLOOR - 2.05]] }} /> : <Miner who={MINER} pose={run(21.4 + go * 21, FLOOR, f / 2.2)} />}
    {!E && f < c("everyone") + 20 ? <g transform={`translate(${f < c("everyone") ? 21.78 + 0.24 * wave : 21.9 + go * 21} ${FLOOR - (f < c("everyone") ? 2.12 : 1.1)})`}><circle r={0.9} fill="url(#glow)" /><rect x={-0.07} y={-0.05} width={0.14} height={0.2} rx={0.03} fill="#D23A28" /><circle r={0.055} cy={0.03} fill="#FFF6D8" /></g> : null}
    {f > c("raised") + 10 ? [0, 1, 2, 3].map((i) => <Miner key={`r${i}`} who={WHO[(i + 1) % 3]} pose={run(24.5 + i * 5.2 + Math.max(0, f - c("everyone")) * 0.42, FLOOR, f / 2.1 + i * 1.7)} />) : null}
    {f > c("raised") ? <Miner who={MINER2} pose={run(WET.lift - 9 + Math.min(8, (f - c("everyone")) * 0.2), FLOOR, f / 2.3)} /> : null}
    {wet > 0 ? <path d={`M-12 ${FLOOR}V${FLOOR - 0.4 * wet}${Array.from({ length: 120 }, (_, i) => `L${-12 + i * 0.72} ${(FLOOR - (0.3 * wet + 0.08 * Math.sin(i * 1.7 - f / 2.4)) * clamp01((wet * 88 - i * 0.75) / 9)).toFixed(2)}`).join("")}V${FLOOR}Z`} fill="#8F6236" stroke="#E2BE8A" strokeWidth={0.035} opacity={0.93} /> : null}
    {wet > 0.2 ? Array.from({ length: 130 }, (_, i) => { const v = 3 + 5 * random(`fv${i}`), x = -11 + ((random(`fx${i}`) * 80 + (f / 30) * v) % 80), y = FLOOR - 0.04 - 0.34 * random(`fy${i}`) * wet; return x > -11 + wet * 82 ? null : <path key={i} d={`M${x.toFixed(2)} ${y.toFixed(3)}q.25 -.05 ${(0.3 + 0.6 * random(`fl${i}`)).toFixed(2)} 0`} stroke={i % 3 ? "#D9B27C" : "#4E321B"} strokeWidth={0.03} fill="none" strokeLinecap="round" opacity={0.75} />; }) : null}
  </>;
};
const Sky: React.FC = () => <><defs><linearGradient id="msky" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#E9DCC4" /><stop offset="0.12" stopColor="#B7CBD6" /><stop offset="0.5" stopColor="#5F90B8" /></linearGradient></defs><rect x={-900} y={-700} width={1800} height={704} fill="url(#msky)" /></>;
const Over: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("mine"), a = c("basketball"), s = c("straight"), dome = c("sits"), t8 = c("tall") - 6, k = cam.at([1.02, BED]), b = cam.at([WET.house, FLOOR]), g = f < s - 4 ? 0 : ramp(f, s - 2, s + 8) * (1 - ramp(f, dome - 16, dome - 6));
  return <>
    <Marks>{f < c("where") ? <Ruler at={k} len={BED} step={BED} parts={10} t={ramp(f, a - 14, a + 14)} side={-1} color="#FFFFFF" show={() => ""} /> : null}
      {f > t8 - 6 && f < c("and now") + 16 ? <><Ghost at={b} h={24} w={0.72} o={0.92} t={ramp(f, t8, c("building"))}>{(h) => <Flats h={h} />}</Ghost></> : null}</Marks>
    {g > 0 ? <DepthAxis at={(v) => cam.at([0, v * FT])} to={1300} value={1300 * ramp(f, s, e("thousand feet"), lin)} x={92} unit="ft" t={g} size={44} /> : null}
    <Label on="mine-1" x={540} y={300} size={170} at={a - 6} color={AMBER} /><Label on="mine-3" x={676} y={300} size={68} at={c("more than")} color={AMBER} /><Label on="mine-5" x={540} y={270} size={118} at={t8 + 4} color={AMBER} />
  </>;
};
export const Mine: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("mine");
  return <Rig world={MINE}><Layer dz={0.0}><Sky /></Layer><Layer><Earth />{HEAD(WET.lift)}<Pipe /><Shallow f={f} a={c("basketball")} /><Scene /></Layer>{f > c("and now") - 18 && f < c("saw") + 20 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, c("electrician"), c("saw") + 16) }}><Fluid sim={leak as unknown as Sim} at={[0, FLOOR]} start={c("and now") - 16} rate={1.3} look={{ deep: [92, 58, 30], shallow: [150, 104, 60], edge: [214, 176, 124], foam: [206, 168, 118], from: 0.34 }} /></div> : null}{f > c("and now") - 8 && f < c("saw") + 20 ? <Layer o={1 - ramp(f, c("electrician"), c("saw") + 16)}>{Array.from({ length: 70 }, (_, i) => { const u = (random(`ja${i}`) + f / 17) % 1; return <path key={i} d={`M${(0.9 * u + (random(`jb${i}`) - 0.5) * 2.3).toFixed(2)} ${(ROOF + 23.5 * u).toFixed(2)}v${(0.6 + 2.2 * random(`jc${i}`)).toFixed(2)}`} stroke={["#F2D9AE", "#5A3A20", "#8A5E34"][i % 3]} strokeWidth={0.09 + 0.12 * random(`jd${i}`)} strokeLinecap="round" opacity={0.85} />; })}{Array.from({ length: 30 }, (_, i) => { const u = (random(`je${i}`) + f / 20) % 1, v = (random(`jf${i}`) - 0.5) * 17; return <circle key={i} cx={1 + v * u} cy={FLOOR - 0.4 - 9 * random(`jg${i}`) * u * (1 - u) * 2} r={0.12 + 0.25 * random(`jh${i}`)} fill={i % 2 ? "#DDB47C" : "#8A5E34"} opacity={0.9} />; })}</Layer> : null}<Over /></Rig>;
};
