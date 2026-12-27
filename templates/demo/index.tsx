import React from "react";
import { AbsoluteFill, Composition, registerRoot, Sequence, useCurrentFrame } from "remotion";
import { EventRaster, HeartMonitor, LogRangeBar, Meter, SweepWave } from "../remotion/Charts";
import { CrumbleText } from "../remotion/CrumbleText";
import { Grain } from "../remotion/Grain";
import { DimensionLine, Hyperflight, Leader, PulseTicks, Reticle, Shade, TimelineRuler } from "../remotion/Hud";
import { ramp, rnd } from "../remotion/math";
import { Particles, ParticleStage } from "../remotion/ParticleStage";
import { Smoke } from "../remotion/Smoke";
import { makeTheme, ThemeContext, useTheme } from "../remotion/theme";
import { Counter, Line, Tag } from "../remotion/Type";

const EVENTS = [10, 24, 36, 46, 54, 60, 65, 69, 72];
const WORDS = [{ text: "Falling", x: 84, y: 1160, at: 15 }, { text: "apart", x: 84, y: 1370, at: 45 }];
const TARGET: [number, number] = [540, 820];

const Page1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <TimelineRuler cuts={[60, 120, 180]} total={240} />
      <Reticle x={300} y={820} events={[10]} turns={[30]} />
      <DimensionLine from={[300, 820]} to={[780, 420]} t={ramp(f, 10, 40)} label="1.7 M" labelAt={30} />
      <Leader from={[780, 420]} to={[990, 700]} at={20} label="LEADER" align="right" />
      <Shade />
      <Line text="Serif headline" top={1200} size={150} at={0} />
      <Counter value={`${Math.round(ramp(f, 5, 50) * 200)} ms`} top={1370} at={5} />
      <Tag text={"SANS CALLOUT\nTWO LINES"} top={1480} left={700} at={10} />
      <PulseTicks events={EVENTS} />
      <Hyperflight cut={60} x={540} y={820} />
    </>
  );
};
const Page2: React.FC = () => {
  const f = useCurrentFrame();
  const { soft } = useTheme();
  return (
    <>
      <Meter x={260} y={420} level={0.28} label="FAINT" color={soft} />
      <Meter x={760} y={420} level={0.9} label="LOUD" />
      <LogRangeBar y={640} min={20} split={20000} max={200000} first={ramp(f, 0, 20)} second={ramp(f, 15, 30)} labels={["YOU HEAR", "BAT CALL"]} ends={["20 HZ", "20,000 HZ"]} at={2} />
      <SweepWave y={960} t={ramp(f, 0, 50)} />
      <EventRaster events={EVENTS} span={62} y={1240} />
      <HeartMonitor beats={[5, 20, 34, 46]} length={56} y={1520} />
    </>
  );
};
const Page3: React.FC = () => {
  const f = useCurrentFrame();
  const { accent } = useTheme();
  const c = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16) / 255) as [number, number, number];
  return (
    <>
      <ParticleStage camZ={11}>
        <Particles count={6000} update={(i, p) => {
          const [a, r] = [(i * 2.39996) + f * 0.02, 0.3 + 1.6 * Math.sqrt((i + 0.5) / 6000)];
          p.x = Math.cos(a) * r; p.y = Math.sin(a) * r; p.z = rnd(`z${i}`) * 0.4; p.size = 0.03; p.a = 0.5; p.c = c;
        }} />
      </ParticleStage>
      <CrumbleText lines={WORDS} target={TARGET} />
    </>
  );
};
const Gallery: React.FC<{ bg: string; accent: string }> = ({ bg, accent }) => (
  <ThemeContext.Provider value={makeTheme({ bg, accent })}>
    <AbsoluteFill style={{ background: bg }}>
      <Sequence durationInFrames={60}><Smoke /><Page1 /></Sequence>
      <Sequence from={60} durationInFrames={60}><Smoke /><Page2 /></Sequence>
      <Sequence from={120} durationInFrames={60}><Page3 /></Sequence>
      <Grain />
    </AbsoluteFill>
  </ThemeContext.Provider>
);
const Root: React.FC = () => (
  <>
    {([["Night", "#101218", "#FFA51F"], ["Ocean", "#BFE4F2", "#0090C8"], ["Studio", "#E9DCC8", "#FF7A3C"], ["Leaf", "#3E7A4A", "#FFD23F"]] as const).map(([id, bg, accent]) => (
      <Composition key={id} id={id} component={Gallery} durationInFrames={180} fps={30} width={1080} height={1920} defaultProps={{ bg, accent }} />
    ))}
  </>
);
registerRoot(Root);
