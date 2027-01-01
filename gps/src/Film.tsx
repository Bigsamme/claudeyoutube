import React from "react";
import { AbsoluteFill, Easing, Freeze, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../templates/remotion/Grain";
import { ramp } from "../../templates/remotion/math";
import { Ch1 } from "./chapters/Ch1";
import { Ch2 } from "./chapters/Ch2";
import { Ch3 } from "./chapters/Ch3";
import { Ch4 } from "./chapters/Ch4";
import { Ch5 } from "./chapters/Ch5";
import { Hook } from "./chapters/Hook";
import { ChapterId, CHAPTERS } from "./kit/timing";

export const COMP: Record<ChapterId, React.FC> = { hook: Hook, ch1: Ch1, ch2: Ch2, ch3: Ch3, ch4: Ch4, ch5: Ch5 };
const IRIS = 22;

/** Chapter change: the blue dot swells and opens onto the next chapter. */
const Iris: React.FC<{ before: ChapterId; frames: number; children: React.ReactNode }> = ({ before, frames, children }) => {
  const frame = useCurrentFrame();
  const Prev = COMP[before];
  const open = frame < IRIS;
  const r = ramp(frame, 5, IRIS, Easing.in(Easing.cubic)) * 1120;
  const dot = 26 + ramp(frame, 0, 5, Easing.out(Easing.cubic)) * 20 + r;
  return (
    <>
      {/* on the previous chapter's own clock, because a frozen frame past the end of the film gets clamped */}
      {open ? <Sequence from={-frames} durationInFrames={frames + IRIS} layout="none"><Freeze frame={frames - 1}><Prev /></Freeze></Sequence> : null}
      {open ? <svg width={1920} height={1080} style={{ position: "absolute" }}><circle cx={960} cy={540} r={dot * 1.08 + 8} fill="#fff" /><circle cx={960} cy={540} r={dot} fill="#1673FF" /></svg> : null}
      <AbsoluteFill style={{ clipPath: open ? `circle(${r}px at 960px 540px)` : undefined }}>{children}</AbsoluteFill>
    </>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill>
    {CHAPTERS.map((c, i) => {
      const C = COMP[c.id];
      return (
        <Sequence key={c.id} name={c.id} from={c.start} durationInFrames={c.frames}>
          {i ? <Iris before={CHAPTERS[i - 1].id} frames={CHAPTERS[i - 1].frames}><C /></Iris> : <C />}
        </Sequence>
      );
    })}
    <Grain />
  </AbsoluteFill>
);
