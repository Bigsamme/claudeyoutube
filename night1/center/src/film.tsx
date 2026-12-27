import React from "react";
import { Composition } from "remotion";
import { Film } from "../../../templates/remotion/Film";
import { makeCues, type Timing } from "../../../templates/remotion/cues";
import { JourneyGauge } from "../../../templates/remotion/JourneyGauge";
import { Grain } from "../../../templates/remotion/Grain";
import list from "./scenes.json";
import timingJson from "./timing.json";

export const timing = timingJson as Timing;
export const C = makeCues(timing);
/** cue("mine", "sixty-six") = frame inside that scene when the phrase starts; cueEnd = when it ends; len(scene) = scene length in frames. */
export const { cue, cueEnd } = C;
const keys = [...list.map((s) => s.key), "end"];
export const len = (scene: string) => timing.cuts[keys[keys.indexOf(scene) + 1]] - timing.cuts[scene];

// Depth in km on the film clock: reached exactly when it is spoken.
const w = C.wordAt, e = C.wordEnd, s = (k: string) => timing.cuts[k];
const D: [number, number][] = [
  [0, 0], [s("soil") + 20, 0], [w("pipes"), 0.003], [w("then it's solid rock"), 0.05], [w("about twenty-five degrees"), 1], [e("go down"), 3], [e("at four kilometers"), 4],
  [w("at almost eleven"), 4], [e("almost eleven kilometers"), 10.9], [w("and at twelve"), 10.9], [e("and at twelve kilometers"), 12.3], [s("crust"), 12.3], [e("thirty-five kilometers thick"), 35],
  [w("under the oceans"), 35], [e("only about seven"), 7], [w("and then you hit"), 7], [s("mantle"), 40], [w("at around a hundred and fifty"), 90], [e("a hundred and fifty kilometers down"), 150],
  [w("at four hundred"), 160], [e("four hundred and ten kilometers"), 410], [s("slab"), 520], [e("six hundred and seventy kilometers"), 670], [s("lower"), 680], [s("blobs"), 2700],
  [s("metal"), 2780], [e("eight hundred and ninety kilometers"), 2890], [s("shadow"), 2990], [s("inner"), 4600], [e("one hundred and fifty kilometers"), 5150], [timing.total, 5150],
];
const shown = list.map((x, i) => [x, i] as const).filter(([x]) => x.gauge).map(([x, i]) => [timing.cuts[x.key], timing.cuts[keys[i + 1]]] as [number, number])
  .reduce<[number, number][]>((m, r) => { const q = m[m.length - 1]; if (q && q[1] === r[0]) q[1] = r[1]; else m.push([...r]); return m; }, []);

/** Registers a composition with only the given scenes, so each part can be built and tested on its own. */
export const film = (id: string, scenes: Record<string, React.FC>) => {
  const View: React.FC = () => <Film timing={timing} scenes={scenes} over={<><JourneyGauge keys={D.map(([f, v]) => ({ f, v }))} show={shown} /><Grain /></>} />;
  const Root: React.FC = () => <Composition id={id} component={View} width={1920} height={1080} fps={30} durationInFrames={timing.total} />;
  return Root;
};
