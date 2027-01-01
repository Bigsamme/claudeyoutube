import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { Burj, Eiffel } from "../../../templates/remotion/Landmarks";
import { Label, Layer, Rig, track, type Track, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks, Ruler } from "../../../templates/remotion/Scale";
import { Snow } from "../../../templates/remotion/ocean/water";
import type { World } from "../../../templates/remotion/storyboard";
import real from "../real.json";
import { Cloud } from "../../example/src/shapes";
import { board, cue, cueEnd, len } from "./film";
import { clamp01, lin, mix, out3, ramp, random } from "../../../templates/remotion/shorts/scene";
import hookTrack from "./tracks/hook.json";
import payoffTrack from "./tracks/payoff.json";

const AMBER = "#FFC21A";
const cx = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });
const none = () => "";

// ---------------------------------------------------------------- 1 hook: one Blender shot (blender/hook.py), kilometres. Rulers stand in its real water
const HK = hookTrack as unknown as Track, PAY = payoffTrack as unknown as Track, TIP = -10.935 + 8.849;
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("hook"), top = track(HK, [-2.9, -6.9, 0], f), sea = track(HK, [1.25, 0, 0], f), tip = track(HK, [1.25, 0, TIP], f);
  const deep = f >= c("then it hits") - 6 && f < c("so where"), up = ramp(f, c("two whole") - 14, e("kilometers of") - 4, lin);
  return <>
    <Plate name="hook" style={{ filter: "contrast(1.1) saturate(1.14)" }} />
    <Marks>
      {deep ? <Ruler at={top} len={10.935} step={1} parts={2} down t={ramp(f, c("then it hits") - 4, e("eleven kilometers"), lin)} show={none} /> : null}
      {up > 0 ? <><path d={`M${sea.x - 190} ${sea.y}H${sea.x + 190}`} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="24 16" strokeLinecap="round" opacity={up} /><path d={`M${tip.x - 160} ${tip.y}H${tip.x + 60}`} stroke={AMBER} strokeWidth={6} strokeDasharray="24 16" strokeLinecap="round" opacity={up} /><Ruler at={tip} len={-TIP} step={1} t={up} show={none} /></> : null}
    </Marks>
    {f < c("this is a") ? <Label x={540} y={225} size={146} /> : f < c("so where") - 1 ? <>{f < c("then it hits") - 2 ? <Label x={540} y={1120} size={132} at={c("simulation") - 4} /> : <Label x={605} y={1180} size={94} at={c("almost") - 2} color={AMBER} />}</> : <>
      <Label x={540} y={255} size={76} /><Label i={1} x={540} y={1340} size={118} at={c("two whole") - 3} color={AMBER} /></>}
  </>;
};

// ---------------------------------------------------------------- 2 stack: metres, y 0 is the summit, the surface lies 2,086 m above it
const SEA = -2086, B = 828, E = 330;
const STACK: World = { summit_top: { x: 0, y: 0, z: 0.9, at: [0.5, 0.6] }, first_tower: { x: 0, y: -470, z: 1.12 }, second_tower: { x: 0, y: -1230, z: 1.05 }, eiffel_tip: { x: 0, y: SEA + 215, z: 1.9 }, water_line: { x: 0, y: SEA, z: 0.56, at: [0.5, 0.2] } };
/** drops from above and settles on its stand */
const fallIn = (f: number, at: number) => (f < at - 12 ? 1 : (1 - ramp(f, at - 12, at, (t) => t * t)) + (f > at ? 0.05 * Math.exp(-(f - at) / 5) * Math.abs(Math.sin((f - at) * 0.7)) : 0));
const Lit: React.FC<{ y: number; lit: number }> = ({ y, lit }) => <g transform={`translate(0 ${y})`}><ellipse cx={0} cy={-B * 0.42} rx={300} ry={B * 0.62} fill="url(#halo)" opacity={lit} /><Burj H={B} /><g fill="#FFD98A" opacity={lit}>{Array.from({ length: 120 }, (_, i) => { const h = 0.02 + 0.7 * random(`h${i}`), half = 0.5 * 0.26 * B * (1 - h * 1.18) * 0.82; return <rect key={i} x={(random(`w${i}`) * 2 - 1) * half - 3} y={-h * B} width={6} height={9} opacity={0.35 + 0.65 * random(`o${i}`)} />; })}</g></g>;
const Deck: React.FC<{ y: number; w: number }> = ({ y, w }) => <g transform={`translate(0 ${y})`}><path d={`M${-w / 2} 0H${w / 2}L${w * 0.3} 16H${-w * 0.3}Z`} fill="#3A4452" /><rect x={-w / 2} y={-5} width={w} height={9} rx={4} fill={AMBER} /></g>;
const Freighter: React.FC = () => <g><path d="M-158 -14L-150 20H132L160 -20L120 -14Z" fill="#B63A2E" /><path d="M-156 2L-150 20H132L144 2Z" fill="#7C241D" /><rect x={-140} y={-62} width={42} height={50} fill="#F5F1E6" /><rect x={-134} y={-54} width={30} height={7} fill="#2A4A66" /><rect x={-128} y={-82} width={13} height={22} fill="#F0A93A" />{Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={-86 + i * 22} y={-34} width={20} height={20} fill={["#D9812F", "#2F7FA8", "#C9C2AE", "#3E8E6B"][i % 4]} /><rect x={-86 + i * 22} y={-53} width={20} height={18} fill={["#3E8E6B", "#C9C2AE", "#B34A3A", "#D9812F"][(i * 3) % 4]} /></g>)}</g>;
const Deep: React.FC = () => <>
  <defs>
    <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">{([[0, "#5CC8DE"], [0.03, "#2E9CC4"], [0.08, "#1674A2"], [0.2, "#0D4A74"], [0.36, "#0A2D4C"], [0.55, "#081D33"], [1, "#050F1C"]] as [number, string][]).map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
    <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F86CF" /><stop offset="1" stopColor="#D8EFF8" /></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9FBFF" stopOpacity={0.5} /><stop offset="1" stopColor="#BDEFFF" stopOpacity={0} /></linearGradient>
    <radialGradient id="halo"><stop offset="0" stopColor="#FFE1A0" stopOpacity={0.42} /><stop offset="1" stopColor="#FFE1A0" stopOpacity={0} /></radialGradient>
  </defs>
  <rect x={-4000} y={SEA} width={8000} height={5200} fill="url(#deep)" />
</>;
const Above: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), line = (dy: number, a: number, k: number) => Array.from({ length: 130 }, (_, i) => { const x = -1950 + i * 30; return `${i ? "L" : "M"}${x} ${(SEA + dy + a * (Math.sin(x / 47 * k + f / 9) + 0.6 * Math.sin(x / 21 * k - f / 12))).toFixed(2)}`; }).join("");
  return <><path d={`${line(0, 4, 1)}V${SEA - 2600}H-1950Z`} fill="url(#skyA)" /><path d={line(0, 4, 1)} fill="none" stroke="#FFFFFF" strokeWidth={8 * px} strokeLinejoin="round" /></>;
};
const Pile: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("stack"), a1 = c("on top") + 2, a2 = c("one") + 2, a3 = c("eiffel") + 6, d1 = fallIn(f, a1), d2 = fallIn(f, a2), d3 = fallIn(f, a3), puff = (y: number, at: number, n: number) => f > at && f < at + 40 ? <g key={at} fill="#D8F4FB">{Array.from({ length: n }, (_, i) => { const t = (f - at) / 40, r = random(`p${at}${i}`) * 2 - 1; return <circle key={i} cx={r * (90 + 200 * t)} cy={y - 20 - 260 * t * random(`q${at}${i}`)} r={(3 + 8 * random(`r${i}`)) * (1 - t * 0.5)} opacity={0.75 * (1 - t)} />; })}</g> : null;
  return <>
    <image href={staticFile("deep.webp")} x={-3000} y={-300} width={6000} height={3600} />
    {f > a1 - 14 ? <><Deck y={6} w={250} /><Lit y={-1100 * d1} lit={ramp(f, a1 + 4, a1 + 24)} /></> : null}{puff(0, a1, 26)}
    {f > a2 - 14 ? <><Deck y={-B} w={230} /><Lit y={-B - 1200 * d2} lit={ramp(f, a2 + 4, a2 + 20)} /></> : null}{puff(-B, a2, 26)}
    {f > a3 - 14 ? <><Deck y={-2 * B} w={190} /><g transform={`translate(0 ${-2 * B - 900 * d3})`}><ellipse cx={0} cy={-150} rx={210} ry={230} fill="url(#halo)" opacity={ramp(f, a3, a3 + 18)} /><Eiffel H={E} /></g></> : null}{puff(-2 * B, a3, 22)}
  </>;
};
const Rays: React.FC = () => { const f = useCurrentFrame(); return <g>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = -900 + i * 290 + 22 * Math.sin(f / 40 + i); return <path key={i} d={`M${x} ${SEA + 4}h${60 + 30 * (i % 3)}l-150 ${560 + 130 * (i % 2)}h${-130 - 40 * (i % 3)}Z`} fill="url(#beam)" opacity={0.45 + 0.25 * Math.sin(f / 21 + i * 2)} />; })}</g>; };
const StackMarks: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("stack"), tip = cam.at([0, -2 * B - E]), sea = cam.at([0, SEA]), t = ramp(f, c("and you're") - 2, e("hundred"), lin), gone = 1 - ramp(f, c("a ship") - 3, c("a ship") + 3), s = cam.at([mix(-1500, 260, ramp(f, c("a ship") - 26, e("touch it") + 6, lin)), SEA]);
  return <>
    <Marks><g transform={`translate(${s.x} ${s.y - 8 * s.s + 3 * Math.sin(f / 9)}) scale(${s.s}) rotate(${0.8 * Math.sin(f / 13)})`}><path d="M-160 14Q-420 6 -640 20Q-420 26 -160 24Z" fill="#FFFFFF" opacity={0.7} /><Freighter /></g>
      {t > 0 && gone > 0 ? <g opacity={gone} stroke={AMBER} strokeWidth={8} strokeLinecap="round" fill="none"><path d={`M${tip.x + 110} ${tip.y}V${mix(tip.y, sea.y, t)}`} /><path d={`M${tip.x + 20} ${tip.y}H${tip.x + 150}`} strokeDasharray="16 14" /><path d={`M${tip.x + 80} ${mix(tip.y, sea.y, t) + 24}L${tip.x + 110} ${mix(tip.y, sea.y, t)}L${tip.x + 140} ${mix(tip.y, sea.y, t) + 24}`} strokeLinejoin="round" /></g> : null}</Marks>
    <Label x={540} y={Math.max(230, sea.y - 190)} size={90} at={c("still about") + 2} color={AMBER} />
  </>;
};
const Stack: React.FC = () => <Rig world={STACK}>
  <Layer><Deep /><Rays /></Layer><Layer><Pile /></Layer><Snow o={0.5} /><Layer><Above /><Cloud x={-560} y={SEA - 330} s={1.7} /><Cloud x={520} y={SEA - 250} s={1.3} /></Layer><StackMarks />
</Rig>;

// ---------------------------------------------------------------- 3 rise: a harbour wall in millimetres, y 0 is the old water line. The rise drawn is 6 mm, the upper end of the estimate
const RISE = 6, WALL: World = { water_line: { x: 0, y: 0, z: 3.1, at: [0.5, 0.5] }, finger: { x: 4, y: -4, z: 9.5, at: [0.5, 0.46] }, under_water: { x: 10, y: 95, z: 5 } };
const STONES = Array.from({ length: 9 }, (_, r) => Array.from({ length: 7 }, (_, k) => ({ x: -520 + k * 150 + (r % 2) * 72, y: -430 + r * 104, w: 144, h: 98, t: random(`st${r},${k}`), id: `${r}-${k}` }))).flat();
const Bricks: React.FC = () => <>
  <rect x={-700} y={-600} width={1400} height={1300} fill="#5B5146" />
  {STONES.map((s) => <g key={s.id}><rect x={s.x} y={s.y} width={s.w} height={s.h} rx={9} fill={["#B79F7F", "#A8906F", "#C4AE8C", "#9D8768"][Math.floor(s.t * 4)]} /><path d={`M${s.x + 7} ${s.y + 4}H${s.x + s.w - 7}`} stroke="#E6D3AE" strokeWidth={3} strokeLinecap="round" opacity={0.6} /><path d={`M${s.x + 6} ${s.y + s.h - 4}H${s.x + s.w - 6}`} stroke="#5E4E3B" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={s.x + 8 + (s.w - 16) * random(`a${s.id}${i}`)} cy={s.y + 8 + (s.h - 16) * random(`b${s.id}${i}`)} r={0.8 + 2.4 * random(`c${s.id}${i}`)} fill={i % 2 ? "#7B684F" : "#D9C6A2"} opacity={0.6} />)}</g>)}
  <path d={"M-700 26" + Array.from({ length: 100 }, (_, i) => `L${-700 + i * 14} ${(18 + 14 * random(`al${i}`)).toFixed(1)}`).join("") + "V800H-700Z"} fill="#3F5E36" opacity={0.6} />
</>;
const Board: React.FC = () => { const fine = clamp01((1 / usePx() - 3.5) / 4); return <g><rect x={-62} y={-420} width={36} height={900} rx={3} fill="#F6EFDC" /><rect x={-62} y={-420} width={5} height={900} fill="#D8CDB2" />{Array.from({ length: 700 }, (_, i) => i - 340).filter((i) => Math.abs(i) < 230).map((i) => <path key={i} d={`M-26 ${i}h${i % 10 === 0 ? -20 : i % 5 === 0 ? -13 : -8}`} stroke="#1E2731" strokeWidth={i % 10 === 0 ? 1 : 0.45} opacity={i % 5 ? fine : 1} />)}</g>; };
const FingerPic: React.FC = () => <g>{/* 16 mm thick, lying flat, tip to the left */}
  <path d="M8 -8.2C1.5 -8 -1.6 -4 -1.4 0.4C-1.2 5 2.6 7.8 9 7.8L40 8.6L120 11V-11L46 -8.8Q30 -8.9 8 -8.2Z" fill="#D99A74" /><path d="M9 7.8L40 8.6L120 11V5L42 3.4Q18 4.6 -0.6 3.4C0.6 6.4 4 7.8 9 7.8Z" fill="#B87452" opacity={0.75} />
  <path d="M0.6 -4.2C2.6 -7.4 7 -8.3 15 -7.9C16.6 -6.6 16.4 -4.4 15 -3.4C9 -2.9 4 -3 0.6 -4.2Z" fill="#F6D3BE" stroke="#B87452" strokeWidth={0.4} /><path d="M36 -8.4q2 3 0.6 6M39.5 -8.4q2 3 0.6 6M43 -8.4q1.6 3 0.4 5.6" stroke="#A9663F" strokeWidth={0.55} fill="none" strokeLinecap="round" />
  <path d="M96 -13H200V13H96Q91 0 96 -13Z" fill="#2F6FB5" /><path d="M96 -13Q91 0 96 13" stroke="#1D4E86" strokeWidth={2} fill="none" />
</g>;
const Harbour: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c, e } = cx("rise"), up = RISE * ramp(f, c("it does"), c("than the"), lin), calm = ramp(f, c("it does") - 30, c("it does")), surge = 52 * Math.exp(-Math.abs(f - e("into the sea")) / 26) * Math.sin((f - c("just fell")) / 5.5), amp = mix(5, 0.35, calm);
  const y = (x: number) => -up + surge * (1 - calm) * Math.cos(x / 95) + amp * (Math.sin(x / 34 + f / 10) + 0.5 * Math.sin(x / 15 - f / 8)), top = Array.from({ length: 141 }, (_, i) => { const x = -420 + i * 6; return `${i ? "L" : "M"}${x} ${y(x).toFixed(2)}`; }).join(""), inn = 1 - out3(clamp01((f - c("less") + 10) / 14));
  return <>
    <Bricks /><Board />
    <defs><linearGradient id="green" gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="330"><stop offset="0" stopColor="#7FD6CB" stopOpacity={0.5} /><stop offset="0.25" stopColor="#2FA3A6" stopOpacity={0.6} /><stop offset="1" stopColor="#0B4A5E" stopOpacity={0.93} /></linearGradient></defs>
    <g>{Array.from({ length: 13 }, (_, i) => { const x = -230 + i * 40 + 12 * random(`wd${i}`), h = 60 + 90 * random(`wh${i}`), s = 10 * Math.sin(f / 17 + i); return x > -75 && x < 60 ? null : <path key={i} d={`M${x} 330Q${x + s} ${330 - h * 0.5} ${x + s * 1.8} ${330 - h - 60}Q${x + 12 + s} ${330 - h * 0.5} ${x + 13} 330Z`} fill={i % 2 ? "#2E7A55" : "#4B9A5E"} />; })}</g>
    <path d={`${top}V800H-420Z`} fill="url(#green)" />
    {up > 0.05 ? <path d={`${top}V0H-420Z`} fill={AMBER} opacity={0.42} /> : null}
    <path d={top} fill="none" stroke="#FFFFFF" strokeWidth={7 * px} strokeLinejoin="round" />
    <path d="M-400 0H400" stroke={AMBER} strokeWidth={6 * px} strokeDasharray={`${26 * px} ${18 * px}`} strokeLinecap="round" opacity={ramp(f, c("so the whole"), e("ocean"))} />
    {(() => { const bx = 62 + 190 * ramp(f, c("right") - 8, c("it does") + 8, (q) => q * q), by = y(bx), tilt = (Math.atan2(y(bx + 14) - y(bx - 14), 28) * 180) / Math.PI; return bx < 240 ? <g transform={`translate(${bx} ${by + 5}) rotate(${tilt.toFixed(2)})`}><path d="M0 -44L-24 -12H24Z" fill="#FFFFFF" /><path d="M0 -44L0 -12H24Z" fill="#DCE3EA" /><path d="M-46 -20L-26 6H26L46 -20L0 -11Z" fill="#F7F9FB" /><path d="M0 -11L46 -20L26 6H0Z" fill="#C9D3DD" /></g> : null; })()}
    {inn < 1 ? <g transform={`translate(${9 + 130 * inn} ${8})`}><g transform="translate(0 -15.8)"><FingerPic /></g></g> : null}
    {Array.from({ length: 34 }, (_, i) => { const t = (f / (80 + 60 * random(`bs${i}`)) + random(`bt${i}`)) % 1, x = -170 + 340 * random(`bx${i}`); return <circle key={i} cx={x + 3 * Math.sin(f / 9 + i)} cy={mix(300, 14, t)} r={0.6 + 1.7 * random(`br${i}`)} fill="none" stroke="#DDF8F5" strokeWidth={0.6} opacity={0.8 * Math.sin(Math.PI * t)} />; })}
  </>;
};
const RiseMark: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("rise"), a = cam.at([-8, 0]), b = cam.at([-8, -RISE]), t = ramp(f, c("by less"), c("than the")) * (1 - ramp(f, c("and here's") - 6, c("and here's")));
  return <><Marks>{t > 0 ? <g stroke={AMBER} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={t}><path d={`M${a.x} ${a.y + 92}V${a.y + 12}M${a.x - 18} ${a.y + 32}L${a.x} ${a.y + 10}L${a.x + 18} ${a.y + 32}`} /><path d={`M${b.x} ${b.y - 92}V${b.y - 12}M${b.x - 18} ${b.y - 32}L${b.x} ${b.y - 10}L${b.x + 18} ${b.y - 32}`} /></g> : null}</Marks><Label x={540} y={430} size={84} at={c("less") - 2} /></>;
};
const Rise: React.FC = () => <Rig world={WALL}><Layer><Harbour /></Layer><RiseMark /></Rig>;

// ---------------------------------------------------------------- 4 photo
const Photo: React.FC = () => <Evidence m={real.summit} label="REAL PHOTO, 2012" note="Mount Everest, early morning" from={{ x: 0.52, y: 0.44, z: 1.08 }} to={{ x: 0.58, y: 0.28, z: 1.75 }} n={len("photo") + 10} corner="bl" />;

// ---------------------------------------------------------------- 5 seabed: a sea floor of the Ordovician (y 0), then two continents push it up. World units are pixels at zoom 1
const BED: World = { summit_rock: { x: -560, y: -90, z: 1.25 }, sea_animals: { x: 260, y: -40, z: 1.5 }, new_peak: { x: 260, y: -1960, z: 0.36, at: [0.5, 0.24] } };
const PX0 = 260, PEAK = 2050;
/** the mountain the sea floor becomes: height 0..1 at x */
const RIDGE: [number, number][] = [[-1500, 0], [-1120, 0.1], [-930, 0.24], [-800, 0.22], [-600, 0.44], [-520, 0.42], [-330, 0.68], [-255, 0.66], [-110, 0.9], [0, 1], [95, 0.87], [150, 0.86], [300, 0.62], [380, 0.61], [540, 0.4], [640, 0.42], [830, 0.2], [1010, 0.13], [1400, 0]];
const rise = (x: number) => { const u = x - PX0; if (u <= RIDGE[0][0] || u >= RIDGE[RIDGE.length - 1][0]) return 0; const i = RIDGE.findIndex((q) => q[0] > u), [a, b] = [RIDGE[i - 1], RIDGE[i]]; return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); };
const soft = (x: number) => { const u = (x - PX0) / 780; return Math.exp(-u * u); };
const XS = Array.from({ length: 221 }, (_, i) => -2400 + i * 24);
const BEDS: [number, string][] = [[0, "#DCC79A"], [70, "#C7A979"], [170, "#A98B66"], [300, "#8E7B69"], [450, "#75706C"], [640, "#5F6470"], [860, "#4C5362"], [1100, "#3C4352"]];
const Lily: React.FC<{ x: number; y: number; h: number; f: number; c: string; i: number }> = ({ x, y, h, f, c, i }) => {
  const s = Math.sin(f / 19 + i * 1.9) * 0.1 + 0.07, tx = s * h, arms = 11;
  return <g transform={`translate(${x} ${y})`}><path d={`M0 0Q${tx * 0.15} ${-h * 0.5} ${tx} ${-h}`} stroke="#8D6A48" strokeWidth={h * 0.045} fill="none" strokeLinecap="round" /><path d={`M0 0Q${tx * 0.15} ${-h * 0.5} ${tx} ${-h}`} stroke="#E9CFA4" strokeWidth={h * 0.032} fill="none" strokeDasharray={`${h * 0.022} ${h * 0.012}`} />
    <g transform={`translate(${tx} ${-h}) rotate(${s * 90})`}>{Array.from({ length: arms }, (_, k) => { const a = (k / (arms - 1) - 0.5) * 2, w = Math.sin(f / 13 + k * 0.7 + i) * 0.05, X = (a * 0.62 + w) * h * 0.62, Y = -h * (0.56 - 0.24 * a * a); return <g key={k}><path d={`M0 0C${X * 0.9} ${-h * 0.1} ${X * 1.15} ${Y * 0.55} ${X} ${Y}`} stroke={c} strokeWidth={h * 0.028} fill="none" strokeLinecap="round" /><path d={`M0 0C${X * 0.9} ${-h * 0.1} ${X * 1.15} ${Y * 0.55} ${X} ${Y}`} stroke={c} strokeWidth={h * 0.085} fill="none" strokeDasharray={`${h * 0.008} ${h * 0.018}`} opacity={0.75} /></g>; })}<ellipse cx={0} cy={-h * 0.03} rx={h * 0.055} ry={h * 0.075} fill={c} /></g></g>;
};
const Trilobite: React.FC<{ s?: number; f?: number; c?: string }> = ({ s = 1, f = 0, c = "#6B4A36" }) => <g transform={`scale(${s})`}>{f ? Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-34 + i * 10} 0l${4 * Math.sin(f / 2 + i)} 12`} stroke="#3F2A1E" strokeWidth={3} strokeLinecap="round" />) : null}<path d="M-52 4C-58 -14 -44 -34 -22 -36C10 -40 44 -26 58 4Z" fill={c} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-20 + i * 9} ${-35 + i * i * 0.45}Q${-26 + i * 9} -14 ${-20 + i * 9} 3`} stroke="#2E1D14" strokeWidth={2.6} fill="none" />)}<path d="M-46 -8Q-34 -34 -16 -33" stroke="#B48A66" strokeWidth={4} fill="none" strokeLinecap="round" /><circle cx={-36} cy={-20} r={5} fill="#F2DDB8" /><circle cx={-37} cy={-20} r={2.4} fill="#1B120D" />{f ? <path d={`M-52 -4Q-80 ${-20 + 5 * Math.sin(f / 7)} -96 -6`} stroke="#4A3325" strokeWidth={2.6} fill="none" /> : null}</g>;
const Shell: React.FC<{ x: number; y: number; s: number; r: number; c?: string }> = ({ x, y, s, r, c = "#F0D9B5" }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M0 14C-22 12 -30 -6 -22 -18C-10 -28 10 -28 22 -18C30 -6 22 12 0 14Z" fill={c} stroke="#8C6B48" strokeWidth={2} />{[-16, -8, 0, 8, 16].map((k) => <path key={k} d={`M0 13L${k} -22`} stroke="#A98660" strokeWidth={2} />)}</g>;
/** a star-shaped piece of a sea lily's stem, as geologists find them in limestone */
const Disc: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={13} fill="#F6E6C6" stroke="#8C6B48" strokeWidth={2.4} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -12V-7" stroke="#A98660" strokeWidth={2} transform={`rotate(${i * 30})`} />)}<circle r={3.6} fill="#8C6B48" /></g>;
const BITS = Array.from({ length: 64 }, (_, i) => ({ x: -640 + 1560 * random(`fx${i}`), y: 34 + 420 * random(`fy${i}`) ** 1.3, s: 0.7 + 1.1 * random(`fs${i}`), r: 360 * random(`fr${i}`), k: i % 4 }));
const LILIES = Array.from({ length: 17 }, (_, i) => ({ x: -980 + i * 118 + 46 * random(`lx${i}`), h: 210 + 190 * random(`lh${i}`), c: ["#E4785B", "#F2B65A", "#C65A74", "#EFA07A"][i % 4] }));
const Bed: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c, e } = cx("seabed"), crash = c("then india"), t = ramp(f, crash + 8, e("into the sky") + 2, (q) => q * q * (3 - 2 * q)), jag = ramp(f, crash + 26, e("into the sky"), lin), still = 1 - ramp(f, crash, crash + 16), show = ramp(f, c("more than") - 6, c("hundred"));
  const at = (x: number, d: number) => { const k = mix(soft(x), rise(x), jag), z = Math.max(0.15, 1 - d / 2600); return d - PEAK * t * k * z + 7 * Math.sin(x / 90) * (1 - t) + 4 * Math.sin(x / 37); };
  const line = (d: number) => XS.map((x, i) => `${i ? "L" : "M"}${x} ${at(x, d).toFixed(1)}`).join("");
  const near = mix(1500, 0, ramp(f, crash - 6, crash + 26)), shake = t > 0 && t < 1 ? 7 * Math.sin(f * 2.3) * (1 - t) : 0, snow = ramp(f, c("up into"), e("into the sky") + 8), water = -1150 + 1500 * ramp(f, crash + 10, e("into the sky"));
  return <g transform={`translate(${shake} 0)`}>
    {water < 340 ? <><path d={`M-2600 ${water}` + Array.from({ length: 90 }, (_, i) => `L${-2600 + i * 66} ${(water + 9 * Math.sin(i * 0.9 + f / 8)).toFixed(1)}`).join("") + "V900H-2600Z"} fill="#3FB6C6" opacity={0.2} /><path d={`M-2600 ${water}` + Array.from({ length: 90 }, (_, i) => `L${-2600 + i * 66} ${(water + 9 * Math.sin(i * 0.9 + f / 8)).toFixed(1)}`).join("")} stroke="#FFFFFF" strokeWidth={8 * px} fill="none" opacity={water < 40 ? 0.9 : 0} /></> : null}
    {BEDS.map(([d, col], i) => <path key={d} d={`${line(d)}V4200H-2400Z`} fill={col} stroke={i ? "#3A3129" : "none"} strokeOpacity={0.35} strokeWidth={3} />)}
    {t > 0 ? <path d={`M${PX0} ${at(PX0, 0)}` + XS.filter((x) => x > PX0).map((x) => `L${x} ${at(x, 0).toFixed(1)}`).join("") + `V4200H${PX0 + 260}L${PX0 + 60} ${at(PX0, 0) * 0.55}L${PX0 + 130} ${at(PX0, 0) * 0.75}Z`} fill="#141A26" opacity={0.3 * t} /> : null}
    {snow > 0 ? <g opacity={snow}><path d={XS.filter((x) => Math.abs(x - PX0) < 620).map((x, i) => `${i ? "L" : "M"}${x} ${at(x, 0).toFixed(1)}`).join("") + XS.filter((x) => Math.abs(x - PX0) < 620).reverse().map((x, i) => `L${x} ${(at(x, 0) + Math.max(0, 1 - Math.abs(x - PX0) / 620) * (i % 3 === 0 ? 420 : i % 3 === 1 ? 170 : 260) + 12).toFixed(1)}`).join("") + "Z"} fill="#F7FBFF" /></g> : null}
    <path d={line(0)} fill="none" stroke={t > 0.05 ? AMBER : "#F2E2BC"} strokeWidth={(t > 0.05 ? 11 : 7) * px} strokeLinejoin="round" />
    {/* what the mud keeps */}
    <g>{BITS.map((b, i) => { const o = at(b.x, b.y) - b.y, inn = clamp01(show * 2.2 - random(`fo${i}`)); return <g key={i} transform={`translate(0 ${o.toFixed(1)})`} opacity={(0.4 + 0.6 * inn) * (1 - t * 0.6)}>{inn > 0 && still > 0.5 ? <circle cx={b.x} cy={b.y} r={30 * b.s} fill="none" stroke={AMBER} strokeWidth={4 * inn} opacity={0.9 * inn} /> : null}{b.k === 0 ? <Shell x={b.x} y={b.y} s={b.s * 0.75} r={b.r} /> : b.k === 3 ? <g transform={`translate(${b.x} ${b.y}) rotate(${b.r}) scale(0.42)`}><Trilobite c="#9A7552" /></g> : <Disc x={b.x} y={b.y} s={b.s} />}</g>; })}</g>
    {/* life on the floor */}
    {still > 0 ? <g opacity={still}>{LILIES.map((l, i) => <Lily key={i} i={i} x={l.x} y={at(l.x, 0) + 6} h={l.h} f={f} c={l.c} />)}{[[-420, 0.8, 1.15], [40, 1.1, 1.5], [430, 0.7, 1.25]].map(([x, v, s], i) => { const X = x - f * v; return <g key={i} transform={`translate(${X} ${at(X, 0) - 2})`}><Trilobite s={s} f={f + i * 7} /></g>; })}{[-720, -300, -90, 190, 330, 610].map((x, i) => <Shell key={x} x={x} y={at(x, 0) - 9} s={0.95} r={i * 23 - 40} c={["#F4DDBB", "#F0B9A0", "#E9D9C6"][i % 3]} />)}</g> : null}
    {/* the two continents */}
    {near < 1500 ? <g><path d={`M${-2600 - near} 4000V-40Q${-1900 - near} -130 ${-1480 - near} -30L${-1130 - near} 210L${-1000 - near} 700L${-1200 - near} 1500L${-1000 - near} 4000Z`} fill="#6E5A3F" /><path d={`M${-2600 - near} -40Q${-1900 - near} -130 ${-1480 - near} -30L${-1300 - near} 80Q${-1900 - near} 10 ${-2600 - near} 60Z`} fill="#6F9A4C" /><path d={`M${3200 + near} 4000V-60Q${2300 + near} -150 ${1980 + near} -40L${1640 + near} 200L${1500 + near} 720L${1700 + near} 1500L${1500 + near} 4000Z`} fill="#7A6247" /><path d={`M${3200 + near} -60Q${2300 + near} -150 ${1980 + near} -40L${1810 + near} 80Q${2300 + near} 10 ${3200 + near} 40Z`} fill="#8AA050" /></g> : null}
  </g>;
};
const BedBack: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("seabed"), k = ramp(f, c("then india") + 6, e("seabed") + 6);
  return <><defs><linearGradient id="lagoon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9F0EA" /><stop offset="0.35" stopColor="#5CCBD0" /><stop offset="0.75" stopColor="#2A9DB3" /><stop offset="1" stopColor="#1B7C98" /></linearGradient><linearGradient id="high" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1D67B4" /><stop offset="0.5" stopColor="#6DB4E4" /><stop offset="1" stopColor="#F3E6C9" /></linearGradient><linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFBE0" stopOpacity={0.6} /><stop offset="1" stopColor="#FFFBE0" stopOpacity={0} /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#lagoon)" /><g opacity={1 - k}>{[0, 1, 2, 3, 4].map((i) => { const x = 60 + i * 250 + 30 * Math.sin(f / 30 + i); return <path key={i} d={`M${x} -20h${70 + 34 * (i % 3)}l-300 1250h${-150 - 40 * (i % 2)}Z`} fill="url(#shaft)" opacity={0.5 + 0.25 * Math.sin(f / 17 + i * 2)} />; })}</g><rect width={1080} height={1920} fill="url(#high)" opacity={k} /></>;
};
/** the push from both sides */
const Push: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("seabed"), a = c("india"), k = out3(clamp01((f - a) / 9)), o = k * (1 - ramp(f, c("the seabed") + 4, e("seabed") + 6)), x = mix(-330, 60 + 5 * Math.sin(f / 2), k) + 70 * ramp(f, c("crashed"), e("asia"));
  return o > 0 ? <g opacity={o}>{[1, -1].map((d) => <g key={d} transform={`translate(${d > 0 ? 0 : 1080} 1235) scale(${d} 1) translate(${x} 0)`}><path d="M-60 -52H120V-118L268 0L120 118V52H-60Z" fill={AMBER} stroke="#0E1318" strokeWidth={14} strokeLinejoin="round" paintOrder="stroke" /></g>)}</g> : null;
};
const Seabed: React.FC = () => {
  const { c } = cx("seabed"), f = useCurrentFrame();
  return <Rig world={BED}><Marks><BedBack /></Marks>
    <Layer dz={0.5}><path d={`M-3000 40Q-1500 -190 -700 -60T500 -110T2600 -30V900H-3000Z`} fill="#3E98A6" opacity={0.75 * (1 - ramp(f, c("then india"), c("then india") + 14))} /></Layer>
    <Layer><g opacity={ramp(f, c("seabed"), c("into the"))}><Cloud x={-900} y={-1500} s={2.3} /><Cloud x={1350} y={-1750} s={2} o={0.7} /><Cloud x={1050} y={-820} s={2.6} o={0.7} /></g><Bed /></Layer>
    <Label x={540} y={270} size={100} at={c("more than") + 1} /><Label i={1} x={540} y={385} size={100} at={c("years") - 2} color={AMBER} /><Marks><Push /></Marks></Rig>;
};

// ---------------------------------------------------------------- 6 payoff: the block of ocean again; time runs back into frame 0
const Payoff: React.FC = () => <Plate name="payoff" style={{ filter: "contrast(1.1) saturate(1.14)" }} />;

export const scenes: Record<string, React.FC> = { hook: Hook, stack: Stack, rise: Rise, photo: Photo, seabed: Seabed, payoff: Payoff };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = {
  ...rigSpots(board, { stack: STACK, rise: WALL, seabed: BED }),
  hook: (_, f) => { const p = track(HK, [0, 0, TIP], f); return [p.x, p.y]; },
  photo: { summit_rock: [540, 800] },
  payoff: (_, f) => { const p = track(PAY, [0, 0, TIP], f); return [p.x, p.y]; },
};
