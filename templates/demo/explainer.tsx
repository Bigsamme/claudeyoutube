import React from "react";
import { AbsoluteFill, Composition, registerRoot, Sequence, useCurrentFrame } from "remotion";
import { City, YOU } from "../explainer/City";
import { FourSpheres } from "../explainer/FourSpheres";
import { GapFigure } from "../explainer/GapFigure";
import { Iris } from "../explainer/Iris";
import { PAPER, SLATE, STUDIO } from "../explainer/palettes";
import { Digits, Switch } from "../explainer/Parts";
import { BlueDot, Dial, Label, Plot, Scene, Svg, Text } from "../explainer/ui";
import { ramp } from "../remotion/math";

// 1920x1080. 0-59 clock drift, 60-119 four spheres, 120-179 the gap, 180-239 street map
const Clock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene from={0} to={60} pal={STUDIO}>
      <Svg><Dial x={400} y={420} r={230} turn={f / 90 + 0.1} sweep={[f / 90, f / 90 + 0.1]} /><Switch x={1640} y={540} k={0.8} on={ramp(f, 20, 34)} glow={1} /><Plot box={[800, 260, 560, 420]} xr={[0, 20]} yr={[0, 800]} data={[[0, 0], [20, 764]]} t={ramp(f, 0, 40)} color={STUDIO.red} /></Svg>
      <div style={{ position: "absolute", left: 110, top: 820 }}><Digits value="10.22999999543" size={130} /></div>
    </Scene>
  );
};
const Rest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Scene from={0} to={60} pal={PAPER} backdrop="paper"><FourSpheres error={4200 * (1 - ramp(f, 10, 45))} zoom={ramp(f, 20, 50)} cx={1160} /><Label y={900} at={0}>Error enlarged</Label></Scene>
      <Scene from={60} to={120} pal={PAPER} backdrop="paper"><GapFigure b={0.3} show={[1, 1, 1, 1]} scale={412} gap={1} beams={1} beamLength={[500, 210, 220, 430]} /></Scene>
      <Scene from={120} to={180} pal={SLATE}><Svg><City cam={{ x: YOU[0], y: YOU[1], scale: 6 * 0.9 ** ((f - 120) / 4) }} /></Svg><BlueDot x={960} y={540} at={120} /><Text y={80} at={120}>Any zoom level</Text></Scene>
    </AbsoluteFill>
  );
};
const Demo: React.FC = () => {
  const f = useCurrentFrame();
  return f < 60 ? <Clock /> : <Later />;
};
const Later: React.FC = () => <Seq><Iris prev={Clock} prevFrames={60}><Rest /></Iris></Seq>;
const Seq: React.FC<{ children: React.ReactNode }> = ({ children }) => <Sequence from={60}>{children}</Sequence>;
registerRoot(() => <Composition id="Explainer" component={Demo} width={1920} height={1080} fps={30} durationInFrames={240} />);
