import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import med from "./med.json";
import { clamp01, lerpC, mix, poly, type Pt, H, W } from "./kit";

// Map units: 1 = 1 km, origin 13E 37N, y down (blender/gen.mjs). Pictures come from blender/maps.py.
export const ll = (lon: number, lat: number): Pt => [(lon - 13) * 87.6, -(lat - 37) * 111.2];
type Box = [number, number, number, number]; // lon0, lon1, lat0, lat1
const BOX: Record<string, Box> = { map: [-24, 48, 6, 66], med: [-7, 37, 29, 47], sicily: [9, 20, 32, 43.5] };
export const LV = med.levels, SEA = med.basin;
export const COAST = "M" + SEA[0].slice(1).split("M").sort((a, b) => b.length - a.length)[0];
export const GIB = ll(-5.55, 35.96);
const TONES: [number, string][] = [[0, "#7DE3DC"], [0.25, "#3FC0D6"], [0.9, "#1E93C8"], [1.8, "#146FB0"], [3.2, "#0C4F94"]];
const tone = (d: number) => { for (let i = 1; i < TONES.length; i++) if (d <= TONES[i][0]) return lerpC(TONES[i - 1][1], TONES[i][1], (d - TONES[i - 1][0]) / (TONES[i][0] - TONES[i - 1][0])); return TONES[TONES.length - 1][1]; };
/** The sea with its surface `level` km below today's. In map units. */
export const Sea: React.FC<{ level: number; foam?: number }> = ({ level, foam = 1 }) => {
  let i = 0; while (i < LV.length - 2 && LV[i + 1] <= level) i++;
  const u = clamp01((level - LV[i]) / (LV[i + 1] - LV[i]));
  return (
    <g>
      <path d={SEA[i]} fill={tone(0)} opacity={1 - u * u} stroke="#F2FFFD" strokeOpacity={0.9} strokeWidth={3 * foam} vectorEffect="non-scaling-stroke" />
      {SEA.slice(i + 1).map((d, j) => <path key={i + j} d={d} fill={tone(Math.max(0, LV[i + 1 + j] - level))} />)}
    </g>
  );
};
export type View = { x: number; y: number; k: number; sx?: number; sy?: number };
export const proj = ({ x, y, k, sx = 540, sy = 800 }: View) => ([a, b]: Pt): Pt => [sx + (a - x) * k, sy + (b - y) * k];
const Tile: React.FC<{ name: string; v: View }> = ({ name, v }) => {
  const b = BOX[name], [x0, y0] = proj(v)(ll(b[0], b[3])), [x1, y1] = proj(v)(ll(b[1], b[2]));
  return <Img src={staticFile(`${name}.jpg`)} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, maxWidth: "none" }} />;
};
/** Relief map. v: map point (x, y) shown at screen (sx, sy), k px per km. level: how far the sea has dropped (null = no water). inMap: svg in map units; children: svg in screen px. */
export const MapView: React.FC<{ v: View; level?: number | null; sicily?: boolean; inMap?: React.ReactNode; children?: React.ReactNode; dim?: number }> = ({ v, level = 0, sicily, inMap, children, dim = 0 }) => (
  <AbsoluteFill style={{ background: "#D9B877" }}>
    <Tile name="map" v={v} /><Tile name="med" v={v} />{sicily ? <Tile name="sicily" v={v} /> : null}
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${v.sx ?? 540} ${v.sy ?? 800}) scale(${v.k}) translate(${-v.x} ${-v.y})`}>{level === null ? null : <Sea level={level} />}{inMap}</g>
      {dim > 0 ? <rect width={W} height={H} fill="#08233C" opacity={dim} /> : null}
      {children}
    </svg>
  </AbsoluteFill>
);

// Strait units: 1 = 1 km, origin 5.55W 35.96N
const pts = (s: string): Pt[] => s.split("L").map((q) => q.split(" ").map(Number) as Pt);
const SPAIN: Pt[] = [...pts(med.spain), [70, -140], [-70, -140]], MOR: Pt[] = [...pts(med.morocco), [70, 140], [-70, 140]];
export const NARROW: [Pt, Pt] = [[-5.2, -4.4], [6.1, 5.4]];
/** Strait of Gibraltar from above. close 0..1: the land rises and shuts the gap. dry: how far the sea on the right has gone 0..1. flow: frame, for the current through the gap. */
export const Strait: React.FC<{ v: View; close?: number; f: number; stream?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ v, close = 0, f, stream = 0, children, under }) => {
  const p = proj(v), k = v.k;
  const land = (P: Pt[], dx: number, dy: number, key: string) => {
    const [x0, y0] = p([-52.56 + dx, -112.31 + dy]), w = 105.12 * k, h = 224.62 * k;
    const path = poly(P.map(([a, b]): Pt => [(a + 52.56) * k, (b + 112.31) * k]));
    return <React.Fragment key={key}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><path d={poly(P.map(([a, b]) => p([a + dx, b + dy])))} fill="#0A3C5C" opacity={0.35} transform={`translate(${8 + 12 * close} ${12 + 16 * close})`} /><path d={poly(P.map(([a, b]) => p([a + dx, b + dy])))} fill="none" stroke="#C9FFF6" strokeOpacity={0.55} strokeWidth={26} strokeLinejoin="round" /></svg>
      <div style={{ position: "absolute", left: x0, top: y0, width: w, height: h, clipPath: `path("${path}")` }}><Img src={staticFile("strait.jpg")} style={{ width: w, height: h, maxWidth: "none" }} /></div>
    </React.Fragment>;
  };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(90deg,#0F62A6 0%,#1C8BC4 38%,#2FB3D2 55%,#1C86C0 100%)" }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 60 }, (_, i) => { const y = (i * 97.3) % 60 - 30, sp = 0.05 + stream * 0.28, x = ((i * 31.7 + f * sp * (1 + (i % 3) * 0.3)) % 110) - 55, [a, b] = p([x, y * (0.35 + Math.abs(x) / 60)]); return <path key={i} d={`M${a} ${b}q${1.1 * k} ${-0.35 * k} ${2.2 * k} 0t${(2 + 2 * stream) * k} 0`} fill="none" stroke="#E9FFFF" strokeOpacity={0.28 + 0.3 * stream} strokeWidth={0.22 * k} strokeLinecap="round" />; })}
        {under}
      </svg>
      {land(SPAIN, mix(0, 2.4, close), mix(0, 6, close), "s")}{land(MOR, mix(0, -2.6, close), mix(0, -6, close), "m")}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>
    </AbsoluteFill>
  );
};
