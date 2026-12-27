import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Grain } from "../../templates/remotion/Grain";
import { QaStage } from "../../templates/remotion/SafeZone";
import { Captions } from "./Captions";
import { CUTS, SceneKey } from "./cues";
import { Cap } from "./scenes/Cap";
import { Earth } from "./scenes/Earth";
import { Fossils } from "./scenes/Fossils";
import { Heat } from "./scenes/Heat";
import { Hook } from "./scenes/Hook";
import { Layer } from "./scenes/Layer";
import { MapScene } from "./scenes/MapScene";
import { Mud } from "./scenes/Mud";
import { Myth } from "./scenes/Myth";
import { Scale } from "./scenes/Scale";
import { Water } from "./scenes/Water";

// Scene order and the component for each; each runs from its cut to the next cut (frames from timing.json).
const ORDER: [SceneKey, React.FC<{ d: number }>][] = [
  ["hook", Hook],
  ["map", MapScene],
  ["scale", Scale],
  ["heat", Heat],
  ["water", Water],
  ["fossils", Fossils],
  ["layer", Layer],
  ["mud", Mud],
  ["myth", Myth],
  ["cap", Cap],
  ["earth", Earth],
];
const KEYS = Object.keys(CUTS) as SceneKey[];

export const Kola: React.FC = () => (
  <QaStage>
    <AbsoluteFill style={{ backgroundColor: "#0B0B10" }}>
      {ORDER.map(([k, C]) => {
        const from = CUTS[k];
        const to = CUTS[KEYS[KEYS.indexOf(k) + 1]];
        return (
          <Sequence key={k} name={k} from={from} durationInFrames={to - from}>
            <C d={to - from} />
          </Sequence>
        );
      })}
      <Captions />
      <Grain />
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  </QaStage>
);
