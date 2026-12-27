import React from "react";
import { useCurrentFrame } from "remotion";
import { sans, serif } from "./fonts";
import { clamp01, ramp, springAt } from "./math";

export const BONE = "#F2EBDD";
export const AMBER = "#FFA51F";
export const PALE = "#DCE4F5";

/** Serif headline. `at` gives one cue per word (or one for the line), so each word lands as it is spoken. */
export const Line: React.FC<{ text: string; top: number; size: number; at: number | number[]; out?: number; color?: string; tracking?: string }> = ({
  text,
  top,
  size,
  at,
  out,
  color = BONE,
  tracking = "-0.02em",
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const last = Array.isArray(at) ? at[at.length - 1] : at;
  if (out !== undefined && frame > out + 10) return null;
  return (
    <div style={{ position: "absolute", left: 90, top, whiteSpace: "nowrap", fontFamily: serif, fontSize: size, lineHeight: 1.12, letterSpacing: tracking, color }}>
      {words.map((word, i) => {
        const start = Array.isArray(at) ? (at[i] ?? last + (i - at.length + 1) * 3) : at + i * 3;
        const inn = springAt(frame, start - 2, 15, 170);
        const away = out === undefined ? 0 : ramp(frame, out + i, out + 6 + i, (t) => t * t);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingRight: "0.23em", marginRight: "-0.02em" }}>
            <span style={{ display: "inline-block", translate: `0px ${(1 - inn) * size * 1.15 - away * size * 1.15}px`, rotate: `${(1 - inn) * 5}deg`, transformOrigin: "0% 100%" }}>{word}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Uppercase sans callout that resolves letter by letter. */
export const Tag: React.FC<{ text: string; top: number; at: number; out?: number; size?: number; left?: number; right?: number; center?: number; color?: string }> = ({
  text,
  top,
  at,
  out,
  size = 34,
  left,
  right,
  center,
  color = AMBER,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const gone = out === undefined ? 0 : ramp(frame, out, out + 6);
  if (gone >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: center === undefined ? left : center - 400,
        right,
        width: center === undefined ? undefined : 800,
        textAlign: center === undefined ? undefined : "center",
        whiteSpace: "pre",
        fontFamily: sans,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "0.12em",
        color,
        opacity: 1 - gone,
        textShadow: "0 0 18px rgba(4,4,6,0.9), 0 0 6px rgba(4,4,6,0.9)",
      }}
    >
      {[...text].map((ch, i) => (
        <span key={i} style={{ opacity: clamp01((frame - at - i * 0.4 + 1) / 3) }}>
          {ch}
        </span>
      ))}
    </div>
  );
};
