import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useBeat, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks, Ruler } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { Sky, Snow } from "../../../templates/remotion/ocean/water";
import { lerpC } from "../../../templates/remotion/shorts/scene";
import real from "../real.json";
import { board, cue, cueEnd, len } from "./film";
import { COOK, COOKHAT, DIVER, Man, mixPose, type Pose, type P2 } from "./people";
import { Beam, Bed, Bell, Bubbles, CY, LINE, p3, Puff, Raft, RoomWater, TOP, Tug } from "./set";

// One sea in metres for the whole film (set.tsx): the wreck at 0, the surface at -30.48, bell and ship to the left. Every act has one camera in it, beats.txt says where it goes.
const AMBER = "#F2B33D", lin = (t: number) => t, out3 = (t: number) => 1 - (1 - t) ** 3, inn2 = (t: number) => t * t;
const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
const WRECK = { hand_grip: { x: -1.1, y: -3.46, z: 820 }, cabin_door: { x: -1.42, y: -3.5, z: 400 }, cook_in_cabin: { x: -0.42, y: -3.75, z: 440 }, whole_cabin: { x: 0, y: -3.62, z: 262 }, whole_wreck: { x: 0, y: -4.9, z: 96 }, air_pocket: { x: -0.2, y: -4.2, z: 560 }, water_line: { x: -0.2, y: -3.55, z: 575 } } satisfies World;

// ---------------------------------------------------------------- poses, round the middle of the cabin (0 = water line, -1.2 ceiling, 1.2 floor)
const STAND: Pose = { hip: [-0.5, 0.34], lean: 4, dir: -1, hands: [[-0.82, 0.12], [-0.24, 0.2]], feet: [[-0.62, 1.15], [-0.36, 1.15]], knees: [1, 1], elbows: [-1, -1] };
const REACH: Pose = { ...STAND, hip: [-0.56, 0.34], lean: 14, hands: [[-0.36, 0.22], [-1.13, 0.13]], nod: 8 };
const SIT: Pose = { hip: [0.02, -0.17], lean: 6, dir: -1, hands: [[-0.42, -0.13], [0.2, -0.1]], feet: [[-0.62, 0.46], [-0.5, 0.52]], knees: [1, 1], elbows: [-1, 1] };
const HUG: Pose = { ...SIT, lean: 20, hands: [[-0.34, -0.42], [-0.3, -0.36]], feet: [[-0.52, -0.06], [-0.46, -0.05]], nod: 16, elbows: [1, 1] };
const DOOR: Pose = { hip: [-1.98, 0.3], lean: 32, dir: 1, hands: [[-1.42, 0.3], [-1.14, 0.16]], feet: [[-2.72, 1.05], [-2.4, 1.15]], nod: -4 };
const shift = (p: Pose, x: number, y = 0): Pose => { const m = (q: P2): P2 => [q[0] + x, q[1] + y]; return { ...p, hip: m(p.hip), hands: [m(p.hands[0]), m(p.hands[1])], feet: [m(p.feet[0]), m(p.feet[1])] }; };
const breathe = (p: Pose, f: number, k = 1): Pose => ({ ...p, hip: [p.hip[0], p.hip[1] + 0.008 * k * Math.sin(f / 9)], lean: p.lean + 1.2 * k * Math.sin(f / 9), nod: (p.nod ?? 0) + 2.5 * k * Math.sin(f / 13) });
const DiverIn: React.FC<{ f: number; x?: number; o?: number; pose?: Pose }> = ({ f, x = 0, o = 0.75, pose = DOOR }) => <g><Man who={DIVER} pose={breathe(shift(pose, x), f, 0.6)} /><path d={`M${p3(-2.2 + x)} -.1Q${p3(-2.7 + x)} -.6 -3 -.2T-4 .1`} stroke="#F0BE1E" strokeWidth={0.05} fill="none" /></g>;

// ---------------------------------------------------------------- the sea
/** water, sky and swell for the whole height. day 0 night, 1 day; phase: Sky's clock */
const Water: React.FC<{ day?: number; phase?: number; glow?: number }> = ({ day = 0, phase = 0.5, glow = 0.6 }) => {
  const f = useCurrentFrame(), c = (a: string, b: string) => lerpC(a, b, day);
  return <>
    <div style={{ position: "absolute", inset: 0, background: c("#0A2A3C", "#0E3E58") }} />
    <Layer><defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c("#2A6E90", "#6FD0E4")} /><stop offset="0.12" stopColor={c("#1D587A", "#3AA9CB")} /><stop offset="0.4" stopColor={c("#12405C", "#1A6E95")} /><stop offset="0.75" stopColor={c("#0D3249", "#114C6C")} /><stop offset="1" stopColor={c("#0A2A3C", "#0E3E58")} /></linearGradient><radialGradient id="halo"><stop offset="0" stopColor="#5FB6CC" stopOpacity={0.62} /><stop offset="0.55" stopColor="#2F7F9A" stopOpacity={0.3} /><stop offset="1" stopColor="#2F7F9A" stopOpacity={0} /></radialGradient><linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8FBFF" stopOpacity={0.5} /><stop offset="1" stopColor="#E8FBFF" stopOpacity={0} /></linearGradient></defs>
      <rect x={-60} y={TOP} width={120} height={31} fill="url(#sea)" /><g opacity={0.35 + 0.5 * day}>{Array.from({ length: 13 }, (_, i) => { const x = -34 + i * 4.6 + 0.4 * Math.sin(f / 40 + i), w = 0.8 + 1.2 * random(`sh${i}`); return <path key={i} d={`M${p3(x)} ${TOP}h${p3(w)}l-4 ${p3(11 + 7 * random(`sl${i}`))}h${p3(-w * 1.8)}Z`} fill="url(#shaft)" opacity={0.4 + 0.3 * Math.sin(f / 25 + i * 2)} />; })}</g>
      <ellipse cx={0} cy={-6} rx={13} ry={9.5} fill="url(#halo)" opacity={glow} /></Layer>
    <Layer dz={0.7} o={0.7}><path d="M-60 6V-1Q-40 -4 -27 -1.6T-9 -2.4T6 -1.4T22 -3.2T60 -1V6Z" fill={c("#0E3A50", "#125270")} /></Layer>
    <Sky y={TOP} phase={phase} />
  </>;
};
/** the swell in front of a ship at the surface. big: height of one great swell, at: where it is */
const swellY = (x: number, f: number, big = 0, at = 0) => TOP + 0.22 * Math.sin(x * 0.55 + f / 13) + 0.1 * Math.sin(x * 1.5 - f / 9) - big * Math.exp(-(((x - at) / 4.2) ** 2));
const Swell: React.FC<{ day?: number; big?: number; at?: number; veil?: number }> = ({ day = 0, big = 0, at = 0, veil = 0.45 }) => {
  const f = useCurrentFrame(), px = usePx(), line = (dy: number, k: number) => Array.from({ length: 161 }, (_, i) => { const x = -36 + i * 0.4; return `${i ? "L" : "M"}${p3(x)} ${p3(swellY(x * k, f, big, at * k) + dy)}`; }).join("");
  return <g><defs><linearGradient id="veil" gradientUnits="userSpaceOnUse" x1="0" y1={TOP - 2} x2="0" y2={TOP + 7}><stop offset="0" stopColor={lerpC("#2F7A9C", "#58C8DE", day)} stopOpacity={veil + 0.35} /><stop offset="1" stopColor={lerpC("#134663", "#1F86AC", day)} stopOpacity={0} /></linearGradient></defs><path d={`${line(0, 1)}V${TOP + 7}H-36Z`} fill="url(#veil)" /><path d={line(0, 1)} fill="none" stroke={lerpC("#BFE0EC", "#FFFFFF", day)} strokeWidth={8 * px} /><path d={line(0.35, 1.13)} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={4 * px} /></g>;
};
/** the wreck on the sea bed with what happens in its rooms */
const Wreck: React.FC<{ lit: number; dark?: number; gone?: number; id: string; children?: React.ReactNode; back?: React.ReactNode; over?: React.ReactNode; tint?: number; water?: string }> = ({ lit, dark = 0, gone = 0, id, children, over, back, tint = 0, water }) => {
  const f = useCurrentFrame();
  return <><Layer><Bed /></Layer><Layer>
    <Tug id={id} x={0} y={CY} roll={180} on={0} lit={lit} gone={gone} inside={<>{back}{tint > 0 ? <rect x={-1.72} y={-1.2} width={3.44} height={1.22} fill="#FFA62B" opacity={tint} /> : null}{children}<RoomWater y={0} f={f} col={water} />{over}{dark > 0 ? <><defs><radialGradient id={`${id}d`} cx="0.45" cy="0.4" r="0.45"><stop offset="0" stopColor="#02080D" stopOpacity={0.55} /><stop offset="1" stopColor="#02080D" stopOpacity={1} /></radialGradient></defs><rect x={-3.4} y={-1.3} width={6.8} height={2.6} fill={`url(#${id}d)`} opacity={dark} /></> : null}</>} />
    <Bed front />
  </Layer></>;
};

// ---------------------------------------------------------------- 1 hook
const Hook: React.FC = () => <><Plate name="hook" /><Label x={540} y={176} size={100} color="#FFFFFF" /></>;

// ---------------------------------------------------------------- 2 found: out of the grip to the whole absurd picture
const Hours: React.FC<{ scene: string; from: number; to: number; at: number; end: number; y?: number; color?: string }> = ({ from, to, at, end, y = 300, color }) => { const f = useCurrentFrame(); return <Label x={540} y={y} size={150} at={at} color={color} text={`${Math.round(mix(from, to, ramp(f, at, end, lin)))} HOURS`} />; };
const Found: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("found"), let1 = ramp(f, c("but one") - 14, c("man is")), look = ramp(f, c("man is"), c("breathing"));
  return <Rig world={WRECK}><Water /><Snow o={0.45} />
    <Wreck id="fw" lit={0.82}>
      <DiverIn f={f} pose={mixPose(DOOR, shift({ ...DOOR, lean: 18, hands: [[-1.66, 0.4], [-1.45, 0.05]] }, -0.12), let1)} />
      <Man who={COOK} pose={breathe(mixPose(REACH, { ...STAND, hands: [[-0.86, -0.02], [-0.26, 0.16]] }, let1), f, 1 + look)} blink={f % 71 > 67} />
    </Wreck>
    <Layer><g transform={`translate(0 ${CY})`}><Beam id="fb" x={-1.52} y={-0.36} a={mix(16, 4, let1)} len={2.9} w={0.24} o={0.62} /><Bubbles seed="fd" x={-1.6} y={-0.1} f={f} n={9} rise={0.95} r={0.035} />
      {[0, 1, 2].map((i) => { const u = ((f + i * 16) % 48) / 48, k = ramp(f, c("still") - 8, c("still")); return <circle key={i} cx={p3(-0.7 - 0.32 * u)} cy={p3(-0.33 - 0.12 * u)} r={p3(0.05 + 0.13 * u)} fill="#F2FBFF" opacity={0.5 * k * (1 - u)} />; })}</g></Layer>
    <Hours scene="found" from={0} to={60} at={c("he's") + 6} end={c("sixty") + 8} color={AMBER} />
  </Rig>;
};

// ---------------------------------------------------------------- 3 sinking: time runs back, the same ship on top, then all the way down
const SEA: World = { ...WRECK, tug_on_swell: { x: 0, y: TOP - 1.2, z: 84 }, sinking_cabin: { x: 0, y: -21, z: 175 } };
const sinkE = (u: number) => 0.55 * u + 0.45 * (1 - (1 - u) ** 2);
const Sinking: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("sinking"), roll0 = c("rolls") - 8, under = c("water"), land = c("sea floor"), mid = c("then the") - 2;
  const big = 2.7 * ramp(f, c("heavy") - 10, c("swell")) * (1 - ramp(f, c("over") + 4, c("tears"))), at = mix(-13, 3.5, ramp(f, c("a heavy") - 8, c("rolls the") + 6, lin)), sway = 5 * Math.sin(f / 15) * (1 - ramp(f, roll0, roll0 + 10));
  const n1 = c("a heavy") - 2, ru = clamp01(f / n1), rev = 0.4 * ru + 0.6 * (1 - (1 - ru) ** 3), roll = f < roll0 ? sway * rev + 180 * (1 - ramp(f, 6, n1 * 0.62)) : sway + 180 * ramp(f, roll0, e("cabin"), (t) => 1 - (1 - t) ** 1.7), base = swellY(0, f, big, at) - 2.55, y1 = mix(base, -21, ramp(f, c("over") - 4, mid, (t) => t ** 1.25)), y = f < n1 ? mix(CY, base, rev) : f < mid ? y1 : f < land ? mix(-21, CY, sinkE((f - mid) / (land - mid))) : CY - 0.35 * Math.abs(Math.sin((f - land) / 4.5)) * Math.exp(-(f - land) / 7);
  const on = (f < n1 ? 0.15 + 0.85 * ramp(f, 8, n1 * 0.5) : 1) - ramp(f, c("sea floor"), c("sea floor") + 5) * 0.55 - 0.45 * ramp(f, c("eleven"), c("crewmates"), (t) => Math.floor(t * 4) / 4), flood = ramp(f, c("over"), e("cabin")), lit = Math.max(0.22, 0.95 * on), lvl = mix(1.35, 0, flood);
  const t = clamp01((f - under) / (e("cabin") - under)), spin = 330 * ramp(f, c("throws") - 6, e("small")), px: P2 = [mix(-1.1, 0.15, ramp(f, c("throws") - 8, c("small"))), mix(0.1, 0.0, t) + 0.18 * Math.sin(f / 5) * (1 - t)];
  return <Rig world={SEA}><Water glow={0.65} />
    <Layer><g opacity={ramp(f, 14, 40)}><circle cx={3.1} cy={-38.6} r={0.95} fill="#F6F1DC" /><circle cx={3.1} cy={-38.6} r={1.9} fill="#F6F1DC" opacity={0.13} /></g></Layer>
    <Snow o={0.4} run={(y + 33) * -0.6} speed={f > mid && f < land ? 0.45 : 0} />
    <Layer><Bed /></Layer>
    <Layer>{<Tug id="st" x={0} y={y} roll={roll} on={on} lit={lit} inside={f > under - 8 ? <>
        <g transform={`translate(${p3(px[0])} ${p3(px[1])}) rotate(${p3(-spin)})`}><Man who={COOK} pose={{ hip: [0, 0.1], lean: 10, dir: -1, hands: [[-0.5, -0.35 + 0.1 * Math.sin(f / 3)], [0.4, -0.45]], feet: [[-0.3, 0.7], [0.35, 0.72]], knees: [1, 1], elbows: [-1, 1] }} /></g>
        <RoomWater y={lvl} f={f * 2.4} amp={0.07 * (1 - t) + 0.02} o={0.55} />
        {t < 1 ? <g opacity={1 - t ** 4}>{Array.from({ length: 34 }, (_, i) => { const u = (random(`j${i}`) + f / 11) % 1, s = random(`k${i}`) - 0.5, a = ((roll + 0) * Math.PI) / 180, d = 3 - 3.4 * u, X = Math.cos(a) * d - Math.sin(a) * s * (0.5 + 1.6 * u), Y = Math.sin(a) * d + Math.cos(a) * s * (0.5 + 1.6 * u); return <circle key={i} cx={p3(X)} cy={p3(Y)} r={p3(0.08 + 0.16 * random(`l${i}`))} fill="#E3F6FA" opacity={0.75 * (1 - u)} />; })}</g> : null}
      </> : <Man who={COOK} pose={{ hip: [-0.2, 0.36], lean: 0, dir: -1, hands: [[-0.5, 0.2], [-0.05, 0.4]], feet: [[-0.3, 1.16], [-0.1, 1.16]], knees: [1, 1], elbows: [-1, -1] }} />} />}
      {f < n1 * 0.8 ? <Bubbles seed="rv" x={0} y={y - 4} f={900 - f * 2} n={26} rise={8} spread={8} r={0.18} o={0.7} /> : null}
      {f > under - 6 && f < land + 20 ? <Bubbles seed="sb" x={0} y={y - 4} f={f * 2} n={34} rise={8} spread={8} r={0.2} o={0.75} /> : null}
      <Bed front />{[-1, 1].map((s) => <Puff key={s} seed={`si${s}`} x={s * 3.4} y={0.3} k={clamp01((f - land) / 70)} w={4.6} h={3.6} />)}
      {f < c("then the") ? <Swell big={big} at={at} /> : null}{f > roll0 + 6 && f < c("tears") + 14 ? <Puff seed="spl" x={1} y={TOP + 0.6} k={(f - roll0 - 6) / (c("tears") + 8 - roll0)} w={6.5} h={5} col="#E9F7FA" n={34} o={0.7} drops /> : null}
    </Layer>
    <Depth y={y} t={ramp(f, mid - 2, land, (t) => t ** 1.2)} />
    <Label x={540} y={270} size={116} at={c("upside") + 4} />
  </Rig>;
};
const Depth: React.FC<{ y: number; t: number }> = ({ t }) => { const cam = useCam(), f = useCurrentFrame(), { c } = cx("sinking"); return <Marks><g opacity={1 - ramp(f, c("eleven") - 3, c("eleven") + 6)}><Ruler at={cam.at([-4.98, TOP])} len={30.48} step={7.62} down t={t} side={1} show={(v) => `${Math.round(v * 3.281)} ft`} size={44} /></g></Marks>; };

// ---------------------------------------------------------------- 4 pocket: his head, four feet of air, the raft, the hammer
const Pocket: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("pocket"), black = ramp(f, c("pitch") - 2, e("black")) * (1 - 0.72 * ramp(f, c("so he") - 4, c("rips") + 4)), up = springAt(f, c("above") - 16, 13, 90), r1 = c("rips"), sit = ramp(f, c("builds"), c("raft") + 2), gone = f < r1 + 2 ? 0 : f < c("panels") + 6 ? 0.4 : 1, ham = c("hammers");
  const pose = f < c("builds") ? mixPose({ ...STAND, hip: [-0.5, 1.02 - 0.0], hands: [[-0.8, 0.3], [-0.2, 0.4]] }, f < r1 - 8 ? STAND : { ...STAND, hands: [[-0.7, -0.2 - 0.25 * Math.sin((f - r1) / 4)], [-0.1, -0.35 - 0.2 * Math.sin((f - r1) / 4)]], dir: 1, elbows: [1, 1], knees: [-1, -1] }, up) : mixPose(STAND, SIT, sit);
  const knock = [0, 13, 26].map((q) => ham + 2 + q), swing = Math.max(0, ...knock.map((k) => Math.exp(-(((f - k) / 3) ** 2)))), hitting = ramp(f, ham - 8, ham - 1) * (1 - ramp(f, c("nobody") - 4, c("nobody") + 6));
  const p2 = f > ham - 10 ? mixPose(SIT, { ...SIT, lean: -4, hands: [SIT.hands[0], [mix(0.1, -0.16, swing), mix(-0.62, -1.12, swing)]], elbows: [-1, -1], nod: -20 }, hitting) : pose, slump = ramp(f, c("comes") - 2, e("comes") + 8), who = slump > 0 ? mixPose(SIT, HUG, slump) : p2, shiver = black * 0.012 * Math.sin(f * 2.1);
  const fall = (at: number, x0: number, t0: number) => { const u = clamp01((f - at) / 13); return { x: mix(x0, -0.08, u), y: mix(-0.35, 0, inn2(u)), t: mix(t0, 0, u) }; }, a = fall(r1 + 2, -0.05, 80), dim = 0.34 + 0.12 * ramp(f, c("so he"), c("rips"));
  return <Rig world={WRECK}><Water glow={0.65 - 0.2 * black} /><Snow o={0.4} />
    <Wreck id="pw" lit={dim} dark={black * 0.93} gone={gone}>
      {gone > 0 ? <g opacity={ramp(f, r1 + 2, r1 + 4)}><Raft {...a} /></g> : null}
      <Man who={COOK} pose={breathe(shift(who, shiver), f)} blink={black > 0.5} />
      {hitting > 0 ? <g transform={`translate(${p3(mix(0.1, -0.16, swing))} ${p3(mix(-0.62, -1.12, swing))}) rotate(${p3(mix(30, -10, swing))})`} opacity={hitting}><path d="M0 .1V-.12" stroke="#7A5230" strokeWidth={0.03} /><rect x={-0.07} y={-0.16} width={0.14} height={0.065} rx={0.01} fill="#C9D3D6" /></g> : null}
      {f < c("above") + 26 ? <Puff seed="gasp" x={-0.55} y={0.02} k={(f - c("above") + 14) / 34} w={0.6} h={0.5} col="#DDF4FA" o={0.7} n={18} /> : null}
    </Wreck>
    <Layer>{knock.map((k) => [0, 7].map((q) => { const u = clamp01((f - k - q) / 44); return u > 0 && u < 1 ? <circle key={`${k}${q}`} cx={-0.16} cy={CY - 1.15} r={p3(0.2 + 8.5 * u)} fill="none" stroke={AMBER} strokeWidth={p3(0.05 + 0.06 * u)} opacity={0.85 * (1 - u) ** 1.3} /> : null; }))}</Layer>
    <FourFeet />
    <Label x={540} y={300} size={124} at={c("trapped")} color={AMBER} />
  </Rig>;
};
const FourFeet: React.FC = () => { const cam = useCam(), f = useCurrentFrame(), { c } = cx("pocket"), o = 1 - ramp(f, c("pitch") - 3, c("pitch") + 2); return o <= 0 ? null : <Marks><g opacity={o}><Ruler at={cam.at([0.12, LINE])} len={1.2} step={0.3} parts={2} t={ramp(f, c("pocket") - 6, c("four"))} show={(v) => `${Math.round(v / 0.3)} ft`} size={44} /></g></Marks>; };

// ---------------------------------------------------------------- 5 breath: the same cabin read like a diagram
type Dot = { b: number; x: number; y: number; r: number; d: number; s: number };
const Breath: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("breath"), light = ramp(f, 4, c("run")), first = c("real") - 4, hush = c("but the thing"), soak = c("seawater") - 6, clean = ramp(f, soak + 10, e("cleaning"));
  const DOTS = React.useMemo<Dot[]>(() => Array.from({ length: 230 }, (_, i) => { const u = i / 230, puff = Math.floor(u * 13); return { b: puff * 21 + 14 * random(`db${i}`), x: -1.62 + 3.2 * random(`dx${i}`), y: -1.14 + 1.06 * random(`dy${i}`) ** 1.15, r: 0.017 + 0.02 * random(`dr${i}`), d: random(`dd${i}`), s: random(`ds${i}`) * 6.28 }; }), []);
  const mouth: P2 = [-0.21, -0.78], full = ramp(f, first, hush, lin) * (1 - clean), pose = breathe(SIT, f, 1.8);
  return <Rig world={WRECK}><Water glow={0.7} /><Snow o={0.35} />
    <Wreck id="bw" lit={mix(0.42, 0.9, light)} gone={1} tint={0.42 * full} water={lerpC("#0B4A66", "#0D6A94", ramp(f, hush, soak))} back={<rect x={-1.72} y={-1.2} width={3.44} height={1.22} fill="#CFF3FF" opacity={0.3 * light * (1 - full)} />}
      over={<g>{DOTS.map((q, i) => { const t = f - first - q.b; if (t < 0) return null; const g = 1 - Math.exp(-t / 26), wob = 0.03 * Math.sin(f / 17 + q.s), x = mix(mouth[0] - 0.02, q.x, g), y = mix(mouth[1], q.y, g), w = clamp01((f - soak - q.d * 74) / 34), Y = mix(y + wob, 0.12 + 0.75 * q.d, w * w * (3 - 2 * w)), o = (0.35 + 0.6 * clamp01(t / 8)) * (1 - clamp01((w - 0.62) / 0.38)); return o <= 0 ? null : <circle key={i} cx={p3(x + wob)} cy={p3(Y)} r={q.r} fill={lerpC("#FFB52E", "#7FE3FF", clamp01((w - 0.45) * 3))} stroke="#5A3300" strokeWidth={0.004} opacity={o} />; })}</g>}>
      <Raft x={-0.08} y={0} /><Man who={COOK} pose={full > 0.75 && f > c("he's in") ? mixPose(pose, HUG, ramp(f, c("he's in"), c("sixty"))) : f > soak ? mixPose(HUG, SIT, clean) : pose} blink={f % 83 > 78 || (f > c("he's in") && f < soak)} />
    </Wreck>
    <Layer>{f > hush ? <path d={`M-1.7 ${LINE}H1.7`} stroke="#DDF9FF" strokeWidth={0.05} opacity={0.4 + 0.4 * Math.sin((f - hush) / 6)} /> : null}<Rooms /></Layer>
    <BreathLabels />
  </Rig>;
};
/** four rooms of air at the surface = one down here: the same four cells, tall or squeezed */
const Rooms: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("breath"), px = usePx(), a = ramp(f, c("but down") - 2, c("here")) * (1 - ramp(f, c("no the") - 6, c("no the") + 4)); if (a <= 0) return null;
  const sq = ramp(f, c("squeezes") - 2, c("size") + 4), back = ramp(f, c("holds"), c("rooms") + 6, out3), k = f < c("so one") ? mix(4, 1, sq) : mix(1, 4, back), h = (1.2 * k) / 4, press = ramp(f, c("sea") - 6, c("squeezes")) * (1 - ramp(f, c("so one") - 4, c("so one") + 8));
  return <g opacity={a}>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-1.7} y={p3(LINE - h * (i + 1))} width={3.4} height={p3(h)} fill="#D6F4FF" fillOpacity={0.34 - 0.05 * i} stroke={AMBER} strokeWidth={7 * px} />)}
    {press > 0 ? [[-1.25, 0], [-0.62, 0], [0.62, 0], [1.25, 0], [0, 0]].map(([x], i) => <path key={i} transform={`translate(${x} ${p3(CY + 0.98 - 0.36 * sq - 0.07 * Math.sin(f / 4 + i))}) scale(.62)`} d="M-.16 .55H.16V.05H.42L0 -.55L-.42 .05H-.16Z" fill="#8FE3FA" stroke="#07202E" strokeWidth={0.06} opacity={0.95 * press} />) : null}
  </g>;
};
const BreathLabels: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("breath"), b = useBeat(), w = b.text.show?.[0] ?? "";
  if (w.startsWith("SQ")) return <Label x={540} y={250} size={112} at={c("squeezes") - 3} />;
  if (w.startsWith("4")) return <Label x={540} y={250} size={120} at={c("four rooms") - 3} color={AMBER} />;
  if (w.startsWith("TOXIC")) return <Label x={540} y={300} size={106} at={c("toxic") - 4} color="#FFB52E" text={`TOXIC: ${Math.round(mix(0, 56, ramp(f, c("toxic") - 4, e("fifty-six"), lin)))} HOURS`} />;
  return <Label x={540} y={300} size={150} at={c("he's in") + 1} color="#FF7A4A" text={`${Math.round(mix(56, 60, ramp(f, c("in there"), c("sixty") + 6, lin)))} HOURS`} />;
};

// ---------------------------------------------------------------- 6 light: the first picture again
const Light: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("light"), on = ramp(f, c("a light") - 16, c("light") + 3), inn = ramp(f, c("a light") - 14, c("reaches") + 2, out3), go = ramp(f, c("he reaches") - 6, c("out")), slide = ramp(f, c("a light"), c("he reaches") + 4);
  const pose = mixPose(mixPose(SIT, STAND, slide), REACH, go);
  return <Rig world={WRECK}><Water glow={0.6} /><Snow o={0.35} />
    <Wreck id="lw" lit={mix(0.5, 0.85, on)} dark={0.8 * ramp(f, 0, 10) * (1 - on)} gone={1}><Raft x={mix(-0.08, 0.5, slide)} y={0} /><DiverIn f={f} x={-1.9 * (1 - inn)} /><Man who={COOK} pose={breathe(pose, f)} /></Wreck>
    <Layer><g transform={`translate(0 ${CY})`}><Beam id="lb" x={-1.52 - 1.9 * (1 - inn)} y={-0.36} a={mix(-4, 14, inn)} len={3.6} w={0.22} o={0.85 * on} /><Bubbles seed="ld" x={-1.7 - 1.9 * (1 - inn)} y={-0.1} f={f} n={9} rise={0.95} r={0.035} o={on} /></g></Layer>
  </Rig>;
};

// ---------------------------------------------------------------- 7 rescue: the open water between wreck and ship
const UPW: World = { cabin_door: WRECK.cabin_door, diving_bell: { x: -8.1, y: -3.4, z: 128 }, ghost_ascent: { x: -7.15, y: -18, z: 196 }, rising_bell: { x: -11.2, y: -18.4, z: 230 } };
const swim = (x: number, y: number, f: number, s = 0, up = 62): Pose => ({ hip: [x, y], lean: up, dir: -1, hands: [[x - 1.02, y - 0.1 + 0.1 * Math.sin(f / 8 + s)], [x - 0.86, y + 0.14]], feet: [[x + 0.72, y + 0.3 + 0.16 * Math.sin(f / 6 + s)], [x + 0.72, y + 0.3 - 0.16 * Math.sin(f / 6 + s)]], knees: [1, 1], elbows: [-1, -1], nod: -40 });
const Two: React.FC = () => <g transform="translate(0 .2)"><g transform="translate(-.26 0) scale(.8)"><Man who={DIVER} pose={{ hip: [0, 0.4], lean: 0, dir: 1, hands: [[0.1, 0.3], [0.2, 0.3]], feet: [[0, 1.2], [0.1, 1.2]] }} /></g><g transform="translate(.26 0) scale(.8)"><Man who={COOK} pose={{ hip: [0, 0.4], lean: 0, dir: -1, hands: [[-0.1, 0.3], [-0.2, 0.3]], feet: [[0, 1.2], [-0.1, 1.2]] }} /></g></g>;
const GHOSTS = [-7.6, -12.9, -18.2];
const Rescue: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("rescue"), t = ramp(f, 0, c("squeezed"), (q) => q), x = mix(-3.6, -9.3, t), by = mix(-2.35, -34, ramp(f, c("squeezed") + 6, c("shaken") + 6)), pop = c("fizzes") - 2, day = 0.35;
  return <Rig world={UPW}><Water day={day} glow={0.5} /><Snow o={0.4} run={ramp(f, c("body"), c("up")) * -9} />
    <Wreck id="rw" lit={0.4} gone={1}><Raft x={0.3} y={0} /></Wreck>
    <Layer>
      {t < 1 ? <g><path d={`M${p3(x + 0.2)} -2.6Q${p3((x - 11) / 2)} -4.6 -11 -3.4`} stroke="#F0BE1E" strokeWidth={0.05} fill="none" /><Man who={DIVER} pose={swim(x - 1.1, -2.75, f)} /><Man who={COOKHAT} pose={swim(x + 0.6, -2.45, f, 1.6)} /><Beam id="rb" x={x - 2} y={-3.02} a={178} len={3} w={0.2} o={0.5} /><Bubbles seed="r1" x={x - 2} y={-3} f={f} rise={2.4} r={0.06} /><Bubbles seed="r2" x={x - 0.3} y={-2.8} f={f} rise={2.4} r={0.06} /></g> : null}
      {GHOSTS.map((gy, i) => { const at = c("body") + [2, 13, 26][i], o = ramp(f, at, at + 9), rs = Array.from({ length: 10 + i * 16 }, (_, j) => j), fizz = 1 + (i === 2 ? 0.6 * ramp(f, pop - 6, pop + 10) : 0); return o <= 0 ? null : <g key={i} opacity={o} transform={`translate(-8.25 ${p3(gy - 0.12 * (f - at) / 30)})`}>
        <g opacity={0.82} style={{ filter: "grayscale(0.7) brightness(1.45) drop-shadow(0 0 5px rgba(220,250,255,0.9))" }}><Man who={{ ...COOK, k: 1 }} pose={{ hip: [0, 0.05], lean: 0, dir: 1, hands: [[-0.42, 0.0], [0.42, -0.02]], feet: [[-0.17, 0.9], [0.2, 0.92]], elbows: [-1, 1], knees: [1, -1], nod: -14 }} /></g>
        <g fill="#FFEDE6" stroke="#C93A28" strokeWidth={0.008}>{rs.map((j) => { const leg = random(`gl${i}${j}`), s = random(`gs${i}${j}`), u = (random(`gu${i}${j}`) + f / (70 - 14 * i)) % 1, left = leg < 0.5 ? -1 : 1, X = u < 0.45 ? left * mix(0.17, 0.06, u / 0.45) + 0.05 * (s - 0.5) : 0.17 * (s - 0.5), Y = 0.86 - 1.4 * u; return <circle key={j} cx={p3(X)} cy={p3(Y)} r={p3((0.011 + 0.012 * i) * (0.6 + 0.8 * s) * (0.7 + 0.6 * u) * fizz)} opacity={Math.min(1, (1 - u) * 5, u * 6)} />; })}</g>
        <path d={`M0 -1.35V${i < 2 ? -3.1 : -2.1}M-.16 ${i < 2 ? -2.9 : -1.9}L0 ${i < 2 ? -3.15 : -2.15}L.16 ${i < 2 ? -2.9 : -1.9}`} fill="none" stroke={AMBER} strokeWidth={0.06} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="none" /></g>; })}
      <Bottle x={-6.15} y={-17.1} f={f} on={ramp(f, c("straight"), c("up"))} pop={pop} />
      <Bell id="rbell" x={-11.2} y={by} top={-60} people={t > 0.96 ? <Two /> : null} />
    </Layer>
  </Rig>;
};
const Bottle: React.FC<{ x: number; y: number; f: number; on: number; pop: number }> = ({ x, y, f, on, pop }) => { if (on <= 0) return null; const sh = f < pop ? 7 * Math.sin(f * 1.5) * on : 0, u = clamp01((f - pop) / 8), jet = f > pop; return <g transform={`translate(${x} ${y}) rotate(${p3(sh)}) scale(${p3(0.6 + 0.4 * on)})`} opacity={on}>
  {jet ? <g>{Array.from({ length: 90 }, (_, i) => { const q = (random(`fo${i}`) + f / 15) % 1, s = random(`fs${i}`) - 0.5; return <circle key={i} cx={p3(s * (0.18 + 2.1 * q * q))} cy={p3(-1.88 - (3.6 * q - 2.1 * q * q) * u)} r={p3(0.06 + 0.17 * q)} fill={i % 3 ? "#FFF4E2" : "#F0CFA2"} opacity={0.95 * (1 - q ** 3)} />; })}</g> : null}
  <path d="M-.36 0Q-.4 -.02 -.4 -.1V-.85Q-.4 -1.1 -.22 -1.32Q-.12 -1.46 -.12 -1.62V-1.84H.12V-1.62Q.12 -1.46 .22 -1.32Q.4 -1.1 .4 -.85V-.1Q.4 -.02 .36 0Z" fill="#5A2412" stroke="#E9F7FA" strokeWidth={0.045} /><path d="M-.4 -.8H.4V-.36H-.4Z" fill="#F0B429" /><circle cy={-0.58} r={0.13} fill="#FFF4E2" /><path d="M-.28 -.9Q-.28 -1.08 -.16 -1.24" stroke="#FFFFFF" strokeWidth={0.05} opacity={0.6} fill="none" strokeLinecap="round" />
  <g fill="#FFE9CC">{Array.from({ length: 18 }, (_, i) => { const q = (random(`bo${i}`) + f / 24) % 1; return <circle key={i} cx={p3((random(`bx${i}`) - 0.5) * 0.6 * (q > 0.6 ? 0.4 : 1))} cy={p3(-0.08 - 1.5 * q)} r={p3(0.02 + 0.02 * random(`br${i}`))} />; })}</g>
  <g transform={jet ? `translate(${p3((f - pop) * 0.09)} ${p3(-1.9 - (f - pop) * 0.16 + (f - pop) ** 2 * 0.0025)}) rotate(${(f - pop) * 23})` : "translate(0 -1.88)"}><rect x={-0.16} y={-0.07} width={0.32} height={0.13} rx={0.03} fill="#C9D3D6" stroke="#33424A" strokeWidth={0.02} /></g>
</g>; };

const Photo: React.FC = () => <Evidence m={real.bell} label="REAL DIVING BELL, 2001" note="the same kind of machine" from={{ x: 0.47, y: 0.47, z: 1.02 }} to={{ x: 0.47, y: 0.5, z: 1.24 }} n={len("proof") + 14} />;

// ---------------------------------------------------------------- 8 the ship with its pressure chamber
const DK = TOP - 3.1;
const Ship: React.FC<{ f: number; warm?: number; p?: number; lying?: boolean }> = ({ f, warm = 1, p = 1, lying }) => <g>
  <path d={`M-30 ${DK}H-6.2L-7.6 ${TOP + 2.4}H-30Z`} fill="#B5372A" /><path d={`M-30 ${DK}H-6.2L-6.75 ${DK + 1.2}H-30Z`} fill="#D94B36" /><path d={`M-30 ${TOP + 0.5}H-7.05L-7.6 ${TOP + 2.4}H-30Z`} fill="#7A2A20" /><path d={`M-30 ${DK - 0.1}H-6.1V${DK + 0.1}H-30Z`} fill="#33424A" /><path d={`M-30 ${DK + 1.2}H-6.75`} stroke="#FFFFFF" strokeWidth={0.1} />
  <g stroke="#E8EBE8" strokeWidth={0.05} fill="none">{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-10.6 + i * 0.86} ${DK}v-.95`} />)}<path d={`M-10.6 ${DK - 0.95}H-7.1M-10.6 ${DK - 0.5}H-7.1`} /></g>
  <path d={`M-29 ${DK}V${DK - 7}H-20.6V${DK}Z`} fill="#E6EAE6" /><path d={`M-28.4 ${DK - 6.2}h7.2v1h-7.2zM-28.4 ${DK - 4.2}h7.2v.8h-7.2z`} fill="#28475A" /><path d={`M-20.6 ${DK}V${DK - 7}h-.6V${DK}Z`} fill="#9BA8A8" />
  {/* the frame that lifts the bell */}
  <path d={`M-13.9 ${DK}L-13.3 ${DK - 5.2}H-10.9L-10.4 ${DK}`} fill="none" stroke="#F0BE1E" strokeWidth={0.26} strokeLinejoin="round" /><path d={`M-13.3 ${DK - 5.2}H-10.9`} stroke="#A87A0C" strokeWidth={0.1} />
  <Bell id="sbell" x={-12.1} y={DK - 1.45} top={DK - 5.1} />
  {/* the chamber, cut open */}
  <g transform={`translate(-16.9 ${DK - 1.5})`}><path d="M-1.7 1.5L-1.4 .9M1.7 1.5L1.4 .9M-1.9 1.45H-1.1M1.1 1.45H1.9" stroke="#33424A" strokeWidth={0.2} /><rect x={-2.35} y={-1.18} width={4.7} height={2.36} rx={1.05} fill="#DDE3E1" stroke="#5E6F72" strokeWidth={0.07} /><rect x={-2.1} y={-0.95} width={4.2} height={1.9} rx={0.85} fill={lerpC("#5A4326", "#FFD795", warm)} stroke="#33424A" strokeWidth={0.05} />
    {[-1.3, 0, 1.3].map((q) => <path key={q} d={`M${q} -1.18V-.95M${q} .95V1.18`} stroke="#5E6F72" strokeWidth={0.12} />)}<path d="M2.35 0h.9" stroke="#DDE3E1" strokeWidth={0.9} /><path d="M2.35 -.45h.9M2.35 .45h.9M2.5 -.5V.5" stroke="#5E6F72" strokeWidth={0.06} />
    <rect x={-1.6} y={0.38} width={3.1} height={0.16} fill="#8A5A36" /><path d="M-1.55 .38V.22H1.45V.38Z" fill="#F2F4F0" /><rect x={0.98} y={0.06} width={0.46} height={0.2} rx={0.08} fill="#FFFFFF" />
    {lying ? <g transform={`translate(-.12 ${p3(0.1 + 0.008 * Math.sin(f / 5))}) rotate(90)`}><Man who={{ ...COOK, shorts: "#D9DEE0" }} blink pose={{ hip: [0, 0.1], lean: 0, dir: -1, hands: [[-0.16, 0.05], [-0.14, 0.1]], feet: [[-0.02, 0.96], [0.02, 0.97]], knees: [1, 1], elbows: [1, 1], nod: 0 }} /></g> : null}
    <path d="M-1.5 -.2V.38M1.4 -.7V.1" stroke="#5E6F72" strokeWidth={0.04} />
    {/* pressure gauge */}
    <g transform="translate(-.1 -2.05)"><path d="M0 .6V.95" stroke="#5E6F72" strokeWidth={0.14} /><circle r={0.72} fill="#F7F5EC" stroke="#33424A" strokeWidth={0.1} />{[[-130, -50, "#3FA06A"], [-50, 40, "#F2B33D"], [40, 130, "#D8352A"]].map(([a, b, col]) => { const P = (d: number) => `${p3(Math.sin((d * Math.PI) / 180) * 0.53)} ${p3(-Math.cos((d * Math.PI) / 180) * 0.53)}`; return <path key={String(col)} d={`M${P(a as number)}A.53 .53 0 0 1 ${P(b as number)}`} stroke={col as string} strokeWidth={0.15} fill="none" />; })}<g transform={`rotate(${p3(mix(-118, 116, p) + 1.5 * Math.sin(f))})`}><path d="M-.045 .14L0 -.56L.045 .14Z" fill="#1A2127" /></g><circle r={0.08} fill="#1A2127" /></g>
  </g>
</g>;
const DECK: World = { rising_bell: { x: -12.1, y: DK - 1.7, z: 205 }, ship_chamber: { x: -16.9, y: DK - 1.75, z: 222 } };
const Chamber: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("chamber"), t = ramp(f, c("let"), c("days") + 4, lin), ph = 2.08 * t, day = 0.5 + 0.5 * Math.cos(ph * Math.PI * 2);
  return <Rig world={DECK}><Water day={day} phase={ph} /><Orbs ph={ph} /><Layer><Ship f={f} p={1 - ramp(f, c("let"), e("days"), lin)} lying warm={1} /><rect x={-40} y={-60} width={50} height={40} fill="#04101E" opacity={0.42 * (1 - day)} /><Swell day={day} /></Layer>
    <Label x={540} y={1330} size={150} at={c("more") - 3} color={AMBER} />
  </Rig>;
};
/** sun and moon pass over the ship */
const Orbs: React.FC<{ ph: number }> = ({ ph }) => <Marks>{[0, 0.5].map((q) => { const a = (ph + q) * Math.PI * 2, x = 540 + Math.sin(a) * 620, y = 760 - Math.cos(a) * 430; return <g key={q}><circle cx={x} cy={y} r={q ? 120 : 190} fill={q ? "#DDE8F6" : "#FFDE8A"} opacity={0.2} /><circle cx={x} cy={y} r={q ? 62 : 84} fill={q ? "#F1F3EE" : "#FFE28A"} /></g>; })}</Marks>;

// ---------------------------------------------------------------- 9 payoff: the same man, his own choice
const END: World = { ship_chamber: DECK.ship_chamber, deck_edge: { x: -7.4, y: DK - 0.95, z: 270 }, cook_diver: { x: -4.6, y: -21, z: 300 }, reaching_glove: { x: -3.72, y: -20.56, z: 1250 } };
const SUIT = { ...DIVER, skin: COOK.skin };
const Payoff: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("payoff"), hop = c("years") - 1, walk = ramp(f, -6, hop - 3, (q) => q), wet = hop + 11, dive = c("as a"), dk = DK - 0.1;
  const u = clamp01((f - hop) / 11), v = ramp(f, wet, dive + 6, (t) => 1 - (1 - t) ** 1.6), turn = ramp(f, c("back"), dive + 6), x = f < hop ? mix(-10.2, -7.0, walk) : f < wet ? mix(-7.0, -5.6, u) : mix(-5.6, -4.75, v), y = f < hop ? dk - 0.92 : f < wet ? dk - 0.92 - 0.9 * u + 4.6 * u * u : mix(dk + 2.78, -20.7, v), hold = f < hop, st = hold ? Math.sin(f / 2.6) * 0.26 * (1 - ramp(f, hop - 7, hop)) : 0;
  const ST: Pose = { hip: [0, 0], lean: 2, dir: 1, hands: [[0.12, 0.05], [0.22, 0.0]], feet: [[-0.1 - st, 0.84 - Math.max(0, st) * 0.3], [0.14 + st, 0.84 - Math.max(0, -st) * 0.3]] }, FALL: Pose = { hip: [0, 0], lean: -4, dir: 1, hands: [[0.2, -0.5], [0.3, -0.3]], feet: [[-0.05, 0.86], [0.24, 0.78]] }, SW: Pose = { hip: [0, 0], lean: 74, dir: 1, hands: [[0.78, 0.22], [1.12, 0.14 + 0.02 * Math.sin(f / 8)]], feet: [[-0.8, 0.1 + 0.12 * Math.sin(f / 6)], [-0.8, 0.1 - 0.12 * Math.sin(f / 6)]], nod: -58, knees: [-1, -1], elbows: [1, 1] };
  const pose = hold ? ST : mixPose(mixPose(ST, FALL, u), SW, turn);
  return <Rig world={END}><Water day={mix(1, 0.55, v)} phase={0} glow={0} /><Snow o={0.5 * v} color="#E6FAFF" run={v * -10} speed={0.25 * (f > wet && f < dive ? 1 : 0)} />
    <Layer><Ship f={f} p={0} />
      {f > wet + 3 ? <Bubbles seed="pa" x={x} y={y - 0.3} f={f * 1.6} n={36} rise={Math.min(6, Math.max(0.3, y - 0.3 - TOP))} spread={1.5} r={0.1} o={0.9} /> : null}
      <Man who={SUIT} pose={shift(pose, x, y)} />{f < wet + 40 ? <path d={`M${p3(x - 0.15)} ${p3(y - 0.3)}Q${p3(x - 1.6)} ${p3((y + dk) / 2 + 1)} -7.9 ${p3(dk - 0.3)}`} stroke="#F0BE1E" strokeWidth={0.05} fill="none" /> : null}
      <Beam id="pb" x={x + 0.86} y={y - 0.42} a={10} len={4.5} w={0.2} o={0.75 * turn} />
      <Swell day={1} veil={0.15} /><Puff seed="ps" x={-5.6} y={TOP + 0.2} k={(f - wet) / 24} w={1.8} h={2.4} col="#FFFFFF" o={0.8} drops />
    </Layer>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 60% at 34% 40%, rgba(2,12,19,0) 25%, rgba(2,12,19,0.95) 100%)", opacity: ramp(f, c("back"), len("payoff") - 4) }} />
    <Label x={540} y={1230} size={124} at={dive + 1} color={AMBER} />
  </Rig>;
};

export const scenes: Record<string, React.FC> = { hook: Hook, found: Found, sinking: Sinking, pocket: Pocket, breath: Breath, light: Light, rescue: Rescue, proof: Photo, chamber: Chamber, payoff: Payoff };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = { ...rigSpots(board, { found: WRECK, sinking: SEA, pocket: WRECK, breath: WRECK, light: WRECK, rescue: UPW, chamber: DECK, payoff: END }), hook: { hand_grip: [470, 1070] }, proof: { rising_bell: [540, 840] } };
