import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { mono, serif } from "./fonts";
import { clamp01, ramp, springAt } from "./math";

/** Serif line whose words spring up out of a mask one after another, then lift away before the camera leaves. */
export const Line: React.FC<{
  text: string;
  top: number;
  size: number;
  at: number;
  gap?: number;
  left?: number;
  color?: string;
  tracking?: string;
  hold?: boolean;
}> = ({ text, top, size, at, gap = 3, left = 90, color = "#F2EBDD", tracking = "-0.02em", hold = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left, top, whiteSpace: "nowrap", fontFamily: serif, fontSize: size, lineHeight: 1.12, letterSpacing: tracking, color }}>
      {text.split(" ").map((word, i) => {
        const inn = springAt(frame, at + i * gap, 15, 170);
        const out = hold ? 0 : ramp(frame, durationInFrames - 9 + i, durationInFrames - 3 + i, (t) => t * t);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingRight: "0.23em", marginRight: "-0.02em" }}>
            <span style={{ display: "inline-block", translate: `0px ${(1 - inn) * size * 1.15 - out * size * 1.15}px`, rotate: `${(1 - inn) * 5}deg`, transformOrigin: "0% 100%" }}>
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Mono label that resolves character by character. */
export const Label: React.FC<{
  text: string;
  top: number;
  at: number;
  size?: number;
  left?: number;
  right?: number;
  color?: string;
  tracking?: string;
  hold?: boolean;
}> = ({ text, top, at, size = 58, left, right, color = "#FFA51F", tracking = "0em", hold = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  if (frame < at) return null;
  const out = hold ? 0 : ramp(frame, durationInFrames - 8, durationInFrames - 3);
  return (
    <div style={{ position: "absolute", top, left, right, whiteSpace: "pre", fontFamily: mono, fontSize: size, letterSpacing: tracking, color, opacity: 1 - out }}>
      {[...text].map((ch, i) => {
        const t = clamp01((frame - at - i * 0.5) / 4);
        return (
          <span key={i} style={{ opacity: t, color: t < 1 ? "#FFF3DC" : undefined }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};
