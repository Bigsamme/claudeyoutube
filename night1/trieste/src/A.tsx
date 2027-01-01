import React from "react";
import { random, useCurrentFrame } from "remotion";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { camera, Label, Layer, Rig, useBeat, useCam, usePx } from "../../../templates/remotion/Rig";
import { Ghost, Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { clamp01, hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Arrow, lin, out3 } from "../../../templates/remotion/shorts/scene";
import { Bar, coneAt, Cutaway, headOf, Man, mixPose, type P2, PANEL,  PICCARD, type Pose, STAR, WALSH, wristOf } from "./A_ship";
import { Sea, Sky, Snow, Waves } from "./A_water";
import { board, cue, cueEnd } from "./film";

// PART A: five acts inside the same opened ship (A_ship.tsx) in different water (A_water.tsx). World units: metres, 0,0 = middle of the steel ball, y down. The ship stays put; floor and surface move past her.
const cx = (s: string) => ({ c: (p: string, k = 0) => cue(s, p, k), e: (p: string, k = 0) => cueEnd(s, p, k) });
const AMBER = "#FFC24A", CREAM = "#FFF4DA", DARK = "#0E1318", WINDOW = coneAt(0.02, 0), FULL = -7.35, DRY = 0.02;
/** a value that follows stations [frame, value] */
const along = (f: number, k: P2[]) => k.reduce((v, [b, x], i) => i ? mix(v, x, ramp(f, k[i - 1][0], b)) : x, 0);

// ---------------------------------------------------------------- where the two men sit
const SIT_W: Pose = { hip: [0.44, 0.24], lean: 9, dir: -1, hands: [[-0.04, 0.035], [0.13, 0.035]], feet: [[0.08, 0.6], [-0.06, 0.6]], nod: 6 };
const SIT_P: Pose = { hip: [-0.42, 0.24], lean: 10, dir: 1, hands: [[-0.1, 0.16], [-0.02, 0.24]], feet: [[-0.02, 0.6], [0.14, 0.6]], nod: 2 };
const live = (p: Pose, f: number, k: number): Pose => ({ ...p, lean: p.lean + 1.1 * Math.sin(f / 21 + k), nod: (p.nod ?? 0) + 2 * Math.sin(f / 33 + k * 2) });
const wink = (f: number, k: number) => (f + k) % 97 < 4;
const Men: React.FC<{ f: number; w?: Pose; p?: Pose; hold?: boolean; bar?: number; /** 0..1 both men have a hand on the bar */ grip?: number }> = ({ f, w = SIT_W, p = SIT_P, hold, bar, grip = 1 }) => {
  const on = bar !== undefined && grip > 0, to = (q: Pose, s: 1 | -1): Pose => { if (!on) return q; const h = wristOf(s, bar ?? 0), t = Math.min(1, grip * 1.6); return { ...q, hands: [q.hands[0], [mix(q.hands[1][0], h[0] + 0.045, t), mix(q.hands[1][1], h[1] + 0.03, t)]] }; };
  return <>
    <Man who={PICCARD} pose={live(to(p, -1), f, 1)} blink={wink(f, 40)} hold={on && grip > 0.6} /><Man who={WALSH} pose={live(to(w, 1), f, 0)} blink={wink(f, 0)} hold={on ? grip > 0.6 : hold} />
    {on ? <g transform="translate(.045 .03)" opacity={clamp01((grip - 0.55) * 5)}><Bar broken={bar ?? 0} skin={WALSH.skin} /></g> : null}
  </>;
};
/** breath in the cold: small clouds from a mouth */
const Breath: React.FC<{ f: number; at: P2; dir: number; k: number }> = ({ f, at, dir, k }) => <g fill="#F2FAFF">{[0, 1, 2, 3].map((i) => { const t = ((f + k + i * 5) % 62) / 40; return t > 1 ? null : <circle key={i} cx={at[0] + dir * (0.1 + 0.2 * t + i * 0.02)} cy={at[1] + 0.05 - 0.07 * t * t - 0.02 * Math.sin(i * 2)} r={0.018 + 0.055 * t} opacity={0.3 * Math.sin(Math.PI * Math.min(1, t * 1.02))} />; })}</g>;
/** a man on the ladder of the shaft, y: where his feet are */
const climb = (y: number, x = 1.98): Pose => { const s = Math.sin(y * 9); return { hip: [x, y - 0.8], lean: 6, dir: -1, hands: [[1.68, y - 1.66 - 0.12 * s], [1.68, y - 1.66 + 0.12 * s]], feet: [[1.74, y - 0.1 + 0.13 * s], [1.76, y - 0.1 - 0.13 * s]], nod: -8 }; };

// ================================================================ 1 balloon
const BALLOON: World = { whole_ship: { x: -0.4, y: -3.05, z: 84 }, gasoline_tank: { x: -2.6, y: -3.4, z: 176 }, steel_ball: { x: 0.25, y: 0, z: 352 }, ball_wall: { x: -1.0165, y: -0.12, z: 2900 }, pellet_hopper: { x: -3.8, y: -0.98, z: 500 } };
const Grid: React.FC<{ o: number }> = ({ o }) => { const px = usePx(); return <g stroke="#FFFFFF" fill="none" opacity={o}><path d={Array.from({ length: 41 }, (_, i) => `M${-40 + i * 2} -40V40M-40 ${-40 + i * 2}H40`).join("")} strokeWidth={2 * px} opacity={0.5} /><path d={Array.from({ length: 40 }, (_, i) => `M${-39 + i * 2} -40V40M-40 ${-39 + i * 2}H40`).join("")} strokeWidth={1.2 * px} opacity={0.3} /></g>; };
/** a syringe standing on its closed nose, plunger pressed from above. s: share of the filling left */
const Syringe: React.FC<{ x: number; y: number; k: number; s: number; push: number; air?: boolean; f: number }> = ({ x, y, k, s, push, air, f }) => {
  const H = 400, top = -H * s, half = 92; return <g transform={`translate(${x} ${y}) scale(${k})`} opacity={clamp01(k * 1.6)}>
    <ellipse cy={92} rx={150} ry={20} fill="#5A3207" opacity={0.35} />
    <path d={`M${-half} -470V0Q${-half} 26 -40 34H40Q${half} 26 ${half} 0V-470Z`} fill="#FFFFFF" opacity={0.5} />
    <path d={`M${-half + 8} ${top}V0Q${-half + 8} 20 -38 27H38Q${half - 8} 20 ${half - 8} 0V${top}Z`} fill={air ? "#D5F1FA" : "#F2A22C"} />
    {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={(random(`sa${i}`) - 0.5) * 140 + 4 * Math.sin(f / 5 + i)} cy={12 + (top - 12) * (0.06 + 0.86 * random(`sb${i}`)) + 3 * Math.cos(f / 4 + i * 2)} r={air ? 9 : 12} fill={air ? "#3E9CC4" : "#FFD276"} opacity={air ? 0.85 : 0.6} />)}
    <rect x={-half + 7} y={top - 34} width={2 * half - 14} height={36} rx={8} fill="#2B333A" /><rect x={-17} y={top - 330} width={34} height={300} fill="#8896A1" stroke="#2B333A" strokeWidth={5} /><rect x={-82} y={top - 352} width={164} height={30} rx={12} fill="#DDE5EA" stroke="#2B333A" strokeWidth={6} />
    <path d={`M${-half} -470V0Q${-half} 26 -40 34V74H40V34Q${half} 26 ${half} 0V-470M${-half - 38} -470H${-half + 6}M${half - 6} -470H${half + 38}`} fill="none" stroke="#23303A" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /><rect x={-46} y={66} width={92} height={24} rx={6} fill="#B5342E" stroke="#23303A" strokeWidth={6} />
    <path d={Array.from({ length: 8 }, (_, i) => `M${half - 6} ${-20 - i * 52}h-26`).join("")} stroke="#23303A" strokeWidth={5} /><path d={`M${-half + 26} -440V-30`} stroke="#FFF" strokeWidth={12} strokeLinecap="round" opacity={0.6} />
    <Arrow a={[0, top - 540]} b={[0, top - 368]} w={40} t={push} c="#D94836" />
  </g>;
};
const Disc: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => t <= 0 ? null : <g transform={`translate(${x} ${y - 260 * (1 - t)}) scale(${r})`} opacity={clamp01(t * 1.6)}>
  <circle cx={0.05} cy={0.06} r={1.01} fill="#0B1015" opacity={0.3} /><circle r={1} fill="#E9EDF3" opacity={0.93} />{["#FF9AA8", "#FFE08A", "#9BE8B4", "#8CC8FF", "#C9A4FF"].map((c, i) => [0, 1].map((h) => { const a = -0.95 + i * 0.17 + h * Math.PI, b = a + 0.2; return <path key={`${i}${h}`} d={`M0 0L${Math.cos(a) * 0.98} ${Math.sin(a) * 0.98}A.98 .98 0 0 1 ${Math.cos(b) * 0.98} ${Math.sin(b) * 0.98}Z`} fill={c} opacity={0.6} />; }))}
  <circle r={0.985} fill="none" stroke="#FFF" strokeWidth={0.025} /><circle r={0.8} fill="none" stroke="#FFF" strokeOpacity={0.5} strokeWidth={0.01} /><circle r={0.33} fill="#C9D2DA" /><circle r={0.3} fill="#F4F7FA" opacity={0.8} /><circle r={0.125} fill="#6E7F8B" /><circle r={0.125} fill="none" stroke="#FFF" strokeWidth={0.02} /><circle r={1} fill="none" stroke="#4C5B67" strokeWidth={0.012} />
</g>;
const BalloonMarks: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("balloon"), un = c("unlike"), out = c("under"), g = cam.at([-6.9, -2.35]), sy = springAt(f, un - 6, 17, 150) * (1 - ramp(f, out - 8, out + 2)), press = 0.55 * ramp(f, un + 6, c("barely")) + 0.45 * ramp(f, c("when") - 2, c("squeeze") + 6), lift = 1 - ramp(f, un - 10, un);
  const wa = cam.at([-1.08, -0.2]), wb = cam.at([-0.953, -0.2]), cd = cam.at("ball_wall"), wall = ramp(f, c("walls"), e("centimeters") - 8) * (1 - ramp(f, 846, 858)), disc = springAt(f, c("thicker") + 6, 17, 130) * (1 - ramp(f, 846, 858)), up = ramp(f, c("going"), c("up", 1)) * (1 - ramp(f, c("it's", 1) - 2, c("it's", 1) + 10)), down = ramp(f, c("going", 1), c("ever", 1), lin);
  const s = cam.at([-0.4, 1.6]);
  return <Marks>
    {lift > 0 ? [0, 1, 2].map((i) => { const x = cam.at([-6.6 + i * 2.1, 0]).x, t = ramp(f, c("so") - 8 + i * 5, c("up") + 4 + i * 3, out3), b = 14 * Math.sin(f / 9 + i); return <Arrow key={i} a={[x, g.y - 20 + b]} b={[x, mix(g.y - 60, 190, t) + b]} w={62} t={t * lift} c={CREAM} edge="#8A4F10" o={lift} />; }) : null}
    {sy > 0 ? <><rect x={640} y={-60} width={1040} height={1000} rx={60} fill="#FFF3CF" opacity={0.3 * sy} /><Syringe x={920} y={765} k={0.79 * sy} s={1 - 0.8 * press} push={ramp(f, un + 2, un + 10)} air f={f} /><Syringe x={1400} y={765} k={0.79 * sy} s={1 - 0.05 * press} push={ramp(f, un + 6, un + 14)} f={f} /></> : null}
    {wall > 0 ? <g stroke={AMBER} strokeWidth={9} strokeLinecap="round" fill="none" opacity={Math.min(1, wall * 4)}>{[0, 1].map((k) => <g key={k} stroke={k ? AMBER : DARK} strokeWidth={k ? 9 : 19} strokeOpacity={k ? 1 : 0.6}><path d={`M${wa.x} ${cd.y - 235}H${mix(wa.x, wb.x, wall)}M${wa.x} ${cd.y - 275}V${cd.y - 195}`} />{wall > 0.98 ? <path d={`M${wb.x} ${cd.y - 275}V${cd.y - 195}`} /> : null}</g>)}</g> : null}
    <Disc x={cd.x} y={cd.y + 35} r={0.06 * cd.s} t={disc} />
    {disc > 0.9 ? <path d={`M${cd.x - 0.06 * cd.s} ${cd.y + 35}V${cd.y + 262}M${cd.x + 0.06 * cd.s} ${cd.y + 35}V${cd.y + 262}`} stroke="#FFF" strokeWidth={5} strokeDasharray="12 12" opacity={0.9} /> : null}
    {up > 0 ? <Arrow a={[135, 560]} b={[135, mix(520, 130, up)]} w={74} t={up} c="#FFFFFF" edge="#2A6E8C" o={Math.min(1, up * 3)} /> : null}
    {down > 0 ? <g strokeLinecap="round" fill="none">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const t = (f / 46 + (i % 5) / 5) % 1, y = s.y - 60 + t * 400, x = s.x + (i < 5 ? -600 : 600); return <path key={i} d={`M${x - 62} ${y}L${x} ${y + 44}L${x + 62} ${y}`} stroke={CREAM} strokeWidth={17 * (1 - 0.5 * t)} opacity={down * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - 0.35 * t)} />; })}</g> : null}
  </Marks>;
};
const BalloonWords: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("balloon"), b = useBeat(), n = b.text.show?.[0] ?? "";
  if (n === "GASOLINE") return <><Label x={960} y={330} size={170} at={c("gasoline") - 5} edge="#5A3207" /><Label i={1} x={960} y={520} size={116} at={c("hundred") - 4} color={CREAM} edge="#5A3207" text={`${(Math.round((130 * ramp(f, c("hundred") - 4, e("liters") - 4, out3))) * 1000).toLocaleString("en-US")} LITERS`} /></>;
  if (n.startsWith("12.7")) return <><Label x={960} y={150} size={112} at={c("thirteen") - 3} color={AMBER} /><Label i={1} x={960} y={840} size={104} at={c("cd") - 3} /></>;
  return <Label x={450} y={600} size={112} at={c("held") - 5} color="#BDF3FF" />;
};
const Balloon: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("balloon"), dies = c("dies"), go = c("go", 1), its = c("it's", 1), open = mix(-10.2, 9, ramp(f, c("almost") - 4, c("full") - 6)), shut = ramp(f, c("nobody") + 6, 1490);
  const power = f < c("are", 1) ? 0 : f < dies ? ramp(f, c("are", 1), c("held")) * (f > c("ever") && f < dies ? 0.6 + 0.4 * Math.sin(f * 1.4) : 1) : ramp(f, its + 16, its + 30), back = ramp(f, its, its + 24), gone = ramp(f, go + 4, c("up", 1) + 10, lin), load = 1 - gone * (1 - back), t = Math.max(0, f - go), fall = f < its + 24 && f > go ? Math.min(16, 0.012 * t * t + 0.1 * t) * (1 - back) : 0, tail = Math.max(0, f - c("up", 1) - 8) ** 2 * 0.02;
  const lift = 1.25 * ramp(f, c("floats") - 10, c("easy")) * (1 - ramp(f, its + 8, 1470)), night = ramp(f, c("going", 1) - 6, c("this"));
  return <Rig world={BALLOON}>
    <Sea deep={0.02 + 0.13 * night} glow={0.5} rays={0.7} />
    <Layer><Grid o={0.55 * (1 - 0.6 * night)} /></Layer>
    <Layer><linearGradient id="bal-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A3A58" stopOpacity={0} /><stop offset="0.3" stopColor="#07293F" stopOpacity={0.93} /><stop offset="0.6" stopColor="#04141F" /><stop offset="1" stopColor="#02080E" /></linearGradient><rect x={-60} y={mix(9, -1.9, night)} width={120} height={16} fill="url(#bal-n)" opacity={night} /></Layer>
    <Snow o={0.55} color="#FFFFFF" run={lift * 4} />
    <Layer><g transform={`translate(0 ${(-lift + 0.05 * Math.sin(f / 24)).toFixed(4)}) rotate(${(0.5 * Math.sin(f / 37)).toFixed(3)})`}>
      <Cutaway f={f} dark={0} light={1} open={mix(open, -10.2, shut)} fill={ramp(f, c("full") - 8, c("hundred"))} blobs={ramp(f, c("lighter") - 10, c("water")) * 0.85 + 0.12} magnet={power} load={load} fall={fall} tail={tail} lamp={0} men={<Men f={f} bar={0} hold />} press={1} />
    </g></Layer>
    <BalloonMarks /><BalloonWords />
  </Rig>;
};

// ================================================================ 2 cabin
const CABIN: World = { challenger_deep: { x: 0, y: 0, z: 7 }, two_men: { x: 0, y: 0, z: 366 }, chocolate_bar: { x: 0.045, y: 0.05, z: 2100 }, cone_window: { x: WINDOW[0] - 0.09, y: WINDOW[1] + 0.09, z: 1050 } };
const Fridge: React.FC<{ px: number }> = ({ px: h }) => <g strokeLinejoin="round"><rect x={-h * 0.18} y={-h} width={h * 0.36} height={h * 0.97} rx={h * 0.03} fill="#C9DCE4" stroke="#50646F" strokeWidth={5} /><path d={`M${-h * 0.18} ${-h * 0.67}H${h * 0.18}`} stroke="#50646F" strokeWidth={5} /><path d={`M${h * 0.12} ${-h * 0.94}V${-h * 0.76}M${h * 0.12} ${-h * 0.6}V${-h * 0.36}`} stroke="#50646F" strokeWidth={11} strokeLinecap="round" /><path d={`M${-h * 0.13} ${-h * 0.95}V${-h * 0.1}`} stroke="#FFF" strokeWidth={9} opacity={0.6} strokeLinecap="round" /><path d={`M${-h * 0.14} ${-h * 0.03}v${h * 0.03}M${h * 0.14} ${-h * 0.03}v${h * 0.03}`} stroke="#50646F" strokeWidth={14} /></g>;
const CabinMarks: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("cabin"), g = ramp(f, c("less") - 4, e("wide") - 3) * (1 - ramp(f, 292, 304)), a = cam.at([-0.953, 0.0]), b = cam.at([0.953, 0.0]), y = a.y + 0.72 * a.s * 0, s = a.s, bump = hit(f, c("straight") - 2, 9), hd = cam.at([-0.33, -0.9]), press = ramp(f, c("harder"), e("pushes")), fade = 1 - ramp(f, 712, 726) * 0.45, nudge = 10 * Math.sin(f / 4) * press;
  return <Marks>
    <Ghost at={cam.at([-1.86, 0.86])} h={1.7} t={ramp(f, c("fridge") - 14, e("fridge"))} o={0.8 * (1 - ramp(f, 140, 160))} w={0.36}>{(px) => <Fridge px={px} />}</Ghost>
    {g > 0 ? [0, 1].map((k) => <g key={k} stroke={k ? AMBER : DARK} strokeOpacity={k ? 1 : 0.6} strokeWidth={k ? 9 : 20} strokeLinecap="round" fill="none" opacity={Math.min(1, g * 5)}><path d={`M${a.x} ${y}H${mix(a.x, b.x, g)}M${a.x} ${y - 44}V${y + 44}${g > 0.98 ? `M${b.x} ${y - 44}V${y + 44}` : ""}`} /><path d={Array.from({ length: 18 }, (_, i) => i + 1).filter((i) => i * 0.1 * s < g * (b.x - a.x)).map((i) => `M${a.x + i * 0.1 * s} ${y}v${i % 5 ? -20 : -36}`).join("")} strokeWidth={k ? 6 : 14} /></g>) : null}
    {bump > 0.05 ? <g stroke="#FFF" strokeWidth={9} strokeLinecap="round" opacity={bump}>{[-70, -35, 0, 35, 70].map((d, i) => { const r = 40 + 60 * (1 - bump), q = ((d + 90) * Math.PI) / 180; return <path key={i} d={`M${hd.x + Math.cos(q) * r * 1.6} ${hd.y + Math.sin(q) * r}L${hd.x + Math.cos(q) * (r + 46) * 1.6} ${hd.y + Math.sin(q) * (r + 46)}`} />; })}</g> : null}
    {press > 0.12 ? [-1, 0, 1].map((i) => { const p = cam.at(coneAt(0.325, i * 0.115)), q = cam.at(coneAt(0.58, i * 0.135)), n = Math.hypot(p.x - q.x, p.y - q.y), ux = (p.x - q.x) / n, uy = (p.y - q.y) / n; return <Arrow key={i} a={[q.x + ux * nudge, q.y + uy * nudge]} b={[mix(q.x, p.x, press) + ux * nudge, mix(q.y, p.y, press) + uy * nudge]} w={48} t={press} c="#8FE3F7" edge="#0B2A3E" o={fade} />; }) : null}
  </Marks>;
};
const CabinWords: React.FC = () => <Label x={330} y={150} size={150} at={cx("cabin").c("seven") - 6} color="#D8F5FF" />;
const Cabin: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("cabin"), up = ramp(f, c("stand") - 8, c("straight") - 2) * (1 - ramp(f, c("straight") + 6, c("hours"))), st = ramp(f, c("stretch") - 14, c("stretch") + 4) * (1 - ramp(f, 392, 412)), look = ramp(f, c("window") - 26, c("window"));
  const P0 = mixPose(SIT_P, { ...SIT_P, hip: [-0.36, -0.03], lean: 2, hands: [[-0.62, 0.1], [0.04, 0.02]], feet: [[-0.3, 0.6], [0.0, 0.6]], nod: 16 }, up), P1 = mixPose(P0, { ...SIT_P, feet: [[0.1, 0.52], [0.24, 0.5]], hands: [[-0.55, 0.3], [-0.24, 0.32]], lean: -6 }, st), P = look > 0 ? mixPose(P1, { hip: [-0.24, 0.22], lean: 24, dir: -1, hands: [[-0.68, 0.36], [-0.5, 0.56]], feet: [[-0.1, 0.6], [0.04, 0.6]], nod: 18 }, look) : P1;
  const W = mixPose(SIT_W, { ...SIT_W, lean: 0, feet: [[-0.12, 0.52], [-0.24, 0.55]] }, st), hw = headOf(W, WALSH), hp = headOf(P, PICCARD);
  return <Rig world={CABIN} ease={0.75} home={{ x: 0, y: 0, z: 366, r: 0, o: 0 }}>
    <Sea deep={0.93} glow={0.55} />
    <Layer dz={0.5}><g fill="#04101A" opacity={0.85}><path d="M-420 -90L-150 -40L-105 30L-60 75L-30 200H-420Z" /><path d="M420 -100L160 -50L118 20L64 80L34 200H420Z" /></g><path d="M-420 -90L-150 -40L-105 30L-60 75L-30 200M420 -100L160 -50L118 20L64 80L34 200" fill="none" stroke="#4E8DA6" strokeWidth={1.6} opacity={0.6} /></Layer>
    <Snow o={0.55} />
    <Halo at={[0, 0]} r={150} o={1 - ramp(f, 0, 40)} />
    <Layer><Cutaway f={f} dark={0.8} light={1} lamp={1} beam={0.75} gas={-2.4} blobs={0.15} magnet={0.6} frost={ramp(f, 20, c("cold"))} pack={0.35 + 0.65 * springAt(f, c("packed") - 4, 13, 120)} press={ramp(f, c("harder"), c("tighter") + 6)} hairline={ramp(f, 712, 772, lin)} depth={0.66}
      men={<><Men f={f} w={W} p={P} bar={springAt(f, c("chocolate") + 4, 12, 160)} grip={ramp(f, c("lunch") - 16, c("lunch") - 2) * (1 - ramp(f, c("window") - 34, c("window") - 20))} /><Breath f={f} at={hw} dir={-1} k={0} /><Breath f={f} at={hp} dir={P.dir} k={31} /></>} /></Layer>
    <CabinMarks /><CabinWords />
  </Rig>;
};
/** a soft ring of light that marks something tiny */
const Halo: React.FC<{ at: P2; r: number; o: number }> = ({ at, r, o }) => { const p = useCam().at(at); return o <= 0 ? null : <Marks><circle cx={p.x} cy={p.y} r={r} fill="none" stroke={AMBER} strokeWidth={6} opacity={0.9 * o} /><circle cx={p.x} cy={p.y} r={r * 1.25} fill="#7FD6EE" opacity={0.12 * o} /></Marks>; };

// ================================================================ 3 needles
const NEEDLES: World = { steel_ball: { x: 0, y: 0, z: 380 }, the_dials: { x: PANEL[0], y: PANEL[1] + 0.03, z: 2350 }, two_men: { x: -0.02, y: -0.1, z: 640 }, cone_window: { x: WINDOW[0] - 0.02, y: WINDOW[1] - 0.12, z: 1120 } };
const Needles: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("needles"), turn = ramp(f, c("something") - 14, c("broken")), a = ramp(f, c("still") - 10, c("still") + 4);
  const W = mixPose({ ...SIT_W, hip: [0.5, 0.26], lean: 2, nod: -20, hands: [[0.1, 0.2], [0.22, 0.22]] }, { ...SIT_W, nod: 4, hands: [[0.1, 0.2], [0.22, 0.22]] }, a), P = mixPose({ ...SIT_P, nod: -24, lean: 6 }, { hip: [0.06, 0.36], lean: 78, dir: -1, hands: [[-0.62, 0.62], [-0.42, 0.6]], feet: [[0.14, 0.6], [0.26, 0.6]], nod: 38 }, turn), jolt = 1 - ramp(f, 0, 50);
  return <Rig world={NEEDLES}>
    <Sea deep={1} glow={0.25} /><Snow o={0.45} run={f * 0.06} />
    <Layer><Cutaway f={f} dark={0.92} light={0.92 + 0.08 * Math.sin(f * 0.9) * jolt} lamp={0.25} beam={0.1} gas={-2.5} blobs={0.1} magnet={0.5} frost={0.8} press={1} depth={0.7 + 0.0006 * f} crack={1} glow={0.4} men={<><Men f={f} w={W} p={P} /><Breath f={f} at={headOf(W, WALSH)} dir={-1} k={0} /><Breath f={f} at={headOf(P, PICCARD)} dir={P.dir} k={31} /></>} /></Layer>
    <Label x={490} y={845} size={104} at={c("still") - 5} color={AMBER} /><Label i={1} x={1450} y={845} size={104} at={c("still", 1) - 5} color="#D8F5FF" />
  </Rig>;
};

// ================================================================ 4 tunnel
const TUNNEL: World = { cracked_window: { x: STAR[0], y: STAR[1] - 0.02, z: 1000 }, entrance_tunnel: { x: 1.2, y: -3.55, z: 108 }, steel_hatch: { x: 0.92, y: -0.28, z: 800 }, floating_ship: { x: -0.2, y: -3.6, z: 72 } };
const Boat: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => <g transform={`translate(${x} ${(y + 0.12 * Math.sin(f / 13)).toFixed(3)}) rotate(${(2.5 * Math.sin(f / 17)).toFixed(2)})`}>
  {[-0.6, 0.55].map((q, i) => <Man key={i} who={{ ...WALSH, top: i ? "#E8703A" : "#F2B33D", topDark: "#A84A1E", k: 0.98 }} pose={{ hip: [q, -0.25], lean: 6, dir: -1, hands: i ? [[q - 0.45, -0.85], [q - 0.4, -0.3]] : [[q - 0.5, -0.35 + 0.1 * Math.sin(f / 8)], [q - 0.42, -1.15 + 0.12 * Math.sin(f / 5)]], feet: [[q - 0.45, 0], [q - 0.4, 0]] }} />)}
  <path d="M-1.7 -.42Q-1.75 .2 -1.2 .2H1.3Q1.75 .2 1.75 -.2Q1.75 -.42 1.45 -.42Q1.2 -.42 1.1 -.2H-1.15Q-1.3 -.42 -1.7 -.42Z" fill="#E9803B" stroke="#7A3414" strokeWidth={0.05} /><path d="M-1.5 -.1H1.6" stroke="#FFD19A" strokeWidth={0.07} strokeLinecap="round" /></g>;
const Tunnel: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("tunnel"), top = -4.95, surf = mix(-26, top, ramp(f, 620, 690)), day = ramp(f, 622, 700), dark = mix(0.86, 0.12, day), dawn = Math.max(0, f - 990) / 41, phase = f < 990 ? 0 : dawn;
  const dry = ramp(f, 55, 78) * (1 - ramp(f, 196, 204)), fillUp = ramp(f, 200, e("water"), out3), blow = ramp(f, c("blow") - 4, c("air") + 12), gave = c("gave") - 2, burst = f < gave ? 0 : (f - gave) / 22, flood = ramp(f, gave + 2, gave + 34, out3);
  const level = f < 200 ? FULL : f < 640 ? mix(DRY, FULL, fillUp) : f < gave ? mix(mix(FULL, top, ramp(f, 640, 672)), DRY - 0.02, blow) : mix(DRY, top, flood), wet = f < 200 ? 1 - ramp(f, 55, 78) : 1, man = mix(-6.0, -0.1, ramp(f, 74, 200, lin)), run = Math.max(0, f - 600) * 0.16 * (1 - ramp(f, 680, 700)), nightly = f > 990 ? 0.5 - 0.5 * Math.cos(phase * Math.PI * 2) : 0;
  const cam0 = f < 60 ? 1 : 0, scare = ramp(f, c("safe"), c("safe") + 14);
  return <Rig world={TUNNEL}>
    <Sea deep={mix(0.95, 0.3, day) + 0.45 * nightly} glow={0.6 - 0.35 * nightly} rays={0.7 * day * (1 - nightly)} /><Sky y={surf} phase={phase} />
    <Snow o={0.5 * (1 - 0.6 * day)} run={run} speed={f > 610 && f < 690 ? 1.2 * Math.sin((Math.PI * (f - 610)) / 80) : 0} />
    <Layer><g transform={`translate(0 ${(day * 0.09 * Math.sin(f / 15)).toFixed(4)}) rotate(${(day * 0.7 * Math.sin(f / 23)).toFixed(3)})`}><Cutaway f={f} dark={mix(dark, 0.7, nightly)} light={1} lamp={0.5 * (1 - day)} beam={0.35 * (1 - day)} gas={mix(-2.5, -2.05, day)} blobs={0.18} magnet={0.5 * (1 - day)} load={1 - day} press={1}
      level={level} wet={wet} crack={f < 60 ? 0.35 + 0.65 * ramp(f, c("what") - 8, e("cracked"), out3) : 0.62 + 0.38 * ramp(f, c("that", 1), e("one"))} glow={0.85 + 0.15 * Math.sin(f / 5) + 0.3 * cam0} burst={burst} tremble={f > c("if") && f < gave ? 2 : 0} air={f > c("blow") - 8 && f < 750 ? ramp(f, c("blow") - 8, c("blow")) * (1 - ramp(f, 738, 750)) : 0}
      climber={dry > 0 ? <g opacity={dry}><Man who={WALSH} pose={climb(man)} /></g> : null} way={ramp(f, c("only") - 14, e("out")) * (1 - ramp(f, 640, 652))}
      men={<><Man who={PICCARD} pose={live(SIT_P, f, 1)} blink={wink(f, 40)} />{dry > 0.5 ? null : <Man who={WALSH} pose={live(SIT_W, f, 0)} blink={wink(f, 0)} />}</>} /></g></Layer>
    {day > 0 ? <Layer><Boat x={10.6} y={surf + 0.05} f={f} /></Layer> : null}
    <Waves y={surf} phase={phase} veil={0.1} />
    <TunnelMarks blow={blow} safe={scare} />
    <TunnelWords />
  </Rig>;
};
const TunnelMarks: React.FC<{ blow: number; safe: number }> = ({ blow }) => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("tunnel"), d = cam.at([2.01, 0.1]), out = clamp01(blow * 6) * (1 - ramp(f, 742, 752)), lock = springAt(f, c("locked") - 2, 14, 150), b = cam.at([0, 0]), h = cam.at([1.06, -0.3]), hk = springAt(f, c("steel") - 4, 15, 160) * (1 - ramp(f, 540, 552));
  return <Marks>
    {out > 0 ? [0, 1, 2, 3].map((i) => { const t = (f / 20 + i / 4) % 1; return <path key={i} d={`M${d.x - 17} ${d.y + t * 120}L${d.x} ${d.y + 18 + t * 120}L${d.x + 17} ${d.y + t * 120}`} fill="none" stroke="#E9FBFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={out * Math.sin(Math.PI * t)} />; }) : null}
    {hk > 0 ? <ellipse cx={h.x} cy={h.y} rx={0.13 * h.s * (1.6 - 0.6 * hk)} ry={0.42 * h.s * (1.6 - 0.6 * hk)} fill="none" stroke={AMBER} strokeWidth={9} opacity={Math.min(1, hk * 1.4) * (1 - ramp(f, 540, 552))} /> : null}
    {lock > 0 ? <g fill="none" stroke="#FF5B45" strokeWidth={10} strokeLinecap="round" opacity={Math.min(1, lock * 1.5)}><circle cx={b.x} cy={b.y} r={1.35 * b.s * (1.5 - 0.5 * lock)} strokeDasharray="34 24" strokeDashoffset={-f} /></g> : null}
  </Marks>;
};
const TunnelWords: React.FC = () => {
  const cam = useCam(), { c } = cx("tunnel"), t = useBeat().text.show?.[0], b = cam.at([0, 0]);
  if (t === "THE CRACK") return <Label x={425} y={150} size={104} at={c("cracked") - 6} color="#C9F4FF" />;
  if (t === "STEEL HATCH") return <Label x={960} y={105} size={110} at={c("steel") - 4} color={AMBER} />;
  if (t === "THE ONLY WAY OUT") return <Label x={520} y={110} size={88} at={c("only") - 4} color={AMBER} />;
  return <Label x={Math.max(330, b.x - 480)} y={835} size={112} at={c("locked") - 4} color="#FFD9D2" />;
};

// ================================================================ 5 rise
const RISE: World = { steel_ball: { x: 0, y: 0, z: 300 }, pellet_hopper: { x: -3.5, y: -0.08, z: 312 }, whole_ship: { x: -0.5, y: -2.7, z: 74 }, gasoline_tank: { x: -2.9, y: -3.05, z: 178 }, sea_surface: { x: -0.6, y: -4.4, z: 60 }, entrance_tunnel: { x: 1.4, y: -3.5, z: 122 }, cracked_window: { x: STAR[0], y: STAR[1], z: 1080 }, steel_hatch: { x: 1.12, y: -0.32, z: 860 }, open_deck: { x: 1.35, y: -6.85, z: 172 } };
const Floor: React.FC<{ y: number; f: number; pile: number; dust: number }> = ({ y, f, pile, dust }) => <g transform={`translate(0 ${y})`}>
  <defs><linearGradient id="ri-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9C6A0" /><stop offset="0.25" stopColor="#8E7F66" /><stop offset="1" stopColor="#1B1D20" /></linearGradient><radialGradient id="ri-l"><stop offset="0" stopColor="#FFE9B4" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE9B4" stopOpacity={0} /></radialGradient><linearGradient id="ri-d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#030B12" stopOpacity={0.85} /><stop offset="0.35" stopColor="#030B12" stopOpacity={0.1} /><stop offset="0.65" stopColor="#030B12" stopOpacity={0.15} /><stop offset="1" stopColor="#030B12" stopOpacity={0.9} /></linearGradient></defs>
  <path d="M-30 .05Q-22 -.3 -14 0T-7 .02T0 .1T7 .02T15 -.12T30 .05V8H-30Z" fill="url(#ri-m)" /><ellipse cx={-3} cy={0.25} rx={6} ry={0.7} fill="url(#ri-l)" />
  <g fill="#5E533F" opacity={0.6}>{Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-11 + 21 * random(`mx${i}`)} cy={0.25 + 1.3 * random(`my${i}`) ** 1.5} rx={0.05 + 0.13 * random(`mr${i}`)} ry={0.02 + 0.02 * random(`ms${i}`)} />)}</g>
  <path d="M-30 -1H30V8H-30Z" fill="url(#ri-d)" />
  {pile > 0 ? [-3.8, 3.75].map((x) => <g key={x} transform={`translate(${x} .16)`}><path d={`M${-1.3 * pile} 0Q${-0.35 * pile} ${-0.12 * pile} 0 ${-0.62 * pile}Q${0.35 * pile} ${-0.12 * pile} ${1.3 * pile} 0Q0 .16 ${-1.3 * pile} 0Z`} fill="#4A535B" stroke="#8C979F" strokeWidth={0.03} />{Array.from({ length: 34 }, (_, i) => { const q = random(`gx${i}`) * 2 - 1; return <circle key={i} cx={q * 1.2 * pile} cy={-0.5 * pile * (1 - Math.abs(q)) ** 1.8 * random(`gy${i}`)} r={0.03} fill={i % 3 ? "#6B747D" : "#A5B0B8"} />; })}</g>) : null}
  {dust > 0 ? <g fill="#CDBB98">{Array.from({ length: 26 }, (_, i) => { const t = (random(`du${i}`) + f / 90) % 1, x = (i % 2 ? 3.75 : -3.8) + (random(`dv${i}`) - 0.5) * 4.4 * (0.3 + t); return <circle key={i} cx={x} cy={0.1 - 0.9 * t * random(`dw${i}`)} r={0.12 + 0.42 * t} opacity={dust * 0.2 * Math.sin(Math.PI * t)} />; })}</g> : null}
</g>;
const Rise: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("rise"), cut = c("magnets"), top = -4.95, begins = c("begins"), T = Math.max(0, f - begins), up = 0.0011 * T * T + 0.004 * T, speed = clamp01(T / 150) * 1.3 * (1 - ramp(f, 420, 452)), light = ramp(f, 236, 440), surf = f < 380 ? -60 : mix(-19, top, ramp(f, 380, 446, out3)), bob = ramp(f, 440, 460);
  const iron = c("iron"), t = Math.max(0, f - iron + 3), fall = Math.min(1.42 + up, 0.03 * t * t + 0.1 * t), pour = ramp(f, iron, 250, lin), swell = ramp(f, c("falls") - 6, c("harder") + 8), drop = ramp(f, c("they", 1), 604, (v) => v), steps = drop * 5, level = f < 440 ? FULL : mix(mix(FULL, top, ramp(f, 440, 470)), DRY, (Math.floor(steps) + ramp(steps % 1, 0, 0.75)) / 5);
  const hatch = 88 * springAt(f, c("hatch") + 5, 15, 60), go = c("opens") + 6, wy = along(f, [[go, 0.02], [776, -0.2], [800, -3.6], [846, -7.25]]), py = along(f, [[776, 0.02], [800, -0.3], [838, -4.4], [872, -6.35]]), wOut = f > go, pOut = f > 768, wave = Math.sin(f / 4.5);
  const stand: Pose = { hip: [1.24, -8.42], lean: 0, dir: -1, hands: [[0.84, -9.3 + 0.07 * wave], [1.42, -8.42]], feet: [[1.16, -7.6], [1.34, -7.6]], nod: -10 }, out = ramp(f, 838, 860), pEnd: Pose = { hip: [2.02, -7.2], lean: 0, dir: -1, hands: [[1.7, -8.35 - 0.07 * wave], [2.42, -7.52]], feet: [[1.84, -6.4], [1.94, -6.4]], nod: -10 }, pu = ramp(f, 856, 874);
  const CRAWL: Pose = { hip: [1.2, -0.14], lean: 78, dir: 1, hands: [[1.85, -0.02], [1.95, -0.1]], feet: [[0.62, 0.0], [0.75, 0.06]], nod: -40 }, READY_W: Pose = { hip: [0.32, 0.22], lean: 12, dir: 1, hands: [[0.84, -0.26], [0.86, -0.12]], feet: [[0.1, 0.6], [0.3, 0.6]], nod: -4 }, READY_P: Pose = { ...SIT_P, hip: [-0.2, 0.2], lean: 18, hands: [[0.2, 0.02], [0.28, 0.1]] };
  const UP: Pose = { hip: [1.9, -0.72], lean: 14, dir: 1, hands: [[2.2, -0.86], [2.2, -0.98]], feet: [[1.72, 0.0], [1.9, 0.0]], nod: -10 }, REACH: Pose = { ...UP, hip: [1.94, -0.8], lean: 2, hands: [[2.12, -1.74], [2.08, -1.86]], nod: -16 }; // out of the neck on all fours, up on his feet, hands over his head, then round to the ladder
  const leave = (a: Pose, b: Pose, t0: number, n: number) => { const u = ramp(f, t0, t0 + n, lin) * 4, i = Math.min(3, Math.floor(u)), way = [a, CRAWL, UP, REACH, b]; return mixPose(way[i], way[i + 1], u - i); };
  const wPose = out > 0 ? mixPose(climb(wy), stand, out) : leave(READY_W, climb(wy), go, 34), pPose = pu > 0 ? mixPose(climb(py), pEnd, pu) : leave(READY_P, climb(py), 768, 32), ready = ramp(f, c("window") + 10, c("hatch")), gold = 1;
  return <Rig world={RISE}>
    <Sea deep={mix(0.97, 0.26, light)} glow={0.55} rays={0.8 * ramp(f, 330, 450)} warm={light * 0.7} /><Sky y={surf} gold={gold} />
    {up < 14 ? <Layer><Floor y={1.12 + up} f={f} pile={ramp(f, iron + 8, 210, out3)} dust={ramp(f, iron + 6, iron + 24)} /></Layer> : null}
    <Snow o={0.6} run={f < begins ? 0 : up * 2.2} speed={speed} />
    <Layer><g transform={`translate(0 ${(bob * 0.09 * Math.sin(f / 15) - (1 - bob) * 0.2 * hit(f, 440, 12)).toFixed(4)}) rotate(${(bob * 0.6 * Math.sin(f / 23) + 0.5 * Math.sin(f / 31) * clamp01(up)).toFixed(3)})`}>
      <Cutaway f={f} dark={mix(0.84, 0.06, light)} light={1} lamp={1 - light} beam={0.85 * (1 - light)} press={1} gas={mix(-2.65, -2.02, swell)} blobs={0.15 + 0.5 * swell * (1 - ramp(f, 400, 440))} vent={f > 227 && f < 400 ? ramp(f, c("falls"), c("gasoline")) * (1 - ramp(f, 380, 400)) : 0} magnet={f < cut ? 1 : 0} load={1 - pour} fall={f > iron - 3 && f < 330 ? Math.max(0, fall) : 0} tail={Math.max(0, f - 246) ** 2 * 0.02}
        level={level} crack={1} glow={0.75 + 0.25 * Math.sin(f / 5)} tremble={f > 590 && f < c("holds") ? 1 + Math.sin(f / 7) : 0} hatch={Math.max(0, hatch)} air={ramp(f, c("they", 1) - 4, c("air")) * (1 - ramp(f, 596, 610)) * 0.85}
        men={<>{!pOut ? <Man who={PICCARD} pose={live(mixPose(SIT_P, READY_P, ready), f, 1)} /> : null}{!wOut ? <Man who={WALSH} pose={live(mixPose(SIT_W, READY_W, ready), f, 0)} /> : null}</>} />
      {pOut ? <Man who={PICCARD} pose={pPose} /> : null}{wOut ? <Man who={WALSH} pose={wPose} /> : null}
    </g></Layer>
    <Waves y={surf} gold={gold} veil={0.1} amp={0.18} />
    <RiseMarks surf={surf} />
    <RiseWords />
  </Rig>;
};
const RiseMarks: React.FC<{ surf: number }> = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("rise"), p = cam.at("cracked_window"), t = ramp(f, c("about") - 6, 676, lin) * 1, on = ramp(f, 598, 612) * (1 - ramp(f, 678, 690)), splash = hit(f, 436, 11), w = cam.at([1.8, -4.95]), pull = ramp(f, c("balloon") - 4, c("harder")) * (1 - ramp(f, 361, 372)), g = cam.at([0, -3]), R = 390, a = t * Math.PI * 2 - Math.PI / 2;
  return <Marks>
    {pull > 0 ? [-6.2, -3.6].map((x, i) => { const q = cam.at([x, -2.6]); return <Arrow key={i} a={[q.x, q.y]} b={[q.x, mix(q.y - 40, g.y - 330, pull)]} w={mix(40, 84, pull)} t={pull} c={CREAM} edge="#8A4F10" o={Math.min(1, pull * 3) * (1 - ramp(f, 361, 372))} />; }) : null}
    {splash > 0.03 && f >= 436 ? <g fill="#FFFFFF">{Array.from({ length: 46 }, (_, i) => { const u = f - 436, a = -Math.PI / 2 + (random(`pa${i}`) - 0.5) * 1.9, v = 7 + 15 * random(`pv${i}`); return <circle key={i} cx={w.x + (random(`pw${i}`) - 0.5) * 240 + Math.cos(a) * v * u} cy={w.y + Math.sin(a) * v * u + 0.42 * u * u} r={4 + 8 * random(`pr${i}`)} opacity={Math.min(1, splash * 1.6)} />; })}</g> : null}
    {on > 0 ? <g fill="none" opacity={on}><circle cx={p.x} cy={p.y} r={R} stroke={DARK} strokeOpacity={0.55} strokeWidth={26} /><circle cx={p.x} cy={p.y} r={R} stroke="#FFF" strokeOpacity={0.35} strokeWidth={12} /><circle cx={p.x} cy={p.y} r={R} stroke={AMBER} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${t} 1.1`} transform={`rotate(-90 ${p.x} ${p.y})`} /><circle cx={p.x + R * Math.cos(a)} cy={p.y + R * Math.sin(a)} r={17} fill={AMBER} stroke={DARK} strokeWidth={5} /></g> : null}
  </Marks>;
};
const RiseWords: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("rise"), t = useBeat().text.show?.[0] ?? "";
  if (t.startsWith("3 h")) { const m = Math.round(195 * ramp(f, c("three") - 2, e("minutes") - 3, out3)); return <Label x={530} y={815} size={150} at={c("three") - 4} color={CREAM} text={`${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`} />; }
  return <Label x={480} y={835} size={112} at={c("fifteen", 1) - 5} color={AMBER} />;
};

export const scenes: Record<string, React.FC> = { balloon: Balloon, cabin: Cabin, needles: Needles, tunnel: Tunnel, rise: Rise };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = { ...rigSpots(board, { balloon: BALLOON, needles: NEEDLES, tunnel: TUNNEL, rise: RISE }), cabin: (a, f) => { if (!CABIN[a]) return undefined; const p = camera(board, "cabin", CABIN, f, 1920, 1080, 0.75, { x: 0, y: 0, z: 366, r: 0, o: 0 }).at(a); return [p.x, p.y]; } };
