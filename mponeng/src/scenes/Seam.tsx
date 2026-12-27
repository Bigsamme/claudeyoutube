import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { GOLD, QUARTZ, Rock } from "./Water";

const H = 3840;
const REEF = 2850; // y in the tall rock picture
const reef = (x: number) =>
  REEF - (x - 540) * 0.09 + 10 * Math.sin(x / 70) + 5 * Math.sin(x / 23);
const XS = Array.from({ length: 56 }, (_, i) => -20 + i * 20.4);
const TOP = XS.map(
  (x) => `${x.toFixed(0)},${(reef(x) - 13 - 5 * random(`rt${x}`)).toFixed(1)}`,
);
const BOT = XS.map(
  (x) => `${x.toFixed(0)},${(reef(x) + 13 + 5 * random(`rb${x}`)).toFixed(1)}`,
).reverse();
const BAND = `M${[...TOP, ...BOT].join("L")}Z`;

/** Dive down the shaft, land in a stope at the reef, and light the reef from left to right. */
export const Seam: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tThin = cue("seam", "thin");
  const tSeam = cue("seam", "seam");
  const tGold = cue("seam", "gold");
  const theme = makeTheme({ bg: "#1C1E26", accent: GOLD, ink: "#FFF4DE" });
  const fall = ramp(f, 0, tThin + 4, (t) => 1 - (1 - t) ** 2.6);
  const y = -mix(0, REEF - 900, fall);
  const speed = Math.max(0, 1 - f / (tThin - 4));
  const lit = ramp(f, tSeam - 6, tGold - 4);
  const flash = hit(f, tGold - 4, 12);
  const z = 1 + 0.1 * ramp(f, tThin, 122, (t) => t);
  const gx = mix(-40, 1120, lit);
  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill
        style={{
          backgroundColor: "#1B1E26",
          scale: `${z}`,
          transformOrigin: "600px 900px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: y,
            width: 1080,
            height: H,
            filter: speed > 0.15 ? `blur(${speed * 5}px)` : undefined,
          }}
        >
          <Rock height={H} palette={QUARTZ} seed={12} band={150} />
          <svg
            width={1080}
            height={H}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            <defs>
              <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#A86E10" />
                <stop offset="0.35" stopColor="#FFF0A8" />
                <stop offset="0.65" stopColor={GOLD} />
                <stop offset="1" stopColor="#8A5208" />
              </linearGradient>
              <clipPath id="sl">
                <rect x={-40} y={0} width={gx + 40} height={H} />
              </clipPath>
              <radialGradient id="slamp">
                <stop offset="0" stopColor="#FFE9B0" stopOpacity="0.75" />
                <stop offset="1" stopColor="#FFC860" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* shaft */}
            <rect
              x={150}
              y={0}
              width={120}
              height={REEF + 236}
              fill="#07080B"
            />
            <path
              d={`M 150 0 V ${REEF + 236} M 270 0 V ${REEF - 124}`}
              stroke="#7C828E"
              strokeWidth={7}
            />
            {Array.from({ length: 48 }, (_, i) => (
              <path
                key={i}
                d={`M 150 ${i * 64} H 270`}
                stroke="#59606C"
                strokeWidth={6}
              />
            ))}
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i}>
                <circle cx={210} cy={90 + i * 256} r={90} fill="url(#slamp)" />
                <circle cx={210} cy={90 + i * 256} r={9} fill="#FFEFC4" />
              </g>
            ))}
            {/* unlit reef then lit reef */}
            <path d={BAND} fill="#5A4C34" />
            <g clipPath="url(#sl)">
              <path
                d={BAND}
                fill="url(#sg)"
                style={{
                  filter: `drop-shadow(0 0 ${20 + 26 * flash}px rgba(255,190,50,0.95))`,
                }}
              />
              {Array.from({ length: 80 }, (_, i) => {
                const x = random(`gx${i}`) * 1080;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={reef(x) + (random(`gy${i}`) - 0.5) * 24}
                    r={1.5 + 3 * random(`gr${i}`)}
                    fill={i % 2 ? "#FFFBE0" : "#B8780F"}
                  />
                );
              })}
            </g>
            {lit > 0 && lit < 1 && (
              <circle cx={gx} cy={reef(gx)} r={130} fill="url(#slamp)" />
            )}
            {/* stope: a low tunnel along the reef, with a miner for size */}
            <path
              d={`M 150 ${REEF - 124} H 470 Q 520 ${REEF - 118} 526 ${REEF - 40} L 514 ${REEF + 60} L 530 ${REEF + 236} H 150 Z`}
              fill="#0B0C10"
              stroke="#454A55"
              strokeWidth={5}
            />
            <circle
              cx={430}
              cy={REEF - 20}
              r={210}
              fill="url(#slamp)"
              opacity={0.75}
              clipPath="url(#stp)"
            />
            <clipPath id="stp">
              <path
                d={`M 150 ${REEF - 124} H 470 Q 520 ${REEF - 118} 526 ${REEF - 40} L 514 ${REEF + 60} L 530 ${REEF + 236} H 150 Z`}
              />
            </clipPath>
            <g transform={`translate(350 ${REEF + 232})`}>
              <path
                d="M -26 0 L -20 -110 L 20 -110 L 30 0 L 8 0 L 0 -76 L -8 0 Z"
                fill="#2F4A6B"
              />
              <path
                d="M -28 -104 L -26 -196 Q 0 -216 26 -196 L 28 -104 Z"
                fill="#E8762B"
              />
              <path d="M -27 -150 H 27" stroke="#F4F0C8" strokeWidth={9} />
              <path
                d={`M 14 -186 L 72 -${196 + 5 * Math.sin(f / 4)} L 112 -${214 + 5 * Math.sin(f / 4)}`}
                stroke="#E8762B"
                strokeWidth={17}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={0} cy={-226} r={23} fill="#7A4A2C" />
              <path
                d="M -30 -232 Q -26 -266 2 -266 Q 30 -264 30 -232 H 40 V -226 H -30 Z"
                fill="#F4F0E4"
              />
              <circle cx={31} cy={-246} r={8} fill="#FFFBE0" />
            </g>
            {[620, 800, 960].map((x, i) => (
              <path
                key={x}
                transform={`translate(${x} ${reef(x)}) scale(${lit > 0.9 ? Math.max(0, Math.sin((f - tGold) / 5 + i * 2)) ** 2 : 0})`}
                d="M0 -52 L6 -6 L52 0 L6 6 L0 52 L-6 6 L-52 0 L-6 -6Z"
                fill="#FFFDF0"
              />
            ))}
          </svg>
        </div>
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 600px 900px, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6))",
          }}
        />
        {speed > 0.05 && (
          <Svg opacity={speed}>
            {Array.from({ length: 30 }, (_, i) => {
              const x = random(`vx${i}`) * 1080;
              const yy = 1920 - ((random(`vy${i}`) * 2400 + f * 170) % 2400);
              return (
                <path
                  key={i}
                  d={`M ${x} ${yy} v ${160 + 240 * speed}`}
                  stroke="#C9D3E6"
                  strokeWidth={2 + 2 * random(`vw${i}`)}
                  opacity={0.3}
                />
              );
            })}
          </Svg>
        )}
      </AbsoluteFill>
      {f >= tSeam && (
        <>
          <div
            style={{
              position: "absolute",
              left: 515,
              top: 540,
              width: 500,
              height: 150,
              borderRadius: 22,
              background: "rgba(12,12,16,0.88)",
              border: `3px solid ${GOLD}`,
              opacity: ramp(f, tSeam, tSeam + 8),
            }}
          />
          <Tag
            text="GOLD REEF"
            top={560}
            center={765}
            at={tSeam + 6}
            size={52}
            color={GOLD}
          />
          <Tag
            text="WHAT THEY CAME FOR"
            top={632}
            center={765}
            at={tSeam + 14}
            size={28}
            color="#FFF4DE"
          />
          <Svg>
            <path
              d={`M 765 692 V ${mix(692, 850, ramp(f, tSeam + 6, tSeam + 16))}`}
              stroke={GOLD}
              strokeWidth={4}
            />
          </Svg>
        </>
      )}
    </ThemeContext.Provider>
  );
};
