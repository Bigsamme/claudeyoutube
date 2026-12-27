import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LAND } from "../../../gps/src/kit/land";
import { sans } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Pale icy paper map of the European Arctic. Sinusoidal projection centred on the borehole, which stays pinned at (PX, PY) while the map zooms in.
const PIN: [number, number] = [30.6, 69.4];
const PX = 540;
const PY = 700;
const SEA = "#D6E7EF";
const LANDC = "#F6F2E7";
const INK = "#1D2A33";
const RED = "#D2312A";

// Rough national borders around the Kola Peninsula ([lon, lat]).
const BORDERS: [number, number][][] = [
  [[30.8, 69.8], [30.1, 69.5], [28.9, 69.05], [28.7, 68.5], [30.0, 67.7], [29.2, 66.3], [30.0, 65.0], [29.7, 64.0], [31.5, 62.5], [28.0, 60.6]],
  [[28.9, 69.05], [27.5, 70.0], [25.8, 69.6], [24.9, 68.6], [21.0, 69.2]],
  [[21.0, 69.2], [18.5, 68.5], [16.0, 67.5], [14.5, 65.5], [12.5, 64.0], [12.2, 61.0], [11.5, 59.0]],
];

// Refine the coarse Kola coastline locally so the pin sits inland of the Barents coast, as it really does.
const LANDS = LAND.map((poly) => {
  const i = poly.findIndex(([x, y]) => x === 28 && y === 71);
  if (i < 0 || poly[i + 1]?.[0] !== 40) return poly;
  const kola: [number, number][] = [[29, 70.6], [30.6, 70.0], [31.4, 69.85], [33.2, 69.45], [36, 69.1], [39, 68.3], [41.2, 67.6]];
  return [...poly.slice(0, i + 1), ...kola, ...poly.slice(i + 1)];
});

export const MapScene: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const k = mix(13, 40, springAt(f, 4, 26, 30));
  const P = ([lon, lat]: [number, number]) => [PX + (lon - PIN[0]) * Math.cos((lat * Math.PI) / 180) * k, PY - (lat - PIN[1]) * k] as const;
  const path = (pts: [number, number][], close = true) => pts.map((p, i) => `${i ? "L" : "M"}${P(p).map((v) => v.toFixed(1)).join(" ")}`).join(" ") + (close ? " Z" : "");
  const parallel = (lat: number) => path(Array.from({ length: 121 }, (_, i) => [-90 + i * 1.5, lat] as [number, number]), false);
  const meridian = (lon: number) => path(Array.from({ length: 41 }, (_, i) => [lon, 50 + i * 1] as [number, number]), false);

  const tPin = cue("map", "kola");
  const tNor = cue("map", "norway");
  const tDrill = cue("map", "drill as deep");
  const tQuake = cue("map", "earthquake data");
  const tTouch = cue("map", "touch it");
  const drop = springAt(f, tPin, 11, 160);
  const ring = hit(f, tPin + 4, 14);
  const lab = (lon: number, lat: number) => P([lon, lat]);
  const theme = makeTheme({ bg: SEA, accent: RED, ink: INK });
  const card = makeTheme({ bg: "#FBF8F0", accent: RED, ink: INK });
  const panelIn = springAt(f, tDrill - 4, 18, 140);

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #E4F0F5, ${SEA} 60%, #BFD6E2)` }} />
      <Svg>
        {[55, 60, 65, 70, 75, 80, 85].map((lat) => <path key={lat} d={parallel(lat)} fill="none" stroke="#9DB7C6" strokeWidth={1.5} opacity={0.6} />)}
        {Array.from({ length: 19 }, (_, i) => -60 + i * 10).map((lon) => <path key={lon} d={meridian(lon)} fill="none" stroke="#9DB7C6" strokeWidth={1.5} opacity={0.6} />)}
        <path d={parallel(66.56)} fill="none" stroke="#5F8396" strokeWidth={2.5} strokeDasharray="14 10" opacity={0.8} />
        {LANDS.map((poly, i) => (
          <path key={i} d={path(poly)} fill={LANDC} stroke="#7F98A6" strokeWidth={2.5} strokeLinejoin="round" />
        ))}
        {BORDERS.map((b, i) => (
          <path key={i} d={path(b, false)} fill="none" stroke={i === 0 ? RED : "#8C7F74"} strokeWidth={i === 0 ? 4 : 3} strokeDasharray="10 8" opacity={i === 0 ? ramp(f, tNor - 6, tNor + 6) : 0.7} />
        ))}
        {/* pin */}
        <g transform={`translate(${PX} ${PY - (1 - drop) * 160})`} opacity={drop > 0 ? 1 : 0}>
          <ellipse cx={0} cy={(1 - drop) * 160} rx={22 * drop} ry={7 * drop} fill="#000" opacity={0.18} />
          <path d="M0 0 C -14 -24 -36 -40 -36 -66 A 36 36 0 1 1 36 -66 C 36 -40 14 -24 0 0 Z" fill={RED} stroke="#7E1612" strokeWidth={3} />
          <circle cx={0} cy={-66} r={13} fill="#FFF6EE" />
        </g>
        <circle cx={PX} cy={PY} r={20 + 140 * (1 - ring)} fill="none" stroke={RED} strokeWidth={4} opacity={ring} />
      </Svg>

      {(() => {
        const [ax, ay] = lab(33, 75.5);
        const [rx, ry] = lab(45, 63.5);
        const [nx, ny] = lab(13, 67);
        const [fx, fy] = lab(26.5, 65.8);
        const show = ramp(f, 30, 50);
        const style = (size: number, color: string, op = 1): React.CSSProperties => ({ position: "absolute", fontFamily: sans, fontWeight: 600, fontSize: size, letterSpacing: "0.32em", color, opacity: op * show, translate: "-50% -50%", whiteSpace: "nowrap" });
        return (
          <>
            <div style={{ ...style(38, "#3F6B83"), left: ax, top: ay, fontStyle: "italic" }}>ARCTIC OCEAN</div>
            <div style={{ ...style(58, INK), left: rx, top: ry }}>RUSSIA</div>
            <div style={{ ...style(44, INK, ramp(f, tNor - 10, tNor)), left: nx, top: ny }}>NORWAY</div>
            <div style={{ ...style(26, "#6F6A62"), left: fx, top: fy }}>FINLAND</div>
          </>
        );
      })()}

      <Tag text="KOLA SUPERDEEP BOREHOLE" top={170} center={540} at={tPin + 6} size={44} color={INK} />
      <Tag text="69.4°N  30.6°E" top={232} center={540} at={tPin + 14} size={32} />
      <Tag text="ARCTIC CIRCLE" top={lab(50, 66.56)[1] + 8} left={850} at={60} size={22} color="#4B6F82" />

      {/* Why: three callout chips */}
      <ThemeContext.Provider value={card}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 975, height: 225, borderRadius: 28, background: "#FBF8F0", boxShadow: "0 12px 40px rgba(30,50,60,0.18)", border: "2px solid #C9D6DD", opacity: panelIn, translate: `0px ${(1 - panelIn) * 60}px` }} />
        <Svg opacity={panelIn}>
          {/* drill arrow */}
          <g opacity={ramp(f, tDrill, tDrill + 8)}>
            <line x1={210} y1={1010} x2={210} y2={1100} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <path d="M188 1088 L210 1120 L232 1088" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={150} y1={1010} x2={270} y2={1010} stroke={INK} strokeWidth={5} />
          </g>
          {/* seismic wiggle */}
          <g opacity={ramp(f, tQuake, tQuake + 8)}>
            <polyline
              points={Array.from({ length: 80 }, (_, i) => {
                const x = 420 + i * 3;
                const env = Math.exp(-(((i - 34) / 14) ** 2));
                return `${x},${1065 + Math.sin(i * 1.3 + f * 0.6) * 42 * env + Math.sin(i * 3.1) * 4}`;
              }).join(" ")}
              fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round"
            />
            <line x1={430} y1={1010} x2={650} y2={1120} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ramp(f, tQuake + 10, tQuake + 16)} />
          </g>
          {/* rock core in hand */}
          <g opacity={ramp(f, tTouch, tTouch + 8)} transform={`translate(870 1065) rotate(${-12 + 12 * springAt(f, tTouch, 12, 140)})`}>
            <rect x={-30} y={-56} width={60} height={112} rx={8} fill="#B7AFA4" stroke={INK} strokeWidth={4} />
            {[-30, -6, 20].map((y) => <line key={y} x1={-30} y1={y} x2={30} y2={y + 6} stroke={INK} strokeWidth={2} opacity={0.5} />)}
            <ellipse cx={0} cy={-56} rx={30} ry={9} fill="#D3CCC1" stroke={INK} strokeWidth={4} />
          </g>
        </Svg>
        <Tag text="GO DOWN" top={1140} center={210} at={tDrill + 4} size={28} />
        <Tag text="NOT GUESS" top={1140} center={540} at={tQuake + 6} size={28} />
        <Tag text="TOUCH IT" top={1140} center={870} at={tTouch + 4} size={28} />
      </ThemeContext.Provider>
    </ThemeContext.Provider>
  );
};
