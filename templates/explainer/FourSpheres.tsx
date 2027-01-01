import React from "react";
import { ramp, mix, TAU } from "../remotion/math";
import { add, Cam, cross, dot, Globe, len, lonLat, mul, proj, R_EARTH, R_ORBIT, satAt, sub, unit, V3, WireSphere } from "./geo";
import { Sat, Svg, usePal } from "./ui";

/**
 * Trilateration: four satellites at true ranges whose spheres all miss the receiver by the same `error` (km) and meet on it at 0.
 * error: 4200 looks clearly wrong, 0 = solved. zoom: 0 = whole figure, 1 = close-up of the crossing. turn: 1 = seen at an angle, 0 = face on.
 * slices: 0..1 strength of the heavy lines (exact cuts of the spheres by one plane). cx, cy: where the receiver sits on screen; draw a BlueDot there.
 */
const [LON, LAT] = [12, 50];
const YOU = lonLat(LON, LAT);
const FACE = lonLat(LON, LAT - 90, 1); // plane's normal: looking north along the ground, "up" at the receiver is up on screen
const range = (el: number) => { const s = R_EARTH * Math.sin((el * Math.PI) / 180); return Math.sqrt(s * s + R_ORBIT ** 2 - R_EARTH ** 2) - s; };
const SATS = [[266, 20], [288, 56], [70, 64], [98, 30]].map(([az, el]) => {
  const p = satAt(YOU, az, range(el));
  const h = dot(sub(p, YOU), FACE); // distance of the satellite from the plane
  return { p, r: len(sub(p, YOU)), h, c: sub(p, mul(FACE, h)) };
});

/** The cut of one sphere, sampled densely where it passes the receiver so that the lines cross exactly there. */
const Slice: React.FC<{ cam: Cam; c: V3; r: number; color: string; width: number; opacity: number }> = ({ cam, c, r, color, width, opacity }) => {
  if (r <= 0 || opacity <= 0) return null;
  const a = unit(sub(YOU, c));
  const b = cross(FACE, a);
  const N = 90;
  const pts = new Array(2 * N + 1).fill(0).map((_, i) => {
    const s = (i - N) / N;
    const g = Math.sign(s) * Math.abs(s) ** 1.8 * (TAU / 2);
    const [x, y] = proj(cam, add(c, add(mul(a, Math.cos(g) * r), mul(b, Math.sin(g) * r))));
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

export const FourSpheres: React.FC<{ error: number; zoom?: number; turn?: number; slices?: number; cx?: number; cy?: number }> = ({ error: e, zoom = 0, turn = 0, slices = 1, cx = 960, cy = 620 }) => {
  const pal = usePal();
  const colors = [pal.blue, pal.amber, pal.green, "#7A3A86"];
  const scale = 0.0132 * (0.17 / 0.0132) ** zoom;
  const cam: Cam = { yaw: LON + 38 * turn, pitch: LAT - 90 + 26 * turn, scale, cx, cy, target: YOU };
  const far = 1 - ramp(zoom, 0.1, 0.55, (t) => t);
  return (
    <Svg>
      <Globe cam={cam} pal={pal} sea="#C9DDE8" land="#FBF6EB" width={mix(2, 3, zoom)} />
      {far > 0 ? SATS.map((s, i) => <WireSphere key={i} cam={cam} c={s.p} r={s.r + e} color={colors[i]} width={mix(3, 1.2, slices)} fill={0.1} grid={0.3 * (1 - 0.6 * slices)} opacity={far} />) : null}
      {SATS.map((s, i) => <Slice key={i} cam={cam} c={s.c} r={Math.sqrt(Math.max(0, (s.r + e) ** 2 - s.h ** 2))} color={colors[i]} width={mix(5, 9, zoom)} opacity={slices} />)}
      {far > 0 ? SATS.map((s, i) => { const [x, y] = proj(cam, s.p); return <Sat key={i} x={x} y={y} size={92} rot={(i - 1.5) * 14} opacity={far} />; }) : null}
      {e > 0 ? <circle cx={cx} cy={cy} r={e * scale} fill={pal.glow} fillOpacity={0.28 * slices} stroke={pal.ink} strokeOpacity={slices} strokeWidth={3} strokeDasharray="10 9" /> : null}
    </Svg>
  );
};
