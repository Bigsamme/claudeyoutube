import React, { useId } from "react";
import { random } from "remotion";
import { usePx } from "../../../templates/remotion/Rig";
import { clamp01, mix } from "../../../templates/remotion/math";
import { lerpC } from "../../../templates/remotion/shorts/scene";
import { Ship, SHIP } from "./Ship";

// Part A: the opened Trieste (metres, same axes as Ship.tsx) and the two men in her. Everything a pure function of the props.
export type P2 = [number, number];
const n = (v: number) => Number(v.toFixed(4));
export const pathOf = (p: P2[], close = false) => "M" + p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L") + (close ? "Z" : "");

// ---------------------------------------------------------------- the men
export type Look = { top: string; topDark: string; legs: string; legsDark: string; hair: string; skin: string; k: number; bald: boolean };
export const WALSH: Look = { top: "#C2A673", topDark: "#93794C", legs: "#A48A5A", legsDark: "#78623D", hair: "#2B1C15", skin: "#E3AC86", k: 1, bald: false };
export const PICCARD: Look = { top: "#33435A", topDark: "#212D3F", legs: "#5A5A62", legsDark: "#3D3D45", hair: "#5B4634", skin: "#EBBB97", k: 1.08, bald: true };
/** the joint between A and B with two bones; bend: which side it goes to */
const joint = (A: P2, B: P2, a: number, b: number, bend: number): [P2, P2] => {
  const dx = B[0] - A[0], dy = B[1] - A[1], d0 = Math.hypot(dx, dy) || 1e-6, d = Math.min(d0, (a + b) * 0.999), ux = dx / d0, uy = dy / d0, q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q)) * bend;
  return [[A[0] + ux * q - uy * h, A[1] + uy * q + ux * h], [A[0] + ux * d, A[1] + uy * d]];
};
export type Pose = { hip: P2; lean: number; dir: 1 | -1; hands: [P2, P2]; feet: [P2, P2]; nod?: number; /** knees and elbows bend to the other side */ knees?: [number, number]; elbows?: [number, number] };
export const mixPose = (a: Pose, b: Pose, t: number): Pose => { const m = (p: P2, q: P2): P2 => [mix(p[0], q[0], t), mix(p[1], q[1], t)]; return { ...(t < 0.5 ? a : b), hip: m(a.hip, b.hip), lean: mix(a.lean, b.lean, t), nod: mix(a.nod ?? 0, b.nod ?? 0, t), hands: [m(a.hands[0], b.hands[0]), m(a.hands[1], b.hands[1])], feet: [m(a.feet[0], b.feet[0]), m(a.feet[1], b.feet[1])] }; };
export const headOf = (p: Pose, who: Look): P2 => { const a = (p.lean * Math.PI) / 180, L = 0.5 * who.k; return [p.hip[0] + Math.sin(a) * L * p.dir + (0.03 + Math.sin(a * 0.7) * 0.2) * p.dir, p.hip[1] - Math.cos(a) * L - 0.2 * Math.cos(a * 0.7) * who.k]; };
/** A man about 1.78 m tall (times who.k), given by hips, hands and feet: arms and legs find their own joints. */
export const Man: React.FC<{ who: Look; pose: Pose; blink?: boolean; hold?: boolean }> = ({ who, pose: p, blink, hold }) => {
  const k = who.k, a = (p.lean * Math.PI) / 180, S: P2 = [p.hip[0] + Math.sin(a) * 0.5 * k * p.dir, p.hip[1] - Math.cos(a) * 0.5 * k], H = headOf(p, who), D = p.dir, kn = p.knees ?? [-D, -D], el = p.elbows ?? [D, D];
  const arm = (i: 0 | 1) => { const s: P2 = [S[0] + (i ? 0.02 : -0.03) * D, S[1] + 0.05], [e, h] = joint(s, p.hands[i], 0.29 * k, 0.27 * k, el[i]), c = i ? who.top : who.topDark, w = 0.082 * k; return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={pathOf([s, e, h])} stroke={i ? who.topDark : "#15181F"} strokeOpacity={0.6} strokeWidth={w + 0.014} /><path d={pathOf([s, e, h])} stroke={c} strokeWidth={w} /><path d={pathOf([s, e])} stroke="#FFF" strokeOpacity={i ? 0.12 : 0} strokeWidth={w * 0.4} transform={`translate(${-0.012} ${-0.012})`} />{hold && i ? null : <Hand at={h} from={e} skin={i ? who.skin : lerpC(who.skin, "#4A3028", 0.28)} />}</g>; };
  const leg = (i: 0 | 1) => { const [q, h] = joint(p.hip, p.feet[i], 0.44 * k, 0.43 * k, kn[i]), c = i ? who.legs : who.legsDark; return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={pathOf([p.hip, q, h])} stroke="#15181F" strokeOpacity={0.45} strokeWidth={0.135} /><path d={pathOf([p.hip, q])} stroke={c} strokeWidth={0.125} /><path d={pathOf([q, h])} stroke={c} strokeWidth={0.1} /><path d={`M${n(h[0] - 0.045)} ${n(h[1] - 0.02)}h.09q${0.02 * D} .0 ${0.02 * D} .06h-.13z`} fill="#1C1A1E" transform={D < 0 ? `translate(${n(-0.03)} 0)` : undefined} /><path d={`M${n(h[0] - 0.04 * D)} ${n(h[1] + 0.03)}h${0.14 * D}`} stroke="#1C1A1E" strokeWidth={0.06} /></g>; };
  return <g>
    {arm(0)}{leg(0)}
    <path d={pathOf([[S[0] + 0.01 * D, S[1]], H])} stroke={lerpC(who.skin, "#5A3526", 0.25)} strokeWidth={0.085} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0], p.hip[1] - 0.02], [S[0], S[1] + 0.09]])} stroke="#15181F" strokeOpacity={0.45} strokeWidth={0.262 * k} strokeLinecap="round" /><path d={pathOf([[p.hip[0], p.hip[1] - 0.02], [S[0], S[1] + 0.09]])} stroke={who.top} strokeWidth={0.245 * k} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0] - 0.07 * D, p.hip[1] - 0.02], [S[0] - 0.07 * D, S[1] + 0.09]])} stroke={who.topDark} strokeOpacity={0.55} strokeWidth={0.1 * k} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0] - 0.09 * D, p.hip[1] - 0.04], [p.hip[0] + 0.12 * D, p.hip[1] - 0.05]])} stroke="#2A2320" strokeWidth={0.035} />
    {who.bald ? <path d={`M${n(S[0] - 0.06)} ${n(S[1] - 0.015)}q.06 .045 .12 0`} stroke="#DDE3E8" strokeWidth={0.028} fill="none" strokeLinecap="round" /> : <path d={`M${n(S[0] - 0.05)} ${n(S[1] - 0.02)}l${0.09 * D} .06l${0.02 * D} -.07`} stroke={who.topDark} strokeWidth={0.02} fill="none" />}
    {leg(1)}
    <g transform={`translate(${n(H[0])} ${n(H[1])}) rotate(${(p.nod ?? 0) * D}) scale(${D * k} ${k})`}>
      <path d="M-.07 -.03Q-.075 -.115 .005 -.118Q.078 -.115 .08 -.04L.083 -.01L.104 .022L.083 .03L.078 .062Q.07 .102 .03 .104Q-.02 .1 -.045 .06Q-.07 .03 -.07 -.03Z" fill={who.skin} /><path d="M-.07 -.03Q-.07 .03 -.045 .06Q-.02 .1 .03 .104Q-.005 .07 -.012 .02Q-.02 -.04 -.01 -.1Q-.07 -.09 -.07 -.03Z" fill="#8A4A32" opacity={0.28} />
      {who.bald ? <path d="M-.052 .045Q-.095 .01 -.084 -.05Q-.075 -.125 .0 -.127Q.035 -.13 .055 -.112Q.02 -.105 .005 -.085Q-.022 -.06 -.018 -.02L-.034 -.018L-.032 .02Z" fill={who.hair} /> : <path d="M-.05 .045Q-.095 .01 -.086 -.05Q-.08 -.135 .01 -.136Q.075 -.135 .088 -.082Q.082 -.055 .074 -.06Q.03 -.082 -.006 -.066Q-.018 -.045 -.016 -.015L-.034 -.015L-.03 .02Z" fill={who.hair} />}
      <ellipse cx={-0.022} cy={0.006} rx={0.015} ry={0.024} fill={lerpC(who.skin, "#8A4A32", 0.25)} />{blink ? <path d="M.04 -.012h.028" stroke="#2A1A16" strokeWidth={0.007} /> : <ellipse cx={0.055} cy={-0.012} rx={0.0075} ry={0.011} fill="#20161A" />}<path d="M.034 -.036Q.055 -.046 .074 -.034" stroke={who.hair} strokeWidth={0.011} fill="none" strokeLinecap="round" /><path d="M.044 .063Q.06 .068 .076 .06" stroke="#8A3F34" strokeWidth={0.008} fill="none" strokeLinecap="round" />
    </g>
    {arm(1)}
  </g>;
};
const Hand: React.FC<{ at: P2; from: P2; skin: string }> = ({ at, from, skin }) => <g transform={`translate(${n(at[0])} ${n(at[1])}) rotate(${n((Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI)})`} stroke="none"><ellipse cx={0.035} rx={0.045} ry={0.034} fill={skin} /><path d="M.02 -.02q.03 -.03 .055 -.018" stroke={skin} strokeWidth={0.02} strokeLinecap="round" fill="none" /></g>;

/** where the wrists of the two hands on the bar are (s -1 left, 1 right) */
export const wristOf = (s: 1 | -1, b: number): P2 => { const a = (s * 24 * b * Math.PI) / 180, x = s * 0.236 - s * 0.06, y = 0.095 - 0.03; return [s * 0.06 + s * 0.022 * b + x * Math.cos(a) - y * Math.sin(a), 0.03 + 0.004 * b + x * Math.sin(a) + y * Math.cos(a)]; };
/** Two hands on a chocolate bar, middle at 0,0. broken 0..1 */
export const Bar: React.FC<{ broken: number; skin: string }> = ({ broken: b, skin }) => {
  const half = (s: 1 | -1) => <g transform={`translate(${n(s * 0.022 * b)} ${n(0.004 * b)}) rotate(${n(s * 24 * b)} ${s * 0.06} .03)`}>
    <rect x={s > 0 ? 0 : -0.105} y={-0.036} width={0.105} height={0.072} rx={0.005} fill="#4A2616" /><path d={s > 0 ? "M0 -.036L.006 -.02L-.003 -.006L.005 .012L-.002 .024L0 .036H.01V-.036Z" : "M0 -.036L.006 -.02L-.003 -.006L.005 .012L-.002 .024L0 .036H-.01V-.036Z"} fill="#8A5433" />
    {[0, 1, 2].map((i) => [0, 1].map((j) => <g key={`${i}${j}`}><rect x={(s > 0 ? 0.005 : -0.099) + i * 0.0335} y={-0.032 + j * 0.034} width={0.028} height={0.028} rx={0.003} fill="#6B3A22" /><path d={`M${(s > 0 ? 0.007 : -0.097) + i * 0.0335} ${-0.006 + j * 0.034}v-.024h.024`} stroke="#A06A45" strokeWidth={0.0028} fill="none" /></g>))}
    <g transform={`translate(${s * 0.082} 0) scale(${s} 1)`}><path d="M-.026 -.045L-.018 -.03L-.028 -.014L-.017 .002L-.028 .018L-.018 .032L-.026 .046H.05V-.045Z" fill="#D8DEE4" /><path d="M-.004 -.047H.05V.048H-.004L.004 .03L-.006 .01L.004 -.012L-.006 -.03Z" fill="#B5342E" /><path d="M.012 -.045V.046" stroke="#F0D9A0" strokeWidth={0.006} /></g>
    <g transform={`translate(${s * 0.118} .012) scale(${s} 1)`} strokeLinecap="round" fill="none"><path d="M.055 .05Q.012 .06 .0 .02Q-.004 -.03 .04 -.05Q.09 -.05 .1 -.01L.16 .07L.1 .12Z" fill={lerpC(skin, "#8A4A32", 0.18)} />{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M.048 ${n(-0.038 + i * 0.0225)}Q.012 ${n(-0.046 + i * 0.0225)} -.018 ${n(-0.03 + i * 0.021)}`} stroke="#8A4A32" strokeOpacity={0.7} strokeWidth={0.0245} /><path d={`M.048 ${n(-0.038 + i * 0.0225)}Q.012 ${n(-0.046 + i * 0.0225)} -.018 ${n(-0.03 + i * 0.021)}`} stroke={skin} strokeWidth={0.0205} /></g>)}<path d="M.06 -.05Q.03 -.075 -.012 -.055" stroke={lerpC(skin, "#8A4A32", 0.3)} strokeWidth={0.027} /><path d="M.06 -.05Q.03 -.075 -.012 -.055" stroke={skin} strokeWidth={0.022} /></g>
  </g>;
  return <g>{half(-1)}{half(1)}{b > 0 ? Array.from({ length: 9 }, (_, i) => <circle key={i} cx={(random(`cr${i}`) - 0.5) * 0.06 * b} cy={-0.02 + 0.16 * b * b * (0.4 + random(`cs${i}`))} r={0.002 + 0.002 * random(`ct${i}`)} fill="#7A452A" opacity={1 - b * 0.6} />) : null}</g>;
};

// ---------------------------------------------------------------- the crack: a star on the curved window at the foot of the shaft
export const STAR: P2 = [2.07, -0.45];
const PANE = "M1.84 -.79H2.25Q2.41 -.47 2.25 -.15H1.84Q1.76 -.47 1.84 -.79Z";
const RAYS = Array.from({ length: 13 }, (_, i) => { const a0 = (i / 13) * Math.PI * 2 + random(`ra${i}`) * 0.3, L = 0.2 + 0.24 * random(`rl${i}`); let a = a0, x = STAR[0], y = STAR[1]; const p: P2[] = [[x, y]]; for (let j = 0; j < 6; j++) { a += (random(`rb${i}-${j}`) - 0.5) * 0.75; x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; p.push([x, y]); } const b = p[3], q = a0 + (i % 2 ? 0.8 : -0.8); return { main: pathOf(p), twig: pathOf([b, [b[0] + Math.cos(q) * 0.05, b[1] + Math.sin(q) * 0.05], [b[0] + Math.cos(q + 0.4) * 0.1, b[1] + Math.sin(q + 0.4) * 0.1]]), p }; });
const WEB = [1, 2, 4].map((j) => RAYS.map((r, i) => { const q = RAYS[(i + 1) % 13].p[j]; return (i * 7 + j) % 4 ? `M${n(r.p[j][0])} ${n(r.p[j][1])}L${n(q[0])} ${n(q[1])}` : ""; }).join(""));
const Pane: React.FC<{ id: string; t: number; glow: number; burst: number; dark: number; f: number; tremble: number }> = ({ id, t, glow, burst, dark, f, tremble }) => {
  const line = (d: string, a: number, w: number, key: React.Key, o = 1) => { const q = clamp01(a); return q > 0 ? <path key={key} d={d} pathLength={1} strokeDasharray={`${n(q)} 1.02`} strokeWidth={w} opacity={o} /> : null; }, dx = tremble * 0.003 * Math.sin(f * 2.3), dy = tremble * 0.003 * Math.cos(f * 1.9);
  return <g>
    <path d={PANE} fill="#3F4E5A" stroke={lerpC("#C9D3DA", "#5E7484", dark)} strokeWidth={0.085} strokeLinejoin="round" /><path d={PANE} fill={`url(#${id}pane)`} stroke="#22303B" strokeWidth={0.022} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i < 6 ? 1.85 + (i % 6) * 0.082 : 1.85 + (i % 6) * 0.082} cy={i < 6 ? -0.805 : -0.135} r={0.013} fill={lerpC("#75848F", "#93A9B7", dark)} stroke="#26323B" strokeWidth={0.005} />)}
    <clipPath id={`${id}pc`}><path d={PANE} /></clipPath>
    <g clipPath={`url(#${id}pc)`}>
      {burst < 1 ? <g opacity={1 - burst}><path d="M1.9 -.8L1.98 -.8L1.86 -.14H1.8ZM2.02 -.8L2.05 -.8L1.93 -.14H1.9Z" fill="#FFF" opacity={0.16} />
        {t > 0 ? <g transform={`translate(${n(dx)} ${n(dy)})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={STAR[0]} cy={STAR[1]} r={0.4} fill={`url(#${id}star)`} opacity={glow * clamp01(t * 1.5)} />
          <g stroke="#7FE4FF" opacity={0.35 * glow}>{RAYS.map((r, i) => line(r.main, t * 1.25 - 0.02 * i, 0.022, i))}</g><g stroke="#F4FDFF">{RAYS.map((r, i) => line(r.main, t * 1.25 - 0.02 * i, 0.0065, i))}{RAYS.map((r, i) => line(r.twig, (t - 0.5) * 2.2, 0.0045, i, 0.9))}{WEB.map((d, i) => line(d, (t - 0.25 - 0.15 * i) * 2.5, 0.004, i, 0.8))}</g><circle cx={STAR[0]} cy={STAR[1]} r={0.012 * clamp01(t * 4)} fill="#FFF" />
        </g> : null}</g> : null}
    </g>
    {burst > 0 && burst < 1.6 ? <g opacity={clamp01(1.9 - burst * 1.3)}>{Array.from({ length: 22 }, (_, i) => { const a = Math.PI + (random(`sh${i}`) - 0.5) * 2, v = 0.35 + 0.9 * random(`si${i}`), x = STAR[0] + (random(`sx${i}`) - 0.5) * 0.4 + Math.cos(a) * v * burst * 0.7, y = STAR[1] + (random(`sy${i}`) - 0.5) * 0.5 + Math.sin(a) * v * burst * 0.5 - 0.5 * burst * random(`sz${i}`), s = 0.03 + 0.05 * random(`sq${i}`); return <path key={i} transform={`translate(${n(x)} ${n(y)}) rotate(${n(i * 50 + burst * 260 * (random(`sr${i}`) - 0.5))})`} d={`M${-s} ${s * 0.6}L${s} ${s * 0.3}L${s * 0.1} ${-s}Z`} fill="#CDF4FF" opacity={0.85} stroke="#FFF" strokeWidth={0.006} />; })}</g> : null}
  </g>;
};

// ---------------------------------------------------------------- dials
export const Dial: React.FC<{ x: number; y: number; r: number; v: number; green?: [number, number]; ticks?: number; lit?: number }> = ({ x, y, r, v, green, ticks = 9, lit = 1 }) => {
  const A = (t: number) => ((-220 + 260 * t) * Math.PI) / 180, P = (t: number, q: number) => `${n(Math.cos(A(t)) * q)} ${n(Math.sin(A(t)) * q)}`;
  return <g transform={`translate(${x} ${y})`}><circle r={r * 1.14} fill="#1B1F24" /><circle r={r * 1.1} fill="#B9A06A" /><circle r={r} fill={lerpC("#6B6350", "#F6EDD6", lit)} /><circle r={r} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={r * 0.08} />
    {green ? <path d={`M${P(green[0], r * 0.76)}A${n(r * 0.76)} ${n(r * 0.76)} 0 0 1 ${P(green[1], r * 0.76)}`} stroke="#3FAE62" strokeWidth={r * 0.2} fill="none" /> : null}
    <path d={Array.from({ length: ticks }, (_, i) => `M${P(i / (ticks - 1), r * 0.9)}L${P(i / (ticks - 1), r * (i % 2 ? 0.76 : 0.66))}`).join("")} stroke="#23272C" strokeWidth={r * 0.055} />
    <path d={`M${P(v + 0.5 / 0.7222 * 0, -r * 0.2)}L${P(v, r * 0.8)}`} stroke="#C22F22" strokeWidth={r * 0.085} strokeLinecap="round" /><circle r={r * 0.12} fill="#23272C" /><path d={`M${n(-r * 0.7)} ${n(-r * 0.45)}Q0 ${n(-r * 1.05)} ${n(r * 0.7)} ${n(-r * 0.45)}Q0 ${n(-r * 0.72)} ${n(-r * 0.7)} ${n(-r * 0.45)}Z`} fill="#FFF" opacity={0.28} /></g>;
};
export const PANEL: P2 = [0.25, -0.655];
/** the wall of dials, 0.54 x 0.26 m round PANEL */
export const Dials: React.FC<{ f: number; depth: number; lit: number }> = ({ f, depth, lit }) => {
  const w = (i: number) => 0.5 + 0.018 * Math.sin(f / (9 + i * 2.3) + i * 2);
  return <g transform={`translate(${PANEL[0]} ${PANEL[1]})`}><rect x={-0.275} y={-0.133} width={0.55} height={0.27} rx={0.018} fill="#161B20" /><rect x={-0.267} y={-0.127} width={0.534} height={0.256} rx={0.014} fill={lerpC("#2B333A", "#55646C", lit)} /><path d="M-.26 -.12H.26" stroke="#A9BAC2" strokeOpacity={0.5} strokeWidth={0.005} />
    {([[-0.255, -0.115], [0.255, -0.115], [-0.255, 0.117], [0.255, 0.117]] as P2[]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.006} fill="#C5CDD2" />)}
    <Dial x={-0.158} y={-0.004} r={0.087} v={depth} ticks={13} lit={lit} />
    {([[0.0, -0.066], [0.095, -0.066], [0.19, -0.066], [0.0, 0.05], [0.095, 0.05], [0.19, 0.05]] as P2[]).map(([x, y], i) => <Dial key={i} x={x} y={y} r={0.041} v={w(i)} green={[0.32, 0.68]} ticks={7} lit={lit} />)}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-0.21 + i * 0.034} cy={0.112} r={0.0065} fill={i === 1 ? "#FFC24A" : "#58D37E"} />)}
  </g>;
};

// ---------------------------------------------------------------- the ball
export const LAMP: P2 = [-0.2, -0.85];
/** the seat of the viewing window: local x runs outwards from the wall */
const CONE = { x: SHIP.frontWindow.x, y: SHIP.frontWindow.y, deg: (Math.atan2(0.47, -0.88) * 180) / Math.PI };
/** a point of the window's own frame (x outwards, y across) in the world */
export const coneAt = (x: number, y: number): P2 => { const a = (CONE.deg * Math.PI) / 180; return [CONE.x + x * Math.cos(a) - y * Math.sin(a), CONE.y + x * Math.sin(a) + y * Math.cos(a)]; };
type BallP = { f: number; light: number; dark: number; frost?: number; pack?: number; press?: number; hairline?: number; depth?: number; men?: React.ReactNode; beam?: number };
const Ball: React.FC<BallP & { id: string }> = ({ id, f, light, dark, frost = 0, pack = 1, press = 0, hairline = 0, depth = 0.7, men, beam = 0 }) => {
  const u = (k: string) => `url(#${id}${k})`, box = (x: number, y: number, w: number, h: number, c: string, key: React.Key, fx: number, fy: number, inside?: React.ReactNode) => <g key={key} transform={`translate(${n(x + fx * (1 - pack))} ${n(y + fy * (1 - pack))})`}><rect width={w} height={h} rx={0.015} fill="#12161A" /><rect x={0.007} y={0.007} width={w - 0.014} height={h - 0.014} rx={0.011} fill={c} /><path d={`M.015 .014H${w - 0.015}`} stroke="#FFF" strokeOpacity={0.3} strokeWidth={0.005} />{inside}</g>;
  const g = 0.018 * (1 - press);
  return <g>
    <circle r={1.08} fill={u("steel")} stroke="#26323B" strokeWidth={0.016} /><circle r={1.07} fill="none" stroke="#FFF" strokeOpacity={0.35 - 0.2 * dark} strokeWidth={0.012} />
    <circle r={0.953} fill={u("room")} />
    <clipPath id={`${id}in`}><circle r={0.953} /></clipPath>
    <g clipPath={u("in")}>
      <g fill="none" stroke="#1E1712" strokeOpacity={0.4} strokeWidth={0.012}><path d="M0 -.96Q.5 0 0 .96M0 -.96Q-.5 0 0 .96M-.96 0Q0 .22 .96 0" /></g>
      {/* pipes, bottles, boxes, cables: the back wall */}
      <g fill="none" strokeLinecap="round"><path d="M-.9 -.2Q-.62 -.5 -.6 -.92M-.5 -.95V-.72Q-.5 -.62 -.4 -.62H-.05M.55 -.62Q.72 -.55 .75 -.3V.2M-.75 .1V.5M-.7 .1V.5" stroke="#8C7B5E" strokeWidth={0.026} /><path d="M-.12 -.55Q-.2 -.3 -.05 -.35T.1 -.5M.5 -.52Q.62 -.35 .55 -.1T.7 .2" stroke="#1B1A1C" strokeWidth={0.018} /></g>
      {([[-0.63, 0.12], [-0.52, 0.14], [0.6, 0.1], [0.71, 0.08]] as P2[]).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x={-0.045} y={0} width={0.09} height={0.5} rx={0.04} fill={i < 2 ? "#4F7F63" : "#8895A0"} /><rect x={-0.03} y={0.02} width={0.02} height={0.44} rx={0.01} fill="#FFF" opacity={0.25} /><rect x={-0.015} y={-0.04} width={0.03} height={0.05} fill="#C9A24A" /></g>)}
      {box(-0.42, -0.6, 0.32, 0.2, "#6E6A5C", "a", -0.5, -0.4, <><Dial x={0.075} y={0.1} r={0.048} v={0.42 + 0.02 * Math.sin(f / 11)} lit={light} /><path d="M.15 .05H.29M.15 .08H.29M.15 .11H.25" stroke="#1D1B18" strokeWidth={0.012} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={0.16 + i * 0.037} cy={0.155} r={0.011} fill={["#D94F3B", "#E9B44C", "#E8E0CC", "#58B77A"][i]} />)}</>)}
      {box(-0.86, -0.3, 0.26, 0.3, "#5B6970", "b", -0.5, 0, <><Dial x={0.13} y={0.09} r={0.055} v={0.55 + 0.02 * Math.sin(f / 13)} green={[0.35, 0.7]} lit={light} /><rect x={0.045} y={0.175} width={0.17} height={0.09} rx={0.01} fill="#0F1C17" /><path d={`M.05 .22${Array.from({ length: 16 }, (_, i) => `L${n(0.05 + i * 0.0107)} ${n(0.22 + 0.025 * Math.sin(i * 1.1 + f / 5) * Math.exp(-(((i - 8) / 5) ** 2)))}`).join("")}`} stroke="#6FE39A" strokeWidth={0.006} fill="none" /></>)}
      {box(0.52, -0.42, 0.2, 0.34, "#7A6E58", "c", 0.5, -0.2, <>{[0, 1, 2].map((j) => [0, 1, 2].map((i) => <rect key={`${i}${j}`} x={0.03 + i * 0.052} y={0.03 + j * 0.055} width={0.036} height={0.03} rx={0.005} fill={(i + j) % 3 ? "#CFC3A6" : "#C4533C"} />))}<Dial x={0.1} y={0.26} r={0.048} v={0.5} green={[0.3, 0.7]} lit={light} /></>)}
      <Dials f={f} depth={depth} lit={light} />
      <path d="M-.75 .665H.75V.96H-.75Z" fill="#2B2723" /><path d="M-.75 .665H.75" stroke="#8C8371" strokeWidth={0.02} />
      {/* stools */}
      <path d="M-.55 .33H-.27M.31 .33H.6M-.41 .33V.66M.46 .33V.66" stroke="#3A2D24" strokeWidth={0.05} strokeLinecap="round" />
      {/* lamp */}
      <path d={`M${LAMP[0]} -.96V${LAMP[1] - 0.03}`} stroke="#2A2622" strokeWidth={0.02} /><path d={`M${LAMP[0] - 0.05} ${LAMP[1]}a.05 .05 0 0 1 .1 0z`} fill="#3D362E" /><circle cx={LAMP[0]} cy={LAMP[1] + 0.012} r={0.03} fill={lerpC("#6B5A44", "#FFF3CC", light)} />
      <circle cx={LAMP[0]} cy={LAMP[1]} r={1.25} fill={u("lamp")} opacity={light} />
      {men}
      {/* gear nearer to us than the men, pushing in from the rim */}
      <g transform={`translate(0 ${n(0.35 * (1 - pack))})`}><path d="M-.62 .96V.82Q-.62 .78 -.58 .78H-.2Q-.16 .78 -.16 .82V.96ZM.1 .96V.79H.56V.96Z" fill="#1D1F22" /><path d="M-.6 .79H-.19M.11 .8H.55" stroke="#7E7462" strokeWidth={0.012} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={0.17 + i * 0.08} cy={0.86} r={0.018} fill={["#D94F3B", "#CFC3A6", "#58B77A", "#CFC3A6", "#E9B44C"][i]} />)}<path d="M-.55 .85H-.25" stroke="#4E5A60" strokeWidth={0.03} /></g>
      <g transform={`translate(${n(-0.5 * (1 - pack))} 0)`} fill="none" strokeLinecap="round"><path d="M-.99 -.45Q-.7 -.38 -.76 -.05T-.95 .2" stroke="#17191C" strokeWidth={0.035} /><path d="M-.99 -.5Q-.64 -.42 -.7 -.02T-.97 .12" stroke="#7B3B2A" strokeWidth={0.02} /></g>
      <circle r={0.953} fill={u("rim")} />
      {frost > 0 ? <g opacity={frost} fill="none" strokeLinecap="round">{Array.from({ length: 46 }, (_, i) => { const a = -2.75 + (i / 46) * 2.35 + (i > 30 ? 0.6 : 0), L = 0.03 + 0.075 * random(`fr${i}`), c = Math.cos(a), s = Math.sin(a), r = 0.95; return <path key={i} d={`M${n(c * r)} ${n(s * r)}L${n(c * (r - L))} ${n(s * (r - L))}M${n(c * (r - L * 0.5) - s * 0.0)} ${n(s * (r - L * 0.5))}l${n(-c * 0.02 - s * 0.022)} ${n(-s * 0.02 + c * 0.022)}M${n(c * (r - L * 0.5))} ${n(s * (r - L * 0.5))}l${n(-c * 0.02 + s * 0.022)} ${n(-s * 0.02 - c * 0.022)}`} stroke="#E9F8FF" strokeWidth={0.007} opacity={0.55 + 0.45 * random(`fo${i}`)} />; })}</g> : null}
    </g>
    <circle r={0.953} fill="none" stroke="#1B232A" strokeWidth={0.014} />
    {/* the viewing window: a cone in its seat, wide side out */}
    <g transform={`translate(${CONE.x} ${CONE.y}) rotate(${n(CONE.deg)})`}>
            <path d="M-.1 -.27H.04L.06 -.3H.17V.3H.06L.04 .27H-.1Z" fill={u("boss")} stroke="#26323B" strokeWidth={0.012} strokeLinejoin="round" /><path d="M-.13 -.052L-.1 -.052L.17 -.205V.205L-.1 .052L-.13 .052Z" fill={lerpC("#8FD3E6", "#0A2230", dark)} />
      <path d="M.165 -.3H.3V.3H.165Z" fill={u("boss")} stroke="#26323B" strokeWidth={0.012} /><path d="M.165 -.205H.306V.205H.165Z" fill={lerpC("#8FD3E6", "#06131D", dark)} />
      {beam > 0 ? <path d="M.2 -.17L5 -1.5V1.5L.2 .17Z" fill={u("beam")} opacity={beam} /> : null}
      <g transform={`translate(${n(g)} 0)`}><path d="M-.098 -.05L.16 -.196V.196L-.098 .05Z" fill={u("acryl")} stroke="#E6FBFF" strokeWidth={0.006} strokeLinejoin="round" /><path d="M-.06 -.045L.13 -.15V-.11L-.06 -.02Z" fill="#FFF" opacity={0.4} /><path d="M-.06 .035L.13 .13" stroke="#FFF" strokeOpacity={0.3} strokeWidth={0.008} /></g>
      {press > 0 ? <path d="M-.098 -.052L.162 -.199M-.098 .052L.162 .199" stroke="#FFC24A" strokeWidth={0.013 * press} opacity={press} strokeLinecap="round" /> : null}
      {hairline > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M.162 -.199L-.098 -.052V.052L.162 .199" pathLength={1} stroke="#8FE9FF" strokeOpacity={0.5} strokeWidth={0.024} strokeDasharray={`.16 1.4`} strokeDashoffset={n(0.16 - 1.16 * hairline)} /><path d="M.162 -.199L-.098 -.052V.052L.162 .199" pathLength={1} stroke="#FFF" strokeWidth={0.008} strokeDasharray={`.16 1.4`} strokeDashoffset={n(0.16 - 1.16 * hairline)} /></g> : null}
      {([-0.25, 0.25] as const).map((y) => <g key={y}><rect x={0.3} y={y - 0.028} width={0.022} height={0.056} rx={0.006} fill="#9FB0BB" stroke="#26323B" strokeWidth={0.006} /></g>)}
    </g>
  </g>;
};

// ---------------------------------------------------------------- the whole opened ship
const TANK = "M-9.4 -5.14H7.72Q7.9 -5.14 7.9 -4.95V-2.7L5.5 -1.93H-5.55L-9.22 -2.95Q-9.4 -3 -9.4 -3.2Z", GAS = "M-7.56 -5.14H6.36V-1.93H-7.56Z", VENTS = [-5.2, -2.1];
const BLOBS = Array.from({ length: 30 }, (_, i) => ({ x: -7.3 + 13.4 * random(`bx${i}`), r: 0.08 + 0.2 * random(`br${i}`), p: random(`bp${i}`), v: 0.006 + 0.006 * random(`bv${i}`) }));
export type CutP = BallP & {
  /** x up to which she is opened, from the bow */ open?: number; lamp?: number;
  /** share of the tank filled so far, and the level below which sea water stands in it (metres) */ fill?: number; gas?: number; blobs?: number; /** sea water through the openings: 1 out, -1 in */ vent?: number;
  /** water in the shaft: its surface (-7.35 full, 0.02 empty) and how visible */ level?: number; wet?: number; climber?: React.ReactNode; way?: number; air?: number;
  crack?: number; glow?: number; burst?: number; tremble?: number; /** degrees the hatch has fallen open into the neck */ hatch?: number;
  magnet?: number; /** pellets left 0..1, how far the falling iron has come (metres) and where its tail is */ load?: number; fall?: number; tail?: number;
};
export const Cutaway: React.FC<CutP> = (p) => {
  const { f, dark, light, open = 99, lamp = 0, fill = 1, gas = -2, blobs = 0.4, vent = 0, level = -7.35, wet = 1, climber, way = 0, air = 0, crack = 0, glow = 1, burst = 0, tremble = 0, hatch = 0, magnet = 1, load = 1, fall = 0, tail = 0 } = p;
  const id = useId().replace(/\W/g, ""), u = (k: string) => `url(#${id}${k})`, px = usePx(), c = (a: string, b: string) => lerpC(a, b, dark), sea = c("#6FC3DC", "#0F3A52"), seaLight = c("#BDEBF5", "#2B7391"), edge = c("#5B6B77", "#7E97A6"), S = SHIP.shaft, top = mix(-1.93, -5.14, fill), wave = (y: number, a: number, x0: number, x1: number, s: number) => Array.from({ length: 25 }, (_, i) => { const x = mix(x0, x1, i / 24); return `L${n(x)} ${n(y + a * Math.sin(x * s + f / 11) + a * 0.6 * Math.sin(x * s * 2.1 - f / 8))}`; }).join("");
  const spill = clamp01(hatch / 80);
  return <g>
    <defs>
      <linearGradient id={`${id}gas`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c("#FFE08A", "#E7A744")} /><stop offset="0.45" stopColor={c("#F8B53C", "#A9681F")} /><stop offset="1" stopColor={c("#DE8A20", "#5E3713")} /></linearGradient>
      <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={seaLight} /><stop offset="1" stopColor={sea} /></linearGradient>
      <linearGradient id={`${id}bone`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c("#DCE6EB", "#34485A")} /><stop offset="1" stopColor={c("#9FB0BB", "#16232F")} /></linearGradient>
      <linearGradient id={`${id}tube`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c("#A9B7C0", "#33434F")} /><stop offset="0.35" stopColor={c("#F1F5F7", "#5C7282")} /><stop offset="1" stopColor={c("#8696A2", "#22303B")} /></linearGradient>
      <linearGradient id={`${id}dry`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c("#8FA0AB", "#1B2934")} /><stop offset="0.5" stopColor={c("#C8D4DB", "#374A58")} /><stop offset="1" stopColor={c("#7E8F9A", "#16222C")} /></linearGradient>
      <linearGradient id={`${id}wet`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c("#3E9FC0", "#165A78")} stopOpacity={0.86} /><stop offset="0.5" stopColor={c("#7FD2E8", "#2F8CAE")} stopOpacity={0.8} /><stop offset="1" stopColor={c("#3590B2", "#114C68")} stopOpacity={0.88} /></linearGradient>
      <radialGradient id={`${id}steel`} gradientUnits="userSpaceOnUse" cx="-.35" cy="-.5" r="1.7"><stop offset="0" stopColor={c("#E9EFF2", "#8399A8")} /><stop offset="0.55" stopColor={c("#A3B1BB", "#50636F")} /><stop offset="1" stopColor={c("#5D6C78", "#222F39")} /></radialGradient>
      <radialGradient id={`${id}room`} gradientUnits="userSpaceOnUse" cx={LAMP[0]} cy="-.5" r="1.5"><stop offset="0" stopColor={lerpC("#2A3036", "#D9AF74", light)} /><stop offset="0.5" stopColor={lerpC("#1C2228", "#8A6743", light)} /><stop offset="1" stopColor={lerpC("#101418", "#3A2C24", light)} /></radialGradient>
      <radialGradient id={`${id}lamp`}><stop offset="0" stopColor="#FFF0C4" stopOpacity={0.85} /><stop offset="0.12" stopColor="#FFD98E" stopOpacity={0.4} /><stop offset="1" stopColor="#FFB650" stopOpacity={0} /></radialGradient>
      <radialGradient id={`${id}rim`}><stop offset="0.72" stopColor="#0B0C10" stopOpacity={0} /><stop offset="1" stopColor="#0B0C10" stopOpacity={0.55} /></radialGradient>
      <radialGradient id={`${id}star`}><stop offset="0" stopColor="#E6FBFF" stopOpacity={0.95} /><stop offset="0.25" stopColor="#7FE0FF" stopOpacity={0.5} /><stop offset="1" stopColor="#3FB4E8" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}pane`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c("#BFEFFA", "#3C93B4")} /><stop offset="1" stopColor={c("#5FB6D2", "#0E3A53")} /></linearGradient>
      <linearGradient id={`${id}acryl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D8F7FF" stopOpacity={0.95} /><stop offset="1" stopColor={c("#6FCBE6", "#3C8DAC")} stopOpacity={mix(0.78, 0.45, dark)} /></linearGradient>
      <linearGradient id={`${id}boss`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c("#79899A", "#33424E")} /><stop offset="0.6" stopColor={c("#DDE6EB", "#8299A8")} /><stop offset="1" stopColor={c("#98A7B2", "#4A5E6C")} /></linearGradient>
      <linearGradient id={`${id}beam`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFEBB4" stopOpacity={0.75} /><stop offset="1" stopColor="#FFEBB4" stopOpacity={0} /></linearGradient>
      <radialGradient id={`${id}mag`}><stop offset="0" stopColor="#8FF0FF" stopOpacity={0.95} /><stop offset="0.35" stopColor="#36B9F2" stopOpacity={0.45} /><stop offset="1" stopColor="#36B9F2" stopOpacity={0} /></radialGradient>
      <pattern id={`${id}iron`} width="0.12" height="0.104" patternUnits="userSpaceOnUse"><rect width="0.12" height="0.104" fill="#1D2126" />{([[0.03, 0.026], [0.09, 0.026], [0, 0.078], [0.06, 0.078], [0.12, 0.078]] as P2[]).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={0.029} fill={["#6B747D", "#59626B", "#737C85", "#4F5861", "#737C85"][i]} /><circle cx={x - 0.009} cy={y - 0.01} r={0.009} fill="#C3CCD3" /></g>)}</pattern>
      <clipPath id={`${id}open`}><rect x={-12} y={-9} width={n(Math.max(0.001, open + 12))} height={14} /></clipPath><clipPath id={`${id}tank`}><path d={TANK} /></clipPath><clipPath id={`${id}gc`}><path d={GAS} /></clipPath><clipPath id={`${id}sh`}><path d={`M${S.x0} -7.35H${S.x1}V.02H1.04V-.6H${S.x0}Z`} /></clipPath>
    </defs>
    <g data-qa="credit">{/* her name is a name plate for the QA gate, not a text layer of the beat */}<Ship lamp={lamp} shade={dark} beam={false} name={open < 1.2} /></g>
    {dark > 0 ? <g opacity={dark * 0.75}><g fill="none" stroke="#1B2C39" strokeWidth={0.08}><path d="M-9.2 -5.46V-5.95H-8.4V-5.46M-4.9 -5.46V-5.85H-3.8V-5.46M3.4 -5.46V-5.85H4.7V-5.46M7.1 -5.46V-5.95H7.8V-5.46M-1.6 -5.46V-6.15Q-1.6 -6.4 -1.35 -6.4M2.3 -7.5V-7.75H3.3V-7.3M.85 -7.4V-5.46" /></g><path d="M-6 -5.44V-6.2H-5.75V-5.44ZM-6.15 -6.9L-5.95 -6.15L-6.15 -5.7L-6.3 -6.2ZM-1.1 -5.75H-.1V-5.44H-1.1Z" fill="#1B2C39" stroke="#1B2C39" strokeWidth={0.03} /></g> : null}
    <g clipPath={u("open")}>
      {/* the tank */}
      <g clipPath={u("tank")}>
        <rect x={-10} y={-5.6} width={19} height={4.2} fill={u("bone")} />
        <g clipPath={u("gc")}>
          <rect x={-8} y={-5.3} width={15} height={3.6} fill={u("sea")} opacity={fill} />
          {fill > 0 ? <><path d={`M-8 ${n(Math.min(gas, -1.93) - 0)}${wave(gas, 0.035, -8, 6.6, 1.7)}L6.6 ${n(top)}H-8Z`} fill={u("gas")} />
            <path d={`M-6.9 -5.2H-6.2L-7.1 -1.9H-7.9ZM-4 -5.2H-2.6L-3.6 -1.9H-5.2ZM3 -5.2H3.7L2.7 -1.9H1.9Z`} fill="#FFF3C4" opacity={0.14 * fill} />
            <path d={`M-8 ${n(gas)}${wave(gas, 0.035, -8, 6.6, 1.7)}`} fill="none" stroke="#FFF0BC" strokeWidth={0.05} opacity={0.85} />
            {BLOBS.map((b, i) => { const t = (b.p + f * b.v) % 1, y = mix(gas - 0.15, -5.0, t); return y < top + 0.1 ? null : <g key={i} opacity={blobs * Math.min(1, t * 6, (1 - t) * 6)}><ellipse cx={n(b.x + 0.08 * Math.sin(f / 17 + i))} cy={n(y)} rx={b.r} ry={b.r * 1.12} fill={c("#FFE9A6", "#F0B75A")} opacity={0.75} /><ellipse cx={n(b.x + 0.08 * Math.sin(f / 17 + i) - b.r * 0.3)} cy={n(y - b.r * 0.4)} rx={b.r * 0.3} ry={b.r * 0.2} fill="#FFF" opacity={0.75} /></g>; })}</> : null}
        </g>
        {/* air tanks at both ends, flooded during the dive */}
        <path d="M-10 -5.6H-7.6V-1.5H-10ZM6.4 -5.6H9V-1.5H6.4Z" fill={u("sea")} opacity={0.92} />{[-9, -8.2, 6.9, 7.5].map((x, i) => [0, 1, 2].map((j) => <circle key={`${i}${j}`} cx={x + 0.1 * Math.sin(f / 14 + j)} cy={n(-2.9 - (((f * 0.012 + j * 0.33 + i * 0.2) % 1) * 2.1))} r={0.04 + 0.02 * j} fill="none" stroke="#FFF" strokeOpacity={0.6} strokeWidth={0.02} />))}
        <g stroke={c("#7A5A2A", "#0F161C")} strokeOpacity={0.3} strokeWidth={0.05}>{[-6.3, -4.9, -3.5, -2.1, -0.7, 0.6, 3.5, 4.9].map((x) => <path key={x} d={`M${x} -5.2V-1.8`} />)}</g>
        <path d="M-7.6 -5.6V-1.5M6.4 -5.6V-1.5" stroke="#26323B" strokeWidth={0.13} /><path d="M-7.6 -5.6V-1.5M6.4 -5.6V-1.5" stroke={c("#E3EAEE", "#8CA2B0")} strokeWidth={0.08} />
      </g>
      <path d={TANK} fill="none" stroke="#26323B" strokeWidth={0.11} strokeLinejoin="round" /><path d={TANK} fill="none" stroke={c("#F4F8FA", "#93AAB8")} strokeWidth={0.055} strokeLinejoin="round" />
      {/* the tank is open below: sea water comes in and goes out here */}
      {VENTS.map((x, i) => <g key={i}><path d={`M${x - 0.17} -2.02V-1.5H${x + 0.17}V-2.02Z`} fill={sea} /><path d={`M${x - 0.17} -2.02V-1.5M${x + 0.17} -2.02V-1.5`} stroke={edge} strokeWidth={0.06} />
        {vent ? [0, 1, 2].map((j) => { const t = (f / 26 + j / 3) % 1, y = vent > 0 ? mix(-1.95, -0.75, t) : mix(-0.75, -1.95, t); return <path key={j} d={`M${x - 0.14} ${n(y - 0.09 * Math.sign(vent))}L${x} ${n(y + 0.06 * Math.sign(vent))}L${x + 0.14} ${n(y - 0.09 * Math.sign(vent))}`} fill="none" stroke="#CFF5FF" strokeWidth={0.075} strokeLinecap="round" strokeLinejoin="round" opacity={Math.abs(vent) * Math.sin(Math.PI * t)} />; }) : null}</g>)}
      {/* hoppers with iron, the coil round the throat */}
      {SHIP.hoppers.map((x, h) => { const y0 = mix(-1.62, -0.74, 1 - load), wy = mix(0.8, 0.13, clamp01((y0 + 1.62) / 0.9)); return <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-.87 -1.68H.87L.2 -.74V-.3H-.2V-.74Z" fill={c("#F1F5F7", "#5F7685")} stroke="#26323B" strokeWidth={0.04} strokeLinejoin="round" /><path d="M-.79 -1.64H.79L.13 -.72V-.29H-.13V-.72Z" fill={c("#7C8C97", "#17222B")} />
        {load > 0.01 ? <path d={`M${n(-wy)} ${n(y0 + 0.05)}Q0 ${n(y0 - 0.1)} ${n(wy)} ${n(y0 + 0.05)}L.13 -.72V-.33Q0 -.25 -.13 -.33V-.72Z`} fill={u("iron")} /> : null}
        {fall > tail ? <><g transform={`translate(0 ${n((f * 0.17) % 0.104)})`}><path d={`M-.11 ${n(-0.45 + tail)}H.11L.16 ${n(-0.4 + fall)}H-.16Z`} fill={u("iron")} /></g>{Array.from({ length: 34 }, (_, i) => { const t = (random(`pf${i}${h}`) + f * 0.045) % 1, y = -0.3 + mix(tail, fall, t); return <circle key={i} cx={n((random(`px${i}${h}`) - 0.5) * (0.26 + 0.13 * (y + 0.3)))} cy={n(y)} r={0.032} fill={i % 3 ? "#59626B" : "#8D98A1"} />; })}</> : null}
        {magnet > 0 ? <circle cy={-0.56} r={0.75} fill={u("mag")} opacity={magnet * (0.75 + 0.12 * Math.sin(f / 4))} /> : null}
        {[-1, 1].map((s) => <g key={s}><rect x={s > 0 ? 0.15 : -0.35} y={-0.75} width={0.2} height={0.34} rx={0.03} fill="#2A2420" stroke="#14181C" strokeWidth={0.015} />{[0, 1].map((a) => [0, 1, 2, 3].map((b) => <circle key={`${a}${b}`} cx={s * (0.2 + a * 0.095)} cy={-0.7 + b * 0.08} r={0.036} fill={lerpC(c("#A5622E", "#6E4224"), "#FFD49A", magnet * 0.75)} stroke="#2A1810" strokeWidth={0.008} />))}</g>)}
        {magnet > 0 ? <g fill="none" stroke="#C8F7FF" strokeLinecap="round" opacity={magnet}>{[-1, 1].map((s) => [0, 1, 2].map((j) => <path key={`${s}${j}`} d={`M${s * 0.03} ${n(-0.84 - j * 0.05)}C${n(s * (0.42 + j * 0.2))} ${n(-1.0 - j * 0.17)} ${n(s * (0.42 + j * 0.2))} ${n(-0.12 + j * 0.17)} ${s * 0.03} ${n(-0.28 + j * 0.05)}`} strokeWidth={0.018} strokeDasharray=".09 .06" strokeDashoffset={n(-f * 0.008)} opacity={0.95 - j * 0.22} />))}</g> : null}
      </g>; })}
      {/* the shaft: tower, gasoline, foot, neck */}
      <path d={`M${S.x0 - 0.08} -7.42H${S.x1 + 0.08}V-.85L2.33 .1H.98V-.7H${S.x0 - 0.08}Z`} fill={u("tube")} stroke="#26323B" strokeWidth={0.035} strokeLinejoin="round" />
      <path d={`M${S.x0} -7.45H${S.x1}V.02H1.03V-.6H${S.x0}Z`} fill={u("dry")} />
      <g stroke={c("#5F6E79", "#7990A0")} strokeWidth={0.035} strokeLinecap="round" fill="none"><path d={`M1.52 -7.3V-.75M1.84 -7.3V-.75${Array.from({ length: 21 }, (_, i) => `M1.52 ${n(-7.1 + i * 0.3)}H1.84`).join("")}`} /></g>
      {climber}
      <g clipPath={u("sh")}>
        {spill > 0 ? <path d="M.95 -.58L2.4 -1.5V.4L.95 0Z" fill={u("beam")} opacity={spill} /> : null}
        {wet > 0 && level < 0.02 ? <g opacity={wet}><path d={`M1 .1V${n(Math.max(level, -0.65))}H${S.x0 - 0.02}V${n(level)}${wave(level, level > -7.3 ? 0.03 : 0, S.x0 - 0.05, S.x1 + 0.05, 9)}V.1Z`} fill={u("wet")} />{level > -7.3 ? <path d={`M${S.x0} ${n(level)}${wave(level, 0.03, S.x0, S.x1, 9)}`} fill="none" stroke="#EAFBFF" strokeWidth={Math.max(0.03, 3 * px)} /> : null}
          {Array.from({ length: 14 }, (_, i) => { const t = (random(`wb${i}`) + f * 0.006 * (1 + random(`wc${i}`))) % 1, y = mix(0, Math.max(level, -7.3), t); return <circle key={i} cx={n(1.52 + 0.66 * random(`wx${i}`) + 0.03 * Math.sin(f / 9 + i))} cy={n(y)} r={0.014 + 0.02 * random(`wr${i}`)} fill="#DDF7FF" opacity={0.55 * Math.min(1, t * 8, (1 - t) * 8)} />; })}</g> : null}
        {burst > 0 ? <g opacity={clamp01(burst * 3) * clamp01(2.4 - burst)} fill="#DDF7FF">{Array.from({ length: 40 }, (_, i) => { const t = (random(`jb${i}`) + f * 0.05) % 1; return <circle key={i} cx={n(mix(2.2, 1.5 + 0.7 * random(`jc${i}`), t))} cy={n(mix(-0.45, -0.45 - 2.6 * random(`jd${i}`) * Math.min(1, burst), t))} r={0.02 + 0.045 * random(`je${i}`)} opacity={0.75 * (1 - t)} />; })}</g> : null}
        {air > 0 ? <g opacity={air} fill="none" stroke="#FFF" strokeWidth={0.07} strokeLinecap="round" strokeLinejoin="round">{[0, 1, 2, 3, 4].map((j) => { const t = (f / 34 + j / 5) % 1, y = mix(-7.2, Math.min(-0.3, level - 0.2), t); return <path key={j} d={`M1.66 ${n(y - 0.16)}L1.85 ${n(y)}L2.04 ${n(y - 0.16)}`} opacity={Math.sin(Math.PI * t)} />; })}</g> : null}
      </g>
      <Pane id={id} t={crack} glow={glow} burst={burst} dark={dark} f={f} tremble={tremble} />
      {/* the drain at the foot */}
      <path d="M1.92 .02h.18v.09h-.18z" fill={sea} />
      <path d={`M${S.x0} -7.42V-.62H1.03M${S.x1} -7.42V-.82M${S.x1} -.13V.02H1.03`} fill="none" stroke="#1B252D" strokeWidth={0.022} />
      {/* the ball, its hole and the hatch */}
      <path d="M-.56 -1.62H.56V-.7H-.56Z" fill={c("#A3B1BB", "#2B3A46")} stroke="#26323B" strokeWidth={0.02} /><path d="M-.4 -1.6V-.9M.4 -1.6V-.9" stroke="#26323B" strokeOpacity={0.5} strokeWidth={0.03} />
      <Ball {...p} id={id} />
      <path d="M.624 -.72H1.03V.12H.945A.953 .953 0 0 0 .624 -.72Z" fill={u("steel")} stroke="#26323B" strokeWidth={0.014} strokeLinejoin="round" /><path d="M.775 -.555H1.04V-.045H.952A.953 .953 0 0 0 .775 -.555Z" fill={hatch > 2 ? lerpC("#5B4432", "#FFD493", light * 0.8) : "#2A211C"} stroke="#1B252D" strokeWidth={0.012} />
      <g transform={`rotate(${n(hatch)} 1.05 .02)`}><rect x={1.0} y={-0.62} width={0.13} height={0.64} rx={0.025} fill={u("hat")} stroke="#1B252D" strokeWidth={0.014} /><linearGradient id={`${id}hat`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c("#8493A0", "#4E626F")} /><stop offset="0.5" stopColor={c("#F2F6F8", "#B9CBD6")} /><stop offset="1" stopColor={c("#8C9BA7", "#5A6E7B")} /></linearGradient><path d="M1.0 -.555L.95 -.52V-.08L1.0 -.045Z" fill={c("#C3CED5", "#8299A8")} stroke="#1B252D" strokeWidth={0.01} />{[-0.55, -0.42, -0.18, -0.05].map((y) => <circle key={y} cx={1.09} cy={y} r={0.014} fill="#33424D" />)}<path d="M.95 -.3H.9M.9 -.42V-.18" stroke="#C04A36" strokeWidth={0.026} strokeLinecap="round" /></g>
      <circle cx={1.05} cy={0.02} r={0.028} fill="#33424D" />
    </g>
    {open > -9.8 && open < 8.3 ? <g strokeLinecap="round"><path d={`M${n(open)} -5.6V-1.4`} stroke="#FFC24A" strokeWidth={0.22} opacity={0.35} /><path d={`M${n(open)} -5.6V-1.4`} stroke="#FFF6DC" strokeWidth={0.07} /></g> : null}
    {way > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M.75 -.3H1.6Q1.85 -.3 1.85 -.6V-7.9" pathLength={1} stroke="#0E1318" strokeOpacity={0.45} strokeWidth={0.34} strokeDasharray={`${n(way)} 1.1`} /><path d="M.75 -.3H1.6Q1.85 -.3 1.85 -.6V-7.9" pathLength={1} stroke="#FFC24A" strokeWidth={0.2} strokeDasharray={`${n(way)} 1.1`} />{way > 0.97 ? <path d="M1.5 -7.65L1.85 -8.1L2.2 -7.65" stroke="#FFC24A" strokeWidth={0.2} /> : null}</g> : null}
  </g>;
};
