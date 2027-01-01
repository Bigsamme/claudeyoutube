import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { clamp01 } from "./math";
import { useCam } from "./Rig";
import type { Place, Pt } from "./storyboard";

/** src/maps/NAME.json, written by scripts/fetch_map.py. */
export type MapFile = { name: string; lat: number; lon: number; levels: { file: string; w: number }[] };
const R = 6371;
/** Where a latitude and longitude lie in the map's world: [x, y] in km from the place (y down). Undefined on the far side of the globe. */
export const geo = (m: MapFile, lat: number, lon: number): Pt | undefined => {
  const d = Math.PI / 180, a = lat * d, b = (lon - m.lon) * d, c = m.lat * d; if (Math.sin(c) * Math.sin(a) + Math.cos(c) * Math.cos(a) * Math.cos(b) < 0) return undefined;
  return [R * Math.cos(a) * Math.sin(b), -R * (Math.cos(c) * Math.sin(a) - Math.sin(c) * Math.cos(a) * Math.cos(b))];
};
/** An svg path in km through [lat, lon] points (a route, a border, a fault), for a Layer in the same Rig. */
export const geoPath = (m: MapFile, points: Pt[], close = false) => { let d = ""; for (const [a, b] of points) { const p = geo(m, a, b); if (p) d += `${d ? "L" : "M"}${p[0].toFixed(3)} ${p[1].toFixed(3)}`; } return d + (close ? "Z" : ""); };
/** Ready stations of the dive for a Rig's world: seen(1000) = the picture is 1000 km wide. at: [lat, lon] of another place on the map. */
export const mapPlace = (m: MapFile, W: number) => ({ seen: (km: number, at?: Pt): Place => { const p = at ? geo(m, ...at) ?? [0, 0] : [0, 0]; return { x: p[0], y: p[1], z: W / km }; }, globe: { x: 0, y: 0, z: (W * 0.86) / (2 * R) } as Place });

/**
 * The real place from space, as one unbroken camera move: satellite pictures of the whole globe down to a few kilometres, lying exactly on each other. Use it inside a Rig; the world is in km, (0, 0) is the place.
 * Overlays (Footprint, a route from geoPath, a ring) go into a Layer after it and sit on the true spot at true size. shade 0..1: evening shadow on the globe. Credit comes from real.json by itself. For the last kilometres hand over to a 3D world on the same anchor.
 */
export const MapDive: React.FC<{ map: MapFile; shade?: number }> = ({ map, shade = 0.75 }) => {
  const cam = useCam(), { W, H } = cam, c = cam.at([0, 0]), need = 2 * Math.hypot(Math.max(c.x, W - c.x), Math.max(c.y, H - c.y)), far = clamp01((2 * R * c.s - W * 2.6) / (-W * 1.4)), r = R * c.s;
  const from = Math.max(0, map.levels.findIndex((_, i) => i === map.levels.length - 1 || (map.levels[i + 1].w * c.s * 0.9 < need))); // nothing below this one can be seen
  return (
    <AbsoluteFill style={{ background: "#05070C", overflow: "hidden" }}>
      {far > 0 ? <svg width={W} height={H} style={{ position: "absolute", opacity: far }}>{Array.from({ length: 170 }, (_, i) => <circle key={i} cx={random(`mx${i}`) * W} cy={random(`my${i}`) * H} r={0.7 + 1.7 * random(`mr${i}`) ** 3} fill="#E8EEFF" opacity={0.25 + 0.7 * random(`mo${i}`)} />)}</svg> : null}
      {far > 0 ? <div style={{ position: "absolute", left: c.x - r * 1.16, top: c.y - r * 1.16, width: r * 2.32, height: r * 2.32, borderRadius: "50%", background: "radial-gradient(circle closest-side, rgba(150,200,255,0.9) 85%, rgba(90,150,255,0.34) 88.5%, rgba(60,110,255,0.08) 94%, rgba(60,110,255,0) 100%)" }} /> : null}
      {map.levels.map((l, i) => {
        const size = l.w * c.s, o = i === 0 || i === from ? 1 : clamp01((size - W * 0.42) / (W * 0.4)); if (i < from || o <= 0) return null;
        const edge = "transparent 0%, #000 9%, #000 91%, transparent 100%", cut = i === 0 ? { clipPath: `circle(${((R * 0.998) / l.w) * 100}% at 50% 50%)` } : i === from ? {} : { maskImage: `linear-gradient(90deg, ${edge}), linear-gradient(180deg, ${edge})`, maskComposite: "intersect" as const };
        return <Img key={l.file} src={staticFile(l.file)} style={{ position: "absolute", left: 0, top: 0, width: 2048, height: 2048, maxWidth: "none", transformOrigin: "0 0", transform: `translate(${c.x}px, ${c.y}px) rotate(${cam.view.r}deg) scale(${size / 2048}) translate(-50%, -50%)`, opacity: o, ...cut }} />;
      })}
      {far > 0 && shade > 0 ? <div style={{ position: "absolute", left: c.x - r, top: c.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: far * shade, background: "radial-gradient(circle at 34% 30%, rgba(2,5,14,0) 46%, rgba(2,5,14,0.62) 78%, rgba(2,5,14,0.95) 100%)", boxShadow: `inset 0 0 ${r * 0.09}px rgba(150,200,255,0.75)` }} /> : null}
    </AbsoluteFill>
  );
};
