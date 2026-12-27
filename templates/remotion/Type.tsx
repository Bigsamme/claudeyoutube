import React from "react";
import { useCurrentFrame } from "remotion";
import { sans, serif } from "./fonts";
import { clamp01, ramp, springAt } from "./math";
import { useTheme } from "./theme";

/**
 * Serif headline; each word springs up out of a mask.
 * at: one cue frame, or one per word so words land as they are spoken. out: frame it lifts away. size in px.
 */
export const Line: React.FC<{ text: string; top: number; size: number; at: number | number[]; out?: number; left?: number; color?: string; tracking?: string }> = ({
  text, top, size, at, out, left = 90, color, tracking = "-0.02em",
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const last = Array.isArray(at) ? at[at.length - 1] : at;
  if (out !== undefined && frame > out + 12) return null;
  return (
    <div style={{ position: "absolute", left, top, whiteSpace: "nowrap", fontFamily: serif, fontSize: size, lineHeight: 1.12, letterSpacing: tracking, color: color ?? theme.ink }}>
      {text.split(" ").map((word, i) => {
        const start = Array.isArray(at) ? (at[i] ?? last + (i - at.length + 1) * 3) : at + i * 3;
        const inn = springAt(frame, start - 2, 15, 170);
        const away = out === undefined ? 0 : ramp(frame, out + i, out + 6 + i, (t) => t * t);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingRight: "0.23em", marginRight: "-0.02em" }}>
            <span style={{ display: "inline-block", translate: `0px ${(1 - inn - away) * size * 1.15}px`, rotate: `${(1 - inn) * 5}deg`, transformOrigin: "0% 100%" }}>{word}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Uppercase sans callout that resolves letter by letter. Place with left, right or center (px). "\n" breaks lines. */
export const Tag: React.FC<{ text: string; top: number; at: number; out?: number; size?: number; left?: number; right?: number; center?: number; color?: string }> = ({
  text, top, at, out, size = 34, left, right, center, color,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const gone = out === undefined ? 0 : ramp(frame, out, out + 6);
  if (frame < at || gone >= 1) return null;
  const mid = center !== undefined;
  return (
    <div style={{ position: "absolute", top, left: mid ? center - 400 : left, right, width: mid ? 800 : undefined, textAlign: mid ? "center" : undefined, whiteSpace: "pre", fontFamily: sans, fontWeight: 600, fontSize: size, letterSpacing: "0.12em", color: color ?? theme.accent, opacity: 1 - gone, textShadow: `0 0 18px ${theme.halo}, 0 0 6px ${theme.halo}` }}>
      {[...text].map((ch, i) => (
        <span key={i} style={{ opacity: clamp01((frame - at - i * 0.4 + 1) / 3) }}>{ch}</span>
      ))}
    </div>
  );
};

/** Big number that rises out of a mask. You animate `value` (any string, e.g. `${ms} ms`); digits do not jitter. */
export const Counter: React.FC<{ value: string; top: number; at: number; out?: number; size?: number; left?: number; color?: string }> = ({
  value, top, at, out, size = 230, left = 90, color,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const show = springAt(frame, at - 2, 16, 150);
  const gone = out === undefined ? 0 : ramp(frame, out, out + 7, (k) => k * k);
  return (
    <div style={{ position: "absolute", left, top, height: size * 1.14, overflow: "hidden", fontFamily: serif, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.03em", color: color ?? theme.ink, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      <div style={{ translate: `0px ${(1 - show - gone) * size * 1.18}px` }}>{value}</div>
    </div>
  );
};
