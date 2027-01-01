import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Fluid, type Sim, solidPath } from "../../../templates/remotion/Fluid";
import { Sonar } from "../../../templates/remotion/Instruments";
import { Handheld, Visor } from "../../../templates/remotion/Pov";
import { ActContext, Layer, Rig } from "../../../templates/remotion/Rig";
import type { Board } from "../../../templates/remotion/storyboard";
import lava from "./sims/lava.json";
import sand from "./sims/sand.json";

// The looks the example film has no act for, 6 s each: lava, sand, mask, frost, rising water, sonar. A test bench, not a film: composition "Kit"
const board = { schema: 1, film: "kit", fps: 30, size: [1080, 1920], total: 180, timed_by: "", declared: true, sequences: [{ scene: "k", act: "k", from: 0, to: 180, beats: ["k-1"], media: [], enter: { kind: "cut" } }], beats: [{ id: "k-1", scene: "k", act: "k", from: 0, to: 180, duration_s: 6, say: "", text: { layer: "none" }, continuity: { entry_anchor: "a", exit_anchor: "a", camera_axis: "zoom_in", media_mode: "continuous_camera_rig" } }] } as unknown as Board;
const Rock: React.FC<{ sim: unknown; sky: string; y?: number }> = ({ sim, sky, y = 0 }) => { const f = useCurrentFrame(), S = sim as Sim; return <ActContext.Provider value={{ board, scene: "k" }}><AbsoluteFill style={{ background: sky }}><Rig world={{ a: { x: 0, y, z: 14 } }}><Fluid sim={S} /><Layer><path d={solidPath(S, f / 30)} fill="#3A3734" /></Layer></Rig></AbsoluteFill></ActContext.Provider>; };
const Sea: React.FC<{ c?: string }> = ({ c = "#0E5B72" }) => <AbsoluteFill style={{ background: `linear-gradient(${c}, #031A26)` }}><svg width={1080} height={1920}><path d="M0 1500Q300 1250 560 1420T1080 1300V1920H0Z" fill="#0A2E33" /><ellipse cx={560} cy={800} rx={260} ry={110} fill="#C9D3C6" /></svg></AbsoluteFill>;
const Dot: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#07120F" }}><svg width={1080} height={1920}><Sonar now={f / 30} x={540} y={820} r={430} things={[{ a: 40, d: 0.6, r: 26 }, { a: 200, d: 0.35 }]} /></svg></AbsoluteFill>; };
const Rise: React.FC = () => { const f = useCurrentFrame(); return <Handheld><AbsoluteFill style={{ background: "linear-gradient(#5B5348, #2A2622)" }} /><Visor kind="water" k={f / 180} /></Handheld>; };
export const Kit: React.FC = () => <>{[<Rock key={0} sim={lava} sky="linear-gradient(#1B1420, #7A3320)" y={-4} />, <Rock key={1} sim={sand} sky="linear-gradient(#D9C7A0, #2A2622 60%)" y={12} />, <React.Fragment key={2}><Sea /><Visor kind="mask" k={0.6} /></React.Fragment>, <React.Fragment key={3}><Sea c="#AFC4CF" /><Visor kind="frost" k={0.8} /></React.Fragment>, <Rise key={4} />, <Dot key={5} />].map((e, i) => <Sequence key={i} from={i * 180} durationInFrames={180}>{e}</Sequence>)}</>;
