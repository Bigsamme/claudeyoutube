import React from "react";
import { Plate } from "../../../templates/remotion/Film";
import type { Spots } from "../../../templates/remotion/Handoff";
import { Label, useBeat } from "../../../templates/remotion/Rig";
import { cue } from "./film";

// One Blender shot for the whole film (blender/shaft.py); here only the three labels of beats.txt.
const AMBER = "#FFC21A", c = (p: string) => cue("shaft", p);
const Shaft: React.FC = () => {
  const say = useBeat().text.show?.[0] ?? "";
  return <>
    <Plate name="shaft" />
    {say.startsWith("CABLE") ? <Label x={540} y={300} size={118} /> : null}
    {say.startsWith("1 ROPE") ? <Label x={540} y={300} size={108} at={c("a single") - 3} color={AMBER} /> : null}
    {say.startsWith("25%") ? <Label x={540} y={330} size={118} at={c("a quarter") - 3} color={AMBER} /> : null}
  </>;
};
export const scenes: Record<string, React.FC> = { shaft: Shaft };
export const spots: Spots = {};
