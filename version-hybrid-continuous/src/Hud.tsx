import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { BEAT, clamp01, hit, ramp, springAt, TAU } from "./math";
import { at } from "./track";

export const CUTS = [60, 120, 240, 420, 540, 600, 720, 840];

/** The film's beat grid: 60 ticks, taller on each bar, filling as the film plays. */
export const BeatRuler: React.FC = () => {
  const frame = useCurrentFrame();
  const now = Math.floor(frame / BEAT);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {new Array(60).fill(0).map((_, i) => {
        const bar = i % 4 === 0;
        const pop = i === now ? hit(frame, i * BEAT, 6) : 0;
        const h = (bar ? 22 : 11) + 20 * pop;
        return (
          <rect key={i} x={90 + i * (900 / 59.3)} y={132 - h} width={3} height={h} fill={i <= now ? "#FFA51F" : "#F2EBDD"} opacity={i <= now ? 0.85 : 0.26} />
        );
      })}
    </svg>
  );
};

/** Corner brackets that ride the particle, snapping tight on every beat and opening up in flight. */
export const Reticle: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, y] = at(frame).hero;
  const beat = hit(frame % BEAT, 0, 5);
  const next = CUTS.find((c) => c > frame) ?? 900;
  const flying = next < 900 ? ramp(frame, next - 14, next - 5) * (1 - ramp(frame, next - 4, next)) : 0;
  const r = 74 - 12 * beat + 60 * flying;
  const l = 20;
  // In scene 8 the particle splits into two runners, which carry their own markers.
  const split = ramp(frame, 720, 726) * (1 - ramp(frame, 830, 838));
  const spin = CUTS.reduce((s, c) => s + 90 * springAt(frame, c - 10, 14, 90), 0);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(${x} ${y}) rotate(${spin})`} fill="none" stroke="#FFD9A0" strokeWidth={2.5} opacity={(0.5 + 0.4 * beat) * (1 - split)}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M ${-r} ${-r + l} V ${-r} H ${-r + l}`} />
        ))}
      </g>
    </svg>
  );
};

/** Speed streaks radiating from the particle while the camera flies between sets, with a ring on the landing. */
export const Hyperflight: React.FC = () => {
  const frame = useCurrentFrame();
  const seeds = useMemo(
    () => new Array(110).fill(0).map((_, i) => ({ a: random(`sa${i}`) * TAU, r: random(`sr${i}`), s: random(`ss${i}`), w: random(`sw${i}`) })),
    [],
  );
  const cut = CUTS.find((c) => frame >= c - 14 && frame < c + 16);
  if (cut === undefined) return null;
  const [x, y] = at(frame).hero;
  const speed = Math.sin(clamp01((frame - cut + 14) / 14) * Math.PI);
  const land = clamp01((frame - cut) / 16);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {speed > 0.01
        ? seeds.map((s, i) => {
            const p = (s.r + (frame - cut + 14) * (0.05 + 0.05 * s.s)) % 1;
            const r0 = 130 + p * p * 1250;
            const r1 = r0 + speed * (60 + 380 * p);
            return (
              <line
                key={i}
                x1={x + Math.cos(s.a) * r0}
                y1={y + Math.sin(s.a) * r0}
                x2={x + Math.cos(s.a) * r1}
                y2={y + Math.sin(s.a) * r1}
                stroke={s.w > 0.6 ? "#FFA51F" : "#F2EBDD"}
                strokeWidth={1 + 2.5 * p}
                strokeLinecap="round"
                opacity={speed * p * 0.55}
              />
            );
          })
        : null}
      {frame >= cut ? (
        <circle cx={x} cy={y} r={60 + 640 * (1 - Math.pow(1 - land, 3))} fill="none" stroke="#FFC46A" strokeWidth={10 * (1 - land)} opacity={0.8 * (1 - land) ** 2} />
      ) : null}
    </svg>
  );
};

/** Darkens the lower third just enough for type to hold over moving 3D. */
export const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,4,6,0.35) 0%, rgba(4,4,6,0) 14%, rgba(4,4,6,0) 62%, rgba(4,4,6,0.72) 74%, rgba(4,4,6,0.72) 90%, rgba(4,4,6,0.85) 100%)" }} />
);
