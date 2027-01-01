import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { useCam } from "../../../templates/remotion/Rig";
import { clamp01, mix, TAU } from "../../../templates/remotion/math";
import { lerpC } from "../../../templates/remotion/shorts/scene";

// Part A: the water round the opened ship, drawn over the whole screen, and the sky when the surface is near.
/** a colour from a row of [position, colour] */
export const rampC = (stops: [number, string][], t: number) => { let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const [a, b] = [stops[i], stops[i + 1]]; return lerpC(a[1], b[1], clamp01((t - a[0]) / (b[0] - a[0]))); };
const SNOW = Array.from({ length: 70 }, (_, i) => ({ x: random(`snx${i}`), y: random(`sny${i}`), p: random(`snp${i}`), r: 1.3 + 2.6 * random(`snr${i}`), k: 0.4 + 0.9 * random(`snk${i}`) }));
/** Specks in the water that part when the camera comes closer. run: metres of water that have streamed down past the ship, speed: metres a frame (they stretch into streaks). */
export const Snow: React.FC<{ o?: number; color?: string; run?: number; speed?: number }> = ({ o = 0.6, color = "#CFEAF2", run = 0, speed = 0 }) => {
  const cam = useCam(), f = useCurrentFrame(), { view: v, W, H } = cam, lz = Math.log2(v.z) * 0.55;
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><g stroke={color} strokeLinecap="round">{SNOW.map((s, i) => { const t = (((s.p + lz * s.k * 0.6) % 1) + 1) % 1, S = 0.55 * 3.2 ** t, w = (q: number) => (((q % 1) + 1) % 1) - 0.5, x = W / 2 + w(s.x - v.x * 0.05 * s.k + 0.02 * Math.sin(f / 60 + i)) * W * 1.5 * S, y = H / 2 + w(s.y - v.y * 0.09 * s.k + run * 0.045 * s.k + f * 0.0003) * H * 1.6 * S, L = Math.min(260, speed * 70 * s.k * S); return <path key={i} d={`M${x.toFixed(1)} ${(y - L).toFixed(1)}V${y.toFixed(1)}`} strokeWidth={s.r * S * 1.6} opacity={o * Math.sin(Math.PI * t) * (L > 30 ? 0.6 : 1)} />; })}</g></svg>;
};
/** The deep or the bright sea over the whole frame. deep: 0 clear light blue, 1 black deep. glow: a paler heart behind the subject. */
export const Sea: React.FC<{ deep: number; glow?: number; rays?: number; warm?: number }> = ({ deep, glow = 0.5, rays = 0, warm = 0 }) => {
  const { W, H } = useCam(), f = useCurrentFrame(), id = useId().replace(/\W/g, ""), c = (s: [number, string][]) => rampC(s, deep);
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><defs>
    <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lerpC(c([[0, "#C9ECF3"], [0.35, "#58B7D2"], [0.7, "#1B5E80"], [1, "#0B2A3E"]]), "#FFE2A8", warm * 0.35)} /><stop offset="0.55" stopColor={c([[0, "#97D2E3"], [0.35, "#2F8DB0"], [0.7, "#114362"], [1, "#081E2F"]])} /><stop offset="1" stopColor={c([[0, "#6DB6D0"], [0.35, "#176284"], [0.7, "#082A42"], [1, "#030D17"]])} /></linearGradient>
    <radialGradient id={`${id}g`}><stop offset="0" stopColor={c([[0, "#FFFFFF"], [0.35, "#A8E6F2"], [1, "#3C8FB0"]])} stopOpacity={0.75} /><stop offset="1" stopColor={c([[0, "#FFFFFF"], [0.35, "#A8E6F2"], [1, "#3C8FB0"]])} stopOpacity={0} /></radialGradient><linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF8DC" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF8DC" stopOpacity={0} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#${id}a)`} /><ellipse cx={W / 2} cy={H * 0.45} rx={W * 0.62} ry={H * 0.66} fill={`url(#${id}g)`} opacity={glow} />
    {rays > 0 ? <g opacity={rays}>{[0, 1, 2, 3, 4, 5].map((i) => { const x = 130 + i * 330 + 40 * Math.sin(f / 50 + i * 1.7), w = 70 + 50 * ((i * 7) % 3); return <path key={i} d={`M${x} -20h${w}l${-260 - w * 0.4} ${H * (0.75 + 0.12 * (i % 3))}h${-w * 1.7}Z`} fill={`url(#${id}r)`} opacity={0.45 + 0.2 * Math.sin(f / 23 + i * 2)} />; })}</g> : null}
  </svg>;
};
const CLOUD = "M-150 30Q-190 -20 -120 -40Q-90 -100 -20 -76Q40 -120 90 -66Q160 -66 160 -10Q190 26 150 30Z";
/** Sky over the surface and the waves. y: the surface in metres (ship's axes). phase: 0 noon, 0.25 sunset, 0.5 midnight, 0.75 sunrise, 1 noon. gold: morning gold laid over the day. */
export const Sky: React.FC<{ y: number; phase?: number; gold?: number }> = ({ y, phase = 0, gold = 0 }) => {
  const cam = useCam(), { W, H } = cam, f = useCurrentFrame(), id = useId().replace(/\W/g, ""), Y = Math.min(H + 80, cam.at([0, y], 0).y); if (Y < -40) return null;
  const p = ((phase % 1) + 1) % 1, c = (s: string[]) => rampC(s.map((q, i) => [i / 4, q]), p), day = 0.5 + 0.5 * Math.cos(p * TAU), night = clamp01((0.45 - day) * 4);
  const hi = lerpC(c(["#4FA3DA", "#4A4C86", "#060B1E", "#5C5C92", "#4FA3DA"]), "#5E9CC6", gold), lo = lerpC(c(["#CFEBF5", "#FF9A52", "#16233F", "#FFB978", "#CFEBF5"]), "#FFD48C", gold), a = (p + 0.0) * TAU, sx = gold > 0 ? W * 0.2 : W / 2 + Math.sin(a) * W * 0.44, sy = gold > 0 ? Y - 250 : Y + 40 - Math.cos(a) * Math.min(Y * 0.8, 420);
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><defs><linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1="0" y1={Y - 900} x2="0" y2={Y}><stop offset="0" stopColor={hi} /><stop offset="1" stopColor={lo} /></linearGradient><radialGradient id={`${id}u`}><stop offset="0" stopColor="#FFF6D8" stopOpacity={1} /><stop offset="0.16" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="0.2" stopColor="#FFDE94" stopOpacity={0.5} /><stop offset="1" stopColor="#FFCB6E" stopOpacity={0} /></radialGradient><clipPath id={`${id}c`}><rect width={W} height={Math.max(0, Y)} /></clipPath></defs>
    <g clipPath={`url(#${id}c)`}><rect width={W} height={Math.max(0, Y)} fill={`url(#${id}s)`} />
      {night > 0 ? <g fill="#FFF" opacity={night}>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={random(`tx${i}`) * W} cy={random(`ty${i}`) * Math.max(0, Y)} r={1.5 + 2 * random(`tr${i}`)} opacity={0.4 + 0.6 * random(`to${i}`)} />)}</g> : null}
      <circle cx={sx} cy={sy} r={290} fill={`url(#${id}u)`} />
      <g fill={lerpC(lo, "#FFFFFF", 0.55 * day)} opacity={0.35 + 0.5 * day}>{[[300, 0.75, 1.1], [1000, 0.5, 0.9], [1640, 0.72, 1.3]].map(([x, k, s], i) => <path key={i} d={CLOUD} transform={`translate(${(x + f * 0.4 * s - cam.view.x * 6).toFixed(1)} ${(Y * k - 60).toFixed(1)}) scale(${s})`} />)}</g>
    </g></svg>;
};
/** The surface in front of the ship: a thin veil of water over all that lies under it, with a bright wave line. */
export const Waves: React.FC<{ y: number; phase?: number; gold?: number; veil?: number; amp?: number }> = ({ y, phase = 0, gold = 0, veil = 0.2, amp = 0.16 }) => {
  const cam = useCam(), { W, H } = cam, f = useCurrentFrame(), q = cam.at([0, y]), id = useId().replace(/\W/g, ""), day = 0.5 + 0.5 * Math.cos(phase * TAU); if (q.y > H + 60 || q.y < -120) return null;
  const line = (dy: number, k: number, s: number) => Array.from({ length: 65 }, (_, i) => { const x = (i / 64) * W, wx = (x - q.x) / q.s; return `${i ? "L" : "M"}${x.toFixed(1)} ${(q.y + dy + q.s * amp * k * (Math.sin(wx * 0.9 * s + f / 13) + 0.5 * Math.sin(wx * 2.1 * s - f / 9))).toFixed(1)}`; }).join(""), tone = lerpC(lerpC("#123A5A", "#3FB2D2", day), "#58B4C4", gold);
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><defs><linearGradient id={`${id}v`} gradientUnits="userSpaceOnUse" x1="0" y1={q.y} x2="0" y2={q.y + 420}><stop offset="0" stopColor={tone} stopOpacity={veil + 0.35} /><stop offset="1" stopColor={tone} stopOpacity={veil} /></linearGradient></defs>
    <path d={`${line(0, 1, 1)}L${W} ${H}L0 ${H}Z`} fill={`url(#${id}v)`} /><path d={line(0, 1, 1)} fill="none" stroke={lerpC(lerpC("#8FB4CC", "#FFFFFF", day), "#FFF3D0", gold)} strokeWidth={Math.max(4, mix(4, 9, clamp01(q.s / 200)))} strokeLinecap="round" /><path d={line(q.s * 0.3, 0.7, 1.4)} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3} /></svg>;
};
