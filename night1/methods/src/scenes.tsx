import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { Fluid, type Sim, solidPath } from "../../../templates/remotion/Fluid";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { quake, Seismograph } from "../../../templates/remotion/Instruments";
import { Lineup, lineup } from "../../../templates/remotion/Lineup";
import { geoPath, MapDive, type MapFile, mapPlace } from "../../../templates/remotion/MapDive";
import { boardWorld, PhotoBoard, type PrintAt } from "../../../templates/remotion/PhotoBoard";
import { Handheld, Torch } from "../../../templates/remotion/Pov";
import { Label, Layer, Rig, track, type Track, useCam } from "../../../templates/remotion/Rig";
import { Footprint } from "../../../templates/remotion/Scale";
import { mix, ramp } from "../../../templates/remotion/math";
import { random } from "remotion";
import type { World } from "../../../templates/remotion/storyboard";
import { Ash, Mount } from "../../../templates/remotion/shorts/volcano";
import { Versus } from "../../../templates/remotion/Versus";
import real from "../real.json";
import { board, cue, cueEnd } from "./film";
import map from "./maps/paricutin.json";
import drain from "./sims/drain.json";
import land from "./tracks/land.json";

// Worked example of the ways to make a picture: one act each. Copy the act you need. Plate: bash night1/pipeline/plates.sh methods land=FRAMES (continuity.py methods prints the number).
// Simulation: node night1/pipeline/sim.mjs night1/methods/sims/drain.json
const MAP = map as unknown as MapFile, at = mapPlace(MAP, 1080), SPACE: World = { globe: at.globe, valley_spot: at.seen(24) };
const ring = (km: number) => geoPath(MAP, Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 2 * Math.PI; return [MAP.lat + (km / 111.2) * Math.sin(a), MAP.lon + ((km / 111.2) * Math.cos(a)) / Math.cos((MAP.lat * Math.PI) / 180)]; }), true);
const Dive: React.FC = () => { const f = useCurrentFrame(); return <Rig world={SPACE}><MapDive map={MAP} /><Layer><Footprint d={ring(2.2)} t={ramp(f, cue("dive", "this Mexican"), cueEnd("dive", "split open."))} color="#FFC21A" /></Layer><Label x={540} y={250} size={130} /></Rig>; };
const Back: React.FC = () => <Rig world={SPACE}><MapDive map={MAP} /><Layer><Footprint d={ring(2.2)} t={1} color="#FFC21A" /></Layer></Rig>;

const Land: React.FC = () => { const f = useCurrentFrame(), p = track(land as unknown as Track, [1.1, 1.4, -0.3], f); return <><Plate name="land" /><Label x={p.x} y={p.y} size={130} /></>; };

const FIELD: World = { lava_edge: { x: -700, y: 0, z: 1.25 }, field_middle: { x: 540, y: 0, z: 1.15 }, whole_cone: { x: 540, y: -120, z: 0.8 } };
const Ground: React.FC<{ cone?: boolean }> = ({ cone }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: cone ? "linear-gradient(#6E7F8E, #D9B48A 62%)" : "linear-gradient(#69A9D6, #DDEEF3 62%)" }}>
      <Layer dz={1.5}><path d={`M-6000 200${Array.from({ length: 61 }, (_, i) => `L${-6000 + i * 220} ${60 - 190 * random(`hill${i}`) - 120 * Math.sin(i / 3)}`).join("")}L7400 4000H-6000Z`} fill={cone ? "#6F7565" : "#7FA58A"} /></Layer>
      <Layer>{cone ? <><Ash x={540} y={-330} w={150} h={900} f={f + 60} /><Mount x={540} y={130} w={1150} h={500} f={f} id="cone" lava={0.6} /></> : null}</Layer>
      <Layer><rect x={-6000} y={120} width={13000} height={5000} fill={cone ? "#8A7A45" : "#93A84B"} />{Array.from({ length: 30 }, (_, r) => <path key={r} d={`M-6000 ${130 + r * r * 1.7 + r * 14}H7000`} stroke={cone ? "#5F5530" : "#5E7A2E"} strokeWidth={7 + r * 0.8} strokeDasharray={`${9 + r} ${12 + r}`} />)}</Layer>
    </AbsoluteFill>
  );
};
const Guess: React.FC = () => { const f = useCurrentFrame(), a = cue("guess", "But this"); return <Rig world={FIELD}><Versus guess={<Ground />} truth={<Ground cone />} t={ramp(f, a, a + 26)} /><Label i={0} x={540} y={330} size={130} /></Rig>; };

const week = 105, year = 336, ROW = lineup(["person", "house", "liberty", "eiffel", { key: "cone", h: year, w: 1150, name: "PARICUTIN", draw: () => null }]);
const Cone: React.FC<{ h: number }> = ({ h }) => {
  const cam = useCam(), p = cam.at([ROW.row[4].x, 0]), H = h * p.s, w = H * 1.72, f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "hidden" }}><g transform={`translate(${p.x} ${p.y})`}>
      <Ash x={0} y={-H * 0.98} w={H * 0.22} h={H * 1.5} f={f + 40} /><path d={`M${-w} 0L${-H * 0.2} ${-H}Q0 ${-H * 0.94} ${H * 0.2} ${-H}L${w} 0Z`} fill="#4A3A34" /><path d={`M${H * 0.02} ${-H * 0.965}L${H * 0.2} ${-H}L${w} 0H${w * 0.25}Z`} fill="#2E2422" />
      {Array.from({ length: 13 }, (_, i) => { const u = (i - 6) / 6.5; return <path key={i} d={`M${u * H * 0.17} ${-H * 0.95}Q${u * w * 0.45} ${-H * 0.5} ${u * w * 0.94} -2`} stroke="#6B544A" strokeWidth={Math.max(1, H * 0.006)} fill="none" opacity={0.6} />; })}
    </g></svg>
  );
};
const Row: React.FC = () => {
  const f = useCurrentFrame(), a = cue("row", "In a year,"), h = mix(mix(20, week, ramp(f, 0, a - 20)), year, ramp(f, a, cueEnd("row", "Eiffel Tower.") - 14));
  return <AbsoluteFill style={{ background: "linear-gradient(#22314A, #C98B63 66%, #E8C08F)" }}><Rig world={ROW.world}><Cone h={h} /><Lineup row={ROW.row} f={f} at={{ liberty: 10, eiffel: a + 4 }} ground="#4B4636" /><Label x={540} y={300} size={118} /></Rig></AbsoluteFill>;
};

const wild = quake([[1.1, 0.5, 1.4], [2.3, 1.1, 5]]);
/** what stands on the screen instead of in the world still follows the act's camera */
const Zoom: React.FC<{ children: React.ReactNode }> = ({ children }) => { const c = useCam().at([540, 826]); return <AbsoluteFill style={{ transform: `translate(${c.x - 540}px, ${c.y - 826}px) scale(${Math.max(1, c.s)})`, transformOrigin: "540px 826px" }}>{children}</AbsoluteFill>; };
const Needle: React.FC = () => { const f = useCurrentFrame(); return <Rig world={{ paper: { x: 540, y: 826, z: 1 } }}><Zoom><Seismograph signal={wild} now={f / 30} span={3.2} /></Zoom></Rig>; };

const CORN: World = { corn_row: { x: 540, y: 950, z: 1.05 }, red_sky: { x: 540, y: 560, z: 1 } };
const stalk = (i: number, n: number, f: number) => {
  const x = -300 + (i * 1700) / n + 60 * random(`c${n}${i}`), h = 560 + 260 * random(`h${n}${i}`), s = 9 * Math.sin(f / 21 + i);
  return <g key={i} transform={`translate(${x} 1500)`}><path d={`M0 0Q${s * 0.4} ${-h * 0.5} ${s} ${-h}`} stroke="#8E8A3C" strokeWidth={15} fill="none" />{[0.25, 0.4, 0.55, 0.7, 0.84].map((k, j) => { const d = j % 2 ? 1 : -1; return <path key={k} d={`M${s * k} ${-h * k}q${d * 85} -95 ${d * 175} ${15 + 40 * random(`l${i}${j}`)}q${-d * 95} -38 ${-d * 175} 12Z`} fill={j % 2 ? "#A39A45" : "#7E8337"} />; })}</g>;
};
const Night: React.FC = () => {
  const f = useCurrentFrame(), a = cue("night", "Then the"), out = f >= a - 6 ? (f >= a ? 0 : f % 3 ? 0.2 : 1) : 1, glow = ramp(f, a + 2, a + 16);
  return (
    <Handheld amount={1.6} jolts={[a + 3, a + 30]}>
      <AbsoluteFill style={{ background: "#0A0D14" }}><Rig world={CORN}>
        <AbsoluteFill style={{ opacity: glow, background: "radial-gradient(circle at 50% 38%, #FF8A2A 0%, #A3260C 32%, #240B12 68%)" }} />
        <Layer dz={0.9}><g opacity={mix(0.25, 1, glow)}><Mount x={540} y={1240} w={1500} h={640} f={f} id="night" lava={glow} /></g>{Array.from({ length: 34 }, (_, i) => { const v = random(`v${i}`), t = (f - a - 2 - i * 0.7) / 30; if (t < 0) return null; const x = 540 + (random(`u${i}`) - 0.5) * 900 * t, y = 620 - (700 + 500 * v) * t + 620 * t * t; return <circle key={i} cx={x} cy={y} r={6 + 9 * v} fill={v > 0.5 ? "#FFD27A" : "#FF7A2A"} />; })}</Layer>
        <Layer dz={0.35}><g opacity={0.75}>{Array.from({ length: 15 }, (_, i) => stalk(i, 15, f))}</g></Layer><Layer dz={-0.12}>{Array.from({ length: 8 }, (_, i) => stalk(i, 8, f + 30))}</Layer>
      </Rig></AbsoluteFill>
      <Torch x={560} y={900} dark={mix(0.97, 0.15, glow)} on={out} />
    </Handheld>
  );
};

const LAKE: World = { lake_top: { x: 0, y: 6, z: 14 }, cavern_floor: { x: 0, y: 26, z: 17 } };
const Lake: React.FC = () => {
  const f = useCurrentFrame(), a = cue("lake", "The water"), S = drain as unknown as Sim, start = a - 42;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8FB8CC, #DCE6DF 30%)" }}><Rig world={LAKE}>
      <Layer><rect x={-90} y={10} width={180} height={200} fill="#1B1D26" /></Layer>
      <Fluid sim={S} start={start} />
      <Layer>
        <defs><linearGradient id="rock" x1="0" y1="-4" x2="0" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7A6A53" /><stop offset="0.25" stopColor="#55503F" /><stop offset="1" stopColor="#343847" /></linearGradient></defs>
        <path d={solidPath(S, (f - start) / 30)} fill="#15171E" stroke="#15171E" strokeWidth={0.7} /><path d={solidPath(S, (f - start) / 30)} fill="url(#rock)" />
        {Array.from({ length: 160 }, (_, i) => { const x = (random(`rx${i}`) - 0.5) * 88, y = 13 + random(`ry${i}`) * 13; return Math.abs(x) < 6 ? null : <path key={i} d={`M${x} ${y}l${1 + 2 * random(`rl${i}`)} ${random(`rm${i}`) - 0.5}`} stroke="#23252E" strokeWidth={0.16} opacity={0.6} />; })}
      </Layer>
      <Label x={540} y={300} size={120} />
    </Rig></AbsoluteFill>
  );
};

const PRINTS: Record<string, PrintAt> = { first_print: { m: real.smoke, label: "REAL PHOTO, 1943", note: "The volcano in its first months", x: 0, y: 0, r: -3 }, second_print: { m: real.tower, label: "REAL PHOTO, 2026", note: "The church in the lava", x: 1250, y: 260, r: 4, at: 14 } }, DESK = boardWorld(PRINTS);
const Prints: React.FC = () => { const f = useCurrentFrame(), a = cue("prints", "So is"); return <Rig world={DESK} ease={1}><PhotoBoard prints={PRINTS} thread={["first_print", "second_print"]} t={ramp(f, a - 14, a + 20)} /></Rig>; };

export const scenes = { dive: Dive, land: Land, guess: Guess, row: Row, needle: Needle, night: Night, lake: Lake, prints: Prints, back: Back };
export const spots: Spots = { ...rigSpots(board, { dive: SPACE, guess: FIELD, row: ROW.world, night: CORN, lake: LAKE, prints: DESK, back: SPACE }), land: (a, f) => { const p = track(land as unknown as Track, a, f); return [p.x, p.y]; } };
