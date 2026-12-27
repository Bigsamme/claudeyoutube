import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { clamp01, ramp, springAt } from "../../templates/remotion/math";
import { makeTheme, ThemeContext } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";
import { altitude, dayLength, declination, hm } from "./sun";
import { INK, MONTHS, PAPER, sky, STARTS } from "./daylightParts";

const RED = "#E2553F";
const VIOLET = "#6A4C9C";
const [CX, CY, R0, R1] = [540, 958, 74, 366];
const [SWEEP0, SWEEP1] = [70, 350]; // the year draws round once
export const CITY_AT = [410, 428, 446, 464, 482];
const CITIES: [string, number][] = [["QUITO", -0.2], ["CAIRO", 30.0], ["LONDON", 51.5], ["TROMSØ", 69.6], ["POLE", 89.9]];
const LAT = 64.15;
const lengths = new Array(365).fill(0).map((_, d) => dayLength(LAT, d));
const [longest, shortest] = [Math.max(...lengths), Math.min(...lengths)];
const [summer, winter] = [lengths.indexOf(longest), lengths.indexOf(shortest)];
const polar = (day: number, r: number) => {
  const a = (day / 365) * 2 * Math.PI;
  return [CX + Math.sin(a) * r, CY - Math.cos(a) * r];
};
const yearAt = (frame: number) => 365 * ramp(frame, SWEEP0, SWEEP1, Easing.bezier(0.35, 0.05, 0.5, 1));
/** Frame at which the sweep reaches a day. */
const frameOf = (day: number) => {
  for (let f = SWEEP0; f <= SWEEP1; f++) if (yearAt(f) >= day) return f;
  return SWEEP1;
};
export const [SUMMER_AT, WINTER_AT] = [frameOf(summer), frameOf(winter)];

/** The disc is painted once; the sweep is a conic mask over it. */
const SunDisc: React.FC<{ lat: number; cx: number; cy: number; r0: number; r1: number; to: number; scale?: number }> = ({ lat, cx, cy, r0, r1, to, scale = 1 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const n = Math.ceil(r1 * 2 + 4);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    const img = ctx.createImageData(n, n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const [dx, dy] = [x + 0.5 - n / 2, y + 0.5 - n / 2];
        const r = Math.hypot(dx, dy);
        const edge = Math.min(1, r1 - r + 0.5, r - r0 + 0.5);
        if (edge <= 0) continue;
        const day = ((Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1) * 365;
        img.data.set([...sky(altitude(lat, declination(day), ((r - r0) / (r1 - r0)) * 24)), edge * 255], (y * n + x) * 4);
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [lat, n, r0, r1]);
  const mask = to >= 1 ? undefined : `conic-gradient(#000 ${to * 360}deg, transparent ${to * 360 + 0.4}deg)`;
  return <canvas ref={ref} width={n} height={n} style={{ position: "absolute", left: cx - n / 2, top: cy - n / 2, scale: String(scale), maskImage: mask, WebkitMaskImage: mask, opacity: to > 0 ? 1 : 0 }} />;
};

const Stat: React.FC<{ hours: number; left: number; label: string; color: string; at: number }> = ({ hours, left, label, color, at }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const [h, m] = hm(hours * ramp(frame, at, at + 34, Easing.out(Easing.cubic)));
  const show = springAt(frame, at, 16, 150);
  return (
    <div style={{ position: "absolute", left, top: 1432, color: INK, whiteSpace: "nowrap" }}>
      <div style={{ overflow: "hidden", height: 122 }}>
        <div style={{ fontFamily: serif, fontSize: 118, lineHeight: 1, letterSpacing: "-0.03em", translate: `0px ${(1 - show) * 130}px` }}>
          {h}<span style={{ fontSize: 62, color, margin: "0 22px 0 8px" }}>h</span>{m}<span style={{ fontSize: 62, color, marginLeft: 8 }}>min</span>
        </div>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.12em", marginTop: 4, opacity: ramp(frame, at + 6, at + 18) }}>{label}</div>
    </div>
  );
};

/** While the year sweeps, one readout follows the hand: date and hours of sun. */
const Live: React.FC<{ day: number }> = ({ day }) => {
  const frame = useCurrentFrame();
  const on = ramp(frame, SWEEP0 - 12, SWEEP0 + 4) * (1 - ramp(frame, 362, 374));
  if (on <= 0) return null;
  const d = Math.min(364, Math.floor(day));
  const month = STARTS.filter((s) => s <= d).length - 1;
  const [h, m] = hm(lengths[d]);
  const part = { position: "absolute", top: 1660, whiteSpace: "nowrap", color: INK } as const;
  return (
    <div style={{ opacity: on }}>
      <div style={{ ...part, left: 70, fontFamily: serif, fontSize: 108, lineHeight: 1, letterSpacing: "-0.02em" }}>{MONTHS[month][0] + MONTHS[month].slice(1).toLowerCase()} {d - STARTS[month] + 1}</div>
      <div style={{ ...part, right: 70, fontFamily: serif, fontSize: 108, lineHeight: 1, letterSpacing: "-0.02em", color: RED, fontVariantNumeric: "tabular-nums" }}>{h}:{m}</div>
      <div style={{ ...part, left: 70, top: 1782, fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.12em" }}>DATE</div>
      <div style={{ ...part, right: 70, top: 1782, fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.12em" }}>HOURS OF SUN</div>
    </div>
  );
};

export const DaylightFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const day = yearAt(frame);
  const to = day / 365;
  const drawing = frame >= SWEEP0 && frame < SWEEP1;
  const line = (sign: number) =>
    new Array(Math.floor(day) + 2).fill(0).map((_, i) => Math.min(i, day)).map((d) => polar(d, R0 + ((12 + (sign * dayLength(LAT, d)) / 2) / 24) * (R1 - R0)).map((v) => v.toFixed(1)).join(",")).join(" ");
  const sun = springAt(frame, 16, 13, 120);
  const rays = frame * 0.35;
  const settle = 1 + 0.02 * Math.sin(Math.PI * clamp01((frame - SWEEP1) / 24)); // small pulse as the year closes
  return (
    <ThemeContext.Provider value={makeTheme({ bg: PAPER, accent: RED, ink: INK })}>
      <AbsoluteFill style={{ background: PAPER }}>
        <Audio src={staticFile("films/03.wav")} />
        <Line text="A year of" top={78} size={196} at={6} left={70} />
        <Line text="daylight" top={258} size={196} at={16} left={70} color={RED} />
        <Tag text={"REYKJAVÍK\n64.1° NORTH\nSOLAR TIME"} top={122} right={70} size={32} at={30} color={INK} />
        <AbsoluteFill style={{ scale: String(settle), transformOrigin: `${CX}px ${CY}px` }}>
          <SunDisc lat={LAT} cx={CX} cy={CY} r0={R0} r1={R1} to={to} />
          <Svg>
            <circle cx={CX} cy={CY} r={R1} fill="none" stroke={INK} strokeWidth={2} opacity={0.35 * ramp(frame, 26, 46) * (1 - to)} />
            {lengths.map((l, d) => {
              const g = springAt(frame, frameOfDay[d], 14, 160);
              if (g <= 0) return null;
              const [a, b] = [polar(d + 0.5, R1 + 9), polar(d + 0.5, R1 + 9 + l * 2.5 * g)];
              return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`rgb(${sky(-6 + l * 1.6).map(Math.round).join(",")})`} strokeWidth={4.2} />;
            })}
            <g opacity={ramp(frame, 60, 90)}>
              {[6, 12, 18].map((h) => <circle key={h} cx={CX} cy={CY} r={R0 + (h / 24) * (R1 - R0)} fill="none" stroke={h === 12 || to < 1 ? INK : "#FFFFFF"} strokeWidth={1.5} strokeDasharray="2 7" opacity={0.6} />)}
            </g>
            {STARTS.filter((d) => d <= day).map((d) => { const [a, b] = [polar(d, R0), polar(d, R1)]; return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.28} />; })}
            {day > 1 ? [-1, 1].map((s) => <polyline key={s} points={line(s)} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />) : null}
            {MONTHS.map((m, i) => {
              const mid = STARTS[i] + 15;
              const [x, y] = polar(mid, R1 + 96);
              const deg = (mid / 365) * 360;
              const live = drawing && day >= STARTS[i] && day < (STARTS[i + 1] ?? 365);
              return <text key={m} transform={`translate(${x} ${y}) rotate(${deg > 90 && deg < 270 ? deg + 180 : deg})`} textAnchor="middle" dominantBaseline="central" fontFamily={sans} fontWeight={600} fontSize={25} letterSpacing="0.12em" fill={live ? RED : INK} opacity={ramp(frame, 42 + i * 2, 54 + i * 2)}>{m}</text>;
            })}
            {([[summer, SUMMER_AT], [winter, WINTER_AT]] as const).map(([d, at]) => {
              const g = ramp(frame, at, at + 14, Easing.out(Easing.cubic));
              if (g <= 0) return null;
              const [a, b] = [polar(d + 0.5, R0 - 10), polar(d + 0.5, R0 - 10 + (R1 + 80 - R0) * g)];
              return <g key={d}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAPER} strokeWidth={8} /><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={3} /></g>;
            })}
            {drawing ? (() => { const [a, b] = [polar(day, R0 - 6), polar(day, R1 + 66)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={5} strokeLinecap="round" />; })() : null}
            <circle cx={CX} cy={CY} r={R0 * Math.min(1, sun)} fill={PAPER} />
            <circle cx={CX} cy={CY} r={50 * sun} fill="#FFC64A" />
            {new Array(24).fill(0).map((_, i) => { const a = (i / 24) * Math.PI * 2 + (rays * Math.PI) / 180; const o = (i % 2 ? 62 : 68) * sun; return <line key={i} x1={CX + Math.cos(a) * 55 * sun} y1={CY + Math.sin(a) * 55 * sun} x2={CX + Math.cos(a) * o} y2={CY + Math.sin(a) * o} stroke="#F39A2E" strokeWidth={3} />; })}
            <g opacity={ramp(frame, 366, 380)}>
              {([["6 AM", 6], ["NOON", 12], ["6 PM", 18]] as const).map(([t, h]) => {
                const x = CX + R0 + (h / 24) * (R1 - R0);
                return <g key={t}><rect x={x - 33} y={CY - 16} width={66} height={32} rx={16} fill={PAPER} /><text x={x} y={CY + 1} textAnchor="middle" dominantBaseline="central" fontFamily={sans} fontWeight={600} fontSize={16} fill={INK}>{t}</text></g>;
              })}
            </g>
          </Svg>
        </AbsoluteFill>
        <Live day={day} />
        <Stat hours={longest} left={70} label="LONGEST DAY, JUNE" color={RED} at={SUMMER_AT + 4} />
        <Stat hours={shortest} left={574} label="SHORTEST DAY, DECEMBER" color={VIOLET} at={WINTER_AT + 4} />
        <Svg><line x1={70} y1={1612} x2={70 + 940 * ramp(frame, SWEEP0 - 10, SWEEP0 + 24)} y2={1612} stroke={INK} strokeWidth={2} /></Svg>
        {CITIES.map(([name, lat], i) => (
          <React.Fragment key={name}>
            <SunDisc lat={lat} cx={148 + i * 196} cy={1720} r0={14} r1={78} to={ramp(frame, CITY_AT[i], CITY_AT[i] + 40)} scale={0.8 + 0.2 * Math.min(1.1, springAt(frame, CITY_AT[i], 13, 130))} />
            <Tag text={name} top={1814} center={148 + i * 196} size={24} at={CITY_AT[i] + 10} color={INK} />
          </React.Fragment>
        ))}
        <Grain />
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
const frameOfDay = lengths.map((_, d) => frameOf(d));
