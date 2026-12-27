import React from "react";

/** Real radii in km: outer edge of each layer. */
export const EARTH = { surface: 6371, crust: 6336, zoneTop: 5961, zoneBottom: 5711, core: 3480, inner: 1221 };
/** Pixels from the centre for a depth in km, on an Earth drawn with radius r px. */
export const depthR = (r: number, depthKm: number) => (r * (6371 - depthKm)) / 6371;

export type EarthColors = { crust: string; upper: string; zone: string; lower: string; outer: string; inner: string };
export const EARTH_HOT: EarthColors = { crust: "#5B4636", upper: "#C8602C", zone: "#B34A26", lower: "#A93A22", outer: "#F2A32B", inner: "#FFF3CF" };

/**
 * Earth cross-section to true scale, as an SVG <g>. cx, cy, r in px. glow: 0..1 heat glow from the middle. lit: which layer keeps full
 * colour (others dim by `dim`). crustPx: drawn crust thickness (true scale would be under 3 px on a 500 px Earth; default 6 px).
 */
export const EarthCut: React.FC<{ cx: number; cy: number; r: number; colors?: EarthColors; lit?: (keyof EarthColors)[]; dim?: number; glow?: number; crustPx?: number; id?: string }> = ({
  cx, cy, r, colors = EARTH_HOT, lit, dim = 0.65, glow = 0.6, crustPx = 6, id = "earth",
}) => {
  const k = (km: number) => (r * km) / 6371;
  const rows: [keyof EarthColors, number][] = [["crust", r], ["upper", r - crustPx], ["zone", k(EARTH.zoneTop)], ["lower", k(EARTH.zoneBottom)], ["outer", k(EARTH.core)], ["inner", k(EARTH.inner)]];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r}>
          <stop offset="0" stopColor="#FFF6D8" stopOpacity={0.9 * glow} /><stop offset="0.2" stopColor="#FFD36B" stopOpacity={0.45 * glow} />
          <stop offset="0.55" stopColor="#FF7A2E" stopOpacity={0.22 * glow} /><stop offset="1" stopColor="#1A0A06" stopOpacity={0.35 * glow} />
        </radialGradient>
      </defs>
      {rows.map(([n, q]) => <circle key={n} cx={cx} cy={cy} r={q} fill={colors[n]} />)}
      <circle cx={cx} cy={cy} r={r - crustPx} fill={`url(#${id}-g)`} />
      {lit ? rows.map(([n, q], i) => {
        const inner = rows[i + 1]?.[1] ?? 0;
        return lit.includes(n) ? null : <circle key={n} cx={cx} cy={cy} r={(q + inner) / 2} fill="none" stroke="#0B0B10" strokeOpacity={dim} strokeWidth={q - inner} />;
      }) : null}
    </g>
  );
};
