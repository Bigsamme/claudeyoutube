import React from "react";
import { useCurrentFrame } from "remotion";
import { ORBIT, PAPER, SLATE, STUDIO } from "../kit/palettes";
import { cues } from "../kit/timing";
import { ChapterTitle, Plate, Scene } from "../kit/ui";
import { Ionosphere } from "./ch5/Ionosphere";
import { Backups, Drown, FiveMetres, Jammer } from "./ch5/Jamming";
import { Constellation, Finale, FourSpheres, Theories, WrongClock } from "./ch5/Recap";
import { Intro, Street } from "./ch5/Street";

const { cue } = cues("ch5");
const CITY = cue("Then there are") - 6;
const FAINT = cue("And because") - 6;
const JAM = cue("A small jammer") + 12;
const OTHERS = cue("That's why planes") - 2;
const OPEN = cue("Even so,") - 8;
const THINK = cue("Think about") - 8;
const THIRTY = cue("About thirty") - 6;
const CLOCKS = cue("Atomic clocks,") - 4;
const FOUR = cue("Four spheres,") - 6;
const THEORY = cue("And two theories,") - 2;
const ALL = cue("All of that,") - 14;

export const Ch5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Scene from={0} to={236} pal={SLATE} backdrop={null}><Intro />{f < 120 ? <ChapterTitle n={5} title="What still goes wrong" /> : null}</Scene>
      <Scene from={236} to={CITY} pal={ORBIT} backdrop={null} fade={14}><Ionosphere /></Scene>
      <Scene from={CITY} to={FAINT} pal={SLATE} backdrop={null} fade={14}><Street /></Scene>
      <Scene from={FAINT} to={JAM} pal={SLATE}><Drown /></Scene>
      <Scene from={JAM} to={OTHERS} pal={SLATE} backdrop={null}><Jammer /></Scene>
      <Scene from={OTHERS} to={OPEN} pal={SLATE} backdrop={null}><Backups /></Scene>
      <Scene from={OPEN} to={THINK} pal={SLATE} backdrop={null}><FiveMetres /></Scene>
      <Scene from={THINK} to={THIRTY} pal={ORBIT} backdrop={null}><Plate src="gps/shot_a.mp4" at={THINK - 10} start={0} frames={THIRTY - THINK + 14} /></Scene>
      <Scene from={THIRTY} to={CLOCKS} pal={ORBIT} backdrop="stars"><Constellation /></Scene>
      <Scene from={CLOCKS} to={FOUR} pal={STUDIO}><WrongClock /></Scene>
      <Scene from={FOUR} to={THEORY} pal={PAPER} backdrop="paper"><FourSpheres /></Scene>
      <Scene from={THEORY} to={ALL} pal={SLATE}><Theories /></Scene>
      <Scene from={ALL} to={99999} pal={SLATE} backdrop={null} fade={1}><Finale /></Scene>
    </>
  );
};
