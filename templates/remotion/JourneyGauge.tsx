import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EARTH_HOT } from "./EarthCut";
import { sans } from "./fonts";

type Key = { f: number; v: number };
const LAYERS: [number, string][] = [[35, "#8A6A4E"], [2890, EARTH_HOT.upper], [5150, EARTH_HOT.outer], [6371, "#FFF3CF"]];

/**
 * Horizontal films: a slim true-to-scale "you are here" ruler from the surface to the centre of the Earth down the right side (x 1600-1805, y 90-880).
 * keys: depth in km at film frame f. show: [from, to] film frame ranges where it is visible. Keep other text left of x 1560 in those ranges.
 */
export const JourneyGauge: React.FC<{ keys: Key[]; show: [number, number][] }> = ({ keys, show }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const o = show.reduce((m, [a, b]) => Math.max(m, interpolate(f, [a, a + 8, b - 8, b], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  if (o <= 0) return null;
  const v = interpolate(f, keys.map((k) => k.f), keys.map((k) => k.v), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [top, h, x] = [120, 740, width - 143];
  const y = top + (h * v) / 6371;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, fontFamily: sans, fontWeight: 600 }}>
      <div style={{ position: "absolute", left: x - 16, top: top - 16, width: 52, height: h + 32, borderRadius: 26, background: "rgba(10,12,16,0.72)", boxShadow: "0 6px 30px rgba(0,0,0,0.3)" }} />
      <svg width={width} height={1080} style={{ position: "absolute" }}>
        <defs><clipPath id="jg"><rect x={x} y={top} width={20} height={h} rx={10} /></clipPath></defs>
        <g clipPath="url(#jg)">
          {LAYERS.map(([d, c], i) => { const a = i ? LAYERS[i - 1][0] : 0; return <rect key={d} x={x} y={top + (h * a) / 6371} width={20} height={Math.max(4, (h * (d - a)) / 6371)} fill={c} />; })}
          <rect x={x} y={y} width={20} height={h} fill="#0A0C10" opacity={0.55} />
        </g>
        <path d={`M ${x - 4} ${y} l -16 -11 v 22 z`} fill="#FFFFFF" />
      </svg>
      <div style={{ position: "absolute", right: width - x + 26, top: y - 27, height: 54, padding: "0 18px", borderRadius: 27, background: "rgba(10,12,16,0.82)", color: "#FFFFFF", fontSize: 32, lineHeight: "54px", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
        {`${(v < 10 && v > 0 ? Math.round(v * 10) / 10 : Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")} km`}
      </div>
    </div>
  );
};
