import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, getStaticFiles, staticFile, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import type { Timing } from "./cues";
import { QaStage } from "./SafeZone";

/**
 * Whole film from a timing.json: one component per scene key in timing.cuts, each in its own Sequence (useCurrentFrame starts at 0 in every scene),
 * captions on top, wrapped for the QA gate. Missing scenes show as grey, so parts of a film can be built and tested alone.
 * over: drawn above the scenes on the film clock (gauges, grain). captionAccent: highlight colour. captionSize: px. captionBox: {left, width, top} px, to keep captions inside a platform safe area instead of the bottom band (set "safe" in qa.json too).
 */
export const Film: React.FC<{ timing: Timing; scenes: Record<string, React.FC>; over?: React.ReactNode; captionSize?: number; captionAccent?: string; captionBox?: { left: number; width: number; top: number } }> = ({ timing, scenes, over, captionSize, captionAccent, captionBox }) => {
  const { width, height } = useVideoConfig();
  const keys = Object.keys(timing.cuts).filter((k) => k !== "end");
  return (
    <QaStage>
      <AbsoluteFill style={{ background: "#808080" }}>
        {keys.map((k, i) => {
          const from = timing.cuts[k], to = i + 1 < keys.length ? timing.cuts[keys[i + 1]] : timing.total;
          const S = scenes[k] as React.FC | undefined;
          return S && to > from ? <Sequence key={k} name={k} from={from} durationInFrames={to - from} premountFor={45}><S /></Sequence> : null;
        })}
        {over}
        <Captions words={timing.words} size={captionSize ?? (height > width ? 92 : 60)} accent={captionAccent} top={captionBox?.top} box={captionBox} />
      </AbsoluteFill>
    </QaStage>
  );
};

/** Full-frame Blender clip public/plates/<name>.mp4, starting `offset` frames in. Until it is rendered, `fallback` (a CSS background) stands in. style: extra CSS such as filter or scale. */
export const Plate: React.FC<{ name: string; offset?: number; fallback?: string; style?: React.CSSProperties; rate?: number }> = ({ name, offset = 0, fallback = "linear-gradient(#5A6470,#1B1F26)", style, rate = 1 }) => {
  const { width, height } = useVideoConfig();
  const file = `plates/${name}.mp4`;
  if (!getStaticFiles().some((f) => f.name === file)) return <AbsoluteFill style={{ background: fallback, ...style }} />;
  return <OffthreadVideo src={staticFile(file)} trimBefore={offset} playbackRate={rate} muted style={{ position: "absolute", width, height, ...style }} />;
};

/** Darkens (or, with color, tints) the bottom of a busy plate so captions stay readable. */
export const CaptionShade: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.5, color = "0,0,0" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${color},0) 68%, rgba(${color},${strength}) 88%, rgba(${color},${strength}) 100%)` }} />
);
