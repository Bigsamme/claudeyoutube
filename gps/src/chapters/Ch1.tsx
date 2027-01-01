import React from "react";
import { ORBIT, PAPER, SLATE } from "../kit/palettes";
import { cues } from "../kit/timing";
import { Plate, Scene } from "../kit/ui";
import { Code } from "./ch1/Code";
import { Faint } from "./ch1/Faint";
import { Ladder } from "./ch1/Ladder";
import { Message, PLATE_AT, PLATE_START, Speed } from "./ch1/Light";
import { Storm } from "./ch1/Storm";
import { Street } from "./ch1/Street";

const { cue } = cues("ch1");
const T = [cue("Each satellite"), cue("But light"), cue("So tiny") - 4, cue("So to") - 4, cue("How does") - 4, cue("And it does") - 4];

export const Ch1: React.FC = () => (
  <>
    <Scene from={0} to={T[0]} pal={SLATE} backdrop={null}><Storm /></Scene>
    <Scene from={T[0]} to={T[1]} pal={ORBIT} backdrop={null}>
      <Plate src="gps/shot_a.mp4" at={PLATE_AT} start={PLATE_START} frames={T[1] + 2 - PLATE_AT} />
      <Message />
    </Scene>
    <Scene from={T[1]} to={T[2]} pal={ORBIT} backdrop="stars"><Speed /></Scene>
    <Scene from={T[2]} to={T[3]} pal={PAPER} backdrop="paper"><Ladder /></Scene>
    <Scene from={T[3]} to={T[4]} pal={SLATE} backdrop={null}><Street /></Scene>
    <Scene from={T[4]} to={T[5]} pal={PAPER} backdrop="paper"><Code /></Scene>
    <Scene from={T[5]} to={99999} pal={SLATE}><Faint /></Scene>
  </>
);
