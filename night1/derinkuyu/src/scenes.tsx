import React from "react";
import { useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import type { Spots } from "../../../templates/remotion/Handoff";
import { THINGS } from "../../../templates/remotion/Lineup";
import { clamp01, mix, ramp } from "../../../templates/remotion/math";
import { Label, track, type Track } from "../../../templates/remotion/Rig";
import { Marks, Ruler } from "../../../templates/remotion/Scale";
import { cue, cueEnd } from "./film";
import airT from "./tracks/air.json";
import depthT from "./tracks/depth.json";
import hookT from "./tracks/hook.json";
import raidT from "./tracks/raid.json";
import roomsT from "./tracks/rooms.json";
import wallT from "./tracks/wall.json";

// Everything stands in one Blender set (blender/city.py, metres, z up). Drawn here: the words, the statue at true size, and the air.
const T = { hook: hookT, wall: wallT, depth: depthT, rooms: roomsT, raid: raidT, air: airT } as unknown as Record<string, Track>;
const AMBER = "#FFC21A", AIR = "#BFEFFF";
const c = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });

const Hook: React.FC = () => <><Plate name="hook" /><Label x={540} y={106} size={84} color={AMBER} /></>;
const Wall: React.FC = () => <Plate name="wall" />;

const LOW = -85, LIBERTY = 93;
const Depth: React.FC = () => {
  const f = useCurrentFrame(), q = c("depth"), from = q.c("lower the"), foot = mix(26, LOW, ramp(f, from + 14, q.c("in here") + 6)), at = track(T.depth, [-9, 0, foot], f), H = LIBERTY * at.s, o = ramp(f, from + 8, from + 20), top = track(T.depth, [-29.5, 0, 0], f);
  return <><Plate name="depth" />
    <Marks>
      {f > from ? <Ruler at={top} len={85} step={85} parts={17} down side={-1} t={ramp(f, from + 4, q.c("in here"))} show={() => ""} /> : null}
      {o > 0 ? <g opacity={0.6 * o} transform={`translate(${at.x} ${at.y})`} style={{ filter: "drop-shadow(0 0 5px rgba(10,20,20,0.95)) drop-shadow(0 0 2px #FFFFFF)" }}>{THINGS.liberty.draw(H)}</g> : null}
    </Marks>
    {f < from ? <Label x={540} y={330} size={150} color={AMBER} /> : <Label x={540} y={1470} size={104} at={q.c("in here")} color={AMBER} />}</>;
};

const Rooms: React.FC = () => <><Plate name="rooms" /><Label x={540} y={1470} size={92} at={cue("rooms", "up to") - 3} color={AMBER} /></>;
const Raid: React.FC = () => <><Plate name="raid" /><Label x={540} y={430} size={92} color={AMBER} /></>;

// air: short strokes sink through the shafts and drift sideways into the rooms
const SHAFTS: [number, number][] = [[-13.4, 78], [16, 83], [-1.2, 60], [24, 44]], STEP = 81.4 / 17, R = (s: number) => { const v = Math.sin(s * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
const Breath: React.FC = () => {
  const f = useCurrentFrame(), q = c("air"), on = q.c("cut more"), off = q.c("then in"), o = ramp(f, on, on + 10) * (1 - ramp(f, off, off + 14)); if (o <= 0) return null;
  const P = (x: number, z: number) => track(T.air, [x, 0, z], f), reach = ramp(f, on, q.c("breathe"), (t) => t);
  return <Marks><g opacity={o} strokeLinecap="round" stroke={AIR} fill="none" style={{ filter: "drop-shadow(0 0 6px rgba(120,220,255,0.9))" }}>
    {SHAFTS.map(([x, deep], i) => Array.from({ length: 30 }, (_, j) => { const u = ((j + R(j + i * 40)) / 30 + f * 0.0042) % 1, z = 3 - u * (deep + 3); if (-z > reach * 90) return null; const a = P(x, z), b = P(x, z - 1.9); return <path key={`${i}-${j}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} strokeWidth={Math.max(5, a.s * 0.3)} opacity={0.95 * clamp01(u * 9) * clamp01((1 - u) * 9)} />; }))}
    {SHAFTS.map(([x, deep], i) => Array.from({ length: Math.floor((deep - 3) / STEP) }, (_, k) => [-1, 1].map((d) => [0, 1, 2].map((m) => { const z = -3.6 - k * STEP + 1.5; if (-z > reach * 90 - 8) return null; const u = (R(k * 7 + i * 31 + m * 3 + (d > 0 ? 50 : 0)) + f * 0.016) % 1, X = x + d * (0.8 + 7 * u); if (X < -25 || X > 25) return null; const a = P(X, z), b = P(X + d * 1.3, z + 0.25 * Math.sin(u * 9)); return <path key={`${i}-${k}-${d}-${m}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} strokeWidth={Math.max(3.5, a.s * 0.2)} opacity={0.85 * Math.sin(u * Math.PI)} />; }))))}
  </g></Marks>;
};
const Air: React.FC = () => <><Plate name="air" /><Breath /><Label x={540} y={1470} size={104} at={cue("air", "fifty") - 3} color={AMBER} /></>;

export const scenes: Record<string, React.FC> = { hook: Hook, wall: Wall, depth: Depth, rooms: Rooms, raid: Raid, air: Air };
const seen = (t: Track) => (a: string, f: number): [number, number] => { const p = track(t, a, f); return [p.x, p.y]; };
export const spots: Spots = Object.fromEntries(Object.entries(T).map(([k, t]) => [k, seen(t)]));
