import React from "react";
import { add, Cam, cross, dot, mul, proj, R_EARTH, R_ORBIT, unit, V3 } from "../../kit/geo";
import { BlueDot, H, Sat, Svg, usePal, W } from "../../kit/ui";
import { AZ, COL, LAT, LON, PHONE, RANGE, SATS } from "./geom";

/** Angle from the satellite's ground point to where a sphere of radius r meets the ground. */
const theta = (r: number) => Math.acos((R_EARTH ** 2 + R_ORBIT ** 2 - r ** 2) / (2 * R_EARTH * R_ORBIT));
/** Point where sphere i (range error b km) meets the ground, turned `phi` radians round the satellite from the phone. */
const ground = (i: number, b: number, phi: number): V3 => {
  const s = unit(SATS[i]);
  const e = unit(add(PHONE, mul(s, -dot(PHONE, s)))); // from the satellite's ground point towards the phone
  const f = cross(s, e);
  const g = theta(RANGE[i] + b);
  return mul(add(mul(s, Math.cos(g)), mul(add(mul(e, Math.cos(phi)), mul(f, Math.sin(phi))), Math.sin(g))), R_EARTH);
};
/** Screen polyline of that curve, long enough to cross the frame and cut at the horizon. Exact at every zoom, from the whole globe to a few metres. */
export const groundTrace = (cam: Cam, i: number, b: number, reach = 2600) => {
  const span = Math.min(Math.PI, reach / (cam.scale * R_EARTH * Math.sin(theta(RANGE[i] + b))));
  const pts = new Array(61).fill(0).map((_, k) => ground(i, b, ((k - 30) / 30) * span));
  const front = pts.map((p) => proj({ ...cam, target: undefined }, p)[2] > 0);
  const [lo, hi] = [front.lastIndexOf(false, 30) + 1, front.indexOf(false, 30)];
  return pts.slice(lo, hi < 0 ? undefined : hi).map((p) => proj(cam, p));
};
/** Screen point on that curve `px` pixels along from its nearest point to the phone. */
export const groundPoint = (cam: Cam, i: number, b: number, px = 0) => proj(cam, ground(i, b, px / (cam.scale * R_EARTH * Math.sin(theta(RANGE[i] + b)))));
const clipBy = (poly: [number, number][], p: [number, number], n: [number, number]) =>
  poly.flatMap((a, i): [number, number][] => {
    const c = poly[(i + 1) % poly.length];
    const [da, dc] = [a, c].map((q) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1]);
    const hit: [number, number] = [a[0] + ((c[0] - a[0]) * da) / (da - dc || 1), a[1] + ((c[1] - a[1]) * da) / (da - dc || 1)];
    return da >= 0 ? (dc >= 0 ? [a] : [a, hit]) : dc >= 0 ? [hit] : [];
  });
/** Corners of the gap between the listed spheres on the ground, in screen px. Empty when b is 0. Close-up views only (curves treated as straight). */
export const gapPolygon = (cam: Cam, b: number, ids: number[]) => {
  if (Math.abs(b) < 1e-9) return [];
  const [x, y] = proj(cam, PHONE);
  return ids.reduce<[number, number][]>((poly, i) => {
    const a = (AZ[i] * Math.PI) / 180;
    const [px, py] = proj(cam, ground(i, b, 0));
    return clipBy(poly, [px, py], [Math.sin(a) * Math.sign(b), -Math.cos(a) * Math.sign(b)]);
  }, [[x - 4000, y - 4000], [x + 4000, y - 4000], [x + 4000, y + 4000], [x - 4000, y + 4000]]);
};

export type GapFigureProps = {
  /** Clock error as a length in km: every range is too long by this much (0.3 = one microsecond). 0: all curves pass through the phone. */
  b: number;
  /** How far each satellite's curve is drawn on, 0..1, in the order 1, 2, 3, 4. */
  show?: [number, number, number, number];
  /** px per km. About 400 for the close-up with b = 0.3. */
  scale: number;
  /** Screen position of the phone. */
  cx?: number;
  cy?: number;
  /** Strength of the shading of the gap, 0..1. */
  gap?: number;
  /** Dashed curves where each sphere would be with a perfect clock, 0..1 each. */
  ideal?: [number, number, number, number];
  /** Lines from the phone towards the satellites: 0..1 strength, and the px length at which each ends in a small satellite (one number, or one per satellite; 0: run off the frame). */
  beams?: number;
  beamLength?: number | [number, number, number, number];
  dot?: boolean;
  width?: number;
  /** Replaces the straight-down view (yaw, pitch only), for moves in from the 3D figure. */
  view?: { yaw: number; pitch: number };
  children?: React.ReactNode;
};

/**
 * Close-up at the phone, seen from straight above, north up: the curves where the satellites' spheres meet the ground.
 * With a clock error every sphere is too large by the same length b, so the curves miss the phone and enclose a gap round it; at b = 0 they all cross on it.
 * The four satellites, their ranges and colours come from geom.ts. Use inside a PAPER Scene.
 */
export const GapFigure: React.FC<GapFigureProps> = ({ b, show = [1, 1, 1, 0], scale, cx = W / 2, cy = H / 2, gap = 0, ideal = [0, 0, 0, 0], beams = 0, beamLength = 0, dot: withDot = true, width = 6, view, children }) => {
  const pal = usePal();
  const cam: Cam = { yaw: LON, pitch: LAT, ...view, scale, cx, cy, target: PHONE };
  const ids = [0, 1, 2, 3];
  const line = (i: number, e: number) => groundTrace(cam, i, e).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const full = ids.filter((i) => show[i] >= 1);
  const joining = ids.filter((i) => show[i] > 0 && show[i] < 1);
  const join = joining.length ? Math.max(...joining.map((i) => show[i])) : 0;
  const shade = (set: number[], o: number) => {
    if (set.length < 3 || o <= 0) return null;
    const pts = gapPolygon(cam, b, set).map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
    return <polygon points={pts} fill={pal.glow} opacity={o * gap * 0.5} />;
  };
  return (
    <>
      <Svg>
        {shade(full, 1 - join)}
        {join ? shade([...full, ...joining], join) : null}
        {beams > 0 ? ids.map((i) => {
          if (show[i] <= 0) return null;
          const [sx, sy] = proj(cam, SATS[i]);
          const d = Math.hypot(sx - cx, sy - cy);
          const stop = Array.isArray(beamLength) ? beamLength[i] : beamLength;
          const L = Math.min(d, stop || 2400);
          const [ex, ey] = [cx + ((sx - cx) / d) * L, cy + ((sy - cy) / d) * L];
          const o = beams * Math.min(1, show[i] * 2);
          return (
            <g key={i} opacity={o}>
              <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={COL[i]} strokeWidth={width * 0.5} strokeDasharray="3 13" strokeLinecap="round" />
              {stop ? <Sat x={ex} y={ey} size={76} /> : null}
            </g>
          );
        }) : null}
        {ids.map((i) => (ideal[i] > 0 ? <polyline key={i} points={line(i, 0)} fill="none" stroke={COL[i]} strokeWidth={width * 0.55} strokeDasharray="14 14" opacity={ideal[i] * 0.75} /> : null))}
        {ids.map((i) => (show[i] > 0 ? <polyline key={i} points={line(i, b)} fill="none" stroke={COL[i]} strokeWidth={width} pathLength={1} strokeDasharray={show[i] < 1 ? "1 1" : undefined} strokeDashoffset={show[i] < 1 ? 1 - show[i] : undefined} /> : null))}
        {children}
      </Svg>
      {withDot ? <BlueDot x={cx} y={cy} r={20} at={-30} /> : null}
    </>
  );
};
