import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Grain } from "./lib/Grain";
import { BrainLabels } from "./scenes/BrainLabels";
import { Memory } from "./scenes/Memory";
import { Onset } from "./scenes/Onset";
import { Time } from "./scenes/Time";

const Shot: React.FC<{ file: string }> = ({ file }) => <Video src={staticFile(file)} muted style={{ width: 1080, height: 1920 }} />;

// Each scene uses the tool that suits it. Grain goes over everything so the two renderers read as one film.
export const HybridSmart: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
    {/* eslint-disable-next-line @remotion/from-0 -- every scene states its start explicitly */}
    <Sequence name="1 Hook (Blender)" from={0} durationInFrames={60}>
      <Shot file="1-hook.mp4" />
    </Sequence>
    <Sequence name="2 Molecule (Blender)" from={60} durationInFrames={60}>
      <Shot file="2-molecule.mp4" />
    </Sequence>
    <Sequence name="3 Lock (Blender)" from={120} durationInFrames={120}>
      <Shot file="3-lock.mp4" />
    </Sequence>
    <Sequence name="4 Brain (both)" from={240} durationInFrames={180}>
      <Shot file="4-brain.mp4" />
      <BrainLabels />
    </Sequence>
    <Sequence name="5 Time (Remotion)" from={420} durationInFrames={120}>
      <Time />
    </Sequence>
    <Sequence name="6 Memory (Remotion)" from={540} durationInFrames={60}>
      <Memory />
    </Sequence>
    <Sequence name="7 Body (Blender)" from={600} durationInFrames={120}>
      <Shot file="7-body.mp4" />
    </Sequence>
    <Sequence name="8 Onset (Remotion)" from={720} durationInFrames={120}>
      <Onset />
    </Sequence>
    <Sequence name="9 Close (Blender)" from={840} durationInFrames={60}>
      <Shot file="9-close.mp4" />
    </Sequence>
    <Grain />
    <Audio name="120 BPM track" src={staticFile("track.wav")} />
  </AbsoluteFill>
);
