import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans } from "../../../templates/remotion/fonts";
import { ramp, springAt } from "../../../templates/remotion/math";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { CaptionShade, Plate } from "../Plate";

/** Hook over the Blender rig dive: 1970 -> 1989, "deepest hole ever dug", WELDED SHUT stamp. */
export const Hook: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const y89 = cue("hook", "nineteen years later");
  const weld = cue("hook", "welded");
  const year = f < y89 ? 1970 : Math.round(1970 + 19 * ramp(f, y89, y89 + 24));
  const stamp = springAt(f, weld, 10, 260);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#2B3440", accent: "#FFC266", ink: "#FFFFFF" })}>
      <Plate name="rig" fallback="linear-gradient(#5D6B7A, #2A313A)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,20,0.55) 0%, rgba(10,14,20,0) 35%)" }} />
      <CaptionShade strength={0.35} />
      <Tag text="KOLA PENINSULA, USSR" top={150} at={4} left={80} size={42} out={d - 8} />
      <Counter value={`${year}`} top={200} at={cue("hook", "1970")} out={d - 10} size={220} left={74} />
      <Tag text="THE DEEPEST HOLE EVER DUG" top={470} at={cue("hook", "deeper")} out={weld - 4} left={80} size={46} />
      {f >= weld && f < d - 6 && (
        <div data-qa="stamp" style={{ position: "absolute", left: 80, top: 450, padding: "10px 26px", border: "8px solid #FF4D4D", color: "#FF4D4D", fontFamily: sans, fontWeight: 600, fontSize: 84, letterSpacing: "0.08em", rotate: "-6deg", scale: `${2.2 - 1.2 * stamp}`, opacity: Math.min(1, stamp * 1.4), background: "rgba(20,10,10,0.35)" }}>
          WELDED SHUT
        </div>
      )}
    </ThemeContext.Provider>
  );
};
