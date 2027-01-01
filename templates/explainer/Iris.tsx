import React from "react";
import { AbsoluteFill, Easing, Freeze, Sequence, useCurrentFrame } from "remotion";
import { ramp } from "../remotion/math";

/**
 * Chapter change: a blue dot swells at the centre and opens onto the next chapter (`children`), over the held last frame of the previous one.
 * Put it at the top of the new chapter's Sequence. prev: previous chapter's component, prevFrames: its length.
 */
export const Iris: React.FC<{ prev: React.FC; prevFrames: number; frames?: number; color?: string; children: React.ReactNode }> = ({ prev: Prev, prevFrames, frames = 22, color = "#1673FF", children }) => {
  const frame = useCurrentFrame();
  const open = frame < frames;
  const r = ramp(frame, 5, frames, Easing.in(Easing.cubic)) * 1120;
  const dot = 26 + ramp(frame, 0, 5, Easing.out(Easing.cubic)) * 20 + r;
  return (
    <>
      {/* on the previous chapter's own clock: a frozen frame past the end of the film gets clamped */}
      {open ? <Sequence from={-prevFrames} durationInFrames={prevFrames + frames} layout="none"><Freeze frame={prevFrames - 1}><Prev /></Freeze></Sequence> : null}
      {open ? <svg width={1920} height={1080} style={{ position: "absolute" }}><circle cx={960} cy={540} r={dot * 1.08 + 8} fill="#fff" /><circle cx={960} cy={540} r={dot} fill={color} /></svg> : null}
      <AbsoluteFill style={{ clipPath: open ? `circle(${r}px at 960px 540px)` : undefined }}>{children}</AbsoluteFill>
    </>
  );
};
