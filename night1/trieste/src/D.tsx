import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Evidence, type Look, QuoteTag, type RealFile } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import type { Spots } from "../../../templates/remotion/Handoff";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, track, type Track } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import realJson from "../real.json";
import { cue, cueEnd, len, timing } from "./film";
import bang from "./tracks/bang.json";
import bottom from "./tracks/bottom.json";
import glow from "./tracks/glow.json";
import hook from "./tracks/hook.json";
import last from "./tracks/last.json";

// The Blender acts (blender/*.py) and the real pictures.
const real = realJson as unknown as Record<string, RealFile>, AMBER = "#F2B33D", T = { hook, glow, bang, bottom, last } as unknown as Record<string, Track>;
const cx = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });

/** a small 1950s car as a pale outline, 3 m long, wheels on 0,0 at px pixels a metre */
const Car: React.FC<{ px: number }> = ({ px }) => (
  <g transform={`scale(${px})`} stroke="#F6FAFB" strokeWidth={3.5 / px} strokeLinejoin="round">
    <path d="M-1.46 -0.3Q-1.52 -0.62 -1.3 -0.72Q-1.02 -0.82 -0.74 -0.84Q-0.5 -1.3 -0.12 -1.36Q0.42 -1.4 0.78 -1.02Q0.95 -0.86 1.2 -0.78Q1.5 -0.68 1.47 -0.3Z" fill="#DCEBEF" fillOpacity={0.5} />
    <path d="M-0.58 -0.86Q-0.4 -1.2 -0.1 -1.25H0.08V-0.86ZM0.18 -0.86V-1.25Q0.5 -1.24 0.7 -0.96L0.76 -0.86Z" fill="#0E2A38" fillOpacity={0.55} /><path d="M-1.44 -0.42H1.46M0.13 -0.84V-0.34M0.2 -0.72H0.34" fill="none" />
    {[-0.9, 0.92].map((x) => <g key={x}><circle cx={x} cy={-0.27} r={0.27} fill="#20333D" fillOpacity={0.8} /><circle cx={x} cy={-0.27} r={0.13} fill="#DCEBEF" fillOpacity={0.7} /></g>)}<circle cx={-1.33} cy={-0.6} r={0.09} fill="#FFFFFF" fillOpacity={0.8} />
  </g>
);

const PATCH: [number, number, number] = [0.2, -1.03, -0.25];
const Arrow: React.FC<{ x: number; y: number; up?: boolean; t: number; color: string }> = ({ x, y, up, t, color }) => {
  const s = up ? -1 : 1, L = 210 * t; return t <= 0 ? null : <g transform={`translate(${x} ${y}) scale(1 ${s})`}>{[["#0B1218", 30], [color, 15]].map(([c, w]) => <path key={c} d={`M0 0V${L}M-44 ${L - 44}L0 ${L}L44 ${L - 44}`} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" />)}</g>;
};
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("hook"), p = track(T.hook, PATCH, f), land = c("small car"), a = c("outside") + 4, z = c("nobody can"), on = ramp(f, a, a + 12) * (1 - ramp(f, z - 3, z + 8)), drop = springAt(f, land - 9, 15, 120), up = c("drop the weights"), down = c("or keep going");
  const ship = track(T.hook, "whole_ship", f), bob = 7 * Math.sin(f / 9);
  return <>
    <Plate name="hook" />
    <Marks>
      {on > 0 ? <g opacity={on}>
        <g transform={`translate(${p.x} ${p.y - 7 - (1 - drop) * 360})`} opacity={Math.min(1, drop * 1.6)}><Car px={p.s} /></g>
        <circle cx={p.x} cy={p.y} r={20 + 5 * Math.sin(f / 6)} fill="none" stroke="#0B1218" strokeWidth={11} opacity={0.6} /><circle cx={p.x} cy={p.y} r={20 + 5 * Math.sin(f / 6)} fill="none" stroke={AMBER} strokeWidth={5} /><rect x={p.x - 5} y={p.y - 5} width={10} height={10} fill={AMBER} />
        <circle cx={p.x} cy={p.y} r={20 + 130 * ramp(f, land, land + 16)} fill="none" stroke={AMBER} strokeWidth={5} opacity={f < land ? 0 : 1 - ramp(f, land, land + 16)} />
      </g> : null}
      <Arrow x={ship.x} y={ship.y - 175 - bob} up t={springAt(f, up - 2)} color="#FFFFFF" /><Arrow x={ship.x} y={ship.y + 135 + bob} t={springAt(f, down - 2)} color={AMBER} />
    </Marks>
    {f < c("outside") ? <Label x={960} y={846} size={92} /> : f < z ? <><Label x={1470} y={690} size={84} at={land - 4} /><Label i={1} x={1470} y={790} size={84} at={c("every square") - 2} color={AMBER} /></> : <><Label x={ship.x + 90} y={ship.y - 290} align="l" size={92} at={up + 2} /><Label i={1} x={ship.x + 90} y={ship.y + 250} align="l" size={92} at={down + 2} color={AMBER} /></>}
  </>;
};

/** a path of looks over a photo: [frame, x, y, z] */
const look = (f: number, k: number[][]): Look => { const at = (i: number) => interpolate(f, k.map((q) => q[0]), k.map((q) => q[i]), { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return { x: at(1), y: at(2), z: at(3) * (1 + f * 0.00022) }; };
const Photo: React.FC<{ m: RealFile; label: string; k: number[][]; box?: { x: number; y: number; w: number; h: number }; corner?: "tl" | "bl" }> = ({ m, label, k, box, corner }) => { const f = useCurrentFrame(); return <Evidence m={m} label={label} n={1} moveAt={-2} to={look(f, k)} box={box} corner={corner} />; };
const Men: React.FC = () => { const { c } = cx("men"), n = len("men"), P = c("jacques"), W = c("and don"); return <Photo m={real.men} label="REAL PHOTO, 1960" corner="bl" k={[[0, 0.5, 0.57, 1], [P + 6, 0.5, 0.5, 1.04], [P + 34, 0.53, 0.47, 1.4], [W - 6, 0.53, 0.47, 1.48], [W + 24, 0.36, 0.665, 1.42], [n + 14, 0.36, 0.665, 1.54]]} />; };
const Day: React.FC = () => { const n = len("day"); return <Photo m={real.day} label="REAL PHOTO, JANUARY 23, 1960" k={[[0, 0.52, 0.42, 1], [n * 0.45, 0.54, 0.47, 1.22], [n + 14, 0.545, 0.52, 1.62]]} />; };
const Jelly: React.FC = () => { const f = useCurrentFrame(); return <Evidence m={real.jelly} label="REAL FOOTAGE, 2016" n={1} moveAt={-2} corner="bl" to={look(f, [[0, 0.47, 0.4, 1.02], [len("jelly") + 14, 0.45, 0.44, 1.26]])} />; };
const Bow: React.FC = () => <Photo m={real.bow} label="REAL PHOTO, 2004" k={[[0, 0.55, 0.45, 1], [len("bow") + 14, 0.6, 0.42, 1.24]]} />;
const Quote: React.FC = () => {
  const { c } = cx("quote"), n = len("quote"), q = c("so we just");
  return <><Photo m={real.men} label="REAL PHOTO, 1960" box={{ x: 110, y: 64, w: 1700, h: 690 }} k={[[0, 0.42, 0.63, 1.12], [q - 20, 0.4, 0.655, 1.5], [n + 14, 0.37, 0.665, 2.0]]} /><QuoteTag words={timing.words} by="walsh" who="DON WALSH" note="His words, read by an AI voice" start={timing.cuts.quote} y={786} at={c("don walsh") - 14} /></>;
};

const Glow: React.FC = () => { const f = useCurrentFrame(), { c } = cx("glow"); return <><Plate name="glow" />{f < c("they use") ? <Label x={1450} y={430} size={120} at={c("three out") - 3} color="#A8F1FF" /> : <Label x={960} y={300} size={150} at={c("marine snow") - 3} />}</>; };
const Bang: React.FC = () => <Plate name="bang" />;
const Last: React.FC = () => <Plate name="last" />;

const PUFF = Array.from({ length: 16 }, (_, i) => ({ x: random(`px${i}`), y: random(`py${i}`), r: 380 + 420 * random(`pr${i}`), v: random(`pv${i}`) * 2 - 1, d: random(`pd${i}`) }));
const Bottom: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("bottom"), a = c("ten thousand"), b = e("sixteen"), up = c("and then the mud") + 14, k = ramp(f, up, c("it wraps") + 40), milk = ramp(f, c("walsh compared"), e("bowl of milk")), w = track(T.bottom, "ball_window", f), n = Math.round(mix(10000, 10916, ramp(f, a, b, Easing.out(Easing.cubic)))), end = len("bottom");
  return <>
    <Plate name="bottom" />
    {k > 0 ? <AbsoluteFill><svg width={1920} height={1080}><defs><radialGradient id="puff"><stop offset="0" stopColor={milk > 0.5 ? "#DCD0B6" : "#CDBE9E"} stopOpacity={0.75} /><stop offset="1" stopColor="#CDBE9E" stopOpacity={0} /></radialGradient><radialGradient id="win"><stop offset="0" stopColor="#FFF3D2" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FFE2A8" stopOpacity={0.55} /><stop offset="1" stopColor="#F0DDB4" stopOpacity={0} /></radialGradient><linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A99B80" /><stop offset="1" stopColor="#D6C8A9" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#haze)" opacity={0.42 * k + 0.4 * milk} />
      {PUFF.map((q, i) => { const o = clamp01(k * 1.7 - q.d * 0.7), t = (f - up) / 30; return <circle key={i} cx={q.x * 1920 + q.v * 46 * t} cy={1300 - (1300 - q.y * 1080) * ramp(f, up + q.d * 26, up + 75 + q.d * 40, Easing.out(Easing.cubic)) - 7 * t} r={q.r * (0.7 + 0.05 * t)} fill="url(#puff)" opacity={o * (0.55 + 0.25 * milk)} />; })}
      <circle cx={w.x - 40} cy={w.y + 60} r={330 + 14 * Math.sin(f / 13)} fill="url(#win)" opacity={0.75 * k * (1 - 0.35 * ramp(f, end - 60, end))} />
    </svg></AbsoluteFill> : null}
    <Label x={1370} y={830} size={150} at={a - 2} text={n >= 10916 ? undefined : `${n.toLocaleString("en-US")} m`} />
  </>;
};

export const scenes: Record<string, React.FC> = { hook: Hook, men: Men, day: Day, glow: Glow, jelly: Jelly, bow: Bow, bang: Bang, quote: Quote, bottom: Bottom, last: Last };
const on = (s: string) => (a: string, f: number) => { if (!T[s].points[a]) return undefined; const q = track(T[s], a, f); return [q.x, q.y] as [number, number]; };
export const spots: Spots = { hook: on("hook"), glow: on("glow"), bang: on("bang"), bottom: on("bottom"), last: on("last") };
