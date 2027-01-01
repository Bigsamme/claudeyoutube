import React from "react";
import { useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { Ground } from "../../../templates/remotion/ocean/kit";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Ghost, Level, Marks, Ruler } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { clamp01, Dim, hit, lin, mix, out3, type Pt, ramp, random, TAU } from "../../../templates/remotion/shorts/scene";
import { Boulder } from "../../../templates/remotion/shorts/atoms";
import { Cloud, Everest } from "../../example/src/shapes";
import real from "../real.json";
import { AMBER, bandAt, Crust, DEEP, Farm, INK, mover, type State } from "./crust";
import { board, cue, cueEnd, len } from "./film";

// One camera per act; beats.txt says what moves where. Kilometres everywhere but in the drop.
const cx = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });
const EV = 8.85, MILE = 1.609, FARM = 0.0017; // Everest; the farm is drawn 1.7 times too large
const Sky: React.FC<{ id: string; stops: [number, string][]; top: number; hole?: boolean }> = ({ id, stops, top, hole }) => <><defs><linearGradient id={id} x1="0" y1="1" x2="0" y2="0">{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient></defs><rect x={-400} y={-top} width={800} height={top + 0.02} fill={`url(#${id})`} />{hole ? <><defs><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={stops[0][1]} /><stop offset="0.35" stopColor="#C9764A" /><stop offset="1" stopColor="#5A2A24" /></linearGradient></defs><rect x={-400} y={0} width={800} height={52} fill={`url(#${id}h)`} /></> : null}</>;
const DAY: [number, string][] = [[0, "#E9F1EA"], [0.12, "#BFE0EE"], [0.45, "#79B7DF"], [1, "#2F6FB2"]];
const OLD: [number, string][] = [[0, "#F6C58A"], [0.06, "#E79A5C"], [0.14, "#B8623F"], [0.25, "#5F2F38"], [0.36, "#1F1628"], [0.5, "#090914"], [1, "#07070F"]];

// ---------------------------------------------------------------- 1 hook: fifteen miles, to the farm and back down
/** the depth layers are drawn for this distance; Rig can only come 50 times closer than its home */
const NEAR = { x: 0, y: 0, z: 400, r: 0, o: 0 };
const CUT: World = { deep_line: { x: 0, y: DEEP, z: 44, at: [0.5, 0.735] }, farm_ground: { x: 0.004, y: 0, z: 15500, at: [0.5, 0.5] }, rock_column: { x: 0, y: 9, z: 38 } };
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("hook"), a = c("nobody"), k = ramp(f, a + 14, e("minutes"), out3), st: State = { u: 24.4 * k, uw: 8.2 };
  return <Rig world={CUT} home={NEAR}>
    <Layer><Sky id="hsky" stops={DAY} top={26} /></Layer>
    <Layer dz={0.35}><Cloud x={-8} y={-5.4} s={0.026} o={0.85} /><Cloud x={8.5} y={-3.4} s={0.021} o={0.8} /></Layer>
    <Layer><Crust id="hk" s={st} x0={-26} x1={26} soil="#6E7F45" /><g transform={`scale(${FARM})`}><Farmed f={f} /></g></Layer>
    <HookMarks k={k} />
    <Label x={540} y={160} size={160} color={AMBER} />
  </Rig>;
};
/** the farm only from close by: from far away it is smaller than a pixel */
const Farmed: React.FC<{ f: number; x0?: number }> = ({ f, x0 }) => { const cam = useCam(), o = clamp01((cam.view.z - 380) / 700); return o > 0 ? <g opacity={o}><Farm f={f} x0={x0} /></g> : null; };
const HookMarks: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("hook"), z = cam.view.z, far = clamp01((420 - z) / 300), one = f < c("at vredefort") + 12, G = cam.at([-10.4, 0]), L = cam.at([0, DEEP]), D = cam.at([8.4, 0]), K = cam.at([8.4, 12.26]), s = cam.at([0, 0]), a = c("nobody");
  if (far <= 0) return null;
  return <Marks><g opacity={far}>
    <Level at={L} t={1} />
    {one ? <>
      <Ruler at={G} len={DEEP} step={5 * MILE} t={1} down show={(v) => `${Math.round(v / MILE)} mi`} size={46} />
      <path d={`M${D.x} ${D.y - 2}V${K.y}`} stroke={INK} strokeWidth={24} /><path d={`M${D.x} ${D.y - 2}V${K.y}`} stroke="#DDE6EC" strokeWidth={11} strokeDasharray="30 9" strokeDashoffset={-f * 3} />
      <path d={`M${K.x - 23} ${K.y - 6}H${K.x + 23}L${K.x} ${K.y + 40 + 4 * Math.sin(f)}Z`} fill="#DDE6EC" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g transform={`translate(${D.x} ${D.y}) scale(0.85)`} strokeLinejoin="round"><path d="M-40 0L-9 -96H9L40 0M-29 -34H29M-19 -65H19M-29 -34L19 -65M29 -34L-19 -65" fill="none" stroke={INK} strokeWidth={15} /><path d="M-40 0L-9 -96H9L40 0M-29 -34H29M-19 -65H19M-29 -34L19 -65M29 -34L-19 -65" fill="none" stroke="#F4EFE4" strokeWidth={7} /></g>
      <Ghost at={cam.at([-1.8, DEEP])} h={EV} t={1} o={0.72} w={0.7}>{(px) => <Everest x={0} y={0} h={px} w={0.7} />}</Ghost>
    </> : null}
    {f > a ? <>
      {[-1, 0, 1].map((i) => { const u = (f / 26 + i * 0.33 + 1) % 1, y = mix(L.y - 30, s.y + 210, u); return k > 0.02 && k < 1 || f > a ? <path key={i} d={`M${540 - 58} ${y + 50}L540 ${y}L${540 + 58} ${y + 50}`} fill="none" stroke="#FFF3D0" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" opacity={0.9 * Math.sin(Math.PI * u) * clamp01(k * 3)} /> : null; })}
      <g transform={`translate(${s.x} ${s.y})`}><path d="M-62 0V-46H-10V0Z" fill="#F3EAD8" stroke={INK} strokeWidth={5} /><path d="M-72 -44L-52 -80H-20L0 -44Z" fill="#9C4A34" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M46 0V-46" stroke="#5B4433" strokeWidth={9} /><path d="M6 -46Q14 -86 46 -86Q80 -86 88 -46Q46 -58 6 -46Z" fill="#5E7D42" stroke={INK} strokeWidth={5} /></g>
    </> : null}
  </g></Marks>;
};

// ---------------------------------------------------------------- 2 the real ring
const Space: React.FC = () => <Evidence m={real.ring} label="REAL PHOTO, 2018" note="seen from a satellite" from={{ x: 0.6, y: 0.42, z: 1.5 }} to={{ x: 0.48, y: 0.45, z: 1 }} n={len("space")} corner="bl" />;

// ---------------------------------------------------------------- 3 impact, two billion years ago
const HITS: World = { space_rock: { x: 0, y: -100, z: 25, at: [0.5, 0.36] }, ground_zero: { x: 0, y: 0, z: 9, at: [0.5, 0.56] }, hole_floor: { x: 0, y: 22, z: 10.6, at: [0.5, 0.45] }, middle_peak: { x: 0, y: -4, z: 9.4 } };
const times = () => { const { c, e } = cx("impact"); return { fall: c("from the"), boom: e("seconds") - 3, but: c("but a"), up: c("the floor"), end: len("impact") }; };
const stateAt = (f: number): State => { const t = times(), o = ramp(f, t.boom, t.boom + 40, out3), q = ramp(f, t.up - 2, t.up + 34, out3), w = ramp(f, t.but, t.up, lin); return { b: mix(40 * o - 2.5 * w, 9, q), r: mix(50 * o, 60, q), u: 30 * q, uw: 25, p: 24 * q, pw: 15, shake: 0.5 * o + 0.7 * w * (0.6 + 0.4 * Math.sin(f * 1.9)) }; };
const LUMPS = Array.from({ length: 150 }, (_, i) => ({ s: i % 2 ? 1 : -1, v: 0.75 + 1.5 * random(`ev${i}`), a: 0.62 + 0.5 * random(`ea${i}`), t: 22 * random(`et${i}`), r: 0.5 + 1.5 * random(`er${i}`) ** 2, c: random(`ec${i}`) }));
const Ejecta: React.FC<{ q: number }> = ({ q }) => q < 0 ? null : <g>
  {[-1, 1].map((s) => { const g = out3(clamp01(q / 46)), o = 0.75 * (1 - ramp(q, 40, 130)), x = s * mix(8, 52, g), h = 62 * g; return <path key={s} d={`M${x} 1Q${x + s * 0.18 * h} ${-0.55 * h} ${x + s * 0.72 * h} ${-h}L${x + s * 0.98 * h} ${-0.82 * h}Q${x + s * 0.42 * h} ${-0.36 * h} ${x + s * 7} 1Z`} fill="#8A4A32" opacity={o} />; })}
  {LUMPS.map((p, i) => { const t = q - p.t; if (t < 0) return null; const x = p.s * (6 + 40 * clamp01(p.t / 22)) + p.s * Math.cos(p.a) * p.v * t, y = -Math.sin(p.a) * p.v * 1.5 * t + 0.0105 * t * t; return y > 2 ? null : <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={p.r} fill={p.c > 0.66 ? "#FFB04A" : p.c > 0.33 ? "#A9553A" : "#5B3530"} />; })}
</g>;
const Stars: React.FC = () => { const px = usePx(); return <>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(random(`sx${i}`) - 0.5) * 90} cy={-92 - 90 * random(`sy${i}`)} r={(1.5 + 2.6 * random(`sr${i}`)) * px} fill="#FFFFFF" opacity={0.35 + 0.6 * random(`so${i}`)} />)}</>; };
/** Manhattan lying on its side, 21.6 km long (outline simplified) */
const ISLE: Pt[] = [[0, 0.52], [0.02, 0.3], [0.08, 0.16], [0.2, 0.06], [0.34, 0.02], [0.5, 0.05], [0.66, 0.1], [0.8, 0.2], [0.92, 0.33], [1, 0.42], [0.99, 0.55], [0.9, 0.56], [0.79, 0.62], [0.7, 0.75], [0.58, 0.84], [0.45, 0.9], [0.33, 0.98], [0.22, 0.92], [0.14, 0.78], [0.05, 0.72]];
const isle = (L: number, x: number, y: number) => "M" + ISLE.map(([a, b]) => `${(x + (a - 0.5) * L).toFixed(3)} ${(y + (b - 0.5) * L * 0.2).toFixed(3)}`).join("L") + "Z";
const Impact: React.FC = () => {
  const f = useCurrentFrame(), t = times(), s = stateAt(f), q = f - t.boom, j = 7 * hit(q, 0, 22) * Math.sin(f * 2.3) + (f > t.but && f < t.up ? 3 * Math.sin(f * 2.7) * ramp(f, t.but, t.up) : 0) + 6 * hit(f, t.up, 14) * Math.sin(f * 2.1);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${j}px, ${j * 0.6}px) scale(1.015)` }}><Rig world={HITS} ease={0.5}>
    <Layer><Sky id="isky" stops={OLD} top={250} hole /><Stars /></Layer>
    <Layer dz={0.5}><path d="M-300 0Q-120 -5 -80 -2.5T-30 -3.5T20 -2.2T70 -4T300 -2V6H-300Z" fill="#8E4A38" opacity={1 - ramp(q, 0, 10)} /></Layer>
    <Layer><Ejecta q={q} /><Crust id="im" s={s} x0={-92} x1={92} hot={ramp(q, 2, 14) * 0.95} soil="#A8583A" n={120} /></Layer>
    <ImpactMarks />
    <Names />
  </Rig></div>;
};
const PUFF = Array.from({ length: 64 }, (_, i) => ({ a: random(`ua${i}`) * TAU, r: Math.sqrt(random(`ur${i}`)), s: 0.2 + 0.2 * random(`us${i}`) })).sort((a, b) => b.r - a.r);
const Blaze: React.FC<{ x: number; y: number; r: number; q: number; o: number }> = ({ x, y, r, q, o }) => <g opacity={o}><circle cx={x} cy={y} r={r * 1.9} fill="url(#flare)" />{PUFF.map((p, i) => <circle key={i} cx={x + Math.cos(p.a + q * 0.006) * p.r * r} cy={y + Math.sin(p.a + q * 0.006) * p.r * r * 0.86 - p.r * q * 0.8} r={r * p.s} fill={p.r > 0.86 ? "#8E3A1E" : p.r > 0.68 ? "#D9602A" : p.r > 0.48 ? "#F5922F" : p.r > 0.28 ? "#FFC45A" : "#FFF3CF"} />)}</g>;
const ImpactMarks: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), t = times(), { c, e } = cx("impact"), q = f - t.boom, u = ramp(f, t.fall - 2, t.boom, lin), y = mix(-100, -9, u), R = 11, P = cam.at([0, y]), z = cam.view.z, G = cam.at([0, 0]), hot = ramp(f, t.fall + 4, t.boom - 20), one = f < t.fall + 10, M = cam.at([0, -81.5]);
  const F = cam.at([0, 37]), up = stateAt(f), gone = ramp(f, t.up - 6, t.up + 2);
  return <Marks>
    <defs><linearGradient id="tail" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9B0" stopOpacity="0.95" /><stop offset="0.35" stopColor="#FF9A3C" stopOpacity="0.75" /><stop offset="1" stopColor="#FF6A2A" stopOpacity="0" /></linearGradient><radialGradient id="flare"><stop offset="0.3" stopColor="#FFE2A0" stopOpacity="0.9" /><stop offset="1" stopColor="#FF9A3C" stopOpacity="0" /></radialGradient><radialGradient id="glow"><stop offset="0.55" stopColor="#FFC45A" stopOpacity="0.9" /><stop offset="1" stopColor="#FF7A2A" stopOpacity="0" /></radialGradient></defs>
    {q < 1 ? <>
      <g opacity={hot}><path d={`M${P.x - R * z * 0.98} ${P.y}Q${P.x - R * z * 0.6} ${P.y - R * z * 4} ${P.x} ${P.y - R * z * 8}Q${P.x + R * z * 0.6} ${P.y - R * z * 4} ${P.x + R * z * 0.98} ${P.y}Z`} fill="url(#tail)" /><circle cx={P.x} cy={P.y + R * z * 0.1} r={R * z * 1.45} fill="url(#glow)" /></g>
      <Boulder x={P.x} y={P.y} s={R * z * 0.98} ry={1} seed="vred" tone="brown" rot={-20 + f * 0.16} />
      {f > t.fall ? Array.from({ length: 22 }, (_, i) => { const v = (random(`w${i}`) + f / 8) % 1, X = random(`wx${i}`) * 1080, Y = 2100 - v * 2400; return <path key={i} d={`M${X} ${Y}v${170 + 160 * random(`wl${i}`)}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.26 * ramp(f, t.fall, t.fall + 12)} />; }) : null}
    </> : null}
    {one ? <g opacity={ramp(f, c("manhattan") - 12, c("manhattan")) * (1 - ramp(f, t.fall, t.fall + 9))}><path d={isle(21.6 * M.s, M.x, M.y)} fill="#F4EFE4" fillOpacity={0.88} stroke={INK} strokeWidth={8} strokeLinejoin="round" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${M.x + (i - 5) * 1.62 * M.s} ${M.y - 1.05 * M.s}v${2 * M.s}`} stroke="#8FA3B5" strokeWidth={4} />)}<path d={`M${M.x - 8.6 * M.s} ${M.y}H${M.x + 8 * M.s}`} stroke="#8FA3B5" strokeWidth={5} /></g> : null}
    {one ? <g opacity={1 - ramp(f, t.fall, t.fall + 6)}><Dim a={[P.x - 10.8 * z, cam.at([0, -86]).y]} b={[P.x + 10.8 * z, cam.at([0, -86]).y]} t={ramp(f, c("as wide"), c("manhattan") + 4)} c={AMBER} edge={INK} w={9} bar={26} /></g> : null}
    {q >= -1 && q < 70 ? <Blaze x={G.x} y={G.y - 4 * z * ramp(q, 0, 30)} r={z * 36 * (1 - Math.exp(-(q + 1.6) / 7))} q={q} o={1 - ramp(q, 16, 46)} /> : null}
    {q >= 0 && q < 60 ? <ellipse cx={G.x} cy={G.y} rx={z * 5 * q} ry={z * 3.4 * q} fill="none" stroke="#FFF4DA" strokeWidth={26 * (1 - q / 60)} opacity={0.75 * (1 - q / 60)} /> : null}
    {q >= 0 && q < 9 ? <rect width={1080} height={1920} fill="#FFF3CF" opacity={0.75 * (1 - q / 9)} /> : null}
    {q > 10 ? <g opacity={1 - gone}><Ghost at={F} h={EV} t={ramp(f, c("mount") - 8, e("everest") - 2)} o={0.95} w={0.8}>{(px) => <Everest x={0} y={0} h={px} w={0.8} />}</Ghost><path d={`M${G.x - 47 * z} ${G.y}H${G.x + 47 * z}`} stroke={AMBER} strokeWidth={6} strokeDasharray="26 20" opacity={ramp(f, c("mount") - 6, c("mount") + 4)} /></g> : null}
    {f > t.but && f < t.up + 12 ? Array.from({ length: 34 }, (_, i) => { const s = i % 2 ? 1 : -1, v = clamp01((f - t.but - 50 * random(`st${i}`)) / 34); if (v <= 0 || v >= 1) return null; const X = s * mix(46, 12 + 8 * random(`sq${i}`), v), p = cam.at([X, mover(up).top(X) - 1.4]); return <Boulder key={i} x={p.x} y={p.y} s={z * (0.9 + 1.5 * random(`sz${i}`))} seed={`sl${i % 5}`} tone="brown" rot={f * 9 * s} />; }) : null}
  </Marks>;
};
const Names: React.FC = () => { const cam = useCam(), { c } = cx("impact"), M = cam.at([0, -81.5]); return <Label x={540} y={M.y + 3.6 * M.s + 34} size={104} at={c("manhattan") - 3} />; };

// ---------------------------------------------------------------- 4 the drop: the same movement in water (pixels)
const POOL: World = { middle_peak: { x: 0, y: -90, z: 1.5 }, water_column: { x: 0, y: -150, z: 1.02 } };
const Drop: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("drop"), land = c("water") + 2, sink = ramp(f, land, e("sinks") - 4, out3), jump = ramp(f, c("middle") + 2, e("back up"), out3), J = 330 * (1 - ramp(f, 16, 66)) + 400 * jump, B = 250 * sink * (1 - jump) * (f > land ? 1 : 0);
  const rip = (x: number) => { const a = Math.abs(x); let v = 0; for (const [t0, k] of [[40, 30], [land, 26], [c("middle") + 6, 26]]) { const q = f - t0; if (q > 0) v += k * Math.exp(-q / 46) * Math.exp(-(((a - 150 - q * 9) / 150) ** 2)) * Math.cos((a - q * 9) / 26); } return v; };
  const top = (x: number) => { const q = Math.abs(x) / 215; return (q < 1 ? B * (1 - q * q) : 0) - B * 0.22 * Math.exp(-(((Math.abs(x) - 235) / 42) ** 2)) - J * Math.exp(-((Math.abs(x) / (56 + 26 * (1 - clamp01(J / 330)))) ** 1.5)) + rip(x); };
  const X = Array.from({ length: 181 }, (_, i) => -900 + i * 10), at = (d: number) => "M" + X.map((x) => `${x} ${(top(x) * Math.exp(-d / 190) + d).toFixed(1)}`).join("L"), y = mix(-900, -20, ramp(f, c("think") - 8, land, (t) => t ** 1.5)), bead = ramp(f, c("jumps"), e("back up"), out3);
  const Blob: React.FC<{ y: number; r: number }> = ({ y, r }) => <g transform={`translate(0 ${y})`}><path d={`M0 ${-r * 1.75}Q${r * 0.32} ${-r * 1.05} ${r * 0.8} ${-r * 0.5}A${r} ${r} 0 1 1 ${-r * 0.8} ${-r * 0.5}Q${-r * 0.32} ${-r * 1.05} 0 ${-r * 1.75}Z`} fill="url(#blob)" stroke="#0F4C78" strokeWidth={5} /><ellipse cx={-r * 0.36} cy={-r * 0.05} rx={r * 0.17} ry={r * 0.32} fill="#FFFFFF" opacity={0.85} transform={`rotate(18)`} /></g>;
  return <Rig world={POOL} ease={0.5}>
    <Layer><defs><linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D86B8" /><stop offset="0.6" stopColor="#A9D6E8" /><stop offset="1" stopColor="#F3F1DF" /></linearGradient><linearGradient id="wat" gradientUnits="userSpaceOnUse" x1="0" y1="-420" x2="0" y2="1250"><stop offset="0" stopColor="#BDEBFA" /><stop offset="0.24" stopColor="#4FB2DC" /><stop offset="0.45" stopColor="#1F78B4" /><stop offset="1" stopColor="#0A2C55" /></linearGradient><linearGradient id="blob" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D8F5FF" /><stop offset="0.5" stopColor="#58B8E2" /><stop offset="1" stopColor="#1C6EA8" /></linearGradient></defs><rect x={-1000} y={-1500} width={2000} height={1560} fill="url(#air)" /><rect x={-1000} y={55} width={2000} height={420} fill="#F1F0DF" /></Layer>
    <Layer dz={0.6}>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(random(`bx${i}`) - 0.5) * 1700} cy={-130 - 1050 * random(`by${i}`)} r={40 + 90 * random(`br${i}`)} fill="#FFFFFF" opacity={0.08 + 0.1 * random(`bo${i}`)} />)}</Layer>
    <Layer>
      {f < land ? <Blob y={y} r={62} /> : null}
      <path d={`${at(0)}L900 1700L-900 1700Z`} fill="url(#wat)" />
      {[26, 58, 98, 148, 210, 290, 390, 520, 690, 900].map((d, i) => <path key={d} d={at(d)} fill="none" stroke={i % 2 ? "#0A3C68" : "#D8F5FF"} strokeWidth={i % 2 ? 9 : 5} opacity={0.34 - 0.022 * i} />)}
      <path d={at(0)} fill="none" stroke="#0F4C78" strokeWidth={15} opacity={0.5} /><path d={at(0)} fill="none" stroke="#F4FDFF" strokeWidth={8} strokeLinejoin="round" />
      {Array.from({ length: 24 }, (_, i) => { const q = f - land - 1, s = (random(`px${i}`) - 0.5) * 2, X0 = s * 110 + s * 15 * q, Y0 = -(16 + 12 * random(`pv${i}`)) * q + 0.95 * q * q; return q < 0 || Y0 > 6 ? null : <circle key={i} cx={X0} cy={Y0} r={7 + 12 * random(`pr${i}`)} fill="#CFF1FC" stroke="#1C6EA8" strokeWidth={3} />; })}
      {bead > 0 ? <Blob y={mix(-150, -560, bead)} r={36} /> : null}
    </Layer>
  </Rig>;
};

// ---------------------------------------------------------------- 5 rebound: the same column in rock
const BACK: World = { water_column: { x: 0, y: -8, z: 17 }, rock_mountain: { x: 0, y: 1, z: 9.6 }, crater_middle: { x: 0, y: 7, z: 15.5 } };
const Rebound: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("rebound"), g = ramp(f, 0, e("mountain") - 6, out3), k = ramp(f, c("collapsed") - 2, c("locked")), s: State = { b: mix(9, 1.6, k), r: mix(60, 78, k), u: mix(30 + 4 * g, 14, k), uw: mix(25, 32, k), p: mix(24 + 9 * g, 1.2, k), pw: mix(15, 24, k), shake: mix(0.6, 0.35, k) * (1 + 0.5 * Math.sin(f * 1.7) * (1 - k)) }, cold = ramp(f, c("locked"), e("solid")), j = 6 * hit(f, c("locked"), 12) * Math.sin(f * 2.2);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(0px, ${j}px) scale(1.01)` }}><Rig world={BACK}>
    <Layer><Sky id="rsky" stops={OLD} top={250} hole /></Layer>
    <Layer dz={0.5}><g fill="#7A3F35" opacity={0.7}>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-105 + i * 14} cy={-1 - 8 * random(`dc${i}`) + Math.sin(f / 20 + i)} r={9 + 7 * random(`dr${i}`)} />)}</g></Layer>
    <Layer dz={0.15}><g fill="#A45C42" opacity={0.6}>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-84 + i * 13} cy={3 - 5 * random(`ec${i}`) + Math.sin(f / 16 + i * 2) * 0.7} r={5 + 5 * random(`eq${i}`)} />)}</g></Layer>
    <Layer><Crust id="rb" s={s} x0={-90} x1={90} hot={1 - 0.75 * cold} soil="#8E4A38" n={120} />
      {k > 0 && k < 1 ? <g>{Array.from({ length: 40 }, (_, i) => { const d = i % 2 ? 1 : -1, x = d * mix(3, 20 + 34 * random(`cx${i}`), k), y = mover(s).top(x) - 1 - 9 * Math.sin(Math.PI * k) * random(`cy${i}`); return <circle key={i} cx={x} cy={y} r={0.5 + 1.5 * random(`cr${i}`)} fill={["#F0A132", "#7A3325", "#FFB04A"][i % 3]} />; })}</g> : null}
    </Layer>
  </Rig></div>;
};

// ---------------------------------------------------------------- 6 the scar from above, then two billion years of rain
const ABOVE: World = { crater_middle: { x: 0, y: 0, z: 15 }, whole_crater: { x: 0, y: 4, z: 3.75 }, ring_roots: { x: -9, y: -12, z: 10.5 } };
const RED = { w: 1300, h: 2300, seed: 5, size: 120, cols: ["#4A231F", "#7C3F30", "#A65D40", "#C98459"], ridge: 0.5, relief: 1 }, TAN = { w: 1300, h: 2300, seed: 11, size: 150, cols: ["#7E6A45", "#B29562", "#CDB482", "#E2CFA3"], ridge: 0.1, relief: 0.32 };
const round = (r: number, w: number, seed: string, a0 = 0, a1 = TAU, n = 96) => "M" + Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n), q = r + w * (Math.sin(a * 3 + random(seed) * 9) * 0.5 + Math.sin(a * 7 + random(seed + "b") * 9) * 0.3 + Math.sin(a * 13 + random(seed + "c") * 9) * 0.2); return `${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`; }).join("L");
const RINGS: [number, number][] = [[24, 2], [43, 2.2], [66, 2.6], [92, 3], [126, 3]];
const VAAL = "M-150 -30Q-120 -14 -96 -20T-58 -8Q-44 0 -38 -10Q-34 -20 -26 -22T-14 -20T0 -26T12 -34T30 -44T62 -60T110 -78T160 -110";
const STREAMS = ["M-20 -34Q-30 -60 -22 -86T-40 -150", "M28 -40Q50 -20 78 -24T150 0", "M-38 -8Q-60 30 -52 70T-80 160", "M10 30Q24 60 14 92T40 190", "M40 10Q70 40 96 44T160 80"];
const Fields: React.FC = () => <g>{Array.from({ length: 520 }, (_, i) => { const x = (random(`qx${i}`) - 0.5) * 150, y = (random(`qy${i}`) - 0.5) * 210, r = Math.hypot(x, y), nw = x + y < 10; return r > 23 && r < 42 && nw ? null : <rect key={i} x={x} y={y} width={2.4 + 3.4 * random(`qw${i}`)} height={2 + 3 * random(`qh${i}`)} transform={`rotate(${-14 + 8 * random(`qr${i}`)} ${x} ${y})`} fill={["#EAD9AE", "#A98F5C", "#C2A56C", "#8E8B55"][i % 4]} opacity={0.8} />; })}</g>;
const Scar: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("scar"), go = e("crater"), k = ramp(f, go - 2, c("off about")), wash = ramp(f, c("rain") - 8, e("rock"), lin), hills = ramp(f, c("rivers"), e("rock"));
  return <Rig world={ABOVE}>
    <Ground look={RED} x={-160} y={-240} ww={326} />
    <Layer><g opacity={1 - k}>
      {RINGS.map(([r, w], i) => { const t = ramp(f, i * 7, 12 + i * 8, out3); return t <= 0 ? null : <g key={r} fill="none" strokeLinecap="round" opacity={t} transform={`scale(${mix(0.88, 1, t)})`}><path d={round(r + 3, w, `r${i}`)} stroke="#2B1416" strokeWidth={6.5} opacity={0.62} /><path d={round(r, w, `r${i}`)} stroke="#7C3F30" strokeWidth={5} /><path d={round(r - 1.8, w, `r${i}`)} stroke="#F0B27C" strokeWidth={1.9} opacity={0.9} /></g>; })}
      <path d={round(21, 3, "mx") + "Z"} fill="#7A2A1A" /><path d={round(18, 3, "my") + "Z"} fill="#E8641F" /><path d={round(13, 3, "mz") + "Z"} fill="#FFA63D" /><path d={round(7, 2, "mq") + "Z"} fill="#FFE08A" />
      {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 4 + 13 * random(`pl${i}`); return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r}l${3 + 3 * random(`pa${i}`)} ${1.5}l${-1.5} ${2.5}l${-3.5} ${-0.8}Z`} fill="#6B2417" opacity={0.85} />; })}
    </g></Layer>
    <Ground look={TAN} x={-160} y={-240} ww={326} o={k} />
    <Layer><g opacity={k}><Fields /></g>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const r = 24 + i * 2.5; return <g key={i} fill="none" strokeLinecap="round" opacity={hills}><path d={round(r + 0.5, 1.2, `h${i}`, TAU * (0.35 + 0.05 * random(`ha${i}`)), TAU * (0.93 - 0.1 * random(`hb${i}`)))} stroke="#2E3A22" strokeWidth={2 + 1.3 * random(`hc${i}`)} /><path d={round(r - 0.3, 1.2, `h${i}`, TAU * (0.37 + 0.05 * random(`ha${i}`)), TAU * (0.9 - 0.1 * random(`hb${i}`)))} stroke={i % 2 ? "#6F7A48" : "#8D8A5C"} strokeWidth={0.9} /></g>; })}
      <g fill="none" strokeLinecap="round" stroke="#2F7FA8">{[VAAL, ...STREAMS].map((d, i) => f < c("rain") + i * 3 + 2 ? null : <g key={i} opacity={i ? 1 - ramp(f, c("what's") - 8, c("what's") + 12) : 1}><path d={d} pathLength={1} strokeDasharray={`${ramp(f, c("rain") + i * 3, c("shaved") + i * 3)} 1.02`} stroke="#123C55" strokeWidth={i ? 1.5 : 2} opacity={0.8} /><path d={d} pathLength={1} strokeDasharray={`${ramp(f, c("rain") + i * 3, c("shaved") + i * 3)} 1.02`} strokeWidth={i ? 0.9 : 1.2} /></g>)}</g>
    </Layer>
    {wash > 0 && wash < 1 ? <Layer dz={-0.25}><g transform={`translate(${mix(-230, 230, wash)} 0)`}>{Array.from({ length: 13 }, (_, i) => <Cloud key={i} x={(random(`kx${i}`) - 0.5) * 170} y={(random(`ky${i}`) - 0.5) * 300} s={0.24 + 0.2 * random(`ks${i}`)} o={0.82} />)}</g></Layer> : null}
    <ScarMarks wash={wash} />
  </Rig>;
};
const ScarMarks: React.FC<{ wash: number }> = ({ wash }) => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("scar"), a = cam.at([-126, 0]), b = cam.at([126, 0]), m = cam.at([0, 0]), off = 1 - ramp(f, c("so where's") - 4, c("so where's") + 4), rain = Math.sin(Math.PI * wash);
  return <><Marks>
    <g opacity={off}><Dim a={[a.x, a.y + 34 * a.s]} b={[b.x, b.y + 34 * a.s]} t={ramp(f, c("more"), e("fifty"))} c={AMBER} edge={INK} w={12} bar={40} />
      <g opacity={ramp(f, c("it's the"), c("it's the") + 8)}><path d={isle(21.6 * m.s, m.x, m.y)} fill="#F4EFE4" stroke={INK} strokeWidth={6} /></g></g>
    {rain > 0.03 ? <g stroke="#DCEBF3" strokeWidth={4} strokeLinecap="round" opacity={0.42 * rain}>{Array.from({ length: 70 }, (_, i) => { const u = (random(`zr${i}`) + f / 11) % 1, X = random(`zx${i}`) * 1200 - 20 - u * 90, Y = u * 2200 - 150; return <path key={i} d={`M${X} ${Y}l-7 74`} />; })}</g> : null}
  </Marks>
    <Label x={540} y={a.y + 34 * a.s + 112} size={150} at={c("hundred")} color={AMBER} />
    <Label i={1} x={540} y={m.y - 88} size={56} at={c("it's the") + 2} />
  </>;
};

// ---------------------------------------------------------------- 7 home: the roots of the crater, cut open
const HOME: World = { ring_roots: { x: -47, y: 5, z: 27 }, deep_core: { x: -14, y: 5, z: 27 }, farm_ground: { x: 0.004, y: 0, z: 15500, at: [0.5, 0.5] } };
const ROOTS: State = { off: 10, u: 14.2, uw: 36, ue: 4.5 }, old = (x: number) => 10 + 14.2 * Math.exp(-(Math.abs(x / 36) ** 4.5));
const Home: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("home"), s = c("and in");
  return <Rig world={HOME} ease={0.35} home={NEAR}>
    <Layer><Sky id="osky" stops={DAY} top={34} /></Layer>
    <Layer dz={0.4}><Cloud x={-46} y={-11} s={0.045} o={0.85} /><Cloud x={-22} y={-7} s={0.036} o={0.8} /><Cloud x={-4} y={-13} s={0.04} o={0.85} /></Layer>
    <Layer><Crust id="hm" s={ROOTS} x0={-82} x1={60} soil="#6E7F45" n={130} /><g transform={`scale(${FARM})`}><Farmed f={Math.max(0, f - s)} x0={-6} /></g></Layer>
    <HomeMarks />
  </Rig>;
};
const HomeMarks: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("home"), s = c("and in"), z = cam.view.z, far = clamp01((260 - z) / 170), x = mix(-53, -14, ramp(f, 0, s - 6, (t) => 1 - (1 - t) ** 1.12)), P = cam.at([x, 0]), d = old(x), mi = Math.round(d / MILE), spin = f * 21, col = bandAt(d);
  return <>
    {far > 0 ? <Marks><g opacity={far}>
      {Array.from({ length: 16 }, (_, i) => { const X = -52 + i * 1.9, q = cam.at([X, 0]), h = 34 + 52 * random(`hh${i}`); return <path key={i} d={`M${q.x - 46} ${q.y}Q${q.x - 12} ${q.y - h * 0.9} ${q.x + 6} ${q.y - h}T${q.x + 52} ${q.y}Z`} fill={i % 2 ? "#6E8250" : "#5C7045"} />; })}
      <path d={`M-20 ${P.y + 5}H1100`} stroke="#3A3F45" strokeWidth={16} /><path d={`M-20 ${P.y + 5}H1100`} stroke="#F4EFE4" strokeWidth={3} strokeDasharray="34 26" strokeDashoffset={cam.view.x * z} />
      <path d={`M${P.x} ${P.y + 22}V${P.y + 250}`} stroke={INK} strokeWidth={18} opacity={0.6} /><path d={`M${P.x} ${P.y + 22}V${P.y + 250}`} stroke="#FFF3D0" strokeWidth={8} /><circle cx={P.x} cy={P.y + 262} r={40} fill={col} stroke="#FFF3D0" strokeWidth={9} />
      <g transform={`translate(${P.x} ${P.y - 4 + 1.5 * Math.sin(f * 0.9)}) scale(1.25)`}><path d="M-74 -14V-34Q-72 -42 -56 -43L-34 -66Q-30 -70 -22 -70H20Q27 -70 32 -65L48 -44L70 -39Q78 -37 78 -28V-14Z" fill="#E8542F" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-44 -44L-29 -61H-4V-44ZM4 -44V-61H20L35 -44Z" fill="#CFEAF4" stroke={INK} strokeWidth={3} /><path d="M66 -32H78V-24H66Z" fill="#FFE59A" />{[-44, 46].map((w) => <g key={w} transform={`translate(${w} -13) rotate(${spin})`}><circle r={17} fill="#1D2126" /><circle r={8} fill="#C9D2DA" /><path d="M-8 0H8M0 -8V8" stroke="#1D2126" strokeWidth={2.5} /></g>)}</g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${P.x - 122 - 34 * i - ((f * 7) % 34)} ${P.y - 26 - 22 * i}h-52`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.7 - 0.18 * i} />)}
    </g></Marks> : null}
    <Label x={540} y={330} size={106} at={c("every") - 4} color={AMBER} text={`${Math.min(15, mi)} MILES DOWN`} />
  </>;
};

export const scenes: Record<string, React.FC> = { hook: Hook, space: Space, impact: Impact, drop: Drop, rebound: Rebound, scar: Scar, home: Home };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = { ...rigSpots(board, { hook: CUT, impact: HITS, drop: POOL, rebound: BACK, scar: ABOVE, home: HOME }), space: { rock_column: [540, 826], ring_of_hills: [540, 826] } };
