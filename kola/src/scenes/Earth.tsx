import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans } from "../../../templates/remotion/fonts";
import { ramp } from "../../../templates/remotion/math";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import marker from "../../blender/earth_marker.json";
import { cue } from "../cues";
import { CaptionShade, Plate } from "../Plate";

/** Final scale flip over the Blender Earth cutaway: 12 km against 6,371 km, 0.2%, then the closing line. */
export const Earth: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const bar = ramp(f, cue("earth", "six thousand") - 6, cue("earth", "six thousand") + 30);
  const kola = ramp(f, cue("earth", "twelve kilometres") + 4, cue("earth", "twelve kilometres") + 20);
  const fade = ramp(f, d - 50, d - 10);
  const [mx, my] = marker.px[Math.min(f, marker.px.length - 1)]; // crust edge on screen, exported by blender/earth.py
  const pin = ramp(f, cue("earth", "barely"), cue("earth", "barely") + 14);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#0B1530", accent: "#FFC266", ink: "#FFFFFF" })}>
      <Plate name="earth" fallback="radial-gradient(circle at 50% 45%, #F2A13A 0%, #B8461F 22%, #0B1530 48%)" />
      <CaptionShade strength={0.3} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,20,0.7) 0%, rgba(5,8,20,0.5) 36%, rgba(5,8,20,0) 46%)", opacity: ramp(f, cue("earth", "six thousand") - 6, cue("earth", "six thousand") + 20) }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - fade }}>
        <text x={80} y={196} fill="#FFFFFF" fontFamily={sans} fontWeight={600} fontSize={44} letterSpacing="0.12em" opacity={kola}>KOLA: 12 KM</text>
        <rect x={80} y={216} width={Math.max(4, 920 * (12 / 6371)) * kola} height={34} fill="#FF8A5C" />
        <text x={80} y={316} fill="#FFFFFF" fontFamily={sans} fontWeight={600} fontSize={44} letterSpacing="0.12em" opacity={bar}>TO THE CENTRE: 6,371 KM</text>
        <rect x={80} y={336} width={920 * bar} height={34} fill="rgba(255,255,255,0.85)" />
        <g opacity={pin}>
          <circle cx={mx} cy={my} r={16 + 60 * (1 - pin)} fill="none" stroke="#FFFFFF" strokeWidth={6} />
          <line x1={mx - 22} y1={my} x2={mx - 22 - 150 * pin} y2={my} stroke="#FFFFFF" strokeWidth={5} />
          <text x={mx - 190} y={my + 14} textAnchor="end" fill="#FFFFFF" fontFamily={sans} fontWeight={600} fontSize={40}>WE GOT HERE</text>
        </g>
      </svg>
      <Counter value="0.2%" top={420} at={cue("earth", "zero point two")} out={d - 40} size={230} left={74} />
      <Tag text="PROBES: PAST PLUTO" top={700} at={cue("earth", "pluto")} out={d - 40} left={80} size={48} color="#FFFFFF" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fade, background: `rgba(6,10,22,${0.85 * fade})` }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 64, color: "#FFFFFF", letterSpacing: "0.06em", textAlign: "center", lineHeight: 1.15, marginTop: -400 }}>THE DEEPEST<br />HOLE EVER DUG</div>
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
