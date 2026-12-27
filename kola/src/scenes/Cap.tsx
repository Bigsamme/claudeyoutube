import React from "react";
import { AbsoluteFill } from "remotion";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { CaptionShade, Plate } from "../Plate";

/** The ending of the project over the Blender cap: 1992, three reasons, CAPPED. */
export const Cap: React.FC<{ d: number }> = ({ d }) => (
  <ThemeContext.Provider value={makeTheme({ bg: "#3E4246", accent: "#FFB067", ink: "#FFFFFF" })}>
    <Plate name="cap" fallback="linear-gradient(#8A9096, #3A3D40)" />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,12,14,0.8) 0%, rgba(10,12,14,0.7) 28%, rgba(10,12,14,0) 40%)" }} />
    <CaptionShade strength={0.35} />
    <Counter value="1992" top={90} at={cue("cap", "1992")} out={d - 10} size={200} left={74} />
    <Tag text="HEAT WRECKS THE DRILL" top={325} at={cue("cap", "destroying")} out={d - 8} left={80} size={48} />
    <Tag text="THE USSR COLLAPSES" top={390} at={cue("cap", "collapsed")} out={d - 8} left={80} size={48} />
    <Tag text="THE MONEY RUNS OUT" top={455} at={cue("cap", "money")} out={d - 8} left={80} size={48} />
    <Tag text="12,262 m, SEALED" top={540} at={cue("cap", "capped")} out={d - 8} left={80} size={56} color="#FF8A5C" />
  </ThemeContext.Provider>
);
