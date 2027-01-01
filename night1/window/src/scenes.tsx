import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Everest, Glow, lerpC } from "../../../templates/remotion/ocean/kit";
import { Label as Words, Layer, Rig, track, type Track, useBeat, useCam } from "../../../templates/remotion/Rig";
import { Ghost, Marks, Ruler } from "../../../templates/remotion/Scale";
import { Boulder } from "../../../templates/remotion/shorts/atoms";
import type { World } from "../../../templates/remotion/storyboard";
import real from "../real.json";
import { board, cue, cueEnd, len } from "./film";
import { CLOCK, PANE, School, TEACHER } from "./school";
import { Dawn, p2, Town, TRAIL_MID, TrailInSky, win } from "./town";
import hookT from "./tracks/hook.json";
import landT from "./tracks/land.json";
import payT from "./tracks/payoff.json";

const AMBER = "#FFC21A", lin = (t: number) => t, out3 = (t: number) => 1 - (1 - t) ** 3, inn2 = (t: number) => t * t;
const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
const R = random;
/** a label that belongs to one beat of its act only */
const Label: React.FC<React.ComponentProps<typeof Words> & { on: string }> = ({ on, ...p }) => (useBeat().id === on ? <Words {...p} /> : null);

// ---------------------------------------------------------------- Blender: the room
const Hook: React.FC = () => <><Plate name="hook" /><Label on="hook-1" x={540} y={205} size={172} color={AMBER} /></>;
const Land: React.FC = () => <Plate name="land" />;
const Payoff: React.FC = () => <Plate name="payoff" />;

// ---------------------------------------------------------------- the city
const [ax, ay] = win(8, 4), [bx, by] = win(8, 4);
const CITY = { window_person: { x: ax, y: ay, z: 430 }, whole_block: { x: 0, y: -14, z: 25 }, fireball_trail: { x: TRAIL_MID[0], y: TRAIL_MID[1], z: 9.4 }, facade_windows: { x: ax - 1.6, y: ay, z: 118 } } satisfies World;
const City: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("city"), a = c("they just") + 4, z = c("no sound"), run = c("so they run"), head = f < a ? 0 : mix(0.1, 1, ramp(f, a, z - 2, lin)), hot = f < a ? 0 : 1 - ramp(f, z - 8, z + 26);
  return <Rig world={CITY}><Layer dz={1.2}><Dawn /></Layer><Layer><TrailInSky f={f} head={head} hot={hot} /></Layer><Layer>
    <Town f={f} flash={f < a ? 0 : ramp(f, a, a + 6) * hot} come={(q, r) => R(`cm${q},${r}`) > 0.88 && f > run ? 0 : out3(clamp01((f - run - 4 - 40 * R(`ct${q},${r}`)) / 13))} />
  </Layer><Label on="city-3" x={540} y={1290} size={170} at={c("no sound") - 4} /></Rig>;
};
const STREET = { city_below: { x: 2, y: -24, z: 13 }, facade_windows: { x: ax - 1.6, y: ay, z: 158 } } satisfies World;
const Street: React.FC = () => { const f = useCurrentFrame(); return <Rig world={STREET}><Layer dz={1.2}><Dawn /></Layer><Layer><TrailInSky f={f + 90} head={1} hot={0} /></Layer><Layer><Town f={f} come={() => 1} /></Layer></Rig>; };
const BURST = { room_window: { x: bx, y: by, z: 330 }, whole_block: { x: 0, y: -14, z: 22 }, city_wide: { x: 0, y: 24, z: 6.4 }, ambulance_street: { x: 46, y: 34, z: 10.5 } } satisfies World;
const Many: React.FC<{ at: number }> = ({ at }) => <Label on="burst-2" x={540} y={useCam().at([0, 36.5]).y} size={104} at={at} color={AMBER} />;
const Burst: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("burst"), fast = c("three") + 2;
  const gone = (x: number, y: number) => { const d = Math.hypot(x - bx, (y - by) * 0.8); return (f + 6 - (d < 34 ? d * 0.85 : 29 + (d - 34) * 0.34)) / 30; };
  const w = f + 6 < 29 ? (f + 6) / 0.85 : 34 + (f + 6 - 29) / 0.34, ring = 1 - ramp(f, fast + 24, fast + 40);
  return <Rig world={BURST}><Layer dz={1.2}><Dawn /></Layer><Layer><TrailInSky f={f + 150} head={1} hot={0} /></Layer><Layer>
    <Town f={f} come={() => 0} gone={gone} blue={ramp(f, c("fifteen") - 12, c("fifteen") + 4)} />
    {ring > 0 ? <g transform={`translate(${bx} ${by}) scale(1 1.25)`} fill="none" stroke="#FFFFFF"><circle r={w} strokeWidth={0.9 + w * 0.025} opacity={0.5 * ring} /><circle r={w * 0.95} strokeWidth={0.4 + w * 0.012} opacity={0.35 * ring} /></g> : null}
  </Layer><Many at={c("three") - 3} /><Label on="burst-3" x={540} y={840} size={150} at={c("fifteen") - 3} /></Rig>;
};

// ---------------------------------------------------------------- the classroom
const CX = (PANE.x0 + PANE.x1) / 2, TX = TEACHER[0], TY = TEACHER[1];
const CLASS = { facade_windows: { x: CX, y: -2, z: 560 }, whole_class: { x: 0.2, y: 0.3, z: 204 }, class_teacher: { x: TX - 0.55, y: TY - 0.9, z: 300 }, wall_clock: { x: CLOCK[0] - 0.1, y: CLOCK[1] + 0.25, z: 560 }, sky_in_window: { x: CX - 0.2, y: -2.3, z: 420 } } satisfies World;
const Class: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("class"), turn = c("orders"), sec = Math.floor((f - c("and then")) / 15);
  return <Rig world={CLASS}><Layer><School f={f} t={-1} calm={ramp(f, 30, 110)} lamps={1} shield={0} tick={90 + 6 * (sec + springAt(f, c("and then") + sec * 15, 9, 260))} point={ramp(f, turn - 12, turn - 3, out3) * (1 - ramp(f, c("and then") - 2, c("and then") + 12))}
    go={(q) => f < turn ? ramp(f, 6 + 22 * q, 50 + 32 * q, lin) : 1 - ramp(f, turn + 2 + 8 * q, turn + 30 + 16 * q, lin)} low={(q) => ramp(f, turn + 28 + 16 * q, turn + 36 + 16 * q)} /></Layer>
    <Label on="class-1" x={540} y={270} size={190} at={c("forty-four") - 3} color={AMBER} /></Rig>;
};
const AFTER = { ambulance_street: { x: CX, y: -2, z: 520 }, whole_class: { x: 0.2, y: 0.5, z: 204 }, class_teacher: { x: TX - 0.45, y: TY - 0.9, z: 330 }, class_desks: { x: -0.1, y: 2.2, z: 205 } } satisfies World;
const After: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("after"), hit = c("the glass") + 1, t = (f - hit) / 30, up = c("but all"), k = t > 0 ? Math.exp(-t * 5) : 0;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${(16 * k * Math.sin(f * 2.4)).toFixed(1)}px,${(20 * k * Math.sin(f * 3.1)).toFixed(1)}px) scale(${1 + 0.02 * k})` }}><Rig world={AFTER}><Layer><School f={f} t={t} calm={1} lamps={t > 0 ? 0 : 0.85} point={0} shield={t > -0.1 ? 1 : 0} tick={210 + 6 * Math.floor(f / 30)} go={() => 0} low={(q) => 1 - ramp(f, up + 2 + 26 * q, up + 14 + 26 * q)} cheer={(q) => ramp(f, up + 12 + 26 * q, up + 26 + 26 * q)} /></Layer>
    <Label on="after-4" x={540} y={300} size={110} at={c("not a") - 2} color={AMBER} /></Rig></div>;
};

// ---------------------------------------------------------------- space, in metres (sun and Earth are only symbols, far too near)
const SUN: [number, number] = [-250, -300], LIMB: [number, number] = [150, 180], EARTH: [number, number] = [330, 396], ER = 281;
const SPACE = { sky_in_window: { x: 5, y: 0, z: 5 }, space_rock: { x: 8, y: 0, z: 25 }, sun_glare: { x: -60, y: -60, z: 2.05 }, earth_edge: { x: 128, y: 132, z: 2.7 } } satisfies World;
const Stars: React.FC = () => <g>{Array.from({ length: 170 }, (_, i) => <circle key={i} cx={(R(`sx${i}`) - 0.5) * 460} cy={(R(`sy${i}`) - 0.5) * 760} r={0.16 + 0.5 * R(`sr${i}`) ** 3} fill="#FFFFFF" opacity={0.35 + 0.6 * R(`so${i}`)} />)}</g>;
const House: React.FC<{ h: number }> = ({ h }) => { const w = h * 0.72; return <g transform={`translate(0 ${-h})`}><rect x={-w / 2} width={w} height={h} fill="#CDBFA8" /><rect x={-w / 2 - w * 0.03} y={-h * 0.012} width={w * 1.06} height={h * 0.035} fill="#8C7455" />{Array.from({ length: 24 }, (_, i) => <rect key={i} x={-w / 2 + w * (0.09 + 0.225 * (i % 4))} y={h * (0.06 + 0.158 * Math.floor(i / 4))} width={w * 0.14} height={h * 0.09} fill="#4B5B78" />)}</g>; };
const Rock: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("space"), z = cam.view.z, go = ramp(f, c("because"), len("space") + 10, inn2), pos: [number, number] = [mix(0, 0.9 * LIMB[0], go), mix(0, 0.9 * LIMB[1], go)], q = cam.at(pos), S = Math.max(z * 9.5 / 0.92, 17), s = cam.at(SUN), g = cam.at(EARTH), l = cam.at(LIMB), far = clamp01((6 - z) / 3), tel = c("no telescope"), glare = ramp(f, tel + 12, e("coming") + 4), n = [(s.x - l.x), (s.y - l.y)], L = Math.hypot(n[0], n[1]), u = [n[0] / L, n[1] / L], a = Math.PI / 2 + Math.atan2(u[1], u[0]);
  return <Marks>
    <defs><radialGradient id="ea" cx="0.32" cy="0.26" r="0.8"><stop offset="0" stopColor="#8CC8F2" /><stop offset="0.45" stopColor="#2F74B8" /><stop offset="1" stopColor="#0A1E40" /></radialGradient><clipPath id="ec"><circle cx={g.x} cy={g.y} r={ER * z} /></clipPath><linearGradient id="cone" gradientUnits="userSpaceOnUse" x1={l.x} y1={l.y} x2={l.x + u[0] * 760} y2={l.y + u[1] * 760}><stop offset="0" stopColor={AMBER} stopOpacity={0.75} /><stop offset="1" stopColor={AMBER} stopOpacity={0.05} /></linearGradient></defs>
    {far > 0 ? <g opacity={far}>
      <Glow id="s1" x={s.x} y={s.y} r={640 + 520 * glare} c="#FFE3A0" o={0.95} /><Glow id="s2" x={s.x} y={s.y} r={230 + 260 * glare} c="#FFFFFF" o={1} />{Array.from({ length: 14 }, (_, i) => { const w = i * 0.449 + f / 260, r = 330 + 170 * R(`ry${i}`) + 420 * glare; return <path key={i} d={`M${s.x + Math.cos(w) * 120} ${s.y + Math.sin(w) * 120}L${s.x + Math.cos(w) * r} ${s.y + Math.sin(w) * r}`} stroke="#FFF1C8" strokeWidth={5 + 6 * R(`rw${i}`)} opacity={0.35} strokeLinecap="round" />; })}<circle cx={s.x} cy={s.y} r={62 * z} fill="#FFFBEA" />
      <circle cx={g.x} cy={g.y} r={ER * z + 16} fill="#7CC4FF" opacity={0.25} /><circle cx={g.x} cy={g.y} r={ER * z} fill="url(#ea)" /><g clipPath="url(#ec)" fill="#F4F8FC" opacity={0.75}>{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={g.x + (R(`cx${i}`) - 0.65) * 1.7 * ER * z} cy={g.y + (R(`cy${i}`) - 0.65) * 1.7 * ER * z} rx={(16 + 44 * R(`cw${i}`)) * z} ry={(3 + 7 * R(`ch${i}`)) * z} transform={`rotate(-24 ${g.x} ${g.y})`} />)}</g>
      <path d={`M${s.x} ${s.y}L${l.x} ${l.y}`} stroke={AMBER} strokeWidth={8} strokeDasharray="26 20" strokeLinecap="round" opacity={ramp(f, c("because") - 4, c("because") + 10)} />
      {/* the telescope looks into the light */}
      <path d={`M${l.x} ${l.y}L${l.x + u[0] * 760 - u[1] * 150} ${l.y + u[1] * 760 + u[0] * 150}L${l.x + u[0] * 760 + u[1] * 150} ${l.y + u[1] * 760 - u[0] * 150}Z`} fill="url(#cone)" opacity={ramp(f, tel - 4, tel + 8) * (1 - ramp(f, c("because"), c("because") + 12))} />
      <g transform={`translate(${l.x} ${l.y}) rotate(${(a * 180) / Math.PI}) scale(${0.62 * z})`}><path d="M-34 6V-22H34V6Z" fill="#DFE6EE" /><path d="M-30 -20A30 30 0 0 1 30 -20Z" fill="#F7FAFD" /><path d="M-7 -20V-49H7V-20Z" fill="#26324A" /><path d="M-6 -30V-62H6V-30Z" fill={AMBER} /></g>
    </g> : null}
    <g>{go > 0 ? <path d={`M${q.x} ${q.y}L${q.x + u[0] * 190} ${q.y + u[1] * 190}`} stroke="#FFFFFF" strokeWidth={7} opacity={0.4 * go} strokeLinecap="round" /> : null}
      <Boulder x={q.x} y={q.y} s={S} ry={1} seed="chel4" tone="grey" rot={f * 0.7} />{z < 6 && f > tel ? <circle cx={q.x} cy={q.y} r={46 + 5 * Math.sin(f / 4)} fill="none" stroke={AMBER} strokeWidth={7} opacity={far} /> : null}</g>
    <Ghost at={cam.at([19.5, 9.5])} h={19} t={ramp(f, c("as wide") - 2, c("building") + 3, lin) * (1 - ramp(f, tel, tel + 6))} o={0.85} w={0.8}>{(px) => <House h={px} />}</Ghost>
    {(() => { const t = ramp(f, c("six-story") - 4, c("six-story") + 12) * (1 - ramp(f, tel, tel + 6)), A = cam.at([-9.5, 11.6]), B = cam.at([9.5, 11.6]); return t > 0 ? <path d={`M${A.x} ${A.y - 18}v36M${A.x} ${A.y}H${mix(A.x, B.x, t)}v-18v36`} stroke={AMBER} strokeWidth={9} strokeLinecap="round" fill="none" /> : null; })()}
  </Marks>;
};
const Space: React.FC = () => { const { c } = cx("space"); return <Rig world={SPACE}><div style={{ position: "absolute", inset: 0, background: "linear-gradient(#0A1230,#050814)" }} /><Layer dz={1.5}><Stars /></Layer><Rock /><Label on="space-2" x={540} y={430} size={104} at={c("six-story") - 4} color={AMBER} /></Rig>; };

// ---------------------------------------------------------------- one tall sky, in kilometres, y up is negative
const UP = 29.7, D0: [number, number] = [-31, -39.75], P1: [number, number] = [-5, -31.33], B0: [number, number] = [0, -UP], END: [number, number] = [9, -26.8];
const SKY = { earth_edge: { x: -10, y: -40, z: 26 }, burning_rock: { x: P1[0], y: P1[1], z: 210 }, burst_point: { x: 0, y: -UP, z: 40, at: [0.5, 0.25] }, city_below: { x: 0, y: -0.9, z: 200, at: [0.5, 0.56] }, blast_front: { x: 0, y: -19, z: 46 } } satisfies World;
const Air: React.FC = () => <><defs><linearGradient id="air" x1="0" y1="1" x2="0" y2="0">{([[0, "#FFD8AE"], [0.02, "#F7BBA5"], [0.07, "#C3A3C9"], [0.16, "#7F97D0"], [0.3, "#3D67B0"], [0.5, "#173672"], [0.75, "#0A1838"], [1, "#050A1C"]] as [number, string][]).map(([o, col]) => <stop key={o} offset={o} stopColor={col} />)}</linearGradient></defs><rect x={-140} y={-80} width={280} height={80.05} fill="url(#air)" /></>;
const SKYLINE = Array.from({ length: 150 }, (_, i) => { const x = -7.5 + i * 0.1 + 0.03 * R(`kx${i}`), h = (0.1 + 0.16 * R(`kh${i}`) ** 2) * (1 - 0.45 * clamp01(Math.abs(x) / 7)); return { x, h, w: 0.06 + 0.05 * R(`kw${i}`), k: i % 3 }; });
const CityFar: React.FC<{ lit: number }> = ({ lit }) => <g><path d="M-140 0H140V12H-140Z" fill={lerpC("#B9C2E0", "#FFF3D8", lit)} /><path d="M-140 .02Q-20 -.5 0 -.03T140 -.3V.2H-140Z" fill={lerpC("#CBD0E8", "#FFF7E4", lit)} />
  {SKYLINE.map((b, i) => <g key={i}><rect x={b.x} y={-b.h} width={b.w} height={b.h + 0.02} fill={lerpC(["#7C7698", "#927F94", "#6C7597"][b.k], "#FFE9BE", lit * 0.75)} /><rect x={b.x} y={-b.h - 0.008} width={b.w} height={0.014} fill="#FFFFFF" />{[0, 1, 2, 3, 4, 5].map((j) => <rect key={j} x={b.x + b.w * (0.18 + 0.4 * (j % 2))} y={-b.h + 0.022 + Math.floor(j / 2) * 0.034} width={b.w * 0.2} height={0.014} fill={(i + j) % 3 ? "#FFD07E" : "#3E4A6B"} />)}</g>)}
  <path d="M-140 .1Q0 .02 140 .1V12H-140Z" fill={lerpC("#DDE1F2", "#FFF9EA", lit)} /></g>;
/** the trail: puffs along the way from D0 to where the head is; hot 1 burning .. 0 cold */
const Puffs: React.FC<{ to: number; hot: number; f: number }> = ({ to, hot, f }) => <g>{Array.from({ length: 150 }, (_, i) => { const u = i / 150, x = mix(-30, END[0], u); if (x > to) return null; const y = -UP + (x - 0) * 0.324, r = (0.16 + 0.62 * clamp01((to - x) / 14 + (1 - hot) * 0.5)) * (0.7 + 0.7 * R(`pf${i}`)) * clamp01((x + 30) / 9), d = r * 0.7, a = lerpC("#EDE4EA", "#FFC56A", hot * clamp01(1 - (to - x) / 9)); return <g key={i} fill={a} opacity={0.7}><circle cx={x + 0.1 * Math.sin(f / 30 + i)} cy={y + d} r={r} /><circle cx={x} cy={y - d} r={r} /></g>; })}</g>;
/** everything within a distance r of the burning part of the trail */
const capsule = (r: number) => { const a: [number, number] = [-6, -31.64], b: [number, number] = [6, -27.76], L = Math.hypot(12, 3.88), n = [-3.88 / L, 12 / L]; return `M${p2(a[0] + n[0] * r)} ${p2(a[1] + n[1] * r)}A${r} ${r} 0 0 1 ${p2(a[0] - n[0] * r)} ${p2(a[1] - n[1] * r)}L${p2(b[0] - n[0] * r)} ${p2(b[1] - n[1] * r)}A${r} ${r} 0 0 1 ${p2(b[0] + n[0] * r)} ${p2(b[1] + n[1] * r)}Z`; };
const Sky: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("fall"), boom = c("blows"), light = c("instantly") - 14, slow = c("but the"), bombs = c("thirty"), stop = len("fall");
  const p = ramp(f, 0, boom - 22, out3), q = ramp(f, boom - 22, boom, inn2), head: [number, number] = f < boom - 22 ? [mix(D0[0], P1[0], p), mix(D0[1], P1[1], p)] : [mix(P1[0], B0[0], q), mix(P1[1], B0[1], q)], hot = 1 - ramp(f, light, slow + 20);
  const r = f < slow - 30 ? 1 + 2.2 * ramp(f, boom, slow - 30) : mix(3.2, 10.2, ramp(f, slow - 30, bombs, lin)) + (f > bombs ? (f - bombs) * (15.4 / (stop - bombs)) : 0), front = ramp(f, slow - 34, slow - 10);
  return <Rig world={SKY}>
    <Layer><Air /></Layer><Layer dz={1.4}><g>{Array.from({ length: 80 }, (_, i) => <circle key={i} cx={(R(`fx${i}`) - 0.5) * 90} cy={-34 - 40 * R(`fy${i}`)} r={0.04 + 0.06 * R(`fr${i}`)} fill="#FFFFFF" opacity={0.7} />)}</g></Layer>
    <Layer><Puffs to={head[0] + (f > boom ? 9 * ramp(f, boom, boom + 20, out3) : 0)} hot={hot} f={f} /></Layer>
    <Layer>{[[-7, -4.6, 0.02], [8, -6.4, 0.017], [-3.2, -2.6, 0.007], [4, -3.4, 0.008], [12, -3, 0.02]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + f * 0.002} ${y}) scale(${s})`} fill="#FFE9DD" opacity={0.55}><ellipse rx={110} ry={20} /><circle cx={-40} cy={-12} r={26} /><circle cx={10} cy={-20} r={32} /><circle cx={52} cy={-8} r={22} /></g>)}<CityFar lit={ramp(f, light, light + 4) * (1 - ramp(f, light + 12, slow + 14))} /></Layer>
    <Scenery head={head} boom={boom} light={light} r={r} front={front} bombs={bombs} f={f} hot={hot} />
    <Label on="fall-1" x={540} y={300} size={128} at={c("more") - 3} color={AMBER} /><Height at={c("eighteen") - 3} /><Label on="fall-5" x={540} y={1255} size={190} at={bombs - 3} color={AMBER} /><Label on="fall-5" i={1} x={540} y={1410} size={100} at={c("hiroshima") - 3} color="#FFFFFF" />
  </Rig>;
};
const Height: React.FC<{ at: number }> = ({ at }) => <Label on="fall-2" x={640} y={1130} size={116} at={at} color={AMBER} />;
const Scenery: React.FC<{ head: [number, number]; boom: number; light: number; r: number; front: number; bombs: number; f: number; hot: number }> = ({ head, boom, light, r, front, bombs, f, hot }) => {
  const cam = useCam(), { c } = cx("fall"), z = cam.view.z, h = cam.at(head), B = cam.at(B0), G = cam.at([-7.4, 0]), S = clamp01((z - 30) / 170) * 66 + 26, plane = cam.at([mix(-9, 9, ((f + 30) % 700) / 420), -10.7]), eight = c("eighteen"), rule = ramp(f, boom + 2, eight + 14, lin) * (1 - ramp(f, light - 4, light + 8)), blow = f >= boom ? 1 - Math.exp(-(f - boom + 1) / 6) : 0, cool = 1 - ramp(f, light, light + 40);
  const bang = clamp01(1 - (f - boom) / 9) * (f >= boom ? 1 : 0), k = z / 46;
  const path = capsule(r), to = (d: string) => <g transform={`translate(${cam.at([0, 0]).x} ${cam.at([0, 0]).y}) scale(${z})`}>{d ? <path d={d} vectorEffect="non-scaling-stroke" /> : null}</g>;
  return <Marks>
    {/* true-size neighbours in the sky */}
    <Ghost at={cam.at([6.2, 0])} h={8.85} t={rule} o={0.5} w={0.56}>{(px) => <Everest h={px} w={0.56} />}</Ghost>
    {f > boom - 10 ? <g transform={`translate(${plane.x} ${plane.y})`} opacity={clamp01((120 - z) / 50)}><path d="M-300 0H-34" stroke="#FFFFFF" strokeWidth={5} opacity={0.6} strokeLinecap="round" /><path d="M-34 -5Q-34 6 -20 6H30Q44 3 46 -1Q42 -6 30 -7H-20L-32 -22H-38Z" fill="#FFFFFF" /><path d="M10 0L-10 22H-18L-8 0Z" fill="#C9D3E4" /></g> : null}
    {rule > 0 ? <g opacity={rule < 1 && f > light - 4 ? rule : 1}><Ruler at={G} len={UP} step={UP / 18 * 6} parts={6} t={f < light - 4 ? ramp(f, boom + 2, eight + 14, lin) : 1} show={() => ""} /></g> : null}
    {/* the rock ploughs in */}
    {f < boom + 2 ? <g>
      {Array.from({ length: 16 }, (_, i) => { const u = (R(`sl${i}`) + f / 8) % 1, y0 = R(`sy${i}`) * 1900; return <path key={i} d={`M${1300 - u * 1700} ${y0 + 260 - u * 550}l-190 -61`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.28 * clamp01(z / 60 - 0.5)} />; })}
      <Glow id="h1" x={h.x} y={h.y} r={S * 7} c="#FFB347" o={0.9} />
      {Array.from({ length: 46 }, (_, i) => { const u = (R(`tr${i}`) + f / 18) % 1, w = (R(`ts${i}`) - 0.5) * 1.7, L = S * (0.3 + 9 * u); return <circle key={i} cx={h.x - L * 0.95 + w * S * 0.31} cy={h.y - L * 0.308 - w * S * 0.95} r={S * (0.95 - 0.7 * u)} fill={lerpC("#FFF0B8", "#E0622A", u)} opacity={0.75 * (1 - u)} />; })}
      <Boulder x={h.x} y={h.y} s={S} ry={1} seed="chel4" tone="brown" rot={f * 2} /><path d={`M${h.x + S * 0.2} ${h.y - S * 1.35}A${S * 1.35} ${S * 1.35} 0 0 1 ${h.x + S * 0.05} ${h.y + S * 1.35}Q${h.x + S * 2.1} ${h.y + S * 0.5} ${h.x + S * 0.2} ${h.y - S * 1.35}Z`} fill="#FFF7DC" opacity={0.85} transform={`rotate(18 ${h.x} ${h.y})`} />
    </g> : null}
    {/* it bursts */}
    {blow > 0 && cool > 0 ? <g opacity={cool}><Glow id="b1" x={B.x} y={B.y} r={560 * blow * Math.max(0.6, k)} c="#FFCB6B" o={0.95} /><Glow id="b2" x={B.x} y={B.y} r={210 * blow * Math.max(0.6, k)} c="#FFFFFF" o={1} />
      {Array.from({ length: 26 }, (_, i) => { const a = R(`fa${i}`) * Math.PI * 2, d = (0.5 + 4.6 * R(`fd${i}`)) * (1 - Math.exp(-(f - boom) / 16)), q = cam.at([d * Math.cos(a) * 1.3 + 0.9 * d, -UP + d * Math.sin(a) * 0.7 + 0.35 * d]); return <g key={i}><path d={`M${q.x} ${q.y}L${mix(q.x, B.x, 0.22)} ${mix(q.y, B.y, 0.22)}`} stroke="#FFD27A" strokeWidth={6} strokeLinecap="round" opacity={0.7} /><circle cx={q.x} cy={q.y} r={4 + 6 * R(`fz${i}`)} fill="#FFF3CF" /></g>; })}</g> : null}
    {bang > 0 ? <rect width={1080} height={1920} fill="#FFF6DC" opacity={0.8 * bang} /> : null}
    {/* light is down at once */}
    {(() => { const k = ramp(f, light - 1, light + 3) * (1 - ramp(f, light + 12, light + 34)); if (k <= 0) return null; const g = cam.at([0, 0]); return <g opacity={k}>{Array.from({ length: 11 }, (_, i) => { const x = -300 + i * 168; return <path key={i} d={`M${540 + (x - 540) * 0.25} -40L${x - 46} ${g.y + 30}H${x + 46}Z`} fill="#FFF0BE" opacity={0.36} />; })}<Glow id="gl" x={540} y={g.y} r={900} ry={230} c="#FFF6D8" o={0.85} /></g>; })()}
    {/* thunder after lightning */}
    {(() => { const a = c("like"), k = ramp(f, a - 10, a) * (1 - ramp(f, c("only") - 4, c("only") + 8)); if (k <= 0) return null; const t = cam.at([-2.2, -6.2]), g = cam.at([-2.6, 0]), y = (u: number) => mix(t.y, g.y, u), on = f >= a && (f < a + 5 || (f > a + 7 && f < a + 14)) ? 1 : 0, th = f - c("lightning") + 14; return <g opacity={k}>
      {on ? <><Glow id="lt" x={t.x} y={y(0.4)} r={420} c="#FFFFFF" o={0.75} /><path d={`M${t.x} ${y(0)}L${t.x - 46} ${y(0.3)}L${t.x + 18} ${y(0.33)}L${t.x - 40} ${y(0.62)}L${t.x + 6} ${y(0.65)}L${g.x} ${g.y}`} stroke="#FFFFFF" strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" /></> : null}
      {th > 0 ? [0, 1, 2].map((i) => <circle key={i} cx={t.x} cy={y(0.35)} r={Math.max(0, th * 11 - i * 60)} fill="none" stroke="#FFFFFF" strokeWidth={9 - 2 * i} opacity={clamp01(1 - th / 34)} />) : null}
      <g transform={`translate(${t.x} ${t.y - 20})`} fill="#565E86"><ellipse cy={-6} rx={172} ry={42} /><circle cx={-90} cy={-40} r={68} /><circle cx={10} cy={-68} r={92} /><circle cx={105} cy={-32} r={62} /></g></g>; })()}
    {/* the blast is not */}
    {front > 0 ? <g opacity={front} fill="none" strokeLinejoin="round">
      <g fill="#FFFFFF" fillOpacity={0.09}>{to(path)}</g>{[0, 1, 2].map((i) => r - i * 1.1 > 0.4 ? <g key={i} opacity={0.95 - 0.3 * i} transform={`translate(${cam.at([0, 0]).x} ${cam.at([0, 0]).y}) scale(${z})`}><path d={capsule(r - i * 1.1)} stroke={AMBER} strokeWidth={(24 - 6 * i) / z} opacity={0.55} /><path d={capsule(r - i * 1.1)} stroke="#FFFFFF" strokeWidth={(11 - 3 * i) / z} /></g> : null)}
    </g> : null}
    {/* thirty of them */}
    {f > bombs - 14 && f < c("and it's") + 14 ? <g opacity={1 - ramp(f, c("and it's"), c("and it's") + 12)}>{Array.from({ length: 30 }, (_, i) => { const at = bombs - 12 + i * 0.75, s = springAt(f, at, 11, 220), q = cam.at([(i % 6 - 2.5) * 3.05, -UP + 5.2 + (Math.floor(i / 6) - 2) * 2.75]), w = 46 * s * (1 + 0.05 * Math.sin(f / 4 + i)); return s > 0.01 ? <g key={i}><Glow id={`bo${i}`} x={q.x} y={q.y} r={w * 1.9} c="#FFB347" o={0.75} /><circle cx={q.x} cy={q.y} r={w} fill="#E8702A" /><circle cx={q.x} cy={q.y} r={w * 0.74} fill="#FFB648" /><circle cx={q.x} cy={q.y} r={w * 0.42} fill="#FFF5D2" /></g> : null; })}</g> : null}
  </Marks>;
};

// ---------------------------------------------------------------- the real stone
const Proof: React.FC = () => <Evidence m={real.fragment} label="REAL METEORITE" note="a 5 gram fragment, Chelyabinsk" n={len("proof") + 10} from={{ x: 0.5, y: 0.6, z: 1.45 }} to={{ x: 0.5, y: 0.52, z: 1.0 }} />;

export const scenes: Record<string, React.FC> = { hook: Hook, city: City, class: Class, space: Space, fall: Sky, street: Street, land: Land, burst: Burst, after: After, proof: Proof, payoff: Payoff };
const seen = (t: unknown) => (a: string, f: number): [number, number] => { const p = track(t as Track, a, f); return [p.x, p.y]; };
export const spots: Spots = { ...rigSpots(board, { city: CITY, class: CLASS, space: SPACE, fall: SKY, street: STREET, burst: BURST, after: AFTER }), hook: seen(hookT), land: seen(landT), payoff: seen(payT), proof: { black_fragment: [540, 820] } };
