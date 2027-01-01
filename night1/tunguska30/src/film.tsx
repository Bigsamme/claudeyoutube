import React from "react";
import { Composition } from "remotion";
import { Film } from "../../../templates/remotion/Film";
import { Grain } from "../../../templates/remotion/Grain";
import { makeCues, type Timing } from "../../../templates/remotion/cues";
import timingJson from "./timing.json";

export const timing = timingJson as Timing;
/** cue("scene", "phrase") = frame inside that scene when the phrase starts; cueEnd = when it ends; len(scene) = scene length in frames. */
export const { cue, cueEnd } = makeCues(timing);
const keys = Object.keys(timing.cuts);
export const len = (scene: string) => timing.cuts[keys[keys.indexOf(scene) + 1]] - timing.cuts[scene];

export const film = (scenes: Record<string, React.FC>) => {
  const View: React.FC = () => <Film timing={timing} scenes={scenes} over={<Grain />} />;
  const Root: React.FC = () => <Composition id="Tunguska30" component={View} width={1080} height={1920} fps={30} durationInFrames={timing.total} />;
  return Root;
};
