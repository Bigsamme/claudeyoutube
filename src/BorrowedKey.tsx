import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Grain } from "./lib/Grain";
import { Body } from "./scenes/Body";
import { Brain } from "./scenes/Brain";
import { Close } from "./scenes/Close";
import { Hook } from "./scenes/Hook";
import { Lock } from "./scenes/Lock";
import { Memory } from "./scenes/Memory";
import { Molecule } from "./scenes/Molecule";
import { Onset } from "./scenes/Onset";
import { Time } from "./scenes/Time";

// 120 BPM at 30fps: a beat is 15 frames, a bar is 60. Every cut is on a downbeat.
export const BorrowedKey: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
    {/* eslint-disable-next-line @remotion/from-0 -- every scene states its start explicitly */}
    <Sequence name="1 Hook" from={0} durationInFrames={60}>
      <Hook />
    </Sequence>
    <Sequence name="2 Molecule" from={60} durationInFrames={60}>
      <Molecule />
    </Sequence>
    <Sequence name="3 Lock" from={120} durationInFrames={120}>
      <Lock />
    </Sequence>
    <Sequence name="4 Brain" from={240} durationInFrames={180}>
      <Brain />
    </Sequence>
    <Sequence name="5 Time" from={420} durationInFrames={120}>
      <Time />
    </Sequence>
    <Sequence name="6 Memory" from={540} durationInFrames={60}>
      <Memory />
    </Sequence>
    <Sequence name="7 Body" from={600} durationInFrames={120}>
      <Body />
    </Sequence>
    <Sequence name="8 Onset" from={720} durationInFrames={120}>
      <Onset />
    </Sequence>
    <Sequence name="9 Close" from={840} durationInFrames={60}>
      <Close />
    </Sequence>
    <Grain />
    <Audio name="120 BPM track" src={staticFile("track.wav")} />
  </AbsoluteFill>
);
