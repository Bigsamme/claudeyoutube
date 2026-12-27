import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { BLUE, Fracture, Rock } from "./Water";

export const SURF = 520;
const land = (x: number) =>
  SURF + 16 * Math.sin(x / 130) + 7 * Math.sin(x / 47);
export const LAND =
  "M -20 1920 L " +
  Array.from(
    { length: 57 },
    (_, i) => `${-20 + i * 20},${land(-20 + i * 20).toFixed(1)}`,
  ).join("L") +
  " L 1100 1920 Z";
const GRASS =
  "M " +
  Array.from(
    { length: 57 },
    (_, i) => `${-20 + i * 20},${land(-20 + i * 20).toFixed(1)}`,
  ).join("L");

/** Highveld cross-section: sky, grass line and banded rock below SURF. */
export const Section: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => (
  <>
    <AbsoluteFill
      style={{ background: "linear-gradient(#6FA9CF, #CFE6EE 27%)" }}
    />
    <Rock style={{ clipPath: `path("${LAND}")` }} />
    <AbsoluteFill
      style={{
        clipPath: `path("${LAND}")`,
        background: "linear-gradient(rgba(20,8,2,0.1) 27%, rgba(20,8,2,0.62))",
      }}
    />
    <Svg>
      <path
        d={GRASS}
        fill="none"
        stroke="#5E8A34"
        strokeWidth={20}
        strokeLinejoin="round"
      />
      <path
        d={GRASS}
        fill="none"
        stroke="#8DB94E"
        strokeWidth={7}
        transform="translate(0 -7)"
      />
    </Svg>
    {children}
  </>
);

const PX = 540,
  PY = 1190;

export const Age: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tSeal = cue("age", "sealed");
  const tSur = cue("age", "surface");
  const tMil = cue("age", "millions");
  const theme = makeTheme({ bg: "#2A1509", accent: BLUE, ink: "#FFF4DE" });
  const out = ramp(f, 2, 30);
  const z = mix(2.3, 1, out);
  const seal = ramp(f, tSeal + 4, tSur + 4);
  const soak = ramp(f, 20, tSur + 6);
  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill
        style={{ scale: `${z}`, transformOrigin: `${PX}px ${PY}px` }}
      >
        <Section>
          <Svg>
            {/* rain cloud and river on the surface */}
            <g fill="#F4F8FA" opacity={0.95}>
              <ellipse cx={640} cy={290} rx={190} ry={44} />
              <circle cx={570} cy={262} r={58} />
              <circle cx={660} cy={244} r={72} />
              <circle cx={744} cy={270} r={50} />
            </g>
            {Array.from({ length: 46 }, (_, i) => {
              const x = 470 + random(`rx${i}`) * 340,
                p = (random(`ry${i}`) + f * 0.06) % 1;
              return (
                <path
                  key={i}
                  d={`M ${x - p * 22} ${326 + p * 180} l -5 24`}
                  stroke="#2E7FB8"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              );
            })}
            <path
              d={`M 330 ${SURF - 6} Q 560 ${SURF + 96} 860 ${SURF - 2} Z`}
              fill={BLUE}
              stroke="#0B64B8"
              strokeWidth={5}
            />
            <path
              d={`M 420 ${SURF + 14 + 3 * Math.sin(f / 6)} H 760 M 500 ${SURF + 30} H 680`}
              stroke="#E6FBFF"
              strokeWidth={5}
              opacity={0.8}
            />
            {/* surface water soaks in, and dies out far above the pocket */}
            {[420, 520, 610, 700].map((x, i) => {
              const len = (110 + 50 * (i % 2)) * soak;
              return (
                <g key={x}>
                  <path
                    d={`M ${x} ${SURF + 56} q ${i % 2 ? 16 : -16} ${len / 2} 0 ${len}`}
                    stroke={BLUE}
                    strokeWidth={9}
                    fill="none"
                    strokeLinecap="round"
                    opacity={0.85}
                    strokeDasharray="18 13"
                    strokeDashoffset={-f * 2}
                  />
                  {soak > 0.95 && (
                    <path
                      d={`M ${x - 17} ${SURF + 80 + len} l 34 34 m 0 -34 l -34 34`}
                      stroke="#FFD9A0"
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
            {/* pocket and its seal */}
            <g transform={`translate(${PX} ${PY}) scale(0.62) rotate(74)`}>
              <Fracture id="af" f={f} />
            </g>
            <ellipse
              cx={PX}
              cy={PY}
              rx={270}
              ry={122}
              fill="none"
              stroke="#FFD9A0"
              strokeWidth={8}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - seal}
            />
            <ellipse
              cx={PX}
              cy={PY}
              rx={270 + 90 * (1 - hit(f, tSur + 4, 10))}
              ry={122 + 60 * (1 - hit(f, tSur + 4, 10))}
              fill="none"
              stroke="#FFD9A0"
              strokeWidth={5}
              opacity={hit(f, tSur + 4, 10)}
            />
          </Svg>
        </Section>
      </AbsoluteFill>
      {f >= tSeal + 14 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 852,
              width: 480,
              height: 84,
              borderRadius: 18,
              background: "rgba(30,15,7,0.86)",
              opacity: ramp(f, tSeal + 14, tSeal + 20),
            }}
          />
          <Tag
            text="SOLID ROCK LID"
            top={872}
            center={540}
            at={tSeal + 16}
            size={36}
            color="#FFD9A0"
          />
        </>
      )}
      {f >= tMil - 14 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 130,
              top: 1372,
              width: 820,
              height: 128,
              borderRadius: 22,
              background: "rgba(8,46,76,0.94)",
              border: `3px solid ${BLUE}`,
              opacity: ramp(f, tMil - 14, tMil - 6),
            }}
          />
          <Tag
            text="MILLIONS OF YEARS"
            top={1400}
            center={540}
            at={tMil - 10}
            size={56}
            color="#FFFFFF"
          />
        </>
      )}
    </ThemeContext.Provider>
  );
};
