import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { sans } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { clamp01, ramp } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Murky drilling mud seen side-on in a pit: seeded bubbles rise and pop at the surface; on "hydrogen" some are tagged H2.
const SURF = 330;
const N = 110;

export const Mud: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tBub = cue("mud", "bubbling");
  const tH = cue("mud", "hydrogen");
  const bubbles = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        x: 60 + random(`mx${i}`) * 960,
        r: 8 + random(`mr${i}`) ** 2 * 46,
        speed: 3 + random(`ms${i}`) * 6,
        phase: random(`mp${i}`),
        wob: random(`mw${i}`) * 6.28,
        late: random(`ml${i}`) > 0.45, // only join after "bubbling"
        h2: i % 9 === 0,
      })),
    [],
  );
  const rate = ramp(f, tBub - 20, tBub + 10);
  const theme = makeTheme({ bg: "#4E4337", accent: "#9FE6FF" });
  const span = 1920 - SURF + 80;

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{ background: `linear-gradient(#3B4148, #555B60 ${SURF - 40}px, #6B5E4E ${SURF}px, #574B3E 40%, #3A3129)` }} />
      <AbsoluteFill style={{ top: SURF, background: "repeating-radial-gradient(circle at 30% 20%, rgba(255,255,255,0.025) 0 18px, rgba(0,0,0,0.04) 18px 50px)" }} />
      <Svg>
        <defs>
          <radialGradient id="bub" cx="0.35" cy="0.3">
            <stop offset="0" stopColor="#D8CCB8" stopOpacity={0.9} />
            <stop offset="0.5" stopColor="#8B7C68" stopOpacity={0.55} />
            <stop offset="1" stopColor="#3A3129" stopOpacity={0.8} />
          </radialGradient>
        </defs>
        {/* surface with ripples */}
        <path
          d={`M0 ${SURF} ` + Array.from({ length: 55 }, (_, i) => `L${i * 20} ${SURF + Math.sin(i * 0.7 + f * 0.25) * 5 * (0.4 + rate) + Math.sin(i * 0.23 - f * 0.11) * 4}`).join(" ") + " L1080 1920 L0 1920 Z"}
          fill="#6B5E4E" opacity={0.35}
        />
        {bubbles.map((b, i) => {
          if (b.late && rate <= 0) return null;
          const speed = b.speed * (0.6 + 0.8 * rate);
          const travel = (b.phase * span + f * speed) % span;
          const y = 1920 + 40 - travel;
          const x = b.x + Math.sin(f * 0.07 + b.wob) * 10;
          const near = clamp01((SURF + 60 - y) / 60);
          if (y < SURF - b.r * 0.5) return null;
          const op = (b.late ? rate : 1) * (1 - near * 0.3);
          return (
            <g key={i} opacity={op}>
              <ellipse cx={x} cy={y} rx={b.r * (1 + near * 0.4)} ry={b.r * (1 - near * 0.35)} fill="url(#bub)" stroke="#CFC2AE" strokeWidth={2} strokeOpacity={0.5} />
              <circle cx={x - b.r * 0.35} cy={y - b.r * 0.35} r={b.r * 0.18} fill="#FFFFFF" opacity={0.5} />
            </g>
          );
        })}
        {/* pops at the surface */}
        {bubbles.map((b, i) => {
          const speed = b.speed * (0.6 + 0.8 * rate);
          const travel = (b.phase * span + f * speed) % span;
          const y = 1920 + 40 - travel;
          const k = clamp01((SURF - y) / 50);
          if (k <= 0 || k >= 1 || (b.late && rate <= 0)) return null;
          return <ellipse key={i} cx={b.x} cy={SURF} rx={b.r * (1 + k * 2)} ry={b.r * 0.3 * (1 + k)} fill="none" stroke="#D8CCB8" strokeWidth={3} opacity={1 - k} />;
        })}
      </Svg>
      {f >= tH &&
        bubbles.map((b, i) => {
          if (!b.h2 || b.r < 18) return null;
          const speed = b.speed * (0.6 + 0.8 * rate);
          const travel = (b.phase * span + f * speed) % span;
          const y = 1920 + 40 - travel;
          if (y < SURF + 30 || (y > 1200 && y < 1600)) return null;
          return (
            <div key={i} style={{ position: "absolute", left: b.x - 40, width: 80, top: y - 18, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 42, color: "#9FE6FF", opacity: ramp(f, tH, tH + 8), textShadow: "0 0 8px #3A3129" }}>
              H₂
            </div>
          );
        })}
      <Tag text="DRILLING MUD" top={200} center={540} at={4} out={tH - 8} size={36} color="#E8DCCB" />
      <Tag text="HYDROGEN GAS" top={190} center={540} at={tH} size={56} />
    </ThemeContext.Provider>
  );
};
