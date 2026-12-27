import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans } from "../../../templates/remotion/fonts";
import { clamp01, ramp } from "../../../templates/remotion/math";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { CaptionShade, Plate } from "../Plate";

/** Shaft descent: depth counter on the left, thermometer on the right (expected 100 °C, measured 180 °C). */
export const Heat: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const depth = Math.round(12262 * ramp(f, 10, d - 20) / 10) * 10;
  const exp = cue("heat", "hundred degrees");
  const got = cue("heat", "eighty");
  const temp = f < exp ? 20 + 80 * ramp(f, exp - 40, exp) : f < got ? 100 : 100 + 80 * ramp(f, got - 6, got + 20);
  const H0 = 260, H1 = 1000; // thermometer tube top and bottom (px)
  const scale = (t: number) => H1 - ((t - 0) / 200) * (H1 - H0);
  const hot = clamp01((temp - 100) / 80);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#2A2622", accent: "#FFB15C", ink: "#FFFFFF" })}>
      <Plate name="shaft" fallback="linear-gradient(#4A4038, #1A120C)" />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.45) 100%)" }} />
      <CaptionShade strength={0.4} />
      <div style={{ position: "absolute", left: 40, top: 160, width: 440, height: 210, background: "rgba(16,8,4,0.72)", borderRadius: 24, opacity: ramp(f, 2, 10) }} />
      <div style={{ position: "absolute", left: 40, top: 395, width: 660, height: f >= cue("heat", "squeezing") ? 170 : 100, background: "rgba(16,8,4,0.72)", borderRadius: 24, opacity: ramp(f, cue("heat", "plastic") - 4, cue("heat", "plastic") + 2) }} />
      <div style={{ position: "absolute", left: 510, top: 600, width: 500, height: 84, background: "rgba(16,8,4,0.72)", borderRadius: 24, opacity: ramp(f, exp - 50, exp - 30) }} />
      <div style={{ position: "absolute", left: 660, top: 290, width: 350, height: 90, background: "rgba(16,8,4,0.72)", borderRadius: 24, opacity: ramp(f, got - 6, got) }} />
      <Tag text="DEPTH" top={180} at={6} left={70} size={42} />
      <Counter value={`${depth.toLocaleString("en-US")} m`} top={220} at={8} size={120} left={66} />
      <Tag text="ROCK TURNS SOFT" top={420} at={cue("heat", "plastic")} left={70} size={46} />
      <Tag text="HOLE SQUEEZES SHUT" top={490} at={cue("heat", "squeezing")} left={70} size={46} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: ramp(f, exp - 50, exp - 30) }}>
        <rect x={900} y={H0 - 20} width={56} height={H1 - H0 + 40} rx={28} fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={928} cy={H1 + 50} r={58} fill={`rgb(${255},${Math.round(150 - 100 * hot)},${Math.round(70 - 50 * hot)})`} stroke="#FFFFFF" strokeWidth={5} />
        <rect x={912} y={scale(temp)} width={32} height={H1 + 20 - scale(temp)} rx={16} fill={`rgb(255,${Math.round(150 - 100 * hot)},${Math.round(70 - 50 * hot)})`} />
        {[100, 180].map((t) => (
          <g key={t} opacity={t === 100 ? 1 : clamp01((f - got + 6) / 8)}>
            <line x1={860} x2={900} y1={scale(t)} y2={scale(t)} stroke="#FFFFFF" strokeWidth={5} />
            <text x={850} y={scale(t) + 14} textAnchor="end" fill={t === 180 ? "#FFD0B0" : "#FFFFFF"} fontFamily={sans} fontWeight={600} fontSize={t === 180 ? 56 : 40} style={{ textDecoration: t === 100 && f > got + 10 ? "line-through" : "none" }}>
              {t}°C{t === 100 ? " expected" : ""}
            </text>
          </g>
        ))}
      </svg>
    </ThemeContext.Provider>
  );
};
