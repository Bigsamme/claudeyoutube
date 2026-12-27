import React from "react";
import { TAU } from "../../../templates/remotion/math";
import { LAND } from "./land";
import type { Palette } from "./palettes";

/**
 * Ink-line 3D for the trilateration figures: orthographic camera, spheres, and the exact places where they cross.
 * World units are kilometres, Earth at the origin, +z through the north pole. Everything draws inside an <svg>.
 */
export type V3 = [number, number, number];
export const R_EARTH = 6371;
export const R_ORBIT = 26560; // GPS orbit, measured from Earth's centre
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(...a);
export const unit = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const lerp3 = (a: V3, b: V3, t: number): V3 => add(mul(a, 1 - t), mul(b, t));
export const lonLat = (lon: number, lat: number, r = R_EARTH): V3 => {
  const [a, b] = [(lon * Math.PI) / 180, (lat * Math.PI) / 180];
  return [Math.cos(b) * Math.cos(a) * r, Math.cos(b) * Math.sin(a) * r, Math.sin(b) * r];
};

/** yaw, pitch in degrees (yaw = longitude facing the viewer). target: world point at screen (cx, cy). scale: px per km. */
export type Cam = { yaw: number; pitch: number; scale: number; cx: number; cy: number; target?: V3 };
const axes = (c: Cam) => {
  const f = lonLat(c.yaw, c.pitch, 1); // towards the viewer
  const r = unit(cross([0, 0, 1], f));
  return { f, r, u: cross(f, r) };
};
/** [screen x, screen y, depth towards the viewer in km]. */
export const proj = (c: Cam, p: V3): V3 => {
  const { f, r, u } = axes(c);
  const q = sub(p, c.target ?? [0, 0, 0]);
  return [c.cx + dot(q, r) * c.scale, c.cy - dot(q, u) * c.scale, dot(q, f)];
};

/** A satellite in GPS orbit seen from ground point `at`: exactly `range` km away (20,189 overhead to 25,785 at the horizon), towards azimuth `az` degrees (0 = north). */
export const satAt = (at: V3, az: number, range: number): V3 => {
  const up = unit(at);
  const east = unit(cross([0, 0, 1], up));
  const north = cross(up, east);
  const g = Math.acos((R_EARTH ** 2 + R_ORBIT ** 2 - range ** 2) / (2 * R_EARTH * R_ORBIT));
  const a = (az * Math.PI) / 180;
  const side = add(mul(north, Math.cos(a)), mul(east, Math.sin(a)));
  return mul(add(mul(up, Math.cos(g)), mul(side, Math.sin(g))), R_ORBIT);
};

export type Ring3 = { c: V3; n: V3; r: number };
/** Circle where two spheres cross, or null if they do not. */
export const crossSpheres = (c1: V3, r1: number, c2: V3, r2: number): Ring3 | null => {
  const d = len(sub(c2, c1));
  const a = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  const h = r1 * r1 - a * a;
  const n = unit(sub(c2, c1));
  return h <= 0 ? null : { c: add(c1, mul(n, a)), n, r: Math.sqrt(h) };
};
/** The two points where three spheres cross (nearest to Earth's centre first), or null. */
export const crossThree = (s: [V3, number][]): [V3, V3] | null => {
  const k = crossSpheres(s[0][0], s[0][1], s[1][0], s[1][1]);
  if (!k) return null;
  const v = sub(s[2][0], k.c);
  const h = dot(v, k.n);
  const w = sub(v, mul(k.n, h)); // third centre inside the circle's plane
  const rr = s[2][1] ** 2 - h * h;
  const d = len(w);
  const a = (d * d + k.r * k.r - rr) / (2 * d);
  const q = k.r * k.r - a * a;
  if (rr <= 0 || q < 0) return null;
  const e = unit(w);
  const side = mul(cross(k.n, e), Math.sqrt(q));
  const m = add(k.c, mul(e, a));
  const pts: [V3, V3] = [add(m, side), sub(m, side)];
  return len(pts[0]) <= len(pts[1]) ? pts : [pts[1], pts[0]];
};

/** Circle in space. t: 0..1 drawn on. solid(p): which part is drawn solid; the rest is faint dashes (default: all solid). */
export const Ring: React.FC<{ cam: Cam; ring: Ring3; stroke: string; width?: number; t?: number; solid?: (p: V3) => boolean; hidden?: number }> = ({ cam, ring, stroke, width = 3, t = 1, solid, hidden = 0.35 }) => {
  const a = unit(cross(ring.n, Math.abs(ring.n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
  const b = cross(ring.n, a);
  const N = 180;
  const runs: { on: boolean; d: string[] }[] = [];
  for (let i = 0; i <= N * Math.min(1, t); i++) {
    const g = (i / N) * TAU;
    const p = add(ring.c, add(mul(a, Math.cos(g) * ring.r), mul(b, Math.sin(g) * ring.r)));
    const [x, y] = proj(cam, p);
    const on = solid ? solid(p) : true;
    const s = `${x.toFixed(1)},${y.toFixed(1)}`;
    const last = runs[runs.length - 1];
    if (!last || last.on !== on) {
      last?.d.push(s);
      runs.push({ on, d: [s] });
    } else last.d.push(s);
  }
  return (
    <g fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="round">
      {runs.map((r, i) => <polyline key={i} points={r.d.join(" ")} opacity={r.on ? 1 : hidden} strokeDasharray={r.on ? undefined : `${width * 2.5} ${width * 3}`} />)}
    </g>
  );
};

/** See-through sphere: soft tint, crisp silhouette, a few latitude and longitude lines. grid: 0..1 strength of those lines. */
export const WireSphere: React.FC<{ cam: Cam; c: V3; r: number; color: string; width?: number; fill?: number; grid?: number; opacity?: number }> = ({ cam, c, r, color, width = 3, fill = 0.1, grid = 0.5, opacity = 1 }) => {
  const id = React.useId();
  const [x, y] = proj(cam, c);
  const R = r * cam.scale;
  const front = (p: V3) => proj(cam, p)[2] >= proj(cam, c)[2];
  const rings: Ring3[] = [
    ...[-0.6, 0, 0.6].map((k): Ring3 => ({ c: add(c, [0, 0, k * r]), n: [0, 0, 1], r: r * Math.sqrt(1 - k * k) })),
    ...[0, 60, 120].map((a): Ring3 => ({ c, n: lonLat(a, 0, 1), r })),
  ];
  if (r <= 0) return null;
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id={id} cx="42%" cy="36%" r="66%">
          <stop offset="0" stopColor={color} stopOpacity={fill * 0.25} />
          <stop offset="0.75" stopColor={color} stopOpacity={fill * 0.7} />
          <stop offset="1" stopColor={color} stopOpacity={fill * 1.7} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={R} fill={`url(#${id})`} stroke={color} strokeWidth={width} />
      {grid > 0 ? <g opacity={grid}>{rings.map((k, i) => <Ring key={i} cam={cam} ring={k} stroke={color} width={width * 0.4} solid={front} hidden={0.3} />)}</g> : null}
    </g>
  );
};

const inside = (poly: readonly (readonly number[])[], lon: number, lat: number) =>
  poly.reduce((on, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return p[1] > lat !== q[1] > lat && lon < ((q[0] - p[0]) * (lat - p[1])) / (q[1] - p[1]) + p[0] ? !on : on;
  }, false);

/** Earth with coastlines, turned to face cam. spin: extra degrees of rotation. */
export const Globe: React.FC<{ cam: Cam; pal: Palette; spin?: number; sea?: string; land?: string; width?: number }> = ({ cam, pal, spin = 0, sea, land, width = 2 }) => {
  const id = React.useId();
  const [x, y] = proj(cam, [0, 0, 0]);
  const R = R_EARTH * cam.scale;
  const c: Cam = { ...cam, cx: x, cy: y, target: undefined };
  const disc = `M${x - R} ${y}A${R} ${R} 0 1 0 ${x + R} ${y}A${R} ${R} 0 1 0 ${x - R} ${y}Z`;
  const anti = [((((cam.yaw + 180 - spin) % 360) + 540) % 360) - 180, -cam.pitch]; // the point opposite the viewer
  const paths = LAND.map((poly) => {
    let seen = false;
    const all = poly.flatMap((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
      return new Array(n).fill(0).map((_, k) => {
        const [px, py, pz] = proj(c, lonLat(p[0] + ((q[0] - p[0]) * k) / n + spin, p[1] + ((q[1] - p[1]) * k) / n));
        if (pz > 0) seen = true;
        return { px, py, on: pz > 0, g: Math.atan2(py - y, px - x) };
      });
    });
    if (!seen) return "";
    const pts = all.flatMap((p, i) => {
      if (p.on) return [`${p.px.toFixed(1)} ${p.py.toFixed(1)}`];
      const q = all[(i + 1) % all.length]; // behind the horizon: follow the limb the short way round to the next hidden point
      const turn = q.on ? 0 : Math.atan2(Math.sin(q.g - p.g), Math.cos(q.g - p.g));
      const n = Math.max(1, Math.ceil(Math.abs(turn) / 0.1));
      return new Array(n).fill(0).map((_, k) => `${(x + Math.cos(p.g + (turn * k) / n) * R).toFixed(1)} ${(y + Math.sin(p.g + (turn * k) / n) * R).toFixed(1)}`);
    });
    return `M${pts.join("L")}Z${inside(poly, anti[0], anti[1]) ? disc : ""}`; // land opposite the viewer turns the outline inside out
  });
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#04102a" stopOpacity={0.34} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={R} fill={sea ?? pal.glow} />
      {paths.map((d, k) => (d ? <path key={k} d={d} fillRule="evenodd" fill={land ?? pal.panel} stroke={pal.ink} strokeWidth={width * 0.5} strokeLinejoin="round" /> : null))}
      <circle cx={x} cy={y} r={R} fill={`url(#${id})`} stroke={pal.ink} strokeWidth={width} />
    </g>
  );
};
