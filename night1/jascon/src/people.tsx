import React from "react";
import { lerpC } from "../../../templates/remotion/shorts/scene";
import { mix } from "../../../templates/remotion/math";

// People in side view, about 1.78 m tall in a world of metres, posed by hips, hands and feet: arms and legs find their own joints, mixPose blends two poses. From night1/trieste (sitting, crawling, climbing a ladder).
export type P2 = [number, number];
const n = (v: number) => Number(v.toFixed(4));
export const pathOf = (p: P2[], close = false) => "M" + p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L") + (close ? "Z" : "");

// ---------------------------------------------------------------- the men
export type Look = { top: string; topDark: string; legs: string; legsDark: string; hair: string; skin: string; k: number; bald: boolean; /** bare feet and shorts of this colour */ shorts?: string; helmet?: boolean; glove?: string };
export const COOK: Look = { top: "#8F5A3C", topDark: "#6E4229", legs: "#8F5A3C", legsDark: "#6E4229", hair: "#17110F", skin: "#8F5A3C", k: 1, bald: false, shorts: "#4A7FB8" };
export const COOKHAT: Look = { ...COOK, helmet: true };
export const DIVER: Look = { top: "#46535C", topDark: "#2A343B", legs: "#46535C", legsDark: "#2A343B", hair: "#17110F", skin: "#C98F6B", k: 1.02, bald: false, helmet: true, glove: "#2C86C4" };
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
  const arm = (i: 0 | 1) => { const s: P2 = [S[0] + (i ? 0.02 : -0.03) * D, S[1] + 0.05], [e, h] = joint(s, p.hands[i], 0.29 * k, 0.27 * k, el[i]), c = i ? who.top : who.topDark, w = 0.082 * k; return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={pathOf([s, e, h])} stroke={i ? who.topDark : "#15181F"} strokeOpacity={0.6} strokeWidth={w + 0.014} /><path d={pathOf([s, e, h])} stroke={c} strokeWidth={w} /><path d={pathOf([s, e])} stroke="#FFF" strokeOpacity={i ? 0.12 : 0} strokeWidth={w * 0.4} transform={`translate(${-0.012} ${-0.012})`} />{hold && i ? null : <Hand at={h} from={e} skin={who.glove ? (i ? who.glove : lerpC(who.glove, "#0C2234", 0.35)) : i ? who.skin : lerpC(who.skin, "#2A1712", 0.3)} />}</g>; };
  const leg = (i: 0 | 1) => { const [q, h] = joint(p.hip, p.feet[i], 0.44 * k, 0.43 * k, kn[i]), c = i ? who.legs : who.legsDark; return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={pathOf([p.hip, q, h])} stroke="#15181F" strokeOpacity={0.45} strokeWidth={0.135} /><path d={pathOf([p.hip, q])} stroke={c} strokeWidth={0.125} /><path d={pathOf([q, h])} stroke={c} strokeWidth={0.1} />{who.shorts ? <path d={pathOf([p.hip, [mix(p.hip[0], q[0], 0.62), mix(p.hip[1], q[1], 0.62)]])} stroke={i ? who.shorts : lerpC(who.shorts, "#1A2A36", 0.35)} strokeWidth={0.16} strokeLinecap="butt" /> : null}<path d={`M${n(h[0] - 0.04 * D)} ${n(h[1] + 0.03)}h${0.14 * D}`} stroke={who.shorts ? c : "#0F1417"} strokeWidth={0.062} /></g>; };
  return <g>
    {arm(0)}{leg(0)}
    <path d={pathOf([[S[0] + 0.01 * D, S[1]], H])} stroke={lerpC(who.skin, "#5A3526", 0.25)} strokeWidth={0.085} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0], p.hip[1] - 0.02], [S[0], S[1] + 0.09]])} stroke="#15181F" strokeOpacity={0.45} strokeWidth={0.262 * k} strokeLinecap="round" /><path d={pathOf([[p.hip[0], p.hip[1] - 0.02], [S[0], S[1] + 0.09]])} stroke={who.top} strokeWidth={0.245 * k} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0] - 0.07 * D, p.hip[1] - 0.02], [S[0] - 0.07 * D, S[1] + 0.09]])} stroke={who.topDark} strokeOpacity={0.55} strokeWidth={0.1 * k} strokeLinecap="round" />
    <path d={pathOf([[p.hip[0] - 0.09 * D, p.hip[1] - 0.04], [p.hip[0] + 0.12 * D, p.hip[1] - 0.05]])} stroke={who.shorts ?? "#E8C21C"} strokeWidth={who.shorts ? 0.09 : 0.045} />
    {who.shorts ? null : who.bald ? <path d={`M${n(S[0] - 0.06)} ${n(S[1] - 0.015)}q.06 .045 .12 0`} stroke="#DDE3E8" strokeWidth={0.028} fill="none" strokeLinecap="round" /> : <path d={`M${n(S[0] - 0.05)} ${n(S[1] - 0.02)}l${0.09 * D} .06l${0.02 * D} -.07`} stroke={who.topDark} strokeWidth={0.02} fill="none" />}
    {leg(1)}
    <g transform={`translate(${n(H[0])} ${n(H[1])}) rotate(${(p.nod ?? 0) * D}) scale(${D * k} ${k})`}>
      <path d="M-.07 -.03Q-.075 -.115 .005 -.118Q.078 -.115 .08 -.04L.083 -.01L.104 .022L.083 .03L.078 .062Q.07 .102 .03 .104Q-.02 .1 -.045 .06Q-.07 .03 -.07 -.03Z" fill={who.skin} /><path d="M-.07 -.03Q-.07 .03 -.045 .06Q-.02 .1 .03 .104Q-.005 .07 -.012 .02Q-.02 -.04 -.01 -.1Q-.07 -.09 -.07 -.03Z" fill="#8A4A32" opacity={0.28} />
      {who.bald ? <path d="M-.052 .045Q-.095 .01 -.084 -.05Q-.075 -.125 .0 -.127Q.035 -.13 .055 -.112Q.02 -.105 .005 -.085Q-.022 -.06 -.018 -.02L-.034 -.018L-.032 .02Z" fill={who.hair} /> : <path d="M-.05 .045Q-.095 .01 -.086 -.05Q-.08 -.135 .01 -.136Q.075 -.135 .088 -.082Q.082 -.055 .074 -.06Q.03 -.082 -.006 -.066Q-.018 -.045 -.016 -.015L-.034 -.015L-.03 .02Z" fill={who.hair} />}
      <ellipse cx={-0.022} cy={0.006} rx={0.015} ry={0.024} fill={lerpC(who.skin, "#8A4A32", 0.25)} />{blink ? <path d="M.04 -.012h.028" stroke="#2A1A16" strokeWidth={0.007} /> : <ellipse cx={0.055} cy={-0.012} rx={0.0075} ry={0.011} fill="#20161A" />}<path d="M.034 -.036Q.055 -.046 .074 -.034" stroke={who.hair} strokeWidth={0.011} fill="none" strokeLinecap="round" /><path d="M.044 .063Q.06 .068 .076 .06" stroke="#8A3F34" strokeWidth={0.008} fill="none" strokeLinecap="round" />
      {who.helmet ? <g><path d="M-.15 .0Q-.155 -.165 .01 -.17Q.15 -.165 .155 -.03L.15 .1Q.14 .15 .06 .155H-.09Q-.15 .14 -.15 .0Z" fill="#F0BE1E" stroke="#15181F" strokeWidth={0.012} /><path d="M-.15 .0Q-.155 -.165 .01 -.17Q-.08 -.13 -.085 .0Q-.09 .1 -.05 .155H-.09Q-.15 .14 -.15 .0Z" fill="#A87A0C" opacity={0.7} /><path d="M.045 -.095Q.13 -.1 .158 -.05L.156 .045Q.1 .06 .045 .05Z" fill="#0E2733" stroke="#D9DEE0" strokeWidth={0.014} /><path d="M.075 -.075L.115 -.07L.09 .035L.07 .035Z" fill="#8FD6EA" opacity={0.55} /><rect x={0.05} y={0.075} width={0.11} height={0.06} rx={0.015} fill="#3A444A" /><path d="M-.12 .16H.1" stroke="#5C6B70" strokeWidth={0.03} strokeLinecap="round" /><rect x={0.03} y={-0.225} width={0.1} height={0.055} rx={0.02} fill="#2B343B" /><rect x={0.122} y={-0.222} width={0.016} height={0.049} fill="#FFF6D8" /></g> : null}
    </g>
    {arm(1)}
  </g>;
};
const Hand: React.FC<{ at: P2; from: P2; skin: string }> = ({ at, from, skin }) => <g transform={`translate(${n(at[0])} ${n(at[1])}) rotate(${n((Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI)})`} stroke="none"><ellipse cx={0.035} rx={0.045} ry={0.034} fill={skin} /><path d="M.02 -.02q.03 -.03 .055 -.018" stroke={skin} strokeWidth={0.02} strokeLinecap="round" fill="none" /></g>;

