import React from "react";
import { useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { geo, MapDive, type MapFile } from "../../../templates/remotion/MapDive";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label as Words, Layer, Rig, track, type Track, useBeat, useCam, usePx } from "../../../templates/remotion/Rig";
import type { World } from "../../../templates/remotion/storyboard";
import { BOOK, Cockpit, FieldOut, Glider, SkyOut } from "./cockpit";
import { board, cue, cueEnd } from "./film";
import mapJson from "./maps/gimli.json";
import { Apron, Can, Gauges, Jet, Mechanic } from "./parked";
import campT from "./tracks/camp.json";
import hookT from "./tracks/hook.json";
import landT from "./tracks/land.json";
import payT from "./tracks/payoff.json";

const AMBER = "#FFC21A", lin = (t: number) => t;
const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
/** a label that belongs to one beat of its act only */
const Label: React.FC<React.ComponentProps<typeof Words> & { on: string }> = ({ on, ...p }) => (useBeat().id === on ? <Words {...p} /> : null);

// ---------------------------------------------------------------- Blender: the sky, the camp, the landing
const Hook: React.FC = () => <><Plate name="hook" /><Label on="hook-1" x={540} y={215} size={88} color={AMBER} /></>;
const Camp: React.FC = () => { const { c } = cx("camp"); return <><Plate name="camp" /><Label on="camp-1" x={540} y={330} size={170} at={Math.max(10, c("today") - 2)} color={AMBER} /></>; };
const Land: React.FC = () => { const { c } = cx("land"); return <><Plate name="land" /><Label on="land-2" x={540} y={250} size={170} at={c("sideways") - 5} color={AMBER} /><Label on="land-6" x={540} y={230} size={72} at={c("scraping") - 2} color={AMBER} /><Label on="land-8" x={540} y={270} size={112} at={c("sixty-nine") - 3} color={AMBER} /></>; };
const Payoff: React.FC = () => <Plate name="payoff" />;

// ---------------------------------------------------------------- the flight deck, twice
const DARK = { cockpit_glass: { x: 540, y: 640, z: 1.02 }, dead_screens: { x: 540, y: 1000, z: 1.46 }, flight_manual: { x: BOOK[0] + 34, y: BOOK[1] - 20, z: 2.1 } } satisfies World;
const Dark: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("cockpit"), a = c("screens") - 1, b = c("black"), pg = c("search");
  const on = (i: number) => { const t = a + ((b - a) * [0, 3, 1, 5, 2, 4][i]) / 5; return f < t ? 1 : f < t + 6 ? (Math.sin(f * 2.6 + i) > 0 ? 0.8 : 0.1) : 0; };
  return <Rig world={DARK}><Layer><Cockpit f={f} on={on} out={<SkyOut f={f} />} withBook turn={f < pg ? 0 : Math.min(9, (f - pg) / 10)} blank={ramp(f, c("but that") - 6, c("page"))} /></Layer><Label on="cockpit-3" x={540} y={440} size={118} at={c("page") - 3} color={AMBER} /></Rig>;
};
const DECK = { silent_jet: { x: 540, y: 600, z: 2.5 }, runway_ahead: { x: 540, y: 690, z: 1.12 }, captain_hands: { x: 330, y: 1190, z: 1.5 }, ghost_glider: { x: 520, y: 620, z: 1.32 } } satisfies World;
const Deck: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("deck"), hi = c("too high"), no = c("no second"), gl = c("flies") - 8, near = f / 254, s = mix(0.8, 1.25, near);
  const Y = 560 + 118 * s, good = ramp(f, hi - 12, hi + 6, lin) * (1 - ramp(f, no, no + 8)), bad = ramp(f, hi + 2, c("fast") + 6, lin) * (1 - ramp(f, no, no + 8)), g = springAt(f, gl, 15, 90), bank = 24 * ramp(f, gl + 6, gl + 34);
  const over = <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {good > 0 ? <path d={`M398 800L398 ${mix(800, Y - 8, good)}`} stroke={AMBER} strokeWidth={16} strokeDasharray="4 28" opacity={good} /> : null}
    {bad > 0 ? <><path d={`M398 800C400 640 412 530 ${mix(400, 500, bad)} ${mix(740, 478, bad)}`} stroke="#141414" strokeWidth={28} opacity={0.4} /><path d={`M398 800C400 640 412 530 ${mix(400, 500, bad)} ${mix(740, 478, bad)}`} stroke="#FF4A3A" strokeWidth={17} />{bad > 0.9 ? <path d="M462 482L502 477L488 516" stroke="#FF4A3A" strokeWidth={17} /> : null}</> : null}
    {g > 0 ? <g transform={`translate(${mix(1100, 540, g)} ${mix(500, 590, g)}) rotate(${-bank})`}><g opacity={0.35} transform="translate(5 9)"><Glider s={1.18} o={1} /></g><Glider s={1.15} o={0.96} /></g> : null}
  </g>;
  return <Rig world={DECK}><Layer><Cockpit f={f} on={() => 0} out={<FieldOut f={f} near={near} tilt={1.2 * Math.sin(f / 19)} />} over={over} wheel={5 * Math.sin(f / 9) - bank * 1.1 + 9 * ramp(f, no - 6, e("try"))} /></Layer>
    <Label on="deck-2" x={540} y={300} size={150} at={hi - 2} color={AMBER} /><Label on="deck-2" i={1} x={540} y={1130} size={150} at={c("too fast") - 2} color="#FF8A7A" /></Rig>;
};

// ---------------------------------------------------------------- hours earlier: the jet cut open, in metres
const GX = 4.6, GY = -5.95;
const PARK = { flight_manual: { x: 17, y: -5, z: 70 }, parked_jet: { x: 24.4, y: -5.6, z: 20.8 }, blank_gauges: { x: GX, y: GY, z: 400 }, wing_tank: { x: 22.1, y: -1.7, z: 106 } } satisfies World;
const Parked: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("fuel"), cam = useCam(), z = cam.view.z, dead = f < c("fuel gauges") - 2 ? 0 : f < c("gauges") ? 0.5 : 1, kg = springAt(f, c("counts") - 2, 14, 130), lb = springAt(f, c("number") - 2, 14, 130), drop = ramp(f, c("took off"), c("half") + 3);
  const cut = ramp(f, c("so the crew"), c("measured") + 4), level = mix(0.96, 0.44, drop), show = clamp01((z - 110) / 120) * (f < c("measured") ? 1 : 0);
  return <><Jet f={f} cut={cut} fuel={level} ghost={drop > 0.02 ? 0.96 : 0} />{f > 100 ? <Mechanic x={22.7} pull={ramp(f, c("measured"), c("tanks") + 6)} f={f} /> : null}
    {show > 0 ? <g opacity={show} transform={`translate(${GX} ${GY})`}><Gauges f={f} dead={dead} /></g> : null}
    {kg > 0 ? <g transform={`translate(19.5 ${mix(-22, 2.6, kg)})`}><Can id="kg" h={2.7} w={2.4} full={mix(1, 0.4536, drop)} ghost={ramp(f, c("took off"), c("took off") + 8)} f={f} /></g> : null}
    {lb > 0 ? <g transform={`translate(${mix(24.7, 30.5, drop)} ${mix(-22, 2.6, lb)})`}><Can id="lb" h={2.7 * 0.4536} w={2.4} full={0.97} f={f + 9} /></g> : null}
  </>;
};
const Fuel: React.FC = () => { const { c } = cx("fuel"); return <Rig world={PARK}><Layer dz={0.0}><Apron /></Layer><Layer><Parked /></Layer><FuelWords c={c} /></Rig>; };
const FuelWords: React.FC<{ c: (p: string) => number }> = ({ c }) => { const cam = useCam(), a = cam.at([19.5, 3.3]), b = cam.at([24.7, 3.3]); return <>
  <Label on="fuel-2" x={540} y={1330} size={126} at={c("fuel gauges")} color={AMBER} />
  <Label on="fuel-4" x={Math.max(305, a.x)} y={Math.min(a.y, 1480)} size={74} at={c("kilograms") - 3} color="#FFFFFF" /><Label on="fuel-4" i={1} x={Math.min(815, b.x)} y={Math.min(b.y, 1480)} size={74} at={c("pounds") - 3} color={AMBER} />
  <Label on="fuel-5" x={540} y={1450} size={122} at={c("half") - 3} color={AMBER} /></>; };

// ---------------------------------------------------------------- where can it still get to: real satellite pictures, in km round the airfield
const M = mapJson as MapFile, WPG: [number, number] = [49.895, -97.138], W0 = geo(M, ...WPG)!, OLD: [[number, number], [number, number]] = [[-0.864, -0.769], [0.271, 1.318]];
const START: [number, number] = [71, 10], TURN: [number, number] = [25, 15];
const GLIDE = { wing_tank: { x: 66, y: 10.5, z: 26 }, gliding_jet: { x: 52, y: 14, z: 1080 / 128 }, winnipeg_city: { x: W0[0] + 14, y: W0[1] - 12, z: 1080 / 132 }, old_airbase: { x: 6, y: 5, z: 1080 / 74 }, old_runway: { x: -0.3, y: 0.27, z: 1080 / 4.6 } } satisfies World;
const Top: React.FC<{ s: number; a: number }> = ({ s, a }) => <g transform={`rotate(${a}) scale(${s})`}><g opacity={0.35} transform="translate(5 9)" fill="#000000"><path d={PLANE} /></g><path d={PLANE} fill="#FFFFFF" /><path d="M-1.6 -6V-24H1.6V-6Z" fill="#C4161C" transform="translate(0 46)" /><path d="M-15 -8h5v9h-5ZM10 -8h5v9h-5Z" fill="#8C949B" /></g>;
const PLANE = "M0 -48Q5 -44 5 -34V-14L46 14V21L5 9V31L17 40V45L0 41L-17 45V40L-5 31V9L-46 21V14L-5 -14V-34Q-5 -44 0 -48Z";
const Way: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c } = cx("glide"), end = c("what he"), u = ramp(f, 0, end, lin), p: [number, number] = [mix(START[0], TURN[0], u), mix(START[1], TURN[1], u)], r = mix(84, 34, u), far = 1 - ramp(f, end + 4, end + 18), base = springAt(f, c("remembers") - 4, 14, 120), q = ramp(f, c("winnipeg") - 6, c("too far")) * (1 - ramp(f, c("remembers"), c("remembers") + 12)), hot = ramp(f, c("runway") - 2, c("race") + 6, lin);
  const [[ax, ay], [bx, by]] = OLD, L = Math.hypot(bx - ax, by - ay), n: [number, number] = [-(by - ay) / L, (bx - ax) / L], w = 0.075, rw = `M${ax + n[0] * w} ${ay + n[1] * w}L${bx + n[0] * w} ${by + n[1] * w}L${bx - n[0] * w} ${by - n[1] * w}L${ax - n[0] * w} ${ay - n[1] * w}Z`;
  return <>
    <g opacity={far}><circle cx={p[0]} cy={p[1]} r={r} fill="#FFFFFF" fillOpacity={0.13} stroke="#0E1318" strokeOpacity={0.5} strokeWidth={15 * px} /><circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke="#FFFFFF" strokeWidth={8 * px} strokeDasharray={`${34 * px} ${22 * px}`} />
      <path d={`M150 2Q105 5 ${p[0]} ${p[1]}`} fill="none" stroke={AMBER} strokeWidth={9 * px} strokeLinecap="round" />
      {q > 0 ? <g transform={`translate(${W0[0]} ${W0[1]})`}><circle r={44 * px * q} fill="none" stroke="#0E1318" strokeWidth={18 * px} opacity={0.5} /><circle r={44 * px * q} fill="none" stroke="#FF5A48" strokeWidth={10 * px} /><path d={`M${-20 * px} ${-20 * px}L${20 * px} ${20 * px}M${20 * px} ${-20 * px}L${-20 * px} ${20 * px}`} stroke="#FF5A48" strokeWidth={11 * px} strokeLinecap="round" opacity={q} /></g> : null}
      <g transform={`translate(${p[0]} ${p[1]}) scale(${px})`}><Top s={1.9} a={(Math.atan2(TURN[1] - START[1], TURN[0] - START[0]) * 180) / Math.PI + 90} /></g></g>
    {base > 0 ? <circle r={Math.max(56 * px, 1.75) * (1.6 - 0.6 * base)} fill="none" stroke={AMBER} strokeWidth={11 * px} opacity={base * (1 - ramp(f, c("its runway") - 12, c("its runway") + 4))} /> : null}
    {hot > 0 ? <><clipPath id="rw"><path d={rw} /></clipPath><path d={rw} fill="none" stroke="#0E1318" strokeWidth={22 * px} opacity={0.5 * clamp01(hot * 4)} /><path d={rw} fill="none" stroke={AMBER} strokeWidth={11 * px} strokeLinejoin="round" pathLength={1} strokeDasharray={`${hot} 1.01`} />
      <g clipPath="url(#rw)" opacity={0.95}>{Array.from({ length: 64 }, (_, i) => { const k = i / 64, on = ramp(f, c("race") - 2 + k * 12, c("race") + 5 + k * 12); return [0, 1].map((j) => { const s0 = k * L, sx = ax + ((bx - ax) * s0) / L, sy = ay + ((by - ay) * s0) / L, d = L / 64, ux = (bx - ax) / L, uy = (by - ay) / L, o = (j - 1) * w; return <path key={`${i},${j}`} d={`M${sx + n[0] * o} ${sy + n[1] * o}l${ux * d} ${uy * d}l${n[0] * w} ${n[1] * w}l${-ux * d} ${-uy * d}Z`} fill={(i + j) % 2 ? "#FFFFFF" : "#14181D"} opacity={on} />; }); })}</g></> : null}
  </>;
};
const Far: React.FC = () => { const cam = useCam(), { c } = cx("glide"), w = cam.at(W0), up = w.y > 1000 ? -1 : 1; return <><Label on="glide-2" x={540} y={Math.min(1440, w.y + up * 130)} size={92} at={c("winnipeg") - 2} color="#FFFFFF" /></>; };
const Glide: React.FC = () => <Rig world={GLIDE}><MapDive map={M} /><Layer><Way /></Layer><Far /></Rig>;

export const scenes: Record<string, React.FC> = { hook: Hook, cockpit: Dark, fuel: Fuel, glide: Glide, camp: Camp, deck: Deck, land: Land, payoff: Payoff };
const on = (t: unknown) => (a: string, f: number): [number, number] => { const p = track(t as Track, a, f); return [p.x, p.y]; };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = { ...rigSpots(board, { cockpit: DARK, fuel: PARK, glide: GLIDE, deck: DECK }), hook: on(hookT), camp: on(campT), land: on(landT), payoff: on(payT) };
