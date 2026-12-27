import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Grain } from "./Grain";
import { BeatRuler, Hyperflight, Reticle, Shade } from "./Hud";
import { MemoryType } from "./scenes/MemoryType";
import { BodyType, BrainType, CloseType, HookType, LockType, MoleculeType, OnsetType, TimeType } from "./scenes/overlays";

// Blender supplies one uninterrupted 900-frame flight. Remotion runs over all of it.
export const HybridContinuous: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
    <Video name="Blender flight" src={staticFile("backdrop.mp4")} muted style={{ width: 1080, height: 1920 }} />
    <Shade />
    <Hyperflight />
    <Reticle />
    <BeatRuler />
    {/* eslint-disable-next-line @remotion/from-0 -- every scene states its start explicitly */}
    <Sequence name="1 Hook" from={0} durationInFrames={60}>
      <HookType />
    </Sequence>
    <Sequence name="2 Molecule" from={60} durationInFrames={60}>
      <MoleculeType />
    </Sequence>
    <Sequence name="3 Lock" from={120} durationInFrames={120}>
      <LockType />
    </Sequence>
    <Sequence name="4 Brain" from={240} durationInFrames={180}>
      <BrainType />
    </Sequence>
    <Sequence name="5 Time" from={420} durationInFrames={120}>
      <TimeType />
    </Sequence>
    <Sequence name="6 Memory" from={540} durationInFrames={60}>
      <MemoryType />
    </Sequence>
    <Sequence name="7 Body" from={600} durationInFrames={120}>
      <BodyType />
    </Sequence>
    <Sequence name="8 Onset" from={720} durationInFrames={120}>
      <OnsetType />
    </Sequence>
    <Sequence name="9 Close" from={840} durationInFrames={60}>
      <CloseType />
    </Sequence>
    <Grain />
    <Audio name="120 BPM track" src={staticFile("track.wav")} />
  </AbsoluteFill>
);
