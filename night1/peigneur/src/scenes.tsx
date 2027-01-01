import React from "react";
import { useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { MapDive, type MapFile } from "../../../templates/remotion/MapDive";
import { mix, ramp } from "../../../templates/remotion/math";
import { Layer, Rig, track, type Track, usePx } from "../../../templates/remotion/Rig";
import type { World } from "../../../templates/remotion/storyboard";
import { Crater, CRATER } from "./crater";
import { board } from "./film";
import { AMBER, cx, Label, lin } from "./kit";
import mapJson from "./maps/lake.json";
import { Mine, MINE } from "./mine";
import { Salt, SALT } from "./salt";
import hookT from "./tracks/hook.json";
import rigT from "./tracks/rig.json";
import spinT from "./tracks/spin.json";

// ---------------------------------------------------------------- Blender: blender/hook.py, calm.py, spin.py
const Hook: React.FC = () => <><Plate name="hook" /><Label on="hook-1" x={540} y={190} size={92} color={AMBER} /></>;
const Calm: React.FC = () => <Plate name="calm" />;
const Spin: React.FC = () => { const { c } = cx("spin"); return <><Plate name="spin" /><Label on="spin-2" x={540} y={260} size={150} at={c("eleven") - 2} color={AMBER} /><Label on="spin-4" x={540} y={260} size={112} at={c("three") - 3} color={AMBER} /></>; };

// ---------------------------------------------------------------- the canal on real satellite pictures, km round the lake. Traced on maps/lake 9.jpg and 8.jpg
const W = 1080, GULF = { empty_lake: { x: 0.35, y: -0.1, z: W / 7.4 }, lake_canal: { x: 0.25, y: 1.9, z: W / 5.2 }, gulf_coast: { x: 0.5, y: 14.5, z: W / 17 }, lake_shore: { x: 0.0, y: 1.25, z: W / 3.4 } } satisfies World;
const LAKE: [number, number][] = [[-0.79, -0.4], [-0.71, -1.02], [-0.25, -1.34], [0.37, -1.46], [1.15, -1.46], [1.74, -1.18], [1.77, -0.48], [1.46, -0.02], [1.0, 0.3], [0.87, 0.68], [0.92, 1.15], [0.6, 1.38], [0.14, 1.23], [-0.4, 1.07], [-0.79, 0.68]];
const WAY: [number, number][] = [[-0.1, 1.2], [0.0, 1.75], [0.23, 2.65], [0.31, 3.9], [0.45, 4.9], [0.6, 6.1], [0.52, 8.5], [0.36, 11.2], [0.16, 14.2], [0.06, 16.6], [0.4, 18.4], [0.9, 20.6]];
const SUM = WAY.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - WAY[i - 1][0], p[1] - WAY[i - 1][1]) : 0], []), LONG = SUM[SUM.length - 1];
const on = (d: number) => { const k = Math.max(1, SUM.findIndex((s) => s >= Math.min(LONG - 1e-6, Math.max(0, d)))), [a, b] = [WAY[k - 1], WAY[k]], u = (d - SUM[k - 1]) / (SUM[k] - SUM[k - 1]); return { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), r: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }; };
const smooth = (p: [number, number][], close = false) => { const n = p.length, q = (i: number) => p[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]; let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < (close ? n : n - 1); i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; } return d + (close ? "Z" : ""); };
const Canal1: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c } = cx("canal"), flip = c("ran"), used = c("it used"), now = c("now the sea") - 2;
  const way = f < flip ? 1 - 2 * ramp(f, flip - 8, flip + 6) : f < used - 4 ? -1 : f < now ? 1 : -1, sea = f >= now, col = way > 0 ? "#BFE6FF" : AMBER, gap = 64 * px, n = Math.ceil(LONG / gap), run = ((f * 7 * px * Math.sign(way || 1)) % gap + gap) % gap, full = ramp(f, now + 6, c("rushing") + 18, lin);
  return <>
    <defs><radialGradient id="mud" cx=".62" cy=".55" r=".6"><stop offset="0" stopColor="#3A2617" /><stop offset=".55" stopColor="#6B4A2F" /><stop offset="1" stopColor="#A58058" /></radialGradient></defs><path d={smooth(LAKE, true)} fill="url(#mud)" stroke="#2A1B10" strokeWidth={5 * px} /><path d={smooth(LAKE.map(([x, y]) => [0.55 + (x - 0.55) * 0.66, -0.15 + (y + 0.15) * 0.66]), true)} fill="#4A3020" opacity={0.55} /><g transform="translate(.66 .2)"><circle r={0.5} fill="#3A2617" /><circle r={0.34} fill="#1E130B" /><circle r={0.2} fill="#0B0705" /></g>
    {Array.from({ length: 30 }, (_, i) => { const a = i * 0.21 + 0.1 * (i % 3); return <path key={i} d={`M${0.66 + 0.55 * Math.cos(a)} ${0.2 + 0.55 * Math.sin(a)}q${0.2 * Math.cos(a + 0.5)} ${0.2 * Math.sin(a + 0.5)} ${0.34 * Math.cos(a)} ${0.3 * Math.sin(a)}`} stroke="#2E1E13" strokeWidth={(3 + (i % 3) * 2) * px} fill="none" opacity={0.7} />; })}
    <path d={smooth(WAY)} fill="none" stroke="#0E1318" strokeWidth={34 * px} strokeLinecap="round" opacity={0.55} /><path d={smooth(WAY)} fill="none" stroke="#2A78A8" strokeWidth={24 * px} strokeLinecap="round" />{sea ? <path d={smooth([...WAY].reverse())} fill="none" stroke="#F2F7F5" strokeWidth={24 * px} strokeLinecap="round" pathLength={1} strokeDasharray={`${full} 1.01`} opacity={0.55} /> : null}
    {Array.from({ length: n }, (_, i) => i * gap + run).filter((d) => d < LONG).map((d) => { const p = on(d), k = Math.abs(way) < 0.25 ? 0.25 : 1; return <path key={d} d="M-11 -13L9 0L-11 13" transform={`translate(${p.x} ${p.y}) rotate(${p.r + (way < 0 ? 180 : 0)}) scale(${px * 1.25 * k} ${px * 1.25})`} stroke="#0E1318" strokeWidth={15} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={0.6} />; })}
    {Array.from({ length: n }, (_, i) => i * gap + run).filter((d) => d < LONG).map((d) => { const p = on(d), k = Math.abs(way) < 0.25 ? 0.25 : 1; return <path key={d} d="M-11 -13L9 0L-11 13" transform={`translate(${p.x} ${p.y}) rotate(${p.r + (way < 0 ? 180 : 0)}) scale(${px * 1.25 * k} ${px * 1.25})`} stroke={col} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />; })}
  </>;
};
const Canal: React.FC = () => { const { c } = cx("canal"); return <Rig world={GULF}><MapDive map={mapJson as MapFile} /><Layer><Canal1 /></Layer><Label on="canal-1" x={540} y={230} size={88} at={c("canal") - 2} color={AMBER} /></Rig>; };

export const scenes: Record<string, React.FC> = { hook: Hook, rig: Calm, mine: Mine, salt: Salt, spin: Spin, canal: Canal, crater: Crater };
const at = (t: unknown) => (a: string, f: number): [number, number] => { const p = track(t as Track, a, f); return [p.x, p.y]; };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = { ...rigSpots(board, { mine: MINE, salt: SALT, canal: GULF, crater: CRATER }), hook: at(hookT), rig: at(rigT), spin: at(spinT) };
