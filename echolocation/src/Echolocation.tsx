import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { SCENES } from "./data";
import { Grain } from "./Grain";
import { Charcoal, Hyperflight, RangeTicks, Reticle, Shade, TopRuler } from "./Hud";
import { BatType, CloseType, DistanceType, EchoType, PictureType, PitchType, RateType, SizeType } from "./scenes";

const TYPE = [BatType, EchoType, DistanceType, SizeType, PitchType, RateType, PictureType, CloseType];

// Blender supplies one unbroken flight. Remotion runs type, data and brackets over all of it, and lays in the sound.
export const Echolocation: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
    <Video name="Blender flight" src={staticFile("backdrop.mp4")} muted style={{ width: 1080, height: 1920 }} />
    <Charcoal />
    <Shade />
    <Hyperflight />
    <Reticle />
    <TopRuler />
    <RangeTicks />
    {SCENES.map((s, i) => {
      const Type = TYPE[i];
      return (
        <Sequence key={s.name} name={`${i + 1} ${s.name}`} from={s.start} durationInFrames={s.length}>
          <Type />
        </Sequence>
      );
    })}
    <Grain />
    <Audio name="Voiceover, music and effects" src={staticFile("mix.wav")} />
  </AbsoluteFill>
);
