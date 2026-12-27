import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { ramp, springAt } from "../../templates/remotion/math";
import { makeTheme, ThemeContext, useTheme } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";
import track from "./engineTrack.json";

// Typical air temperatures at take-off, rounded.
const PARTS: { key: keyof typeof track; name: string; temp: number; color: string; at: number }[] = [
  { key: "fan", name: "FAN", temp: 50, color: "#0F6FC4", at: 250 },
  { key: "compressor", name: "COMPRESSOR", temp: 600, color: "#6A55B8", at: 268 },
  { key: "combustor", name: "COMBUSTOR", temp: 1700, color: "#D23A0A", at: 286 },
  { key: "turbine", name: "TURBINE", temp: 1000, color: "#C2401C", at: 304 },
  { key: "exhaust", name: "EXHAUST", temp: 550, color: "#A8512A", at: 322 },
];
const BOX = { x: 70, y: 1790, w: 940, h: 176 };
const XS = [0.06, 0.32, 0.56, 0.76, 0.95];
const pts = PARTS.map((p, i) => [BOX.x + XS[i] * BOX.w, BOX.y - (p.temp / 1700) * BOX.h]);
const all = [[BOX.x, BOX.y - 6], ...pts, [BOX.x + BOX.w, BOX.y - 58]];
// the curve as points, so a dot can ride along it
const curve = all.slice(1).flatMap(([x, y], i) => {
  const [x0, y0] = all[i];
  const m = (x0 + x) / 2;
  return new Array(30).fill(0).map((_, k) => {
    const [t, u] = [k / 29, 1 - k / 29];
    return [u ** 3 * x0 + 3 * u * u * t * m + 3 * u * t * t * m + t ** 3 * x, u ** 3 * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y + t ** 3 * y];
  });
});
const DRAW = [350, 425];
const RIDES = [440, 520]; // a parcel of air makes the trip twice
const RIDE = 78;

const Overlay: React.FC = () => {
  const c = useTheme();
  const frame = useCurrentFrame();
  const reach = BOX.x + BOX.w * ramp(frame, DRAW[0], DRAW[1], Easing.inOut(Easing.quad));
  const start = RIDES.filter((f) => f <= frame).pop();
  const ride = start === undefined ? -1 : (frame - start) / RIDE;
  const rideX = ride >= 0 && ride < 1 ? BOX.x + BOX.w * ride : -999;
  const dot = curve.reduce((a, b) => (Math.abs(b[0] - rideX) < Math.abs(a[0] - rideX) ? b : a));
  const d = curve.filter(([x]) => x <= reach).map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L ");
  const axis = ramp(frame, DRAW[0] - 24, DRAW[0] + 4);
  let last = 0;
  return (
    <>
      <Line text="Squeeze. Burn." top={70} size={140} at={[14, 28]} left={66} />
      <Line text="Push." top={204} size={140} at={42} left={66} color="#D23A0A" />
      <Tag text={"TURBOFAN\nCUTAWAY"} top={104} right={70} size={30} at={128} color={c.ink} />
      <Svg>
        <defs><linearGradient id="heat" gradientUnits="userSpaceOnUse" x1={BOX.x} x2={BOX.x + BOX.w} y1="0" y2="0">{PARTS.map((p, i) => <stop key={p.key} offset={XS[i]} stopColor={p.color} />)}</linearGradient></defs>
        {d && frame > DRAW[0] ? <><path d={`M ${d} L ${reach} ${BOX.y} L ${BOX.x} ${BOX.y} Z`} fill="url(#heat)" opacity={0.2} /><path d={`M ${d}`} fill="none" stroke="url(#heat)" strokeWidth={7} strokeLinecap="round" /></> : null}
        <rect x={BOX.x} y={BOX.y} width={BOX.w * axis} height={3} fill={c.ink} />
        {new Array(48).fill(0).map((_, i) => (i / 47 <= axis && axis > 0 ? <rect key={i} x={BOX.x + i * 20 - 1} y={BOX.y + 3} width={2} height={i % 4 ? 7 : 14} fill={c.ink} opacity={0.6} /> : null))}
        {pts.map(([x, y], i) => {
          const g = x > reach ? 0 : springAt(frame, DRAW[0] + ((x - BOX.x) / BOX.w) * 60 + 8, 12, 170);
          return <g key={i} opacity={Math.min(1, g)}><line x1={x} y1={y} x2={x} y2={BOX.y} stroke={PARTS[i].color} strokeWidth={2} strokeDasharray="4 6" /><circle cx={x} cy={y} r={11 * g} fill="#FFFFFF" stroke={PARTS[i].color} strokeWidth={5} /></g>;
        })}
        {rideX > 0 ? <><circle cx={dot[0]} cy={dot[1]} r={26} fill="url(#heat)" opacity={0.3} /><circle cx={dot[0]} cy={dot[1]} r={14} fill="url(#heat)" stroke="#FFFFFF" strokeWidth={4} /></> : null}
      </Svg>
      {PARTS.map((p, i) => {
        const [x, y] = track[p.key][Math.min(599, frame)];
        const ly = Math.max(y, last + 148);
        last = ly;
        if (frame < p.at) return null;
        const go = ramp(frame, p.at, p.at + 16, Easing.out(Easing.cubic));
        const ping = springAt(frame, p.at, 11, 180);
        const lit = Math.max(0, 1 - Math.abs(rideX - pts[i][0]) / 70); // the riding dot lights each part up
        const temp = Math.round((p.temp * ramp(frame, p.at + 4, p.at + 34, Easing.out(Easing.cubic))) / 10) * 10;
        const path = `M ${x - 12} ${y} L 262 ${ly + 34} H 66`;
        const len = Math.hypot(x - 274, ly + 34 - y) + 196;
        const dash = { strokeDasharray: len + 2, strokeDashoffset: (len + 2) * (1 - go) };
        return (
          <React.Fragment key={p.key}>
            <Svg>
              <path d={path} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.75} {...dash} />
              <path d={path} fill="none" stroke={c.ink} strokeWidth={3} {...dash} />
              <circle cx={x} cy={y} r={13 + 26 * lit} fill={p.color} opacity={0.3 * lit} />
              <circle cx={x} cy={y} r={(13 + 4 * lit) * ping} fill="#FFFFFF" stroke={p.color} strokeWidth={6} />
            </Svg>
            <Tag text={p.name} top={ly - 74} left={66} size={20} at={p.at + 6} color={c.ink} />
            <div style={{ position: "absolute", left: 64, top: ly - 44, fontFamily: serif, fontSize: 72, lineHeight: 1, letterSpacing: "-0.02em", color: p.color, whiteSpace: "nowrap", opacity: ramp(frame, p.at + 4, p.at + 12), scale: String(1 + 0.08 * lit), transformOrigin: "0% 80%" }}>{temp.toLocaleString("en-US")}°</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 70, top: BOX.y + 26, width: 940, display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.12em", color: c.ink, opacity: ramp(frame, DRAW[0] - 10, DRAW[0] + 8) }}>
        <span>INTAKE</span><span>TYPICAL AIR TEMPERATURE, °C</span><span>OUT</span>
      </div>
    </>
  );
};

export const EngineFilm: React.FC = () => (
  <ThemeContext.Provider value={makeTheme({ bg: "#B9DAEC", accent: "#D23A0A", ink: "#10202E" })}>
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("films/04-plate.mp4")} muted />
      <Audio src={staticFile("films/04.wav")} />
      <Overlay />
      <Grain />
    </AbsoluteFill>
  </ThemeContext.Provider>
);
