import React from "react";
import { Composition } from "remotion";
import { Film, type Turns } from "../../../templates/remotion/Film";
import type { Spots } from "../../../templates/remotion/Handoff";
import type { LensLook } from "../../../templates/remotion/Lens";
import { makeCues, type Timing } from "../../../templates/remotion/cues";
import type { Board } from "../../../templates/remotion/storyboard";
import boardJson from "./storyboard.json";
import timingJson from "./timing.json";

export const timing = timingJson as Timing, board = boardJson as unknown as Board;
/** cue("scene", "phrase") = frame inside that scene when the phrase starts; cueEnd = when it ends; len(scene) = scene length in frames. */
export const { cue, cueEnd } = makeCues(timing);
const keys = Object.keys(timing.cuts);
export const len = (scene: string) => timing.cuts[keys[keys.indexOf(scene) + 1]] - timing.cuts[scene];

/** scenes: one component per scene of beats.txt. spots: where the anchors stand on screen, for the handoffs between the acts. lens: only if this film needs another colour temperature, vignette or grain. turns: another look for a handoff ({ scene: "crossZoom" }, Transitions.tsx). */
export const film = (scenes: Record<string, React.FC>, spots?: Spots, lens?: LensLook, turns?: Turns) => {
  const View: React.FC = () => <Film timing={timing} scenes={scenes} board={board} spots={spots} lens={lens} turns={turns} />;
  const Root: React.FC = () => <Composition id="Peigneur" component={View} width={board.size[0]} height={board.size[1]} fps={30} durationInFrames={timing.total} />;
  return Root;
};
