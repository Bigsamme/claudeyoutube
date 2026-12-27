import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Counter, Line, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { Burj, Eiffel } from "../../../templates/remotion/Landmarks";
import { cue } from "../cues";
import { Rock } from "./Water";

const INK = "#2A2018";
const RED = "#84200F";
const PAGE = ["#EADBBB", "#EDDFC2", "#E7D7B4"];
const SOIL = ["#D8BC8A", "#CFAF7A", "#DEC595", "#C6A36C", "#D3B580"];

const S = 480; // surface y
const B = 1490; // 4 km
const K = (B - S) / 4000;
const TX = 690; // stack centre
const RX = 850; // ruler

export const Scale: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tKm = cue("scale", "kilometers");
  const tTake = cue("scale", "take");
  const tBurj = cue("scale", "burj");
  const tKh = cue("scale", "khalifa");
  const tNow = cue("scale", "now");
  const tStack = cue("scale", "stack");
  const tFive = cue("scale", "five");
  const tOr = cue("scale", "or");
  const tEi = cue("scale", "eiffel");
  const tTow = cue("scale", "towers");
  const theme = makeTheme({ bg: "#DEC898", accent: RED, ink: INK });

  const HB = 828 * K,
    HE = 330 * K;
  const close =
    ramp(f, tTake - 8, tTake + 14) * (1 - ramp(f, tNow + 1, tNow + 15));
  const z = mix(1, 3.35, close);
  const camX = mix(0, 560 - TX * 3.35, close),
    camY = mix(0, 1240 - S * 3.35, close);
  const cam = z === 1 ? "" : `translate(${camX} ${camY}) scale(${z})`;
  const rule = ramp(f, 6, tKm + 2);
  const rise = ramp(f, tTake + 6, tBurj + 2);
  const flip = ramp(f, tStack - 6, tStack + 8);
  const swap = ramp(f, tOr - 6, tOr + 8, (t) => t * t);
  const eiAt = (i: number) => tOr + 5 + i * 2.6;
  const count = Array.from({ length: 12 }, (_, i) => i).filter(
    (i) => f >= eiAt(i) + 3,
  ).length;
  const inset = springAt(f, tOr + 6, 15, 110);
  const wide = 1 - close;

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{ backgroundColor: "#EADBBB", overflow: "hidden" }}>
        <Rock palette={PAGE} contrast={0.07} band={260} seed={8} />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: camY + S * z,
            width: 1080,
            height: 1920 * z,
            overflow: "hidden",
          }}
        >
          <Rock
            palette={SOIL}
            contrast={0.34}
            band={150}
            seed={5}
            style={{ transformOrigin: `0 0`, scale: `${1 + (z - 1) * 0.3}` }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(rgba(120,70,30,0), rgba(120,70,30,0.28) 1000px)",
            }}
          />
        </div>
        <Svg>
          <g transform={cam}>
            {/* skyline of small buildings for context */}
            <g fill="#B9A47E" opacity={0.8}>
              {[
                [60, 26, 40],
                [95, 18, 62],
                [120, 34, 30],
                [540, 26, 34],
                [575, 18, 52],
                [770, 30, 28],
                [812, 20, 44],
                [960, 34, 24],
                [1000, 22, 38],
              ].map(([x, w, h]) => (
                <rect key={x} x={x} y={S - h} width={w} height={h} />
              ))}
            </g>
            <path
              d={`M -200 ${S} H 1300`}
              stroke={INK}
              strokeWidth={6 / z ** 0.6}
            />
            {/* mine shaft slot */}
            <rect
              x={TX - 42}
              y={S}
              width={84}
              height={(B - S) * rule}
              fill="#4A3323"
              opacity={wide}
            />
            <path
              d={`M ${TX - 42} ${S} V ${S + (B - S) * rule} M ${TX + 42} ${S} V ${S + (B - S) * rule}`}
              stroke={INK}
              strokeWidth={4}
              opacity={wide}
            />
            {/* headframe, gives way to the tower */}
            <g
              transform={`translate(${TX} ${S})`}
              opacity={1 - ramp(f, tTake, tTake + 8)}
              fill="none"
              stroke={INK}
              strokeWidth={6}
            >
              <path d="M -40 0 L -18 -110 H 18 L 40 0 M -32 -40 L 26 -75 M 32 -40 L -26 -75" />
              <circle cx={0} cy={-122} r={18} fill={RED} />
            </g>
            <g clipPath="url(#burjclip)">
              <defs>
                <clipPath id="burjclip">
                  <rect
                    x={0}
                    y={0}
                    width={1080}
                    height={tNow - 6 > f ? S : B}
                  />
                </clipPath>
              </defs>
              {rise > 0 && swap < 1 && (
                <g transform={`translate(${-900 * swap} 0)`}>
                  <g
                    transform={`translate(${TX} ${S + (1 - rise) * HB * 1.05}) rotate(${180 * flip})`}
                  >
                    <Burj H={HB} w={0.34} />
                  </g>
                  {[1, 2, 3, 4].map((i) => {
                    const at = tStack + 6 + i * 4;
                    const s = springAt(f, at, 17, 170);
                    return s > 0 ? (
                      <g
                        key={i}
                        transform={`translate(${TX} ${S + i * HB - (1 - s) * (i * HB + 200)}) rotate(180)`}
                      >
                        <Burj H={HB - 2} w={0.34} />
                      </g>
                    ) : null;
                  })}
                </g>
              )}
              {f >= tOr &&
                Array.from({ length: 12 }, (_, i) => {
                  const s = ramp(f, eiAt(i) - 5, eiAt(i) + 3, (t) => t * t);
                  return s > 0 ? (
                    <g
                      key={i}
                      transform={`translate(${TX} ${mix(S - 60, B - i * HE, s)})`}
                    >
                      <Eiffel
                        H={HE - 1}
                        w={0.62}
                        color={i % 2 ? "#F0B878" : "#FFD9A3"}
                      />
                    </g>
                  ) : null;
                })}
            </g>
          </g>
          {/* ruler */}
          <g opacity={wide}>
            <path
              d={`M ${RX} ${S} V ${S + (B - S) * rule}`}
              stroke={INK}
              strokeWidth={5}
            />
            {Array.from({ length: 21 }, (_, i) =>
              i / 20 <= rule + 0.001 ? (
                <path
                  key={i}
                  d={`M ${RX} ${S + ((B - S) * i) / 20} h ${i % 5 ? 16 : 32}`}
                  stroke={INK}
                  strokeWidth={i % 5 ? 3 : 5}
                />
              ) : null,
            )}
            <path
              d={`M ${TX - 80} ${B} H ${RX}`}
              stroke={RED}
              strokeWidth={6}
              opacity={ramp(f, tKm - 4, tKm + 4)}
            />
            <circle
              cx={RX}
              cy={B}
              r={12 + 60 * (1 - hit(f, tKm, 8))}
              fill="none"
              stroke={RED}
              strokeWidth={5}
              opacity={hit(f, tKm, 9)}
            />
          </g>
          {/* ghost of the part that does not fit */}
          {f > tFive - 4 && swap < 1 && (
            <path
              d={`M ${TX - 8} ${B + 6} L ${TX} ${S + 5 * HB} L ${TX + 8} ${B + 6}`}
              fill="none"
              stroke={RED}
              strokeWidth={4}
              opacity={1 - swap}
            />
          )}
          {/* 828 m dimension */}
          {close > 0.9 && f > tBurj - 6 && (
            <g stroke={RED} strokeWidth={6} fill="none">
              <path
                d={`M 800 1240 V ${mix(1240, 1240 - HB * 3.35, ramp(f, tBurj - 6, tKh))}`}
              />
              <path d="M 776 1240 H 824" />
              {f >= tKh && <path d={`M 776 ${1240 - HB * 3.35} H 824`} />}
            </g>
          )}
          {/* large Eiffel beside the stack */}
          {inset > 0 && (
            <g transform={`translate(300 1440) scale(${inset})`}>
              <ellipse
                cx={0}
                cy={4}
                rx={150}
                ry={12}
                fill="#6B4A2A"
                opacity={0.35}
              />
              <Eiffel H={500} w={0.46} />
            </g>
          )}
        </Svg>

        {close < 0.05 && f < tNow && (
          <Line
            text="4 kilometers"
            top={640}
            left={85}
            size={96}
            at={tKm - 14}
            out={tTake - 10}
          />
        )}
        {close < 0.05 && f < tNow && (
          <Tag
            text="STRAIGHT DOWN"
            top={770}
            left={90}
            at={tKm - 4}
            out={tTake - 10}
            size={38}
          />
        )}
        {f > tTake && f <= tNow && (
          <>
            <Tag text="828 m" top={840} left={842} at={tKh - 4} size={48} />
            <Tag
              text="BURJ KHALIFA, DUBAI"
              top={1330}
              center={540}
              at={tBurj - 10}
              size={44}
              color={INK}
            />
            <Tag
              text="TALLEST BUILDING ON EARTH"
              top={1400}
              center={540}
              at={tTake + 10}
              size={34}
            />
          </>
        )}
        {f >= tNow + 13 && f < tOr + 4 && (
          <>
            <Counter
              value={"×4.8"}
              top={760}
              left={85}
              size={230}
              at={tFive - 12}
              out={tOr - 8}
              color={RED}
            />
            <Tag
              text={"BURJ KHALIFAS\nTO THE BOTTOM"}
              top={1040}
              left={95}
              at={tFive - 8}
              out={tOr - 8}
              size={40}
              color={INK}
            />
          </>
        )}
        {f >= tOr && (
          <>
            <Counter
              value={`×${Math.max(1, count)}`}
              top={560}
              left={85}
              size={230}
              at={tOr + 4}
              color={RED}
            />
            <Tag
              text="EIFFEL TOWERS"
              top={840}
              left={95}
              at={tEi - 8}
              size={40}
              color={INK}
            />
            <Tag text="330 m" top={1050} left={95} at={tTow - 4} size={40} />
          </>
        )}
        {wide > 0.95 &&
          [0, 1, 2, 3, 4].map((k) =>
            k / 4 <= rule + 0.01 ? (
              <Tag
                key={k}
                text={`${k} km`}
                top={S + ((B - S) * k) / 4 + (k ? -22 : 14)}
                left={RX + 44}
                at={k ? 6 : 2}
                size={36}
                color={INK}
              />
            ) : null,
          )}
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
