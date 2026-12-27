import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mono } from "../lib/fonts";
import { clamp01, hit, ramp } from "../lib/math";
import data from "../spots.json";

// Screen position of each brain region on every frame, exported from Blender.
const spots = data as unknown as [number, number][][];

const REGIONS = [
  { text: "MEMORY", at: 30, x: 130, y: 424, up: false, top: 330, left: 90 },
  { text: "COORDINATION", at: 60, x: 130, y: 1296, up: false, top: 1306, left: 90 },
  { text: "EMOTION", at: 90, x: 950, y: 424, up: true, top: 330, right: 90 },
  { text: "REWARD", at: 120, x: 950, y: 1296, up: false, top: 1306, right: 90 },
];

export const BrainLabels: React.FC = () => {
  const frame = useCurrentFrame();
  const now = spots[Math.min(frame, spots.length - 1)];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - ramp(frame, 150, 158) }}>
        {REGIONS.map((r, i) => {
          if (frame < r.at) return null;
          const [x, y] = now[i];
          const run = Math.min(Math.abs(r.x - x), Math.abs(r.y - y));
          const sx = Math.sign(r.x - x) * run;
          const sy = Math.sign(r.y - y) * run;
          const mid = r.up ? `${x} ${r.y - sy}` : `${x + sx} ${y + sy}`;
          return (
            <g key={r.text} fill="none">
              <path d={`M ${x} ${y} L ${mid} L ${r.x} ${r.y}`} stroke="#FFA51F" strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(frame, r.at, r.at + 7)} />
              <circle cx={x} cy={y} r={14 + 60 * (1 - hit(frame, r.at, 6))} stroke="#FFD08A" strokeWidth={3} opacity={hit(frame, r.at, 9)} />
              <circle cx={x} cy={y} r={13} stroke="#FFF0D0" strokeWidth={2.5} />
            </g>
          );
        })}
      </svg>
      {REGIONS.map((r) =>
        frame < r.at ? null : (
          <div key={r.text} style={{ position: "absolute", top: r.top, left: r.left, right: r.right, fontFamily: mono, fontSize: 66, color: "#F2EBDD" }}>
            {[...r.text].map((ch, i) => (
              <span key={i} style={{ opacity: clamp01((frame - r.at - i * 0.4 + 1) / 3) }}>
                {ch}
              </span>
            ))}
          </div>
        ),
      )}
    </AbsoluteFill>
  );
};
