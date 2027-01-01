import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Label, Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { aeqd, d as round, USA } from "../../../templates/remotion/shorts/globe";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { cue, cueEnd } from "./film";
import { AMBER, EDGE, Ground, lin, out3, poly, type Pt, type Relief, smooth } from "./C_kit";

// Two true pieces of the world in ONE scale (kilometres, azimuthal equidistant): the Marianas round 147 E 17.5 N, and the United States, set down further east. The camera pans from one to the other and the trench goes with it.
const c = (p: string) => cue("map", p), e = (p: string) => cueEnd("map", p);
const pac = aeqd({ c: [147, 17.5], x: 0, y: 0, k: 1 }), us = aeqd({ c: [-90, 40.2], x: 5000, y: 0, k: 1 });
export const NYC = us([-74.0, 40.71]), DEN = us([-104.99, 39.74]);
// the axis of the trench, from its join with the Yap Trench round to the Ogasawara Plateau
const AXIS = ([[138.4, 10.6], [140, 10.9], [141, 11.1], [142.2, 11.35], [143.6, 11.6], [145, 12.1], [146.4, 13.1], [147.4, 14.5], [147.9, 16], [148, 17.6], [147.6, 19.2], [146.9, 20.7], [145.8, 22.2], [144.6, 23.5], [143.6, 24.6], [142.9, 25.8]] as Pt[]).map(pac).reverse(); // begins in the north
const N = 60, KM = 2550;
const ARC: Pt[] = (() => { const seg = AXIS.slice(1).map((p, i) => Math.hypot(p[0] - AXIS[i][0], p[1] - AXIS[i][1])), L = seg.reduce((a, b) => a + b, 0); return Array.from({ length: N + 1 }, (_, i) => { let q = (i / N) * L, k = 0; while (k < seg.length - 1 && q > seg[k]) q -= seg[k++]; const u = q / seg[k]; return [mix(AXIS[k][0], AXIS[k + 1][0], u), mix(AXIS[k][1], AXIS[k + 1][1], u)] as Pt; }); })();
const TURN = ARC.slice(1).map((p, i) => Math.atan2(p[1] - ARC[i][1], p[0] - ARC[i][0])).map((a) => (a < -0.5 ? a + 2 * Math.PI : a)), STEP = ARC.slice(1).map((p, i) => Math.hypot(p[0] - ARC[i][0], p[1] - ARC[i][1]));
const FLAT = Math.atan2(DEN[1] - NYC[1], DEN[0] - NYC[0]) + (DEN[1] < NYC[1] ? 2 * Math.PI : 0), MID = ARC[Math.round(N * 0.46)];
export const MAP: World = { the_crease: { x: MID[0], y: MID[1], z: 0.45, at: [0.67, 0.53] }, new_york_denver: { x: (NYC[0] + DEN[0]) / 2, y: (NYC[1] + DEN[1]) / 2, z: 0.47, at: [0.5, 0.52] } };

const SEAFLOOR: Relief = { w: 1700, h: 600, seed: 11, size: 80, cols: ["#0C2233", "#12304A", "#1B4663", "#2A5F7C"], ridge: 0.35, relief: 0.8 }, SOIL: Relief = { w: 900, h: 560, seed: 5, size: 60, cols: ["#4E6355", "#6B7F66", "#8C9A78", "#B4AE8A"], ridge: 0.4, relief: 0.6 };
const P = (a: number[][], pr = us) => a.map((p) => pr(p as Pt));
const north = USA.slice(0, USA.findIndex((p) => p[0] === -67) + 1), south = USA.slice(USA.findIndex((p) => p[0] === -97.3), USA.findIndex((p) => p[0] === -117.1) + 1);
const CANADA = P([...[...north].reverse(), [-125.5, 50], [-128, 51], [-133, 56], [-140, 60], [-140, 69], [-115, 68], [-95, 69], [-94, 61], [-93, 58.8], [-85, 55.3], [-82.3, 52.9], [-79.5, 51.5], [-79, 54.5], [-77, 57], [-78, 62], [-70, 61], [-65, 59], [-61.5, 56], [-56, 52], [-60, 50.2], [-66, 50.2], [-70, 47.3], [-66, 49], [-64.3, 48.3], [-65, 47], [-64, 46], [-61, 45.7], [-64, 44.5], [-66, 43.6], [-66.2, 45.1]]);
const MEXICO = P([...south, [-115.9, 30.3], [-114.2, 28], [-112.2, 25.5], [-110, 23], [-110.5, 24.5], [-112.5, 28], [-114.7, 31.6], [-112.8, 31], [-110.5, 27.3], [-108, 25], [-105.5, 22.5], [-105.5, 20], [-102, 18], [-97, 16], [-94, 16.2], [-90, 14], [-88, 16], [-87.5, 18.5], [-87, 21.4], [-90, 21.2], [-90.8, 19], [-92, 18.5], [-95, 18.8], [-97.2, 21], [-97.8, 23]]);
const LAKES = [[[-92, 46.7], [-90, 47.6], [-88, 48.7], [-86, 48.7], [-84.8, 46.9], [-86.5, 46.5], [-88.3, 47.2], [-90.5, 46.7]], [[-87.8, 42], [-87.8, 43.5], [-87.2, 45], [-86, 46], [-85, 45.8], [-86.3, 44.5], [-86.4, 43], [-87, 41.7]], [[-84.6, 45.8], [-83, 46.1], [-80.5, 45.8], [-80, 44.6], [-81.6, 44.6], [-82, 43.1], [-82.6, 43.9], [-83.6, 43.8], [-83.4, 45]], [[-83.3, 41.8], [-82.4, 41.5], [-79, 42.8], [-80.5, 42.7], [-82.4, 42.2]], [[-79.7, 43.3], [-77, 43.3], [-76.3, 43.6], [-76.8, 44.1], [-79, 43.8]]].map((q) => round(P(q))).join("");
const RIVERS = [[[-90.1, 29.3], [-91.2, 31], [-90.8, 33.5], [-89.6, 36], [-89.2, 37], [-90.3, 38.8], [-91.2, 41], [-91.2, 43.5], [-93.2, 45]], [[-90.3, 38.8], [-94.6, 39.1], [-96, 41.3], [-98.5, 42.8], [-100.8, 45], [-103, 48]], [[-89.2, 37], [-87.5, 37.9], [-84.5, 39.1], [-81.5, 39.3], [-80, 40.5]]].map((q) => smooth(P(q))).join("");
const PEAKS = Array.from({ length: 46 }, (_, i) => { const u = random(`pk${i}`), la = 32.5 + 16 * u, lo = -105.9 - 1.1 * (la - 38) * 0.6 - 7 * random(`pl${i}`) ** 1.4; return [...us([lo, la]), 38 + 44 * random(`ph${i}`)]; }).sort((a, b) => a[1] - b[1]);
const LUZON = [[120.6, 18.5], [122.2, 18.5], [122.2, 17], [121.4, 15.7], [121.8, 14.2], [123.8, 13.8], [124.1, 12.6], [122.6, 13.5], [121, 13.7], [120.6, 14.8], [119.9, 15.8], [120.4, 16.6]], VIS = [[124.3, 12.5], [125.3, 12.5], [125.7, 11.1], [125, 10.1], [124.4, 11.4]], MIND = [[125.4, 9.8], [126.3, 8.2], [126.5, 7], [125.6, 5.7], [124, 6.9], [122, 7], [123.4, 8.6]], TAIWAN = [[121.5, 25.2], [121.9, 24.8], [120.9, 22], [120.1, 23]];
const PHIL = [LUZON, VIS, MIND, TAIWAN].map((q) => round(P(q, pac))).join("");
// the islands of the arc: Guam, Rota, Tinian, Saipan and the small volcanoes north of them [lon, lat, size km]
const ISLES = [[145.21, 14.15, 9], [145.63, 15.0, 10], [145.75, 15.19, 11], [145.66, 16.35, 7], [145.78, 17.31, 7], [145.83, 17.6, 7], [145.8, 18.11, 9], [145.67, 18.77, 8], [145.4, 19.69, 7], [144.89, 20.54, 7], [141.32, 24.78, 8], [138.13, 9.53, 11], [134.55, 7.5, 13], [151.85, 7.4, 9]].map(([lo, la, r]) => [...pac([lo, la]), r]);
const [GX, GY] = pac([144.79, 13.44]), GUAM = ([[14, -24], [20, -16], [8, 0], [4, 14], [-6, 22], [-12, 14], [-6, 2], [-10, -4], [4, -14]] as Pt[]).map(([x, y]): Pt => [GX + x * 1.5, GY + y * 1.5]);
const RIDGE = ([[144.0, 12.8], [144.8, 13.44], [145.7, 15.1], [145.9, 17.3], [145.7, 18.8], [144.8, 20.6], [143.4, 22.6], [141.6, 24.7], [140.6, 27]] as Pt[]).map(pac);

/** the trench at u = 0 (lying in the sea) .. 1 (a straight line), its northern end at p, tilted by `tilt` */
const ribbon = (p: Pt, u: number, tilt: number): Pt[] => { let [x, y] = p; const o: Pt[] = [p]; for (let i = 0; i < N; i++) { const a = mix(TURN[i], FLAT, u) + tilt, s = mix(STEP[i], KM / N, u); x += Math.cos(a) * s; y += Math.sin(a) * s; o.push([x, y]); } return o; };
const useLine = () => { const f = useCurrentFrame(), up = c("Lay"), ny = c("New York"), fly = ramp(f, up + 2, ny), u = ramp(f, up + 4, ny - 4), tilt = -0.2 * ramp(f, up + 10, ny - 10) * (1 - ramp(f, ny - 2, c("Denver") - 6, (t) => t * t)); return { f, fly, pts: ribbon([mix(ARC[0][0], NYC[0], fly), mix(ARC[0][1], NYC[1], fly) - 420 * Math.sin(Math.PI * fly)], u, tilt), lift: Math.sin(Math.PI * clamp01(fly * 0.96 + 0.02)) * ramp(f, up, up + 8) + Math.abs(tilt) }; };
const Water: React.FC = () => <>{Array.from({ length: 30 }, (_, i) => <path key={`v${i}`} d={`M${-3000 + i * 450} -2600V2600`} stroke="#9CCBE0" strokeWidth={3} opacity={0.12} />)}{Array.from({ length: 10 }, (_, i) => <path key={`h${i}`} d={`M-3600 ${-2025 + i * 450}H8600`} stroke="#9CCBE0" strokeWidth={3} opacity={0.12} />)}</>;
const Marianas: React.FC = () => {
  const px = usePx(), arc = useMemo(() => smooth(ARC), []), rid = useMemo(() => smooth(RIDGE), []);
  return <g strokeLinecap="round" fill="none">
    <path d={rid} stroke="#3E7894" strokeWidth={190} opacity={0.28} /><path d={rid} stroke="#5B97AE" strokeWidth={90} opacity={0.3} />
    <path d={arc} stroke="#06131F" strokeWidth={170} opacity={0.32} /><path d={arc} stroke="#040D16" strokeWidth={104} opacity={0.6} /><path d={arc} stroke="#02070D" strokeWidth={52} opacity={0.9} />
    <path d={PHIL} fill="#7E9070" stroke="#DCE6C8" strokeWidth={4 * px} />
    {ISLES.map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r * 2.9} fill="#8FD0DE" opacity={0.35} /><circle cx={x} cy={y} r={r * 1.35} fill="#C6CF9A" stroke="#F4F1DC" strokeWidth={3} /></g>)}
    <path d={round(GUAM)} stroke="#8FD0DE" strokeWidth={34} opacity={0.4} /><path d={round(GUAM)} fill="#C6CF9A" stroke="#F4F1DC" strokeWidth={5} />
  </g>;
};
const States: React.FC = () => {
  const px = usePx(), all = useMemo(() => round(P(USA as number[][])), []);
  return <><path d={round(CANADA) + round(MEXICO)} fill="#3F5559" stroke="#8FA8A8" strokeOpacity={0.4} strokeWidth={3 * px} strokeLinejoin="round" /><path d={all} fill="none" stroke="#7FC0D6" strokeWidth={70} opacity={0.16} strokeLinejoin="round" /><path d={all} fill="#7D8B69" /></>;
};
const Lines: React.FC = () => {
  const px = usePx(), all = useMemo(() => round(P(USA as number[][])), []);
  return <><path d={all} fill="none" stroke="#F0EAD0" strokeWidth={5 * px} strokeLinejoin="round" /><path d={RIVERS} fill="none" stroke="#8CC4DA" strokeWidth={4 * px} opacity={0.75} strokeLinecap="round" /><path d={LAKES} fill="#1B4663" stroke="#CFE3E2" strokeWidth={3 * px} />
    {PEAKS.map(([x, y, h], i) => <g key={i}><path d={`M${x - h * 0.8} ${y}L${x} ${y - h * 1.35}L${x + h * 0.8} ${y}Z`} fill="#8E8468" /><path d={`M${x} ${y - h * 1.35}L${x + h * 0.8} ${y}H${x + h * 0.1}Z`} fill="#5E5948" /><path d={`M${x} ${y - h * 1.35}l${h * 0.26} ${h * 0.44}l${-h * 0.24} ${-h * 0.06}l${-h * 0.26} ${h * 0.08}Z`} fill="#F6F3EA" /></g>)}</>;
};
const Trail: React.FC = () => {
  const px = usePx(), { f, pts, lift } = useLine(), k = ramp(f, 4, e("two and a half thousand"), lin), d = poly(pts, false), pulse = 0.5 + 0.5 * Math.sin(f / 7);
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {lift > 0.02 ? <path d={d} transform={`translate(${60 * lift} ${150 * lift})`} stroke="#02080E" strokeWidth={44} opacity={0.4} /> : null}
    <g><path d={d} stroke={AMBER} strokeWidth={34 * px} opacity={0.16 + 0.1 * pulse} pathLength={1} strokeDasharray={`${k} 1.01`} /><path d={d} stroke={EDGE} strokeWidth={20 * px} pathLength={1} strokeDasharray={`${k} 1.01`} /><path d={d} stroke={AMBER} strokeWidth={12 * px} pathLength={1} strokeDasharray={`${k} 1.01`} /><path d={d} stroke="#FFE9B8" strokeWidth={3.5 * px} pathLength={1} strokeDasharray={`${k} 1.01`} /></g>
  </g>;
};
const Pins: React.FC = () => {
  const cam = useCam(), f = useCurrentFrame();
  return <Marks>{([[NYC, c("New York")], [DEN, c("Denver")]] as [Pt, number][]).map(([p, t], i) => { const q = cam.at(p), s = springAt(f, t - 4, 12, 190), r = ramp(f, t, t + 22, out3); return s <= 0 ? null : <g key={i} transform={`translate(${q.x} ${q.y})`}><circle r={24 + 100 * r} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - r)} /><circle r={19 * s} fill="#FFFFFF" stroke={EDGE} strokeWidth={6} /><circle r={9 * s} fill="#D8432E" /></g>; })}</Marks>;
};
const Names: React.FC = () => {
  const cam = useCam(), f = useCurrentFrame(), one = f < c("Lay") - 1, a = cam.at([-1190, -190]), n = cam.at(NYC), d = cam.at(DEN), t = e("two and a half thousand"), km = Math.round(KM * ramp(f, c("about"), t - 1, out3));
  return one ? <><Label x={a.x} y={a.y} size={96} at={c("Mariana")} /><Label i={1} x={a.x} y={a.y + 138} size={136} at={c("about") - 2} color={AMBER} text={`${km.toString().replace(/\B(?=(\d{3})+$)/g, ",")} km`} /></> : <><Label x={Math.min(n.x, 1545)} y={n.y - 96} size={92} at={c("New York") - 3} /><Label i={1} x={d.x} y={d.y - 96} size={92} at={c("Denver") - 3} /></>;
};
const Clip: React.FC<{ children: React.ReactNode }> = ({ children }) => { const cam = useCam(), d = poly((USA as Pt[]).map((p) => { const q = cam.at(us(p)); return [q.x, q.y]; })); return <div style={{ position: "absolute", inset: 0, clipPath: `path("${d}")` }}>{children}</div>; };
export const TrenchMap: React.FC = () => <Rig world={MAP} ease={0.95}>
  <Ground look={SEAFLOOR} x={-3300} y={-2150} ww={11200} />
  <Layer><Water /><Marianas /><States /></Layer>
  <Clip><Ground look={SOIL} x={us([-126, 40])[0] - 150} y={-1500} ww={5200} o={0.9} /></Clip>
  <Layer><Lines /><Trail /></Layer>
  <Pins /><Names />
</Rig>;
