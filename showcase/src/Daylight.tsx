import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { sans, serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { makeTheme, ThemeContext } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";
import { altitude, dayLength, declination, hm } from "./sun";
import { INK, MONTHS, PAPER, sky, STARTS } from "./daylightParts";

/** Every pixel is a moment: angle = day of the year, radius = hour, colour = how high the sun stands. */
const SunDisc: React.FC<{ lat: number; cx: number; cy: number; r0: number; r1: number }> = ({ lat, cx, cy, r0, r1 }) => {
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
        const day = (((Math.atan2(dx, -dy) / (2 * Math.PI)) + 1) % 1) * 365;
        img.data.set([...sky(altitude(lat, declination(day), ((r - r0) / (r1 - r0)) * 24)), edge * 255], (y * n + x) * 4);
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [lat, n, r0, r1]);
  return <canvas ref={ref} width={n} height={n} style={{ position: "absolute", left: cx - n / 2, top: cy - n / 2 }} />;
};

const [CX, CY, R0, R1] = [540, 958, 74, 366];
const LAT = 64.15;
const polar = (day: number, r: number) => {
  const a = (day / 365) * 2 * Math.PI;
  return [CX + Math.sin(a) * r, CY - Math.cos(a) * r];
};
const CITIES: [string, number][] = [["QUITO", -0.2], ["CAIRO", 30.0], ["LONDON", 51.5], ["TROMSØ", 69.6], ["POLE", 89.9]];
const lengths = new Array(365).fill(0).map((_, d) => dayLength(LAT, d));
const [longest, shortest] = [Math.max(...lengths), Math.min(...lengths)];

const Stat: React.FC<{ hours: number; left: number; label: string; color: string }> = ({ hours, left, label, color }) => {
  const [h, m] = hm(hours);
  return (
    <div style={{ position: "absolute", left, top: 1432, color: INK, whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: serif, fontSize: 118, lineHeight: 1, letterSpacing: "-0.03em" }}>
        {h}<span style={{ fontSize: 62, color, margin: "0 22px 0 8px" }}>h</span>{m}<span style={{ fontSize: 62, color, marginLeft: 8 }}>min</span>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, letterSpacing: "0.12em", marginTop: 8 }}>{label}</div>
    </div>
  );
};

export const Daylight: React.FC = () => {
  const summer = lengths.indexOf(longest);
  const winter = lengths.indexOf(shortest);
  const line = (sign: number) => new Array(366).fill(0).map((_, d) => polar(d, R0 + ((12 + (sign * dayLength(LAT, d)) / 2) / 24) * (R1 - R0)).map((v) => v.toFixed(1)).join(",")).join(" ");
  return (
    <ThemeContext.Provider value={makeTheme({ bg: PAPER, accent: "#E2553F", ink: INK })}>
      <AbsoluteFill style={{ background: PAPER }}>
        <Line text="A year of" top={78} size={196} at={-60} left={70} />
        <Line text="daylight" top={258} size={196} at={-60} left={70} color="#E2553F" />
        <Tag text={"REYKJAVÍK\n64.1° NORTH\nSOLAR TIME"} top={122} right={70} size={32} at={-60} color={INK} />
        <SunDisc lat={LAT} cx={CX} cy={CY} r0={R0} r1={R1} />
        <Svg>
          {/* one bar per day: how long the sun is up */}
          {lengths.map((l, d) => {
            const [a, b] = [polar(d + 0.5, R1 + 9), polar(d + 0.5, R1 + 9 + l * 2.5)];
            const c = sky(-6 + l * 1.6).map(Math.round);
            return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`rgb(${c.join(",")})`} strokeWidth={4.2} />;
          })}
          {[6, 12, 18].map((h) => <circle key={h} cx={CX} cy={CY} r={R0 + (h / 24) * (R1 - R0)} fill="none" stroke={h === 12 ? INK : "#FFFFFF"} strokeWidth={1.5} strokeDasharray="2 7" opacity={0.65} />)}
          {STARTS.map((d) => { const [a, b] = [polar(d, R0), polar(d, R1)]; return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.28} />; })}
          {[-1, 1].map((s) => <polyline key={s} points={line(s)} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />)}
          {MONTHS.map((m, i) => {
            const mid = STARTS[i] + 15;
            const [x, y] = polar(mid, R1 + 96);
            const deg = (mid / 365) * 360;
            return <text key={m} transform={`translate(${x} ${y}) rotate(${deg > 90 && deg < 270 ? deg + 180 : deg})`} textAnchor="middle" dominantBaseline="central" fontFamily={sans} fontWeight={600} fontSize={25} letterSpacing="0.12em" fill={INK}>{m}</text>;
          })}
          {[summer, winter].map((d) => { const [a, b] = [polar(d + 0.5, R0 - 10), polar(d + 0.5, R1 + 70)]; return <g key={d}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAPER} strokeWidth={8} /><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={3} /></g>; })}
          <circle cx={CX} cy={CY} r={50} fill="#FFC64A" />
          {new Array(24).fill(0).map((_, i) => { const a = (i / 24) * Math.PI * 2; return <line key={i} x1={CX + Math.cos(a) * 55} y1={CY + Math.sin(a) * 55} x2={CX + Math.cos(a) * (i % 2 ? 62 : 68)} y2={CY + Math.sin(a) * (i % 2 ? 62 : 68)} stroke="#F39A2E" strokeWidth={3} />; })}
          {([["6 AM", 6], ["NOON", 12], ["6 PM", 18]] as const).map(([t, h]) => {
            const x = CX + R0 + (h / 24) * (R1 - R0);
            return <g key={t}><rect x={x - 33} y={CY - 16} width={66} height={32} rx={16} fill={PAPER} /><text x={x} y={CY + 1} textAnchor="middle" dominantBaseline="central" fontFamily={sans} fontWeight={600} fontSize={16} fill={INK}>{t}</text></g>;
          })}
          <line x1={70} y1={1612} x2={1010} y2={1612} stroke={INK} strokeWidth={2} />
        </Svg>
        <Stat hours={longest} left={70} label="LONGEST DAY, JUNE" color="#E2553F" />
        <Stat hours={shortest} left={574} label="SHORTEST DAY, DECEMBER" color="#6A4C9C" />
        {CITIES.map(([name, lat], i) => (
          <React.Fragment key={name}>
            <SunDisc lat={lat} cx={148 + i * 196} cy={1720} r0={14} r1={78} />
            <Tag text={name} top={1814} center={148 + i * 196} size={24} at={-60} color={INK} />
          </React.Fragment>
        ))}
        <Grain />
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
