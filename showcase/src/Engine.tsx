import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { sans, serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { makeTheme, ThemeContext, useTheme } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";
import marks from "./engine.json";

// Typical air temperatures at take-off, rounded.
const PARTS: { key: keyof typeof marks; name: string; temp: number; color: string }[] = [
  { key: "fan", name: "FAN", temp: 50, color: "#0F6FC4" },
  { key: "compressor", name: "COMPRESSOR", temp: 600, color: "#6A55B8" },
  { key: "combustor", name: "COMBUSTOR", temp: 1700, color: "#D23A0A" },
  { key: "turbine", name: "TURBINE", temp: 1000, color: "#C2401C" },
  { key: "exhaust", name: "EXHAUST", temp: 550, color: "#A8512A" },
];
const BOX = { x: 70, y: 1790, w: 940, h: 176 };
const XS = [0.06, 0.32, 0.56, 0.76, 0.95];

const Overlay: React.FC = () => {
  const c = useTheme();
  const pts = PARTS.map((p, i) => [BOX.x + XS[i] * BOX.w, BOX.y - (p.temp / 1700) * BOX.h]);
  const all = [[BOX.x, BOX.y - 6], ...pts, [BOX.x + BOX.w, BOX.y - 58]];
  const curve = all.slice(1).reduce((d, [x, y], i) => { const m = (all[i][0] + x) / 2; return `${d} C ${m} ${all[i][1]} ${m} ${y} ${x} ${y}`; }, `M ${all[0][0]} ${all[0][1]}`);
  let last = 0;
  return (
    <>
      <Line text="Squeeze. Burn." top={70} size={140} at={-60} left={66} />
      <Line text="Push." top={204} size={140} at={-60} left={66} color="#D23A0A" />
      <Tag text={"TURBOFAN\nCUTAWAY"} top={104} right={70} size={30} at={-60} color={c.ink} />
      <Svg>
        <defs><linearGradient id="heat" x1="0" x2="1">{PARTS.map((p, i) => <stop key={p.key} offset={XS[i]} stopColor={p.color} />)}</linearGradient></defs>
        <path d={`${curve} L ${BOX.x + BOX.w} ${BOX.y} L ${BOX.x} ${BOX.y} Z`} fill="url(#heat)" opacity={0.20} />
        <path d={curve} fill="none" stroke="url(#heat)" strokeWidth={7} />
        <rect x={BOX.x} y={BOX.y} width={BOX.w} height={3} fill={c.ink} />
        {new Array(48).fill(0).map((_, i) => <rect key={i} x={BOX.x + i * 20 - 1} y={BOX.y + 3} width={2} height={i % 4 ? 7 : 14} fill={c.ink} opacity={0.6} />)}
        {pts.map(([x, y], i) => <g key={i}><line x1={x} y1={y} x2={x} y2={BOX.y} stroke={PARTS[i].color} strokeWidth={2} strokeDasharray="4 6" /><circle cx={x} cy={y} r={11} fill="#FFFFFF" stroke={PARTS[i].color} strokeWidth={5} /></g>)}
      </Svg>
      {PARTS.map((p) => {
        const [x, y] = marks[p.key];
        const ly = Math.max(y, last + 148);
        last = ly;
        return (
          <React.Fragment key={p.key}>
            <Svg>
              <path d={`M 66 ${ly + 34} H 262 L ${x - 12} ${y}`} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.75} />
              <path d={`M 66 ${ly + 34} H 262 L ${x - 12} ${y}`} fill="none" stroke={c.ink} strokeWidth={3} />
              <circle cx={x} cy={y} r={13} fill="#FFFFFF" stroke={p.color} strokeWidth={6} />
            </Svg>
            <Tag text={p.name} top={ly - 74} left={66} size={20} at={-60} color={c.ink} />
            <div style={{ position: "absolute", left: 64, top: ly - 44, fontFamily: serif, fontSize: 72, lineHeight: 1, letterSpacing: "-0.02em", color: p.color, whiteSpace: "nowrap" }}>{p.temp.toLocaleString("en-US")}°</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 70, top: BOX.y + 26, width: 940, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.12em", color: c.ink }}>
        <span>INTAKE</span><span>TYPICAL AIR TEMPERATURE, °C</span><span>OUT</span>
      </div>
    </>
  );
};

export const Engine: React.FC = () => (
  <ThemeContext.Provider value={makeTheme({ bg: "#B9DAEC", accent: "#D23A0A", ink: "#10202E" })}>
    <AbsoluteFill>
      <Img src={staticFile("engine.png")} />
      <Overlay />
      <Grain />
    </AbsoluteFill>
  </ThemeContext.Provider>
);
