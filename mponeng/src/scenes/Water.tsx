import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Reticle, Svg } from "../../../templates/remotion/Hud";
import {
  hit,
  mix,
  ramp,
  springAt,
} from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { BLUE, Fracture, GOLD, OCHRE, QUARTZ, Rock } from "../../../templates/remotion/Strata";
import { cue } from "../cues";

export { BLUE, GOLD, OCHRE, QUARTZ, Rock, Fracture };

const panel: React.CSSProperties = {
  position: "absolute",
  background: "rgba(30,15,7,0.86)",
  border: "2px solid rgba(255,214,150,0.45)",
  borderRadius: 22,
  boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
};

const CX = 660;
const CY = 960;
const VOID = 330; // right edge of the tunnel

export const Water: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tNot = cue("water", "isn't");
  const tStr = cue("water", "strangest");
  const tKm = cue("water", "kilometers");
  const tRock = cue("water", "rock nearly");
  const tBil = cue("water", "billion");
  const tSci = cue("water", "scientists");
  const tCrack = cue("water", "crack");
  const tWat = cue("water", "water came");
  const theme = makeTheme({ bg: "#2A1509", accent: GOLD, ink: "#FFF4DE" });

  const away = ramp(f, tNot, tNot + 26, (t) => t * t * t);
  const glint = springAt(f, tStr - 4, 15, 70);
  const zoom =
    mix(1.12, 1, ramp(f, 0, 90)) + 0.16 * ramp(f, tSci - 6, tSci + 16);
  // depth ruler
  const rul = ramp(f, tKm - 26, tKm - 14) * (1 - ramp(f, tSci, tSci + 8));
  const drop = ramp(f, tKm - 20, tKm + 2);
  const Y0 = 300,
    Y1 = 1460;
  const yd = (km: number) => Y0 + ((Y1 - Y0) * km) / 4;
  const age = springAt(f, tRock - 8, 17, 130) * (1 - ramp(f, tSci, tSci + 8));
  const run = ramp(f, tRock, tBil + 8);
  const AX = 360,
    AW = 590;
  // drill
  const drillIn = ramp(f, tSci - 4, tSci + 10);
  const bore = ramp(f, tSci + 8, tCrack + 6, (t) => t);
  const tip = mix(VOID - 40, CX - 46, bore);
  const spin = f * 34;
  const jet = ramp(f, tWat - 6, tWat + 6);
  const shake =
    (f > tSci + 8 && f < tCrack + 6 ? 1 : 0) * 3 + 7 * hit(f, tWat - 2, 8);
  const chips = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        a: random(`ca${i}`),
        s: random(`cs${i}`),
        t: random(`ct${i}`),
      })),
    [],
  );

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill
        style={{
          backgroundColor: "#4A2A17",
          scale: `${zoom}`,
          transformOrigin: `${CX}px ${CY}px`,
          translate: `${shake * Math.sin(f * 2.3)}px ${shake * Math.cos(f * 3.1)}px`,
        }}
      >
        <Rock />
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${CX}px ${CY}px, rgba(255,200,120,0.12), rgba(20,8,2,0.62) 75%)`,
          }}
        />
        <Svg>
          <defs>
            <linearGradient id="wgold" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8A5A10" />
              <stop offset="0.35" stopColor="#FFE58A" />
              <stop offset="0.6" stopColor={GOLD} />
              <stop offset="1" stopColor="#7A4A08" />
            </linearGradient>
            <linearGradient id="wrod" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#59626C" />
              <stop offset="0.35" stopColor="#EEF3F7" />
              <stop offset="1" stopColor="#3B434C" />
            </linearGradient>
            <linearGradient id="wvoid" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#120904" />
              <stop offset="1" stopColor="#2A1810" />
            </linearGradient>
          </defs>
          {/* gold reef: bright, then dims and lifts away */}
          {away < 1 && (
            <g
              transform={`translate(${-420 * away} ${-1050 * away})`}
              opacity={1 - 0.6 * ramp(f, tNot - 4, tNot + 8)}
            >
              <path
                d="M -60 820 L 160 790 L 330 812 L 560 770 L 800 792 L 1140 742 L 1140 772 L 800 824 L 560 800 L 330 844 L 160 820 L -60 852 Z"
                fill="url(#wgold)"
                style={{ filter: "drop-shadow(0 0 26px rgba(255,190,50,0.9))" }}
              />
              {[120, 360, 610, 900].map((x, i) => (
                <path
                  key={x}
                  transform={`translate(${x} ${806 - i * 9}) scale(${Math.max(0, Math.sin(f / 5 + i * 1.7)) ** 2})`}
                  d="M0 -46 L6 -6 L46 0 L6 6 L0 46 L-6 6 L-46 0 L-6 -6Z"
                  fill="#FFF8DC"
                />
              ))}
            </g>
          )}
          <g
            transform={`translate(${CX} ${CY}) scale(${0.12 + 0.88 * ramp(f, tStr, tKm + 6)})`}
          >
            <Fracture id="wf" f={f} lit={glint} />
          </g>
          {/* tunnel, drill rod and jet */}
          {drillIn > 0 && (
            <g>
              <g transform={`translate(${-420 * (1 - drillIn)} 0)`}>
                <path
                  d={`M -200 640 L 250 640 Q ${VOID} 660 ${VOID - 14} 760 L ${VOID} 900 L ${VOID - 10} 1080 L ${VOID + 6} 1240 L -200 1240 Z`}
                  fill="url(#wvoid)"
                  stroke="#160A04"
                  strokeWidth={10}
                />
                <rect
                  x={-200}
                  y={1190}
                  width={VOID + 192}
                  height={50}
                  fill="#1C100A"
                />
                {/* rig */}
                <g fill="#E0A21B" stroke="#1C1206" strokeWidth={5}>
                  <rect x={96} y={CY - 44} width={150} height={88} rx={12} />
                  <path
                    d={`M 130 ${CY + 44} L 90 1190 L 124 1190 L 166 ${CY + 44} Z M 200 ${CY + 44} L 236 1190 L 270 1190 L 226 ${CY + 44} Z`}
                    fill="#4B5159"
                  />
                </g>
                <rect
                  x={246}
                  y={CY - 26}
                  width={34}
                  height={52}
                  fill="#59626C"
                  stroke="#1C1206"
                  strokeWidth={4}
                />
                <circle cx={150} cy={CY} r={18} fill="#1C1206" />
                <circle
                  cx={150}
                  cy={CY}
                  r={9}
                  fill="#7CFF9B"
                  opacity={0.5 + 0.5 * Math.sin(f)}
                />
              </g>
              <rect
                x={VOID - 30}
                y={CY - 24}
                width={Math.max(0, tip - VOID + 30)}
                height={48}
                fill="#170B05"
              />
              <g opacity={drillIn}>
                <rect
                  x={270}
                  y={CY - 13}
                  width={Math.max(0, tip - 270)}
                  height={26}
                  fill="url(#wrod)"
                />
                {Array.from({ length: 14 }, (_, i) => {
                  const x = 270 + ((i * 42 + spin) % 588);
                  return x < tip - 20 ? (
                    <path
                      key={i}
                      d={`M ${x} ${CY - 13} l 16 26`}
                      stroke="#2A3138"
                      strokeWidth={5}
                    />
                  ) : null;
                })}
                <path
                  d={`M ${tip - 24} ${CY - 24} L ${tip + 6} ${CY - 18} L ${tip + 24} ${CY} L ${tip + 6} ${CY + 18} L ${tip - 24} ${CY + 24} Z`}
                  fill="#C9D3DB"
                  stroke="#20262C"
                  strokeWidth={4}
                />
              </g>
              {bore > 0 &&
                bore < 1 &&
                chips.map((c, i) => {
                  const k = (f * 0.09 + c.t) % 1;
                  return (
                    <rect
                      key={i}
                      x={tip - 10 - k * 130 * (0.4 + c.s)}
                      y={CY + (c.a - 0.5) * 150 * k + 90 * k * k}
                      width={5 + 8 * c.s}
                      height={5 + 6 * c.a}
                      fill={c.s > 0.5 ? "#D9A766" : "#FFCF7A"}
                      opacity={1 - k}
                    />
                  );
                })}
              {jet > 0 && (
                <g>
                  <rect
                    x={mix(CX - 60, VOID - 10, jet)}
                    y={CY - 22}
                    width={mix(0, CX - 50 - VOID, jet)}
                    height={44}
                    fill={BLUE}
                  />
                  <rect
                    x={mix(CX - 60, VOID - 10, jet)}
                    y={CY - 14}
                    width={mix(0, CX - 50 - VOID, jet)}
                    height={9}
                    fill="#DDF8FF"
                    opacity={0.8}
                  />
                  {Array.from({ length: 150 }, (_, i) => {
                    const p = (f * 0.055 + random(`ja${i}`)) % 1;
                    if (f - tWat < p * 18 - 4) return null;
                    const v = 0.55 + 0.7 * random(`jb${i}`);
                    const spread = (random(`jc${i}`) - 0.5) * 210;
                    const x = VOID - p * 420 * v;
                    const y = Math.min(1186, CY + spread * p + 330 * p * p);
                    return (
                      <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={3 + 10 * random(`jd${i}`) * (1 - p * 0.4)}
                        fill={i % 3 ? BLUE : "#DDF8FF"}
                        opacity={jet * (1 - p * 0.45)}
                      />
                    );
                  })}
                  <ellipse
                    cx={90}
                    cy={1192}
                    rx={250 * ramp(f, tWat + 6, tWat + 30)}
                    ry={16}
                    fill={BLUE}
                    opacity={0.85}
                  />
                </g>
              )}
            </g>
          )}
        </Svg>
      </AbsoluteFill>

      {f > tStr + 4 && f < tKm - 12 && (
        <Reticle x={CX} y={CY} r={130 - 40 * glint} events={[tStr + 6]} />
      )}

      {/* depth ruler */}
      {rul > 0 && (
        <AbsoluteFill style={{ opacity: rul }}>
          <div
            style={{ ...panel, left: 65, top: 236, width: 214, height: 1290 }}
          />
          <Svg>
            {Array.from({ length: 21 }, (_, i) => (
              <rect
                key={i}
                x={95}
                y={yd(i / 5) - 2}
                width={i % 5 ? 20 : 40}
                height={4}
                fill="#FFF4DE"
                opacity={i % 5 ? 0.6 : 1}
              />
            ))}
            <rect
              x={89}
              y={Y0}
              width={6}
              height={yd(2.8 * drop) - Y0}
              fill={BLUE}
            />
            <path
              d={`M ${100} ${yd(2.8 * drop)} H ${mix(100, CX - 90, drop)}`}
              stroke={BLUE}
              strokeWidth={5}
              strokeDasharray="16 10"
            />
            <circle
              cx={92}
              cy={yd(2.8 * drop)}
              r={16}
              fill={BLUE}
              stroke="#FFFFFF"
              strokeWidth={4}
            />
          </Svg>
          {[0, 1, 2, 3, 4].map((k) => (
            <Tag
              key={k}
              text={`${k} km`}
              top={yd(k) - 19}
              left={150}
              at={0}
              size={30}
              color="#F2DDBB"
            />
          ))}
          {f >= tKm - 6 && (
            <div
              style={{
                ...panel,
                background: "#0B3F66",
                border: `3px solid ${BLUE}`,
                left: 296,
                top: yd(2.8) - 144,
                width: 262,
                height: 92,
              }}
            />
          )}
          <Tag
            text="2.8 km"
            top={yd(2.8) - 130}
            left={326}
            at={tKm - 4}
            size={50}
            color="#FFFFFF"
          />
        </AbsoluteFill>
      )}

      {/* age ruler */}
      {age > 0 && (
        <AbsoluteFill
          style={{
            opacity: Math.min(1, age),
            translate: `0px ${(1 - age) * -80}px`,
          }}
        >
          <div
            style={{ ...panel, left: 306, top: 236, width: 709, height: 330 }}
          />
          <Tag
            text="AGE OF THIS ROCK"
            top={264}
            left={346}
            at={tRock - 4}
            size={32}
            color="#F2DDBB"
          />
          <Svg>
            <defs>
              <linearGradient id="wage" x1="1" x2="0">
                <stop offset="0" stopColor="#F3D9A5" />
                <stop offset="0.5" stopColor="#C07A35" />
                <stop offset="1" stopColor="#7A3414" />
              </linearGradient>
            </defs>
            <rect x={AX} y={424} width={AW} height={38} rx={8} fill="#5C3A22" />
            <rect
              x={AX + AW - AW * (2.9 / 3) * run}
              y={424}
              width={AW * (2.9 / 3) * run}
              height={38}
              rx={8}
              fill="url(#wage)"
            />
            {[0, 1, 2, 3].map((k) => (
              <rect
                key={k}
                x={AX + AW - (AW * k) / 3 - 2}
                y={416}
                width={4}
                height={54}
                fill="#FFF4DE"
              />
            ))}
            <path
              d={`M ${AX + AW - AW * (2.9 / 3) * run} 418 l -15 -24 h 30 Z`}
              fill={GOLD}
            />
          </Svg>
          <Tag
            text="2.9 BILLION YEARS"
            top={318}
            left={346}
            at={tBil - 4}
            size={48}
            color={GOLD}
          />
          <Tag
            text="TODAY"
            top={486}
            right={1080 - 975}
            at={tRock}
            size={28}
            color="#F2DDBB"
          />
          <Tag
            text="3 BN"
            top={486}
            left={346}
            at={tRock}
            size={28}
            color="#F2DDBB"
          />
        </AbsoluteFill>
      )}

      {f >= tSci + 8 && f < tWat - 8 && (
        <>
          <div
            style={{ ...panel, left: 420, top: 330, width: 480, height: 90 }}
          />
          <Tag
            text="SEALED FRACTURE"
            top={352}
            center={660}
            at={tSci + 8}
            size={36}
            color="#A6EBFF"
          />
          <Svg>
            <path
              d={`M 660 422 V ${mix(422, 590, ramp(f, tSci + 10, tSci + 20))}`}
              stroke="#A6EBFF"
              strokeWidth={4}
            />
          </Svg>
        </>
      )}
    </ThemeContext.Provider>
  );
};
