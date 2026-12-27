import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Captions } from "../../templates/remotion/Captions";
import { DepthGauge } from "../../templates/remotion/DepthGauge";
import { Grain } from "../../templates/remotion/Grain";
import { QaStage } from "../../templates/remotion/SafeZone";
import { CUTS, SceneKey, WORDS, wordAt } from "./cues";
import { Alive, Hook, Ride } from "./scenes/Descent";
import { Age } from "./scenes/Age";
import { Eat, Life } from "./scenes/Life";
import { Heat, Ice, Stroke } from "./scenes/Heat";
import { MapScene } from "./scenes/MapScene";
import { Moab } from "./scenes/Moab";
import { Name } from "./scenes/Name";
import { Scale } from "./scenes/Scale";
import { Seam } from "./scenes/Seam";
import { Solo, Sun, Worlds } from "./scenes/Outro";
import { Water } from "./scenes/Water";

const ORDER: [SceneKey, React.FC<{ d: number }>][] = [
  ["hook", Hook], ["map", MapScene], ["alive", Alive], ["ride", Ride], ["heat", Heat], ["ice", Ice], ["stroke", Stroke], ["scale", Scale], ["seam", Seam],
  ["water", Water], ["age", Age], ["moab", Moab], ["life", Life], ["eat", Eat], ["name", Name], ["sun", Sun], ["solo", Solo], ["worlds", Worlds],
];
const KEYS = Object.keys(CUTS) as SceneKey[];
const c = CUTS;
const w = wordAt;
const AMBER = "#FFB347";

export const Mponeng: React.FC = () => (
  <QaStage>
    <AbsoluteFill style={{ backgroundColor: "#1A1410" }}>
      {ORDER.map(([k, C]) => (
        <Sequence key={k} name={k} from={c[k]} durationInFrames={c[KEYS[KEYS.indexOf(k) + 1]] - c[k]}>
          <C d={c[KEYS[KEYS.indexOf(k) + 1]] - c[k]} />
        </Sequence>
      ))}
      <Grain />
      <DepthGauge
        max={4000}
        ticks={["0", "1", "2", "3", "4"]}
        keys={[
          { f: 0, v: 0 }, { f: w("down") - 2, v: 4000 }, { f: c.alive, v: 4000 }, { f: c.alive + 40, v: 2800 }, { f: c.ride - 1, v: 2800 }, { f: c.ride, v: 0 }, { f: w("ninety"), v: 4000 },
          { f: c.scale - 6, v: 4000 }, { f: c.scale, v: 0 }, { f: w("four", 0, c.scale), v: 4000 }, { f: w("almost", 0, c.water), v: 4000 }, { f: w("kilometers", 0, c.water), v: 2800 }, { f: c.end, v: 2800 },
        ].sort((a, b) => a.f - b.f)}
        skins={[
          { f: 0, accent: AMBER }, { f: c.map, light: true, accent: "#B8472A" }, { f: c.alive, accent: "#7CF29A" }, { f: c.ride, accent: AMBER }, { f: c.ice, accent: "#7FE3FF" },
          { f: c.stroke, accent: "#FF7A4D" }, { f: c.scale, light: true, accent: "#B8472A" }, { f: c.seam, accent: "#FFD15C" }, { f: c.water, accent: "#5CD0FF" },
          { f: c.life, light: true, accent: "#12805A" }, { f: w("a", 0, c.life + 150), accent: "#7CF29A" }, { f: c.name, light: true, accent: "#B8472A" }, { f: c.sun, light: true, accent: "#E08A00" }, { f: c.solo, accent: "#7CF29A" }, { f: c.worlds, accent: "#BFE4FF" },
        ]}
        unknownAt={w("else")}
      />
      <Captions words={WORDS} size={86} />
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  </QaStage>
);
