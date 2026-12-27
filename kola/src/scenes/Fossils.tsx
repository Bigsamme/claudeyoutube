import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { ramp, springAt, TAU } from "../../../templates/remotion/math";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Warm lab light, a round microscope field with six drifting microfossil outlines (diatoms, foraminifera, radiolarian).
const CX = 540;
const CY = 700;
const RL = 410;
const INK = "#5A3A1E";

const Diatom: React.FC = () => (
  <g>
    <circle r={70} />
    <circle r={52} />
    <circle r={14} />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * TAU;
      return <line key={i} x1={Math.cos(a) * 16} y1={Math.sin(a) * 16} x2={Math.cos(a) * 52} y2={Math.sin(a) * 52} strokeWidth={2} />;
    })}
    {Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * TAU;
      return <circle key={i} cx={Math.cos(a) * 61} cy={Math.sin(a) * 61} r={3} />;
    })}
  </g>
);
const Pennate: React.FC = () => (
  <g>
    <ellipse rx={110} ry={30} />
    <line x1={-100} y1={0} x2={100} y2={0} />
    <circle r={6} />
    {Array.from({ length: 19 }, (_, i) => {
      const x = -90 + i * 10;
      const h = 26 * Math.sqrt(1 - (x / 110) ** 2);
      return <line key={i} x1={x} y1={-h} x2={x} y2={h} strokeWidth={1.8} />;
    })}
  </g>
);
const Foram: React.FC = () => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const a = i * 0.95;
      const r = 8 + i * 6.5;
      return <circle key={i} cx={Math.cos(a) * r * 0.9} cy={Math.sin(a) * r * 0.9} r={10 + i * 4.2} />;
    })}
  </g>
);
const Radiolarian: React.FC = () => (
  <g>
    <circle r={48} />
    <circle r={30} />
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      return <line key={i} x1={Math.cos(a) * 48} y1={Math.sin(a) * 48} x2={Math.cos(a) * 92} y2={Math.sin(a) * 92} />;
    })}
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU + 0.3;
      return <circle key={i} cx={Math.cos(a) * 39} cy={Math.sin(a) * 39} r={5} />;
    })}
  </g>
);
const Triangle: React.FC = () => (
  <g>
    <path d="M0 -70 Q 8 0 61 35 Q 0 18 -61 35 Q -8 0 0 -70 Z" />
    <circle r={12} />
    {[0, 1, 2].map((k) => {
      const a = -Math.PI / 2 + (k * TAU) / 3;
      return <line key={k} x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * 52} y2={Math.sin(a) * 52} />;
    })}
  </g>
);

const SPECIMENS: { C: React.FC; x: number; y: number; rot: number; s: number; dx: number; dy: number; spin: number }[] = [
  { C: Diatom, x: -150, y: -170, rot: 0, s: 1.15, dx: -0.15, dy: 0.1, spin: 0.15 },
  { C: Pennate, x: 140, y: -230, rot: 20, s: 1.0, dx: 0.15, dy: -0.05, spin: -0.1 },
  { C: Foram, x: 160, y: 40, rot: 0, s: 1.2, dx: 0.18, dy: 0.05, spin: 0.2 },
  { C: Radiolarian, x: -170, y: 140, rot: 0, s: 1.0, dx: -0.12, dy: 0.12, spin: -0.12 },
  { C: Triangle, x: 60, y: 260, rot: 10, s: 0.95, dx: -0.12, dy: 0.06, spin: 0.25 },
  { C: Diatom, x: -40, y: -10, rot: 0, s: 0.55, dx: -0.12, dy: 0.18, spin: -0.3 },
];

export const Fossils: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const t6 = cue("fossils", "six kilometres");
  const t24 = cue("fossils", "twenty-four");
  const lens = springAt(f, 0, 20, 90);
  const focus = Math.max(0, 6 * (1 - ramp(f, 6, 50)));
  const theme = makeTheme({ bg: "#E9D7B6", accent: "#9A3B12", ink: "#3A2614" });
  const lensTheme = makeTheme({ bg: "#F6EDD7", accent: "#9A3B12", ink: "#3A2614" });

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 36%, #F4E6C8, #E2CCA5 50%, #B8976B)" }} />
      <Svg>
        <defs>
          <radialGradient id="field" cx="0.45" cy="0.4">
            <stop offset="0" stopColor="#FFF9EA" />
            <stop offset="0.75" stopColor="#F3E7CC" />
            <stop offset="1" stopColor="#CDB387" />
          </radialGradient>
          <clipPath id="lens">
            <circle cx={CX} cy={CY} r={RL} />
          </clipPath>
          <filter id="blur">
            <feGaussianBlur stdDeviation={focus} />
          </filter>
        </defs>
        <g transform={`translate(${CX} ${CY}) scale(${0.6 + 0.4 * lens}) translate(${-CX} ${-CY})`} opacity={lens}>
          <circle cx={CX} cy={CY} r={RL + 46} fill="#2B2119" />
          <circle cx={CX} cy={CY} r={RL + 20} fill="#5B4632" />
          <circle cx={CX} cy={CY} r={RL} fill="url(#field)" />
          <g clipPath="url(#lens)" filter="url(#blur)">
            {SPECIMENS.map((s, i) => {
              const x = CX + s.x + s.dx * f;
              const y = CY + s.y + s.dy * f + Math.sin(f * 0.03 + i) * 6;
              const show = ramp(f, 10 + i * 8, 30 + i * 8);
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${s.rot + s.spin * f}) scale(${s.s})`} fill="none" stroke={INK} strokeWidth={3} opacity={0.85 * show}>
                  <s.C />
                </g>
              );
            })}
            {/* crosshair + scale bar */}
            <line x1={CX - RL} y1={CY} x2={CX + RL} y2={CY} stroke={INK} strokeWidth={1.5} opacity={0.25} />
            <line x1={CX} y1={CY - RL} x2={CX} y2={CY + RL} stroke={INK} strokeWidth={1.5} opacity={0.25} />
            <line x1={CX + 90} y1={CY + 330} x2={CX + 250} y2={CY + 330} stroke={INK} strokeWidth={6} />
          </g>
          <circle cx={CX} cy={CY} r={RL} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={30} style={{ filter: "blur(10px)" }} />
        </g>
      </Svg>
      <ThemeContext.Provider value={lensTheme}>
        <Tag text="100 µm" top={CY + 274} left={CX + 112} at={40} size={26} color={INK} />
      </ThemeContext.Provider>
      <Tag text="6 KM DOWN" top={170} center={540} at={t6} size={50} />
      <Tag text="MICROSCOPIC PLANKTON FOSSILS" top={1180} center={540} at={t6 + 40} size={28} color="#3A2614" />
      <Counter value="24 species" top={1580} left={150} size={150} at={t24} />
    </ThemeContext.Provider>
  );
};
