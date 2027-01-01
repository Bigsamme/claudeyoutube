import React from "react";
import { useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { Eiffel } from "../../../templates/remotion/Landmarks";
import { Person } from "../../../templates/remotion/Person";
import { Label, Layer, Rig, track, type Track, usePx } from "../../../templates/remotion/Rig";
import { Ghost, Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { Boulder } from "../../../templates/remotion/shorts/atoms";
import { clamp01, lin, mix, type Pt, ramp, random } from "../../../templates/remotion/shorts/scene";
import { Flats } from "../../example/src/shapes";
import real from "../real.json";
import { board, cue, cueEnd, len } from "./film";
import hookTrack from "./tracks/hook.json";
import payoffTrack from "./tracks/payoff.json";

const AMBER = "#FFC21A", GRADE: React.CSSProperties = { filter: "contrast(1.08) saturate(1.1)" };
const cx = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });
const P = (p: Pt[]) => "M" + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z"; // poly() rounds to 0.1, too coarse for metres
const Grad: React.FC<{ id: string; c: [number, string, number?][]; y1: number; y2: number }> = ({ id, c, y1, y2 }) => <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y1} y2={y2}>{c.map(([o, k, a = 1]) => <stop key={o} offset={o} stopColor={k} stopOpacity={a} />)}</linearGradient>;

// ---------------------------------------------------------------- 1 hook: one Blender shot (blender/hook.py), 1 unit = 10 m. The ghosts stand at true size on its ground
const HK = hookTrack as unknown as Track, PAY = payoffTrack as unknown as Track;
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("hook"), day = ramp(f, c("fifteen-story") - 10, e("fifteen-story") - 2) * (1 - ramp(f, c("within a week") - 4, c("within a week") + 6)), year = ramp(f, c("eiffel") - 14, e("eiffel") + 2);
  return <>
    <Plate name="hook" style={GRADE} />
    <Marks>
      <Ghost at={track(HK, [-3.7, -3, 0], f)} h={5} t={day} o={0.92} w={0.42}>{(h) => <Flats x={-h * 0.21} y={0} w={h * 0.42} h={h} />}</Ghost>
      <Ghost at={track(HK, [0, 0, 0], f)} h={33} t={year} o={0.95} w={0.4}>{(h) => <Eiffel H={h} />}</Ghost>
    </Marks>
    {f < c("one day") ? <Label x={540} y={270} size={150} /> : f < c("but it") ? <Label x={540} y={270} size={112} at={c("fifteen-story")} /> : <><Label x={540} y={235} size={100} at={c("doubled") - 2} /><Label i={1} x={540} y={355} size={100} at={c("eiffel") - 4} color={AMBER} /></>}
  </>;
};

// ---------------------------------------------------------------- 2 photo
const Photo: React.FC = () => <Evidence m={real.smoke} label="REAL PHOTO, 1943" note="Parícutin, Mexico" from={{ x: 0.5, y: 0.52, z: 1.1 }} to={{ x: 0.52, y: 0.72, z: 1.42 }} n={len("photo") + 10} corner="tl" />;

// ---------------------------------------------------------------- 3 inside: the ground cut open. World units are metres for the hill; the depth of the magma is not to scale
const INSIDE: World = { real_cone: { x: 0, y: -70, z: 2.7 }, magma: { x: 0, y: 560, z: 2.3 }, vent: { x: 0, y: -14, z: 3.2 }, pile: { x: 0, y: -34, z: 4.6 }, whole_mountain: { x: 0, y: -100, z: 1.62 } };
const STRATA: [number, string][] = [[0, "#6B4A30"], [16, "#574A45"], [92, "#48464F"], [190, "#525764"], [265, "#3C4350"], [390, "#474F5E"], [500, "#333A48"], [720, "#2A303D"]];
const wob = (x: number, i: number) => (i ? 7 * Math.sin(x / 53 + i * 2.1) + 3 * Math.sin(x / 19 + i) : 0);
const XS = Array.from({ length: 81 }, (_, i) => -800 + i * 20);
const SPECKS = Array.from({ length: 230 }, (_, i) => ({ x: -420 + 840 * random(`sx${i}`), y: 24 + 760 * random(`sy${i}`), w: 5 + 16 * random(`sw${i}`), o: 0.14 + 0.2 * random(`so${i}`) }));
const STALKS = Array.from({ length: 150 }, (_, i) => ({ x: -480 + i * 6.4 + 3 * random(`kx${i}`), h: 7 + 4 * random(`kh${i}`), t: (random(`kt${i}`) - 0.5) * 5 }));
/** the pile of loose pieces, height h: slopes at the angle of rest, a dip on top */
const pile = (h: number): Pt[] => { const r: Pt[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40, x = mix(-1.95, 1.95, u), a = Math.abs(x), y = a < 0.34 ? 0.84 + 0.16 * (a / 0.34) ** 2 : Math.max(0, 1 - (a - 0.34) / 1.61) ** 1.06; r.push([x * h, -h * y - (y > 0.02 ? 0.012 * h * Math.sin(i * 2.3) : 0)]); } return r; };
const Cut: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c, e } = cx("inside"), up = ramp(f, c("magma had") + 4, e("solid ground") - 4, (t) => t * (2 - t) * 0.35 + t * 0.65), tip = mix(500, -4, up), old = f < c("magma had") - 4;
  const grow = ramp(f, c("so it rained"), e("the hole") + 4, lin), big = ramp(f, c("the whole"), c("just the") + 6), h = old ? 112 : mix(mix(0, 34, grow), 150, big), out = !old && up >= 1 ? h * 0.86 : 0, burst = f - e("solid ground") + 6;
  const wide = (y: number) => 7 + 2.4 * Math.sin(y / 31) + 1.4 * Math.sin(y / 11 + 1), top = up >= 1 ? -out : tip, ys = Array.from({ length: 60 }, (_, i) => mix(590, top, i / 59)), nose = up < 1 ? (y: number) => Math.min(1, Math.sqrt(Math.max(0, (y - tip) / 16))) : () => 1;
  const tube = (k: number) => P([...ys.map((y): Pt => [-wide(y) * k * nose(y) + 3 * Math.sin(y / 47), y]), ...[...ys].reverse().map((y): Pt => [wide(y + 9) * k * nose(y) + 3 * Math.sin(y / 47), y])]);
  const cracks = !old && up < 1 ? Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i - 3) * 0.36, l = 16 + 16 * random(`ck${i}${Math.floor(f / 5)}`); return `M${3 * Math.sin(tip / 47)} ${tip}l${Math.cos(a) * l * 0.5 + 2} ${Math.sin(a) * l * 0.5}L${3 * Math.sin(tip / 47) + Math.cos(a) * l} ${tip + Math.sin(a) * l}`; }).join("") : "";
  const S = h / 60 + 0.5, bits = burst > 0 ? Array.from({ length: 130 }, (_, i) => { const n = 44, t = ((f - 0.34 * i * 1.3 + 900) % n) / n, on = burst > ((i * 7) % 44), v = (random(`bv${i}`) * 2 - 1), T = t * 1.9, y0 = -h * 0.8 - 2, vy = 62 + 46 * random(`bw${i}`), x = v * 46 * T * S, y = y0 - (vy * T - 54 * T * T) * S, a = Math.abs(x) / Math.max(1, h), floor = -h * Math.max(0, a < 0.34 ? 0.9 : 1 - (a - 0.34) / 1.61); return on && y < floor + 1 ? { x, y, t, r: (1.1 + 1.9 * random(`br${i}`)) * Math.sqrt(S), i } : null; }).filter((q) => q !== null) : [];
  return <>
    <defs><Grad id="lava" y1={600} y2={-160} c={[[0, "#FF8A1E"], [0.5, "#FF6A14"], [1, "#FFC04A"]]} /><radialGradient id="room"><stop offset="0" stopColor="#FFE08A" /><stop offset="0.45" stopColor="#FF9A2A" /><stop offset="1" stopColor="#D9430F" /></radialGradient><radialGradient id="heat"><stop offset="0" stopColor="#FF7A1E" stopOpacity={0.55} /><stop offset="1" stopColor="#FF5A10" stopOpacity={0} /></radialGradient></defs>
    {STRATA.map(([d, col], i) => <path key={d} d={"M" + XS.map((x) => `${x} ${(d + wob(x, i)).toFixed(1)}`).join("L") + "L800 1500L-800 1500Z"} fill={col} stroke={i ? "#1E232D" : "none"} strokeOpacity={0.45} strokeWidth={2} />)}
    {SPECKS.map((s, i) => <path key={i} d={`M${s.x} ${s.y}l${s.w} ${s.w * 0.16}`} stroke={i % 3 ? "#C9CFDA" : "#141821"} strokeWidth={1.5} strokeLinecap="round" opacity={s.o} />)}
    <ellipse cx={0} cy={610} rx={420} ry={260} fill="url(#heat)" />
    {!old ? <><path d={tube(3.2)} fill="#FF6A14" opacity={0.16} /><path d={tube(1)} fill="url(#lava)" stroke="#7A1E08" strokeWidth={1.6} /><path d={tube(0.4)} fill="#FFE7A0" opacity={0.75} /><path d={cracks} stroke="#FFB03A" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></> : <path d="M-6 600V-90H6V600Z" fill="url(#lava)" stroke="#7A1E08" strokeWidth={1.6} />}
    <path d={P(Array.from({ length: 60 }, (_, i): Pt => { const a = (i / 60) * Math.PI * 2, q = 1 + 0.05 * Math.sin(a * 5 + f / 22) + 0.03 * Math.sin(a * 9 - f / 17); return [205 * Math.cos(a) * q, 610 + 96 * Math.sin(a) * q]; }))} fill="url(#room)" stroke="#7A1E08" strokeWidth={4} />
    {Array.from({ length: 26 }, (_, i) => { const t = (f / (70 + 50 * random(`gt${i}`)) + random(`gs${i}`)) % 1; return <circle key={i} cx={(random(`gx${i}`) * 2 - 1) * 130 * (1 - 0.3 * t)} cy={670 - 120 * t} r={2 + 5 * random(`gr${i}`)} fill="#FFF0B8" opacity={0.75 * Math.sin(Math.PI * t)} />; })}
    {STALKS.filter((s) => Math.abs(s.x) > Math.max(12, 1.9 * h)).map((s, i) => <g key={i} stroke={i % 2 ? "#D9A93F" : "#BE8B2E"} strokeLinecap="round" fill="none"><path d={`M${s.x} 1l${s.t * 0.3} ${-s.h}`} strokeWidth={0.9} /><path d={`M${s.x + s.t * 0.15} ${-s.h * 0.5}q3 -3 4.4 0.6M${s.x + s.t * 0.2} ${-s.h * 0.68}q-3 -2.6 -4.2 1`} strokeWidth={0.7} /></g>)}
    {h > 0.5 ? <g>
      <path d={P(pile(h))} fill="#2B2422" />
      {Array.from({ length: 9 }, (_, i) => (i + 1) / 10).map((k, i) => <path key={i} d={"M" + pile(h * k).slice(1, -1).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")} fill="none" stroke={i % 2 ? "#A3573A" : "#6E564C"} strokeWidth={h * 0.024} strokeLinejoin="round" opacity={0.85} />)}
      {Array.from({ length: 170 }, (_, i) => { const k = Math.sqrt(random(`pk${i}`)), q = pile(h * k), a = q[2 + Math.floor(random(`pa${i}`) * 36)]; return <circle key={i} cx={a[0]} cy={a[1]} r={h * (0.006 + 0.011 * random(`pr${i}`))} fill={["#8B7468", "#57463F", "#B4694A"][i % 3]} />; })}
      <path d={P(pile(h))} fill="none" stroke="#C98B63" strokeWidth={3.5 * px} strokeLinejoin="round" />
      <path d={P([[-h * 0.035 - 2, 2], [-h * 0.05 - 1, -h * 0.84], [h * 0.05 + 1, -h * 0.84], [h * 0.035 + 2, 2]])} fill="url(#lava)" />
    </g> : null}
    {burst > 0 ? <ellipse cx={0} cy={-h * 0.84 - 4} rx={26 * S} ry={34 * S} fill="url(#heat)" /> : null}
    {bits.map((b) => { const hot = clamp01(1.25 - b.t * 1.9); return <g key={b.i}><circle cx={b.x} cy={b.y} r={b.r + 1.1} fill="#FF7A1E" opacity={0.5 * hot} /><path d={P(Array.from({ length: 6 }, (_, k): Pt => { const a = k * 1.047 + f / 6 + b.i, q = b.r * (0.75 + 0.45 * random(`bs${b.i}${k}`)); return [b.x + q * Math.cos(a), b.y + q * Math.sin(a)]; }))} fill={hot > 0.55 ? "#FFD56A" : hot > 0.15 ? "#FF7A24" : "#4A3A34"} stroke={hot > 0.15 ? "none" : "#A98C7C"} strokeWidth={0.35} /></g>; })}
  </>;
};
const Smoke: React.FC<{ x: number; y: number; s: number; f: number; o?: number; dx?: number; n?: number; dark?: string; light?: string }> = ({ x, y, s, f, o = 1, dx = 0.5, n = 34, dark = "#5E5560", light = "#8F8288" }) => <g opacity={o}>{Array.from({ length: n }, (_, i) => ({ i, t: (i / n + f / 260) % 1 })).sort((a, b) => b.t - a.t).map(({ i, t }) => { const r = s * (0.13 + 0.44 * t) * (0.8 + 0.4 * random(`kr${i}`)), X = x + s * (dx * t ** 1.5 * 1.9 + (random(`kx${i}`) - 0.5) * (0.12 + 0.75 * t)), Y = y - s * 2 * t ** 0.85, k = clamp01(t * 14) * clamp01((1 - t) * 4); return <g key={i} opacity={0.93 * k}><circle cx={X} cy={Y} r={r} fill={dark} /><circle cx={X - r * 0.22} cy={Y - r * 0.24} r={r * 0.72} fill={light} opacity={0.55} /></g>; })}</g>;
const Inside: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("inside"), old = f < c("magma had") - 4, big = ramp(f, c("the whole"), c("just the") + 6), on = f > e("solid ground") - 6;
  return <Rig world={INSIDE}>
    <Marks><defs><linearGradient id="eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#27406B" /><stop offset="0.3" stopColor="#7D6E8F" /><stop offset="0.5" stopColor="#F0A870" /><stop offset="1" stopColor="#F6C98C" /></linearGradient></defs><rect width={1080} height={1920} fill="url(#eve)" /></Marks>
    <Layer dz={1.4}><path d="M-2200 20L-900 -20Q-560 -95 -330 -34T160 -52T560 -100T1100 -26L2200 20V500H-2200Z" fill="#6E5F7C" opacity={0.75} /></Layer>
    <Layer>{old ? <Smoke x={0} y={-98} s={95} f={f} /> : on ? <Smoke x={0} y={-6 - 110 * big} s={mix(46, 120, big)} f={f} o={ramp(f, e("solid ground") - 6, e("solid ground") + 16)} /> : null}<Cut /></Layer>
  </Rig>;
};

// ---------------------------------------------------------------- 4 lava: the valley, metres near the town. The volcano stands farther back, in its own sheet; people are drawn 1.4 times too large
const LAVA: World = { whole_mountain: { x: 0, y: -140, z: 0.86 }, lava_front: { x: 640, y: -13, z: 21, at: [0.5, 0.55] }, church: { x: 760, y: -17, z: 13.5, at: [0.5, 0.52] }, ash_cloud: { x: 640, y: -300, z: 2.1 } };
const HOUSES = [[684, 8, 5], [699, 10, 6], [716, 9, 5.4], [733, 10, 6], [787, 10, 6], [803, 9, 5.2], [819, 11, 6.4], [838, 9, 5.4]];
const House: React.FC<{ x: number; w: number; h: number; i: number; lit: number }> = ({ x, w, h, i, lit }) => <g transform={`translate(${x} 0)`}><rect x={-w / 2} y={-h * 0.62} width={w} height={h * 0.62 + 1} fill={["#D9C3A2", "#C9A98A", "#E3D2B4"][i % 3]} /><rect x={w * 0.24} y={-h * 0.62} width={w * 0.26} height={h * 0.62 + 1} fill="#000" opacity={0.16} /><path d={`M${-w * 0.6} ${-h * 0.58}L${-w * 0.3} ${-h}H${w * 0.3}L${w * 0.6} ${-h * 0.58}Z`} fill="#A84B2E" />{[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M${-w * mix(0.3, 0.6, k)} ${-h * mix(1, 0.58, k)}H${w * mix(0.3, 0.6, k)}`} stroke="#73301D" strokeWidth={0.16} />)}<rect x={-w * 0.36} y={-h * 0.42} width={w * 0.17} height={h * 0.42} fill="#4A2E1E" /><rect x={-w * 0.02} y={-h * 0.44} width={w * 0.17} height={h * 0.2} fill={lit > 0.5 ? "#FFD070" : "#39424F"} /></g>;
const Church: React.FC<{ x: number }> = ({ x }) => {
  const arch = (cx0: number, y: number, w: number, h: number, c: string) => <path d={`M${cx0 - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${cx0 + w / 2} ${y - h + w / 2}V${y}Z`} fill={c} />, S = "#A98A72", D = "#7E6351", L = "#C7A98D", K = "#2B2028";
  return <g transform={`translate(${x} 0)`}>
    <rect x={-20} y={-13} width={22} height={14} fill={D} /><path d="M-22 -13L-18 -17H2V-13Z" fill="#6A4A3C" />{[-16, -10, -4].map((q) => <g key={q}>{arch(q, -4, 2.4, 6, K)}</g>)}
    <rect x={-3} y={-15} width={11} height={16} fill={S} /><rect x={5} y={-15} width={3} height={16} fill={D} />{arch(2.2, 0, 4, 8, K)}
    <rect x={-3.8} y={-16} width={12.6} height={1.2} fill={L} /><rect x={-2.2} y={-23.6} width={9.4} height={7.6} fill={S} /><rect x={4.6} y={-23.6} width={2.6} height={7.6} fill={D} />{arch(2.2, -17.2, 2.8, 5.4, K)}{[-1.6, 5.8].map((q) => <rect key={q} x={q} y={-23.4} width={0.8} height={7.2} fill={L} />)}
    <rect x={-3} y={-24.6} width={11} height={1.1} fill={L} /><rect x={-1.2} y={-30.4} width={7.4} height={5.8} fill={S} /><rect x={4.2} y={-30.4} width={2} height={5.8} fill={D} />{arch(2.4, -25.4, 2.2, 4, K)}<rect x={-1.9} y={-31.3} width={8.8} height={0.95} fill={L} />
    <path d="M-0.9 -31.2A3.4 3.6 0 0 1 5.9 -31.2Z" fill={D} /><path d="M2.5 -34.8V-37.6M1.5 -36.6H3.5" stroke={K} strokeWidth={0.42} />
  </g>;
};
const LUMPS = Array.from({ length: 460 }, (_, i) => ({ d: 330 * random(`ld${i}`) ** 1.7, k: random(`lk${i}`), s: 1 + 2.6 * random(`ls${i}`) ** 2, r: 360 * random(`lr${i}`), i }));
/** the lava stream: a wall of cooled blocks with the heat showing between them. X: its front, hot 0..1 */
const Stream: React.FC<{ X: number; hot: number; f: number }> = ({ X, hot, f }) => {
  const H = 14.5, top = (d: number) => H * Math.min(1, Math.sqrt(Math.max(0, d) / 13)) * (0.93 + 0.07 * Math.sin(d / 7)) + 0.9 * Math.sin(d * 0.9) * clamp01(d / 6) + 0.5 * Math.sin(d * 2.3), ds = Array.from({ length: 170 }, (_, i) => i * (i < 70 ? 0.6 : 2.2) - (i < 70 ? 0 : 112));
  return <g><path d={P([[X, 1.5], ...ds.map((d): Pt => [X - d, -Math.max(0, top(d))]), [X - 600, -H], [X - 600, 1.5]])} fill={hot > 0.02 ? "#4A1408" : "#1D1A1C"} /><path d={P([[X, 1.5], ...ds.map((d): Pt => [X - d, -Math.max(0, top(d))]), [X - 600, -H], [X - 600, 1.5]])} fill="#FF6A18" opacity={hot * (0.34 + 0.1 * Math.sin(f / 9))} />
    {LUMPS.map((l) => { const roll = l.i % 9 === 0 && hot > 0.05, t = roll ? (f / (46 + 30 * l.k) + l.k * 5) % 1 : 0, d = roll ? mix(9, -1.6, t) : l.d + 0.6, y = roll ? -Math.max(0.6, top(Math.max(0.1, d))) - 0.7 : -Math.max(0.3, top(d)) * (0.04 + 0.97 * l.k ** 0.8); return <Boulder key={l.i} x={X - d} y={y} s={l.s * (roll ? 0.55 : 1)} rot={l.r + (roll ? t * 320 : 0)} seed={`lv${l.i % 24}`} tone={l.i % 4 ? "grey" : "brown"} />; })}
    <path d={P([[X + 1, 1.5], ...ds.map((d): Pt => [X - d + 0.6, -Math.max(0, top(d)) - 1.4]), [X - 600, -H - 1.4], [X - 600, 1.5]])} fill="#120A0C" opacity={0.5} />
    {hot > 0.02 ? <g opacity={hot} stroke="#FFB43A" strokeLinecap="round" fill="none">{LUMPS.slice(0, 120).map((l) => <path key={l.i} d={`M${X - l.d - 1} ${-Math.max(0.3, top(l.d)) * l.k * 0.92}l${1.3 + l.s * 0.5} ${0.9 - 1.6 * random(`cr${l.i}`)}l${0.8 + l.s * 0.3} ${0.7 - 1.2 * random(`cs${l.i}`)}`} strokeWidth={0.22 + 0.2 * random(`cw${l.i}`)} opacity={0.45 + 0.5 * Math.sin(f / 13 + l.i) ** 2} />)}</g> : null}
  </g>;
};
const zig = (a: Pt, b: Pt, amp: number, seed: string, n = 11) => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n, k = i && i < n ? (random(`${seed}${i}`) - 0.5) * 2 * amp : 0; return [mix(a[0], b[0], t) + k, mix(a[1], b[1], t) + k * 0.35]; }).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const BOLTS: { at: number; a: Pt; b: Pt; c: Pt }[] = [{ at: -3, a: [70, -430], b: [250, -590], c: [190, -430] }, { at: 9, a: [330, -720], b: [150, -520], c: [330, -540] }, { at: 27, a: [60, -380], b: [180, -640], c: [40, -560] }, { at: 44, a: [390, -640], b: [240, -440], c: [420, -470] }, { at: 60, a: [110, -520], b: [320, -660], c: [260, -800] }];
const Valley: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("lava"), bolt = c("lightning"), cold = ramp(f, c("then nine"), c("just stopped") + 6), hot = 1 - cold;
  const X = f < c("it swallowed") ? mix(610, 646, ramp(f, 0, c("it swallowed"), lin)) : mix(646, 826, ramp(f, c("it swallowed"), c("the ash cloud") + 26, lin)), flash = Math.max(0, ...BOLTS.map((b) => { const t = f - bolt - b.at; return t >= 0 ? Math.exp(-t / 3.4) * (0.75 + 0.25 * Math.cos(t * 2.4)) : 0; }));
  const walk = 0.05 * f, gone = 1 - ramp(f, c("it swallowed") + 4, c("it swallowed") + 16), crowd = [647, 650, 652.6, 656];
  return <Rig world={LAVA}>
    <Marks><defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B2544" /><stop offset="0.35" stopColor="#4B466C" /><stop offset="0.6" stopColor="#C0705A" /><stop offset="1" stopColor="#F0A25E" /></linearGradient><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A36" /><stop offset="0.6" stopColor="#2C4A72" /><stop offset="1" stopColor="#6E8BA6" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#dusk)" /><rect width={1080} height={1920} fill="url(#night)" opacity={cold} />
      <g opacity={cold} fill="#FFFFFF">{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={1080 * random(`tx${i}`)} cy={1200 * random(`ty${i}`)} r={1.4 + 2.4 * random(`tr${i}`)} opacity={0.35 + 0.65 * random(`to${i}`) * (1 - random(`ty${i}`) * 0.6)} />)}</g></Marks>
    <Layer dz={1.2}>
      <defs><Grad id="mnt" y1={-300} y2={0} c={[[0, "#3A2B30"], [1, "#5B4450"]]} /><radialGradient id="mouth"><stop offset="0" stopColor="#FFB04A" stopOpacity={0.95} /><stop offset="1" stopColor="#FF5A10" stopOpacity={0} /></radialGradient><radialGradient id="flash"><stop offset="0" stopColor="#E9E2FF" stopOpacity={0.95} /><stop offset="1" stopColor="#B9A8FF" stopOpacity={0} /></radialGradient></defs>
      <path d="M-2400 0L-1300 -60Q-900 -150 -620 -40T300 -30T900 -110T1700 -40L2600 0V400H-2400Z" fill="#5C4C66" opacity={0.8} />
      <Smoke x={0} y={-262} s={300} f={f} o={hot} dx={0.62} n={46} dark="#372F3C" light="#6D5E68" />
      {flash > 0.02 ? <ellipse cx={210} cy={-600} rx={420} ry={330} fill="url(#flash)" opacity={0.5 * flash} /> : null}
      {BOLTS.map((b, i) => { const t = f - bolt - b.at, o = t >= 0 && t < 17 ? Math.min(1, (17 - t) / 7) * (0.82 + 0.18 * Math.cos(t * 2.4)) : 0; return o > 0.03 ? <g key={i} opacity={Math.min(1, o * 1.2)} fill="none" strokeLinejoin="round" strokeLinecap="round">{[[24, "#A08CFF", 0.4], [8, "#FFFFFF", 1]].map(([w, col, q]) => <g key={col} stroke={col as string} strokeWidth={w as number} opacity={q as number}><path d={zig(b.a, b.b, 26, `z${i}`)} /><path d={zig([mix(b.a[0], b.b[0], 0.45), mix(b.a[1], b.b[1], 0.45)], b.c, 18, `y${i}`, 7)} strokeWidth={(w as number) * 0.6} /></g>)}</g> : null; })}
      <path d={P(pile(300).map(([x, y]): Pt => [x, y + 2]))} fill="url(#mnt)" /><path d={P([...pile(300).slice(20), [150, 0]])} fill="#1E161C" opacity={0.32} />
      {Array.from({ length: 13 }, (_, i) => { const k = (i - 6) / 6; return <path key={i} d={`M${k * 95} ${-296 + 10 * Math.abs(k)}Q${k * 210} ${-190} ${k * 480} -22`} stroke={i % 2 ? "#7A5B58" : "#2B2026"} strokeWidth={5} opacity={0.35} fill="none" />; })}
      <ellipse cx={0} cy={-276} rx={190} ry={95} fill="url(#mouth)" opacity={hot * (0.8 + 0.15 * Math.sin(f / 5))} />
      {hot > 0.02 ? <g opacity={hot} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M330 -92Q400 -62 440 -34T640 4" stroke="#FF6A18" strokeWidth={26} opacity={0.35} /><path d="M330 -92Q400 -62 440 -34T640 4" stroke="#FFB03A" strokeWidth={9} /></g> : null}
      {Array.from({ length: 46 }, (_, i) => { const t = (f / 52 + random(`et${i}`)) % 1, v = (random(`ex${i}`) - 0.5) * 2; return <circle key={i} cx={v * 170 * t} cy={-272 - (210 * t - 250 * t * t) * (0.6 + 0.8 * random(`ev${i}`))} r={2.4 + 3 * random(`er${i}`)} fill={t < 0.5 ? "#FFD56A" : "#FF7A24"} opacity={hot * (1 - t * 0.5)} />; })}
      <path d="M-2400 -4L2600 -4V900H-2400Z" fill="#443840" />{Array.from({ length: 150 }, (_, i) => { const x = -700 + 2100 * random(`vx${i}`), y = 6 + 150 * random(`vy${i}`) ** 1.4, h = 13 + 16 * random(`vh${i}`) + y * 0.06; return { x, y, h, i }; }).sort((a, b) => a.y - b.y).map((q) => <path key={q.i} d={`M${q.x} ${q.y - q.h}L${q.x + q.h * 0.27} ${q.y}H${q.x - q.h * 0.27}Z`} fill={["#2A2B33", "#332F38", "#24262F"][q.i % 3]} />)}
    </Layer>
    <Layer>
      <defs><Grad id="soil" y1={0} y2={70} c={[[0, "#6A5232"], [0.12, "#4A3A2A"], [1, "#2A2224"]]} /></defs>
      <path d="M-1500 0H2600V1800H-1500Z" fill="url(#soil)" /><path d="M-1500 0H2600V1800H-1500Z" fill="#182236" opacity={0.45 * cold} />
      {Array.from({ length: 120 }, (_, i) => <path key={i} d={`M${560 + i * 3.4} ${1.5 + 34 * random(`gy${i}`)}h${1 + 2.4 * random(`gw${i}`)}`} stroke={i % 2 ? "#8A6D42" : "#2A2020"} strokeWidth={0.3} strokeLinecap="round" opacity={0.6} />)}
      <Church x={760} />
      {HOUSES.map(([x, w, h], i) => <House key={i} x={x} w={w} h={h} i={i} lit={random(`hl${i}`) * hot} />)}
      {crowd.map((x, i) => { const at = x + walk; return gone > 0 ? <g key={i} opacity={gone}><Person x={at} y={0.6} h={[2.5, 2.2, 1.6, 2.6][i]} pose="walk" t={f * 1.5 + i * 9} lamp={false} outfit={[{ jacket: "#F2EEE2", pants: "#EDE6D6", hat: "#D9B45A", skin: "#A9714B" }, { jacket: "#B23A3A", pants: "#3A3450", hat: "", skin: "#A9714B", hair: "#231712" }, { jacket: "#3E7C8C", pants: "#4A3A2E", hat: "", skin: "#B27A52", hair: "#231712" }, { jacket: "#EDE6D6", pants: "#5A4632", hat: "#C99E45", skin: "#9C6542" }][i]} /></g> : null; })}
      <Stream X={X} hot={hot} f={f} />
    </Layer>
    <Marks><rect width={1080} height={1920} fill="#D9D0FF" opacity={0.2 * flash} /></Marks>
    <Label x={540} y={300} size={118} at={c("nine years") - 1} color={AMBER} />
  </Rig>;
};

// ---------------------------------------------------------------- 5 tower
const Tower: React.FC = () => <Evidence m={real.tower} label="REAL PHOTO, 2026" note="The volcano is still behind it" from={{ x: 0.9, y: 0.36, z: 1.75 }} to={{ x: 0.5, y: 0.5, z: 1 }} n={Math.round(len("tower") * 0.62)} corner="tl" />;

// ---------------------------------------------------------------- 6 payoff: one Blender shot (blender/payoff.py)
const Payoff: React.FC = () => {
  const { c } = cx("payoff"), f = useCurrentFrame();
  return <><Plate name="payoff" style={GRADE} />{f < c("there are") ? <Label x={540} y={270} size={118} at={c("one shot") - 2} /> : <Label x={540} y={270} size={90} at={c("fourteen hundred") - 2} color={AMBER} />}</>;
};

export const scenes: Record<string, React.FC> = { hook: Hook, photo: Photo, inside: Inside, lava: Valley, tower: Tower, payoff: Payoff };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = {
  ...rigSpots(board, { inside: INSIDE, lava: LAVA }),
  hook: (_, f) => { const p = track(HK, [0, 0, 20], f); return [p.x, p.y]; },
  photo: { grown_cone: [470, 1010], real_cone: [470, 1000] },
  tower: { church: [600, 800], old_volcano: [360, 900] },
  payoff: (_, f) => { const p = track(PAY, [0, 0, 24], f); return [p.x, p.y]; },
};
