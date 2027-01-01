import React from "react";
import { useCurrentFrame } from "remotion";
import { headOf, Man, type Look, type P2, type Pose, WALSH } from "../../../templates/remotion/PosedMan";
import { Label as Words, useBeat } from "../../../templates/remotion/Rig";
import { cue, cueEnd } from "./film";

export const AMBER = "#FFC21A", lin = (t: number) => t, n3 = (v: number) => Number(v.toFixed(3));
export const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
/** a label that belongs to one beat of its act only */
export const Label: React.FC<React.ComponentProps<typeof Words> & { on: string }> = ({ on, ...p }) => (useBeat().id === on ? <Words {...p} /> : null);

export const MINER: Look = { ...WALSH, top: "#E0702A", topDark: "#A94A17", legs: "#3E5878", legsDark: "#293C55" }, MINER2: Look = { ...MINER, top: "#3F6E8F", topDark: "#2A4C66", legs: "#4B4A52", legsDark: "#33323A", skin: "#8F5A3C", hair: "#1A1210" }, MINER3: Look = { ...MINER, top: "#D9B23A", topDark: "#A07F1F", skin: "#C98F6B" };
export const WHO = [MINER, MINER2, MINER3];
export const stand = (x: number, y: number, dir: 1 | -1 = 1, up = 0): Pose => ({ hip: [x, y - 0.88], lean: 2, dir, hands: [[x - 0.1 * dir, y - 0.85 - 1.15 * up], [x + (0.22 + 0.1 * up) * dir, y - 0.85 - 1.2 * up]], feet: [[x - 0.12, y - 0.02], [x + 0.13, y - 0.02]], elbows: [dir, dir] });
export const run = (x: number, y: number, ph: number, dir: 1 | -1 = 1): Pose => { const s = Math.sin(ph), c = Math.cos(ph); return { hip: [x, y - 0.86 - 0.05 * Math.abs(c)], lean: 16, dir, hands: [[x + (0.25 + 0.3 * s) * dir, y - 1.12], [x + (0.25 - 0.3 * s) * dir, y - 1.12]], feet: [[x + 0.42 * s * dir, y - 0.03 - 0.28 * Math.max(0, c)], [x - 0.42 * s * dir, y - 0.03 - 0.28 * Math.max(0, -c)]], elbows: [-dir, -dir] }; };
/** a miner: a man with a hard hat and its lamp */
export const Miner: React.FC<{ who: Look; pose: Pose; lamp?: number; blink?: boolean }> = ({ who, pose, lamp = 1, blink }) => {
  const h: P2 = headOf(pose, who), d = pose.dir;
  return <g><defs><linearGradient id="beamfade"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></linearGradient></defs><Man who={who} pose={pose} blink={blink} /><g transform={`translate(${n3(h[0])} ${n3(h[1])}) scale(${d} 1)`}><path d="M-.115 -.05Q-.11 -.175 .01 -.178Q.115 -.172 .118 -.055L.17 -.045V-.03H-.115Z" fill="#F4C431" stroke="#8A6510" strokeWidth={0.012} /><circle cx={0.115} cy={-0.1} r={0.032} fill="#FFF6D8" />{lamp > 0 ? <><circle cx={0.115} cy={-0.1} r={0.16} fill="#FFE9A8" opacity={0.35 * lamp} /><path d="M.12 -.1L3.4 -.75V.75Z" fill="url(#beamfade)" opacity={0.55 * lamp} /></> : null}</g></g>;
};
export const useT = (s: string) => { const f = useCurrentFrame(); return { f, ...cx(s) }; };
/** the drill rig in side view, metres, foot of its hull at 0,0 */
export const RigDraw: React.FC<{ pale?: boolean }> = ({ pale }) => {
  const z0 = -6.4, z1 = -48, at = (z: number) => 4.6 + (1.1 - 4.6) * ((z - z0) / (z1 - z0)), lv = Array.from({ length: 10 }, (_, i) => z0 + ((z1 - z0) * i) / 9), red = pale ? "#F4EFE4" : "#D23A28", wh = pale ? "#F4EFE4" : "#F2EFE6", ye = pale ? "#F4EFE4" : "#F0B02A";
  return <g strokeLinecap="round" strokeLinejoin="round">
    {[-12, -4, 4, 12].map((x) => <rect key={x} x={x - 0.5} y={0} width={1} height={6} fill="#7E868C" />)}<rect x={-15} y={-2.4} width={30} height={2.4} fill={pale ? wh : "#9B4A2A"} /><rect x={-15.2} y={-2.9} width={30.4} height={0.6} fill={wh} />
    <path d="M-6 -2.9V-6.2M0 -2.9V-6.2M6 -2.9V-6.2M-6 -2.9L0 -6.2L6 -2.9" stroke={ye} strokeWidth={0.5} fill="none" /><rect x={-7} y={-6.7} width={14} height={0.5} fill="#4A4742" />
    <rect x={-14} y={-7} width={6} height={4.1} fill={wh} /><path d="M-13 -5.9h1.1v1.2h-1.1zM-11.2 -5.9h1.1v1.2h-1.1z" fill="#22323C" /><rect x={9} y={-6.2} width={5} height={3.3} fill={wh} /><path d="M12.5 -6V-10L23 -18L23 -11" stroke={ye} strokeWidth={0.45} fill="none" />
    <path d={lv.slice(0, -1).map((a, i) => { const b = lv[i + 1], p = at(a), q = at(b); return `M${-p} ${a}L${q} ${b}M${p} ${a}L${-q} ${b}M${-q} ${b}H${q}`; }).join("")} stroke={wh} strokeWidth={0.26} fill="none" /><path d={`M-4.6 ${z0}L-1.1 ${z1}M4.6 ${z0}L1.1 ${z1}`} stroke={red} strokeWidth={0.6} /><rect x={-1.8} y={z1 - 1.2} width={3.6} height={1.2} fill={ye} /><path d={`M0 ${z1}V-6.6`} stroke="#8B9299" strokeWidth={0.3} />
    {[-15, -24, -33, -42].map((z) => <g key={z}><circle cx={at(z)} cy={z} r={0.45} fill="#FFE3A0" /><circle cx={-at(z)} cy={z} r={0.45} fill="#FFE3A0" /></g>)}
  </g>;
};
