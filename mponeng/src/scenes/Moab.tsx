import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, ramp, springAt } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { SURF, Section } from "./Age";
import { BLUE, Fracture, GOLD, Rock } from "./Water";

const K = 215; // px per km
const Shaft: React.FC<{ x: number; km: number; t: number; dim?: number }> = ({
  x,
  km,
  t,
  dim = 0,
}) => (
  <g opacity={1 - 0.45 * dim}>
    <rect
      x={x - 17}
      y={SURF - 8}
      width={34}
      height={km * K * t}
      fill="#0E0703"
      stroke="#FFD9A0"
      strokeWidth={4}
    />
    {Array.from({ length: 16 }, (_, i) =>
      (i + 1) * 58 < km * K * t ? (
        <path
          key={i}
          d={`M ${x - 15} ${SURF + (i + 1) * 58} h 30`}
          stroke="#8A6A4A"
          strokeWidth={4}
        />
      ) : null,
    )}
    <g
      transform={`translate(${x} ${SURF - 10}) scale(${Math.min(1, t * 4)})`}
      fill="none"
      stroke="#1D1209"
      strokeWidth={8}
      strokeLinejoin="round"
    >
      <path d="M -50 0 L -20 -128 H 20 L 50 0 M -38 -48 L 28 -90 M 38 -48 L -28 -90" />
      <circle cx={0} cy={-144} r={20} fill="#C9402A" />
    </g>
  </g>
);

const X0 = 95,
  X1 = 985;
const bya = (b: number) => X1 - ((X1 - X0) * b) / 1.2;

export const Moab: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tGold = cue("moab", "gold field");
  const tAn = cue("moab", "another");
  const tHit = cue("moab", "hit");
  const tOne = cue("moab", "one");
  const tOld = cue("moab", "older");
  const tAny = cue("moab", "any");
  const tEver = cue("moab", "ever");
  const theme = makeTheme({ bg: "#2A1509", accent: BLUE, ink: "#FFF4DE" });
  const xM = 270,
    xK = 760;
  const yM = SURF + 2.8 * K,
    yK = SURF + 2.9 * K;
  const reef = ramp(f, 2, tGold + 8);
  const dig = ramp(f, tGold + 4, tHit);
  const pock = springAt(f, tHit + 2, 14, 110);
  const tl = ramp(f, tOld - 1, tOld + 7);
  const bar = (at: number, len = 18) => ramp(f, at, at + len);
  const wBar = bar(tOld + 3, 16),
    aBar = bar(tAny - 2, 14),
    pBar = springAt(f, tEver - 4, 13, 150);
  const panelC = "rgba(30,15,7,0.88)";
  const ROW = [440, 800, 1150];
  return (
    <ThemeContext.Provider value={theme}>
      {tl < 1 && (
        <AbsoluteFill>
          <Section>
            <Svg>
              <path
                d={`M -20 ${SURF + 560} Q 500 ${SURF + 640} 1100 ${SURF + 820}`}
                fill="none"
                stroke={GOLD}
                strokeWidth={13}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - reef}
                style={{ filter: "drop-shadow(0 0 12px rgba(255,190,50,0.8))" }}
              />
              <Shaft x={xM} km={3.9} t={1} dim={ramp(f, tAn - 6, tAn + 6)} />
              <g opacity={1 - 0.45 * ramp(f, tAn - 6, tAn + 6)}>
                <g
                  transform={`translate(${xM + 92} ${yM}) scale(0.26) rotate(74)`}
                >
                  <Fracture id="mf" f={f} />
                </g>
              </g>
              <Shaft x={xK} km={3.1} t={dig} />
              {pock > 0 && (
                <g
                  transform={`translate(${xK - 120} ${yK}) scale(${0.46 * pock}) rotate(74)`}
                >
                  <Fracture id="kf" f={f} />
                </g>
              )}
              <circle
                cx={xK - 120}
                cy={yK}
                r={60 + 170 * (1 - hit(f, tHit + 4, 12))}
                fill="none"
                stroke="#DDF8FF"
                strokeWidth={5}
                opacity={hit(f, tHit + 4, 12)}
              />
            </Svg>
          </Section>
          {[
            [xM, 230, "MPONENG", 0],
            [xK, 430, "MOAB KHOTSONG", tAn - 8],
          ].map(
            ([x, w, t, at]) =>
              f >= Number(at) && (
                <React.Fragment key={t}>
                  <div
                    style={{
                      position: "absolute",
                      left: Number(x) - Number(w) / 2 - 14,
                      top: 256,
                      width: Number(w) + 28,
                      height: 72,
                      borderRadius: 16,
                      background: "#1D1209",
                    }}
                  />
                  <Tag
                    text={String(t)}
                    top={271}
                    center={Number(x)}
                    at={Number(at)}
                    size={34}
                    color="#FFF4DE"
                  />
                </React.Fragment>
              ),
          )}
          {f >= tGold - 14 && f < tHit + 20 && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 350,
                  top: 820,
                  width: 340,
                  height: 74,
                  borderRadius: 16,
                  background: panelC,
                }}
              />
              <Tag
                text="SAME GOLD FIELD"
                top={839}
                center={520}
                at={tGold - 14}
                size={28}
                color={GOLD}
              />
              <Svg>
                <path
                  d={`M 520 894 V ${SURF + 632}`}
                  stroke={GOLD}
                  strokeWidth={4}
                  opacity={0.9}
                />
              </Svg>
            </>
          )}
          {f >= tOne - 14 && f < tOld && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 130,
                  top: 1376,
                  width: 820,
                  height: 128,
                  borderRadius: 22,
                  background: "rgba(8,46,76,0.95)",
                  border: `3px solid ${BLUE}`,
                  opacity: ramp(f, tOne - 14, tOne - 7),
                }}
              />
              <Tag
                text="1.2 BILLION YEARS"
                top={1404}
                center={540}
                at={tOne - 8}
                size={56}
                color="#FFFFFF"
              />
            </>
          )}
        </AbsoluteFill>
      )}

      {tl > 0 && (
        <AbsoluteFill style={{ opacity: tl }}>
          <Rock seed={21} />
          <AbsoluteFill style={{ background: "rgba(24,10,3,0.72)" }} />
          <Svg>
            <defs>
              <linearGradient id="mw">
                <stop offset="0" stopColor="#0B64B8" />
                <stop offset="1" stopColor={BLUE} />
              </linearGradient>
              <linearGradient id="ma">
                <stop offset="0" stopColor="#D9622B" />
                <stop offset="1" stopColor="#FFB25C" />
              </linearGradient>
            </defs>
            {[1.2, 0.9, 0.6, 0.3, 0].map((b) => (
              <path
                key={b}
                d={`M ${bya(b)} 400 V 1400`}
                stroke="#FFF4DE"
                strokeWidth={3}
                opacity={0.22}
              />
            ))}
            <rect
              x={X0}
              y={ROW[0] + 80}
              width={(X1 - X0) * wBar}
              height={110}
              rx={16}
              fill="url(#mw)"
            />
            {wBar > 0.2 &&
              [0, 1, 2].map((i) => (
                <path
                  key={i}
                  d={`M ${X0 + 14} ${ROW[0] + 108 + i * 28} q 40 ${10 * Math.sin(f / 7 + i)} 80 0 t 80 0 ${"t 80 0 ".repeat(Math.max(0, Math.floor(((X1 - X0) * wBar - 190) / 80)))}`}
                  stroke="#E6FBFF"
                  strokeWidth={4}
                  opacity={0.45}
                  fill="none"
                />
              ))}
            <rect
              x={bya(0.6)}
              y={ROW[1] + 80}
              width={(X1 - bya(0.6)) * aBar}
              height={110}
              rx={16}
              fill="url(#ma)"
            />
            {/* jellyfish and trilobite, two early animals */}
            {aBar > 0.5 && (
              <g
                transform={`translate(${bya(0.6) - 110} ${ROW[1] + 128 + 8 * Math.sin(f / 8)}) scale(${springAt(f, tAny + 6, 12, 150)})`}
                fill="none"
                stroke="#FFC98C"
                strokeWidth={7}
                strokeLinecap="round"
              >
                <path
                  d="M -56 0 Q -56 -62 0 -62 Q 56 -62 56 0 Q 28 -14 0 0 Q -28 -14 -56 0 Z"
                  fill="#D9622B"
                />
                {[-36, -12, 12, 36].map((x, i) => (
                  <path
                    key={x}
                    d={`M ${x} 4 q ${12 * Math.sin(f / 6 + i)} 30 0 62`}
                  />
                ))}
              </g>
            )}
            <path
              d={`M ${X1 - 3} ${ROW[2] + 190} v ${-140 * pBar}`}
              stroke="#FFFFFF"
              strokeWidth={6}
            />
            {pBar > 0 && (
              <g
                transform={`translate(${X1 - 90} ${ROW[2] + 190}) scale(${pBar})`}
                fill="#FFFFFF"
              >
                <circle cx={0} cy={-126} r={19} />
                <path d="M -26 -98 H 26 L 22 -44 H 14 L 12 0 H 2 L 0 -40 L -2 0 H -12 L -14 -44 H -22 Z" />
              </g>
            )}
          </Svg>
          <Tag
            text="THIS WATER"
            top={ROW[0] + 16}
            left={X0}
            at={tOld - 2}
            size={42}
            color="#8FE3FF"
          />
          <Tag
            text="FIRST ANIMALS"
            top={ROW[1] + 16}
            left={bya(0.6)}
            at={tAny + 2}
            size={42}
            color="#FFC98C"
          />
          <Tag
            text="PEOPLE"
            top={ROW[2] + 110}
            right={1080 - X1 + 150}
            at={tEver}
            size={42}
            color="#FFFFFF"
          />
          <Tag
            text="1.2 BN YEARS AGO"
            top={1412}
            left={X0}
            at={tOld}
            size={30}
            color="#FFF4DE"
          />
          <Tag
            text="0.6 BN"
            top={1412}
            center={bya(0.6)}
            at={tAny}
            size={30}
            color="#FFF4DE"
          />
          <Tag
            text="TODAY"
            top={1412}
            right={1080 - X1}
            at={tOld}
            size={30}
            color="#FFF4DE"
          />
        </AbsoluteFill>
      )}
    </ThemeContext.Provider>
  );
};
