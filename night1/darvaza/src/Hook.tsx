import React from "react";
import { AbsoluteFill, Clip, Shot, T, clamp01, cueX, out3, ramp, useF } from "./all";
import { CaptionShade } from "../../../templates/remotion/Film";
const { c, e } = cueX("hook");
export const Hook: React.FC = () => {
  const f = useF(), n = Math.max(1, Math.round(40 * ramp(f, c("for almost"), e("forty") - 2, out3)));
  return (
    <AbsoluteFill>
      <Clip name="crater" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,30,0.45), rgba(10,6,30,0) 26%)" }} /><CaptionShade strength={0.4} color="14,6,14" />
      <T x={540} y={210} size={118} at={c("turkmenistan")} out={c("that has")} edge="#2A0D1C">TURKMENISTAN</T>
      <T x={540} y={190} size={88} at={c("for almost")} color="#FFD95A" edge="#2A0D1C">ALMOST</T>
      <T x={540} y={350} size={186} at={c("for almost")} edge="#2A0D1C">{`${n} YEARS`}</T>
    </AbsoluteFill>
  );
};
void Shot; void clamp01;
