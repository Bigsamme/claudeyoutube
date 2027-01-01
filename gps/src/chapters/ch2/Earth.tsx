import React from "react";
import { Cam, lonLat, proj, R_EARTH } from "../../kit/geo";
import { LAND } from "../../kit/land";
import { usePal } from "../../kit/ui";

const inside = (poly: readonly (readonly number[])[], lon: number, lat: number) =>
  poly.reduce((on, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return p[1] > lat !== q[1] > lat && lon < ((q[0] - p[0]) * (lat - p[1])) / (q[1] - p[1]) + p[0] ? !on : on;
  }, false);

/**
 * Earth with coastlines, correct from every side. The kit's Globe floods the disc with land when the point opposite the viewer is on land
 * (for example yaw -80, pitch -22, opposite China); here that outline is inverted against the disc.
 */
export const Earth: React.FC<{ cam: Cam; sea?: string; land?: string; width?: number }> = ({ cam, sea = "#BFD3DC", land = "#F7EFDD", width = 3 }) => {
  const id = React.useId();
  const pal = usePal();
  const [x, y] = proj(cam, [0, 0, 0]);
  const R = R_EARTH * cam.scale;
  const c: Cam = { ...cam, cx: x, cy: y, target: undefined };
  const anti = [((((cam.yaw + 180) % 360) + 540) % 360) - 180, -cam.pitch];
  const disc = `M${x - R} ${y}A${R} ${R} 0 1 0 ${x + R} ${y}A${R} ${R} 0 1 0 ${x - R} ${y}Z`;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#04102a" stopOpacity={0.3} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={R} fill={sea} />
      {LAND.map((poly, k) => {
        let seen = false;
        const pts = poly.flatMap((p, i) => {
          const q = poly[(i + 1) % poly.length];
          const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
          return new Array(n).fill(0).map((_, j) => {
            const [px, py, pz] = proj(c, lonLat(p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n));
            if (pz > 0) seen = true;
            return { px, py, on: pz > 0, g: Math.atan2(py - y, px - x) };
          });
        }).flatMap((p, i, all) => {
          if (p.on) return [`${p.px.toFixed(1)} ${p.py.toFixed(1)}`];
          // hidden: follow the limb the short way round to the next hidden point
          const q = all[(i + 1) % all.length];
          const turn = q.on ? 0 : Math.atan2(Math.sin(q.g - p.g), Math.cos(q.g - p.g));
          const n = Math.max(1, Math.ceil(Math.abs(turn) / 0.1));
          return new Array(n).fill(0).map((_, j) => `${(x + Math.cos(p.g + (turn * j) / n) * R).toFixed(1)} ${(y + Math.sin(p.g + (turn * j) / n) * R).toFixed(1)}`);
        });
        const flip = inside(poly, anti[0], anti[1]);
        return seen ? <path key={k} d={`M${pts.join("L")}Z${flip ? disc : ""}`} fillRule="evenodd" fill={land} stroke={pal.ink} strokeWidth={width * 0.5} strokeLinejoin="round" /> : null;
      })}
      <circle cx={x} cy={y} r={R} fill={`url(#${id})`} stroke={pal.ink} strokeWidth={width} />
    </g>
  );
};
