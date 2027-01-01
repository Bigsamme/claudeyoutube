import React, { useMemo } from "react";
import { random as R, staticFile, useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { clamp01, mix, ramp, TAU } from "../../../templates/remotion/math";
import { Everest, Glow, lerpC } from "../../../templates/remotion/ocean/kit";
import { type Look, Man } from "../../../templates/remotion/PosedMan";
import { Label as Words, Layer, Rig, track, type Track, useBeat, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import real from "../real.json";
import { board, cue, cueEnd, len } from "./film";
import crashT from "./tracks/crash.json";
import guessT from "./tracks/guess.json";
import hookT from "./tracks/hook.json";
import payT from "./tracks/payoff.json";
import tearT from "./tracks/tear.json";

const AMBER = "#FFC21A", DARK = "#0E1318", lin = (t: number) => t, out3 = (t: number) => 1 - (1 - t) ** 3, inn2 = (t: number) => t * t;
const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
/** a label that belongs to one beat of its act only */
const Label: React.FC<React.ComponentProps<typeof Words> & { on: string }> = ({ on, ...p }) => (useBeat().id === on ? <Words {...p} /> : null);
/** an amber measuring line between two screen points, growing from its middle */
const Span: React.FC<{ a: [number, number]; b: [number, number]; t: number }> = ({ a, b, t }) => {
  if (t <= 0) return null; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = (q: [number, number]): [number, number] => [mix(m[0], q[0], t), mix(m[1], q[1], t)], [A, B] = [p(a), p(b)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / L) * 26, ((b[0] - a[0]) / L) * 26], d = `M${A}L${B}M${A[0] - n[0]} ${A[1] - n[1]}L${A[0] + n[0]} ${A[1] + n[1]}M${B[0] - n[0]} ${B[1] - n[1]}L${B[0] + n[0]} ${B[1] + n[1]}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={DARK} strokeWidth={19} opacity={0.75} /><path d={d} stroke={AMBER} strokeWidth={9} /></g>;
};

// ---------------------------------------------------------------- Blender: the star over the city
const T = (t: unknown) => t as Track;
const Hook: React.FC = () => {
  const f = useCurrentFrame(), id = useBeat().id, { c, e } = cx("hook"), q = track(T(hookT), "ball", f), r = 10 * q.s, S = track(T(hookT), "south", f), N = track(T(hookT), "north", f), a = ramp(f, c("fit") - 6, c("fit") + 7, out3), b = ramp(f, c("over") - 3, e("manhattan") - 6, out3), L = S.x < N.x ? S : N, Q = S.x < N.x ? N : S, top = q.y - r - 48;
  return <><Plate name="hook" />{id === "hook-2" ? <Marks><Span a={[q.x - r, top]} b={[q.x + r, top]} t={a} /><Span a={[L.x, L.y + 74]} b={[Q.x, Q.y + 74]} t={b} /></Marks> : null}
    <Label on="hook-1" x={540} y={225} size={80} color={AMBER} /><Label on="hook-2" i={0} x={540} y={top - 76} size={92} at={c("fit") - 4} color={AMBER} /><Label on="hook-2" i={1} x={540} y={(L.y + Q.y) / 2 + 160} size={78} at={c("over") - 2} /><Label on="hook-4" x={540} y={1215} size={120} /></>;
};
const Guess: React.FC = () => <Plate name="guess" />;
/** where the star would hang: a dashed outline that is crossed out on "never" */
const Payoff: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("payoff"), q = track(T(payT), [0.1, 0.4, 14], f), r = 10 * q.s, on = ramp(f, c("this star") - 3, c("this star") + 9, out3), no = ramp(f, c("never") - 2, c("never") + 7, out3), gone = 1 - ramp(f, e("over manhattan") - 2, e("over manhattan") + 9), k = r * 0.44;
  return <><Plate name="payoff" />{on > 0 && gone > 0 ? <Marks><g opacity={on * gone} fill="none" strokeLinecap="round"><circle cx={q.x} cy={q.y} r={r * (0.9 + 0.1 * on)} fill="#7DB8FF" fillOpacity={0.13} stroke="#CFE6FF" strokeWidth={8} strokeDasharray="30 26" strokeDashoffset={-f * 1.2} />
    {[1, -1].map((d, i) => { const t = Math.max(0, Math.min(1, no * 2 - i)); return t > 0 ? <g key={d}>{[[30, DARK], [17, AMBER]].map(([w, col]) => <path key={col} d={`M${q.x - k * d} ${q.y - k}L${q.x - k * d + 2 * k * d * t} ${q.y - k + 2 * k * t}`} stroke={col as string} strokeWidth={w} />)}</g> : null; })}</g></Marks> : null}</>;
};

// ---------------------------------------------------------------- Blender: the Earth in space
const Tear: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("tear"), t = T(tearT), k = t.cam[Math.min(f, t.cam.length - 1)], D = Math.hypot(k[0], k[1], k[2]), big = Math.max(1, (D / 7) ** 0.65), E = track(t, [0, 0, 0], f), S = track(t, [0, 0, 100], f), r = big * E.s;
  const way = ramp(f, c("farther") - 2, c("than") + 4) * (1 - ramp(f, c("and already") - 3, c("and already") + 4)), pull = c("pulls"), off = 1 - ramp(f, c("that the whole") - 4, c("that the whole") + 6), arrow = (x: number, y: number, h: number, key: string, w: number) => h < 8 ? null : <g key={key} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M${x} ${y}V${y - h}M${x - w * 2.2} ${y - h + w * 2.2}L${x} ${y - h}L${x + w * 2.2} ${y - h + w * 2.2}`} stroke={DARK} strokeWidth={w + 10} opacity={0.8} /><path d={`M${x} ${y}V${y - h}M${x - w * 2.2} ${y - h + w * 2.2}L${x} ${y - h}L${x + w * 2.2} ${y - h + w * 2.2}`} stroke={AMBER} strokeWidth={w} /></g>;
  const near = ramp(f, pull - 4, c("near") + 6, out3) * off, far = ramp(f, c("than on") - 2, c("far side") + 4, out3) * off, beat = 1 + 0.06 * Math.sin(f / 3);
  return <><Plate name="tear" /><Marks>
    {way > 0 ? <path d={`M${E.x} ${E.y - r - 14}L${mix(E.x, S.x, way)} ${mix(E.y - r - 14, S.y + 62, way)}`} stroke={AMBER} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" opacity={0.95} /> : null}
    {near > 0 ? [-0.5, 0, 0.5].map((x, i) => arrow(E.x + x * r, E.y - r * (1.2 - 0.32 * Math.abs(x) * 2), r * 0.95 * near * beat * (i === 1 ? 1.12 : 0.92), `n${i}`, 15)) : null}
    {far > 0 ? [-0.42, 0, 0.42].map((x, i) => arrow(E.x + x * r, E.y + r * (1.34 - 0.2 * Math.abs(x) * 2), r * 0.24 * far * beat, `f${i}`, 11)) : null}
  </Marks><Label on="tear-2" x={540} y={1440} size={78} at={c("than the moon") - 3} color={AMBER} /></>;
};

// ---------------------------------------------------------------- Blender: two stars
const Crash: React.FC = () => { const { c } = cx("crash"); return <><Plate name="crash" /><Label on="crash-4" x={540} y={840} size={300} at={c("gold") - 4} color={AMBER} /></>; };

// ---------------------------------------------------------------- the real one
const DOT = { x: 0.5017, y: 0.2735 }, WIDE = { x: 0.5, y: 0.41, z: 1.5 };
const Photo: React.FC = () => { const n = cue("photo", "luckily"), f = useCurrentFrame(), back = f >= n - 4; return <Evidence m={real.star} label="REAL PHOTO, 1997" note="a neutron star, Hubble telescope" n={back ? len("photo") + 12 - n : n - 14} moveAt={back ? n - 4 : 2} from={back ? { ...DOT, z: 4.6 } : WIDE} to={back ? WIDE : { ...DOT, z: 4.6 }} />; };

// ---------------------------------------------------------------- drawn: space behind the balance and the dying star
const Space: React.FC<{ k?: number; tint?: string; seed: string }> = ({ k = 1, tint = "#16305E", seed }) => {
  const f = useCurrentFrame(), v = useCam().view;
  return <><div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 90% 60% at 50% 40%, ${tint}, #0A1530 60%, #050A18)` }} /><svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{Array.from({ length: 130 }, (_, i) => { const d = 0.2 + 0.8 * R(`${seed}d${i}`), w = (a: number, m: number) => ((a % m) + m) % m; return <circle key={i} cx={w(R(`${seed}x${i}`) * 1200 - v.x * d * 3 * k, 1200) - 60} cy={w(R(`${seed}y${i}`) * 2040 - v.y * d * 3 * k, 2040) - 60} r={1 + 2.6 * d * d} fill="#DCEBFF" opacity={0.25 + 0.6 * R(`${seed}o${i}`) * (0.8 + 0.2 * Math.sin(f / 9 + i))} />; })}</svg></>;
};
const BRASS = ["#FFE7A6", "#D9A23C", "#7C5116"];
const Brass: React.FC<{ id: string; v?: boolean }> = ({ id, v }) => <linearGradient id={id} x1="0" y1="0" x2={v ? "1" : "0"} y2={v ? "0" : "1"}><stop offset="0" stopColor={BRASS[2]} /><stop offset="0.3" stopColor={BRASS[0]} /><stop offset="0.55" stopColor={BRASS[1]} /><stop offset="1" stopColor={BRASS[2]} /></linearGradient>;

// the big balance: star radius 10, the star's middle is (0, 0) when the beam is level
const PX = 23, ARM = 23, TOP = -31, FLOOR = 31;
const SCALE = { star_skin: { x: -5.2, y: 0.3, z: 118 }, far_edge: { x: 5.4, y: 0.3, z: 112 }, earth_pile: { x: PX, y: -2.5, z: 13.8 }, sugar_cube: { x: PX - 1.62, y: 24.3, z: 176, at: [0.25, 0.44] } } satisfies World;
const Pan: React.FC<{ x: number; y: number; w: number; top: number; id: string }> = ({ x, y, w, top, id }) => <g><path d={`M${x} ${top}L${x - w} ${y}M${x} ${top}L${x + w} ${y}`} stroke="#E8C06A" strokeWidth={w * 0.022} fill="none" /><path d={`M${x - w * 1.04} ${y}H${x + w * 1.04}Q${x + w * 0.8} ${y + w * 0.3} ${x} ${y + w * 0.32}Q${x - w * 0.8} ${y + w * 0.3} ${x - w * 1.04} ${y}Z`} fill={`url(#${id})`} /><path d={`M${x - w * 1.06} ${y}H${x + w * 1.06}`} stroke="#FFF0C2" strokeWidth={w * 0.035} strokeLinecap="round" /></g>;
const Balance: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("scale"), pour = c("yet it's") - 2, done = e("half a million"), lvl = ramp(f, pour + 8, done + 4), a = -0.17 * (1 - lvl) + 0.012 * Math.sin(f / 9) * lvl, dy = Math.sin(a) * ARM, lx = PX - Math.cos(a) * ARM, rx = PX + Math.cos(a) * ARM, ly = TOP - dy, ry = TOP + dy, car = ramp(f, 2, e("twelve minutes") + 2, lin), px = usePx(), shut = ramp(f, c("yet it's") + 4, c("yet it's") + 22), sy = ly - TOP;
  const pile = useMemo(() => { const o: { x: number; y: number; r: number; k: number }[] = []; let k = 0; for (let row = 0; row < 11; row++) { const n = 15 - row; for (let i = 0; i < n; i++) o.push({ x: (i - (n - 1) / 2) * 1.62 + 0.3 * (R(`px${k}`) - 0.5), y: -0.9 - row * 1.36 - 0.2 * R(`py${k}`), r: 0.95 + 0.12 * R(`pr${k}`), k: k++ }); } return o; }, []);
  const near = clamp01((cam.view.z - 40) / 60);
  return <g>
    <defs><Brass id="br" /><Brass id="bv" v /><radialGradient id="fl"><stop offset="0" stopColor="#6FA8E8" stopOpacity={0.4} /><stop offset="1" stopColor="#6FA8E8" stopOpacity={0} /></radialGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24406F" /><stop offset="0.16" stopColor="#0E1D3C" /><stop offset="1" stopColor="#070E20" /></linearGradient></defs>
    <rect x={-60} y={FLOOR} width={170} height={70} fill="url(#gr)" /><path d={`M-60 ${FLOOR}H110`} stroke="#6E9AD6" strokeWidth={0.12} /><ellipse cx={0} cy={FLOOR + 5} rx={26} ry={4.5} fill="url(#fl)" /><ellipse cx={PX} cy={FLOOR + 3} rx={14} ry={2.2} fill="#000" opacity={0.35} />
    {/* pillar and beam */}
    <path d={`M${PX - 0.95} ${TOP}L${PX - 1.5} 28H${PX + 1.5}L${PX + 0.95} ${TOP}Z`} fill="url(#bv)" /><path d={`M${PX - 8} ${FLOOR + 1.2}Q${PX - 7} 27.6 ${PX - 1.5} 27.4H${PX + 1.5}Q${PX + 7} 27.6 ${PX + 8} ${FLOOR + 1.2}Z`} fill="url(#br)" /><circle cx={PX} cy={TOP - 1.9} r={1.5} fill="url(#bv)" />
    <g transform={`rotate(${(a * 180) / Math.PI} ${PX} ${TOP})`}><path d={`M${PX - ARM - 1} ${TOP - 0.35}Q${PX} ${TOP - 3.2} ${PX + ARM + 1} ${TOP - 0.35}V${TOP + 0.5}Q${PX} ${TOP + 1.3} ${PX - ARM - 1} ${TOP + 0.5}Z`} fill="url(#br)" /><path d={`M${PX} ${TOP}V${TOP + 11}`} stroke="#FFF0C2" strokeWidth={0.34} strokeLinecap="round" /></g><circle cx={PX} cy={TOP} r={1.15} fill="url(#bv)" stroke="#5B3A0E" strokeWidth={0.12} />
    <Pan x={lx} y={10.1 + sy} w={11.6} top={ly} id="br" /><Pan x={rx} y={10.1 - sy} w={11.6} top={ry} id="br" />
    {/* the star */}
    <g transform={`translate(${lx - (PX - ARM)} ${sy})`}><Glow id="sg" x={0} y={0} r={16} c="#6FB4FF" o={0.6} /><image href={staticFile("ball.png")} x={-10} y={-10} width={20} height={20} />
      {shut < 1 ? <g opacity={1 - shut}><path d="M-9.97 .62H9.97" stroke="#0C1830" strokeOpacity={0.45} strokeWidth={0.62} /><path d="M-9.98 .3H9.98" stroke="#2B3242" strokeWidth={1.0} /><path d="M-9.98 -.16H9.98M-9.98 .76H9.98" stroke="#F4F1E6" strokeWidth={0.07} /><path d="M-9.9 .3H9.9" stroke={AMBER} strokeWidth={0.09} strokeDasharray="0.55 0.4" />
        <path d={`M-9.98 .3H${mix(-9.98, 9.9, car)}`} stroke={AMBER} strokeWidth={0.2} opacity={0.9} />
        <g transform={`translate(${mix(-9.7, 9.2, car)} ${0.28 + 0.015 * Math.sin(f * 1.7)}) scale(.0125)`}><ellipse cy={14} rx={62} ry={9} fill="#000" opacity={0.4} /><path d="M-58 6Q-60 -16 -36 -20Q-22 -46 2 -46Q26 -46 38 -21Q60 -18 60 6Z" fill="#E4322B" /><path d="M-28 -21Q-18 -39 -3 -39V-21ZM4 -39Q20 -39 29 -21H4Z" fill="#CFE6FA" /><path d="M-56 -4H59" stroke="#FFF" strokeOpacity={0.35} strokeWidth={4} />{[-32, 34].map((x) => <g key={x} transform={`translate(${x} 7) rotate(${f * 40})`}><circle r={13} fill="#15181F" /><circle r={6} fill="#B9C2CE" /><path d="M-6 0H6" stroke="#15181F" strokeWidth={3} /></g>)}<path d="M58 -8L120 -24V14Z" fill="#FFF3C4" opacity={0.45} /></g></g> : null}</g>
    {/* the Earths */}
    {pile.map((p) => { const at = pour + (p.k / pile.length) * (done - pour - 8), u = clamp01((f - at) / 11); if (u <= 0) return null; const y = p.y + 10 - sy, q = mix(y - 46 - 6 * R(`pd${p.k}`), y, inn2(u)); return <image key={p.k} href={staticFile("earth_s.png")} x={rx + p.x - p.r} y={q - p.r} width={2 * p.r} height={2 * p.r} />; })}
    {/* the little balance at its foot */}
    {(() => { const X = PX, Y = 21.2, W = 1.62, b = 0.02 * Math.sin(f / 7), m = ramp(f, c("weighs") - 4, c("mountain") - 2, out3), tilt = mix(-0.2, 0, m) + b * m, d = Math.sin(tilt) * W, L = [X - Math.cos(tilt) * W, Y - d], Q = [X + Math.cos(tilt) * W, Y + d], s = 0.42; return near <= 0 ? null : <g opacity={near}>
      <path d={`M${X - 0.07} ${Y}L${X - 0.12} 26.6H${X + 0.12}L${X + 0.07} ${Y}Z`} fill="#FFF0C2" stroke="#6B460F" strokeWidth={0.03} /><path d={`M${L}L${X} ${Y - 0.16}L${Q}L${X} ${Y + 0.1}Z`} fill="#FFE7A6" stroke="#6B460F" strokeWidth={0.03} strokeLinejoin="round" /><circle cx={X} cy={Y} r={0.13} fill="#B47C22" stroke="#FFF0C2" strokeWidth={0.03} />
      <Pan x={L[0]} y={L[1] + 3.55} w={0.95} top={L[1]} id="br" /><Pan x={Q[0]} y={Q[1] + 3.55} w={0.98} top={Q[1]} id="br" />
      <Glow id="cu" x={L[0]} y={L[1] + 3.2} r={1.5} c="#8CC8FF" o={0.85} />
      <g transform={`translate(${L[0]} ${L[1] + 3.53})`}><path d={`M${-s * 0.75} 0V${-s}L0 ${-s * 0.72}V${s * 0.05}Z`} fill="#A9D2FF" /><path d={`M${s * 0.75} 0V${-s}L0 ${-s * 0.72}V${s * 0.05}Z`} fill="#6FA9EC" /><path d={`M${-s * 0.75} ${-s}L0 ${-s * 1.28}L${s * 0.75} ${-s}L0 ${-s * 0.72}Z`} fill="#F2F9FF" /><path d={`M${-s * 0.6} ${-s * 0.5}l.1 .12l-.02 .14l.12 .1M${s * 0.2} ${-s * 0.6}l.08 .2l.12 .04`} stroke="#FFFFFF" strokeWidth={0.02} fill="none" /></g>
      <g transform={`translate(${Q[0]} ${mix(Q[1] - 4.5, Q[1] + 3.55, ramp(f, c("weighs") - 8, c("mountain") - 4, inn2))})`}><Everest h={2.15} w={0.86} /></g></g>; })()}
    <g strokeWidth={px} />
  </g>;
};
const Scale: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("scale"), n = Math.round((500000 * ramp(f, c("yet it's") + 8, e("half a million") - 1, lin)) / 1000) * 1000;
  return <Rig world={SCALE}><Space seed="sc" /><Layer><Balance /></Layer><Label on="scale-1" x={540} y={1440} size={92} at={c("twelve") - 5} color={AMBER} /><Label on="scale-2" x={540} y={180} size={112} at={c("heavy") - 6} color={AMBER} text={f >= e("half a million") - 1 ? undefined : `${n.toLocaleString("en-US")} EARTHS`} /><Label on="scale-3" x={540} y={190} size={108} at={c("sugar") - 3} color={AMBER} /></Rig>;
};

// ---------------------------------------------------------------- inside a giant star; its radius is 100 (the layers are not to scale)
const HEART = { sugar_cube: { x: 0, y: 0, z: 4.6 }, star_heart: { x: 0, y: 0, z: 15 }, shrunken_heart: { x: 0, y: 0, z: 120 }, crushed_atoms: { x: 0, y: 0, z: 620 } } satisfies World;
const SHELLS: [number, string, string][] = [[100, "#E8481C", "#B92A10"], [80, "#F4691F", "#D9481A"], [60, "#FB8A2A", "#EE6A1E"], [42, "#FFAE3F", "#F98B2A"], [27, "#FFD06A", "#FFAF42"]];
const blob = (r: number, seed: string, f: number, amp: number) => { const n = 180; return "M" + Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + amp * (Math.sin(a * 5 + f / 17 + R(seed) * 9) * 0.5 + Math.sin(a * 11 - f / 11 + R(seed + "b") * 9) * 0.35 + Math.sin(a * 17 + f / 8) * 0.12); return `${(Math.cos(a) * r * k).toFixed(3)} ${(Math.sin(a) * r * k).toFixed(3)}`; }).join("L") + "Z"; };
const Dying: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("heart"), z = cam.view.z, fall = c("fell in"), end = c("until even"), dim = ramp(f, c("fuel") - 2, fall), drop = ramp(f, fall - 5, end - 4, inn2), core = mix(12 * (1 + 0.05 * Math.sin(f / 5) * (1 - dim)), 3.3, ramp(f, c("ran out") - 6, end - 8)), cold = ramp(f, fall, end - 2), crush = ramp(f, c("until even") + 2, c("crushed") + 5), inside = ramp(z, 170, 330, lin);
  const S = mix(0.62, 0.107, crush), atoms = useMemo(() => { const o: [number, number, number][] = []; for (let j = -20; j <= 20; j++) for (let i = -13; i <= 13; i++) o.push([i + (j & 1) * 0.5, j * 0.866, o.length]); return o; }, []);
  return <g>
    <defs><radialGradient id="he"><stop offset="0" stopColor={lerpC("#FFFFFF", "#F2F9FF", cold)} /><stop offset="0.6" stopColor={lerpC("#FFF3C8", "#9FCBFF", cold)} /><stop offset="1" stopColor={lerpC("#FFD467", "#3E7FD8", cold)} /></radialGradient></defs>
    {inside < 1 ? <g>
      <Glow id="hg" x={0} y={0} r={150} c="#FF7A2A" o={0.55 * (1 - 0.6 * dim)} />
      {SHELLS.map(([r, a, b], i) => { const own = clamp01(drop * 1.35 - i * 0.05), k = mix(1, (3.4 + i * 0.01) / r, own); return k * r < core * 0.98 ? null : <g key={r}><path d={blob(r * k, `s${i}`, f, 0.02)} fill={lerpC(i % 2 ? a : b, "#5A1D14", dim * 0.55)} stroke={lerpC("#FFE3A0", "#8E3A20", dim)} strokeOpacity={0.55} strokeWidth={0.45 * Math.max(k, 0.12)} />
        {Array.from({ length: 26 }, (_, j) => { const w = R(`g${i}${j}`) * TAU, q = r * k * (0.86 + 0.09 * R(`h${i}${j}`)), s = r * k * 0.055 * (0.6 + R(`l${i}${j}`)); return <ellipse key={j} cx={Math.cos(w) * q} cy={Math.sin(w) * q} rx={s * 1.5} ry={s * 0.7} transform={`rotate(${(w * 180) / Math.PI + 90} ${Math.cos(w) * q} ${Math.sin(w) * q})`} fill="#FFE9B0" opacity={0.2 * (1 - dim * 0.7)} />; })}</g>; })}
      {/* streaks that fall in */}
      {drop > 0 && drop < 1 ? Array.from({ length: 170 }, (_, i) => { const w = R(`fw${i}`) * TAU, u = (R(`fu${i}`) + f / 15) % 1, r0 = mix(1150 / z, core * 1.05, u ** 0.7), r1 = r0 + (30 + 130 * (1 - u)) / z; return <path key={i} d={`M${Math.cos(w) * r0} ${Math.sin(w) * r0}L${Math.cos(w) * r1} ${Math.sin(w) * r1}`} stroke={i % 3 ? "#FFE0A0" : "#FF9A4A"} strokeWidth={(3 + 5 * R(`fz${i}`)) / z} strokeLinecap="round" opacity={0.75 * Math.min(1, drop * 5)} />; }) : null}
      <Glow id="hh" x={0} y={0} r={core * 2.6} c={lerpC("#FFF2C0", "#7CB8FF", cold)} o={mix(0.95 - 0.45 * dim, 0.9, cold)} />
      {cold < 1 ? <path d={blob(core, "co", f * 2, 0.03)} fill="url(#he)" opacity={1 - 0.25 * dim * (1 - cold)} /> : null}{cold < 1 ? Array.from({ length: 90 }, (_, i) => { const w = R(`k${i}`) * TAU + f * 0.004 * (i % 2 ? 1 : -1), q = core * 0.93 * Math.sqrt(R(`q${i}`)), s = core * (0.05 + 0.07 * R(`e${i}`)) * (1 + 0.2 * Math.sin(f / 4 + i)); return <ellipse key={i} cx={Math.cos(w) * q} cy={Math.sin(w) * q} rx={s * 1.3} ry={s} fill={i % 3 ? "#FFFFFF" : "#FF9E3D"} opacity={0.3 * (1 - cold)} />; }) : null}{cold > 0.4 ? <image href={staticFile("ball.png")} x={-core} y={-core} width={2 * core} height={2 * core} opacity={clamp01((cold - 0.4) / 0.5)} /> : null}
    </g> : null}
    {/* inside the ball: atoms, then nothing but packed grains */}
    {inside > 0 ? <g opacity={inside}><rect x={-9} y={-9} width={18} height={18} fill={lerpC("#0E2C66", "#143C80", crush)} />
      {atoms.map(([i, j, k]) => { const x = i * S + 0.012 * Math.sin(f * 1.3 + k) * (1 - crush), y = j * S + 0.012 * Math.cos(f * 1.1 + k * 2) * (1 - crush); if (Math.abs(x) > 560 / z + 0.3 || Math.abs(y - 0.12) > 1110 / z + 0.3) return null; const shell = 0.255 * (1 - ramp(crush, 0.05, 0.8, lin)), o = 1 - ramp(crush, 0.5, 0.85, lin); return <g key={k}>
        {shell > 0.03 ? <g opacity={o}><circle cx={x} cy={y} r={shell} fill="#7CC0FF" fillOpacity={0.12} stroke="#9FD2FF" strokeWidth={0.007} /><ellipse cx={x} cy={y} rx={shell} ry={shell * 0.36} transform={`rotate(${30 + k * 37} ${x} ${y})`} fill="none" stroke="#9FD2FF" strokeWidth={0.006} />{[0, 1].map((q) => { const w = f * 0.32 + k + q * 3.1; return <circle key={q} cx={x + Math.cos(w) * shell} cy={y + Math.sin(w) * shell} r={0.017} fill={AMBER} />; })}</g> : null}
        <circle cx={x} cy={y} r={mix(0.058, 0.0545, crush)} fill={lerpC("#F2795A", ["#8FC0F5", "#7AAEEB", "#A5CEFA"][k % 3], crush)} /><circle cx={x - 0.017} cy={y - 0.019} r={0.017} fill="#FFFFFF" opacity={0.6} /></g>; })}</g> : null}
  </g>;
};
const Heart: React.FC = () => <Rig world={HEART}><Space seed="he" k={0.2} tint="#3A1C22" /><Layer><Dying /></Layer></Rig>;

// ---------------------------------------------------------------- the same coin on two worlds, in metres: the lawn is y = 0, the star's ground y = 6.2
const SG = 6.2, SEAM = 1.55, GRAV = { crushed_atoms: { x: 0.5, y: SG + 1.35, z: 900 }, two_worlds: { x: 0.12, y: 1.42, z: 164 }, earth_coin: { x: 0.18, y: -0.95, z: 372 }, star_coin: { x: 0.18, y: SG - 1.0, z: 372 } } satisfies World;
const HIM: Look = { top: "#E8762C", topDark: "#B4531A", legs: "#34415E", legsDark: "#232D45", hair: "#3A241A", skin: "#E3AC86", k: 1, bald: false };
const Coin: React.FC<{ x: number; y: number; r: number; spin: number }> = ({ x, y, r, spin }) => { const k = Math.max(0.16, Math.abs(Math.cos(spin))); return <g transform={`translate(${x} ${y})`}><ellipse rx={r} ry={r * k} cy={r * 0.16} fill="#8A5A10" /><ellipse rx={r} ry={r * k} fill="#FFC93E" stroke="#FFF1B8" strokeWidth={r * 0.1} /><ellipse rx={r * 0.62} ry={r * 0.62 * k} fill="none" stroke="#B47A16" strokeWidth={r * 0.1} /></g>; };
const HAND: [number, number] = [0.46, -1.0];
const Two: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("gravity"), go = c("dropped") + 2, land = c("lands") + 2, t = clamp01((f - go) / (land - go)), after = Math.max(0, f - land), hop = after > 0 ? 0.13 * Math.abs(Math.sin(after / 5)) * Math.exp(-after / 9) : 0, y = f < go ? HAND[1] - 0.03 : f < land ? mix(HAND[1] - 0.03, -0.05, t * t) : -0.05 - hop;
  const hit = c("than three") - 1, s = f - hit, z = cam.view.z, grains = clamp01((z - 400) / 260) * (f < c("on earth") ? 1 : 0), man = (open: number) => ({ hip: [-0.02, -0.92] as [number, number], lean: 2, dir: 1 as const, hands: [[-0.16, -0.78], [HAND[0] - 0.02, HAND[1] + 0.05 - 0.02 * open]] as [[number, number], [number, number]], feet: [[-0.13, -0.06], [0.1, -0.06]] as [[number, number], [number, number]] }), glow = s >= 0 ? Math.exp(-s / 9) : 0;
  return <g>
    <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E9BE6" /><stop offset="0.75" stopColor="#A9DCF8" /><stop offset="1" stopColor="#E3F5FB" /></linearGradient><linearGradient id="la" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6CBF4B" /><stop offset="0.22" stopColor="#3E8A35" /><stop offset="0.3" stopColor="#7A5233" /><stop offset="1" stopColor="#4A2F1E" /></linearGradient><linearGradient id="nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060B1C" /><stop offset="0.6" stopColor="#0C1E48" /><stop offset="1" stopColor="#3C7AD0" /></linearGradient><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4FAFF" /><stop offset="0.12" stopColor="#A9D2FF" /><stop offset="0.5" stopColor="#4E8FE0" /><stop offset="1" stopColor="#1C4A96" /></linearGradient></defs>
    {/* Earth */}
    <rect x={-6} y={-7} width={12} height={7.1} fill="url(#sk)" /><circle cx={-1.05} cy={-3.0} r={0.42} fill="#FFF6D0" /><Glow id="su" x={-1.05} y={-3.0} r={1.5} c="#FFF3C0" o={0.8} />
    {[[-1.5, -2.2, 0.5], [1.5, -2.75, 0.62], [0.3, -3.9, 0.75], [-1.2, -4.6, 0.6]].map(([x, q, r], i) => <g key={i} fill="#FFFFFF" opacity={0.92} transform={`translate(${x + f * 0.0012} ${q}) scale(${r})`}><ellipse rx={0.9} ry={0.2} /><circle cx={-0.35} cy={-0.14} r={0.27} /><circle cx={0.08} cy={-0.26} r={0.36} /><circle cx={0.46} cy={-0.1} r={0.24} /></g>)}
    <path d="M-6 0V-.55Q-4 -1.1 -2.4 -.7T.6 -.72T3 -.95T6 -.6V0Z" fill="#7DB99A" /><path d="M-6 0V-.3Q-3.5 -.62 -1.6 -.34T2 -.42T6 -.3V0Z" fill="#4F9A5E" />{[-1.55, 1.35, 1.75].map((x, i) => <g key={x} transform={`translate(${x} -.02) scale(${0.8 + 0.2 * i})`}><rect x={-0.04} y={-0.5} width={0.08} height={0.5} fill="#6B4527" /><circle cy={-0.75} r={0.34} fill="#2F7D3E" /><circle cx={-0.2} cy={-0.58} r={0.22} fill="#38904A" /><circle cx={0.2} cy={-0.6} r={0.22} fill="#27703A" /></g>)}
    <rect x={-6} y={0} width={12} height={SEAM} fill="url(#la)" />{Array.from({ length: 150 }, (_, i) => { const x = -3 + i * 0.04, h = 0.05 + 0.06 * R(`gr${i}`); return <path key={i} d={`M${x} .03q${0.02 * Math.sin(f / 14 + i)} ${-h * 0.6} ${0.03 * Math.sin(f / 14 + i)} ${-h}`} stroke={i % 2 ? "#7ED05A" : "#4FA03E"} strokeWidth={0.014} fill="none" strokeLinecap="round" />; })}{Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-3 + 6 * R(`st${i}`)} cy={0.5 + 0.95 * R(`sy${i}`)} rx={0.05 + 0.07 * R(`sr${i}`)} ry={0.04} fill="#8F6A48" opacity={0.7} />)}
    <ellipse cx={0} cy={0} rx={0.38} ry={0.035} fill="#1D4A22" opacity={0.5} /><Man who={HIM} pose={man(t > 0 ? 1 : 0)} />
    {f >= go && f < land ? <path d={`M${HAND[0] + 0.05} ${HAND[1]}V${y - 0.05}`} stroke="#FFFFFF" strokeWidth={0.02} strokeDasharray=".05 .04" opacity={0.9} /> : null}<ellipse cx={HAND[0] + 0.05} cy={0} rx={0.07} ry={0.012} fill="#1D4A22" opacity={0.5 * t} /><Coin x={HAND[0] + 0.05} y={y} r={0.062} spin={f < go ? 1.2 : f < land + 24 ? f * 0.5 : 1.25} />{after > 0 && after < 12 ? [-1, 1].map((d) => <path key={d} d={`M${HAND[0] + 0.05 + d * (0.08 + after * 0.012)} -.03l${d * 0.07} -.05`} stroke="#FFFFFF" strokeWidth={0.016} strokeLinecap="round" opacity={1 - after / 12} />) : null}
    {/* the star */}
    <rect x={-6} y={SEAM} width={12} height={SG - SEAM} fill="url(#nk)" /><path d={`M-6 ${SEAM}H6`} stroke="#0B0F1A" strokeWidth={0.1} />{Array.from({ length: 80 }, (_, i) => <circle key={i} cx={-2.6 + 5.2 * R(`nx${i}`)} cy={SEAM + 0.15 + 3.1 * R(`ny${i}`)} r={0.006 + 0.012 * R(`nr${i}`) ** 2} fill="#E6F1FF" opacity={0.4 + 0.5 * R(`no${i}`)} />)}
    <path d={`M-6 ${SG + 0.35}Q0 ${SG - 0.33} 6 ${SG + 0.35}V13H-6Z`} fill="url(#ng)" /><path d={`M-6 ${SG + 0.35}Q0 ${SG - 0.33} 6 ${SG + 0.35}`} stroke="#FFFFFF" strokeWidth={0.03} fill="none" /><path d={`M-6 ${SG + 0.35}Q0 ${SG - 0.33} 6 ${SG + 0.35}`} stroke="#8CC4FF" strokeOpacity={0.35} strokeWidth={0.22} fill="none" />
    {Array.from({ length: 13 }, (_, i) => { const x = -2.7 + i * 0.45 + 0.2 * R(`cx${i}`); return <path key={i} d={`M${x} ${SG + 0.1}l${0.1 - 0.2 * R(`a${i}`)} .3l${0.16 - 0.3 * R(`b${i}`)} .35l${0.2 - 0.4 * R(`c${i}`)} .5l${0.3 - 0.6 * R(`d${i}`)} .8`} stroke="#EAF5FF" strokeWidth={0.018} opacity={0.55} fill="none" strokeLinejoin="round" />; })}
    {grains > 0 ? <g opacity={grains}>{Array.from({ length: 56 * 38 }, (_, k) => { const j = Math.floor(k / 38), i = k % 38, q = 0.0737; return <g key={k}><circle cx={0.5 + (i - 18.5 + (j & 1) * 0.5) * q} cy={SG + 1.35 + (j - 24) * q * 0.866} r={0.0375} fill={["#8FC0F5", "#7AAEEB", "#A5CEFA"][k % 3]} /><circle cx={0.5 + (i - 18.5 + (j & 1) * 0.5) * q - 0.0117} cy={SG + 1.35 + (j - 24) * q * 0.866 - 0.013} r={0.0117} fill="#FFFFFF" opacity={0.6} /></g>; })}</g> : null}
    <g transform={`translate(0 ${SG - 0.02})`}><g opacity={0.62} style={{ filter: "grayscale(1) brightness(1.7) contrast(0.75)" }}><Man who={HIM} pose={man(s >= 0 ? 1 : 0)} /></g>
      {s < 0 ? <Coin x={HAND[0] + 0.05} y={HAND[1] - 0.03} r={0.062} spin={1.2} /> : null}
      {s >= 0 ? <g>{s < 14 ? <path d={`M${HAND[0] + 0.015} ${HAND[1] - 0.05}L${HAND[0] + 0.05} 0L${HAND[0] + 0.085} ${HAND[1] - 0.05}Z`} fill="#FFFFFF" opacity={1 - s / 14} /> : null}<Glow id="im" x={HAND[0] + 0.05} y={0} r={0.5 + 1.9 * (1 - Math.exp(-s / 5))} c="#FFFFFF" o={0.98 * glow} />{[0, 1, 2].map((i) => { const r = Math.max(0, s - i * 4) * 0.105; return r > 0 ? <ellipse key={i} cx={HAND[0] + 0.05} cy={0} rx={r} ry={r * 0.2} fill="none" stroke={i ? "#CFE6FF" : "#FFFFFF"} strokeWidth={0.05 - 0.01 * i} opacity={clamp01(1.1 - r / 3)} /> : null; })}
        {Array.from({ length: 34 }, (_, i) => { const w = -Math.PI * (0.06 + 0.88 * R(`pw${i}`)), r = (0.35 + 1.75 * R(`pq${i}`)) * (1 - Math.exp(-s / 8)); return <path key={i} d={`M${HAND[0] + 0.05 + Math.cos(w) * r} ${Math.sin(w) * r}l${Math.cos(w) * 0.16} ${Math.sin(w) * 0.16}`} stroke={i % 3 ? "#FFFFFF" : AMBER} strokeWidth={0.026} strokeLinecap="round" opacity={clamp01(1.3 - s / 26)} />; })}</g> : null}</g>
  </g>;
};
const Gravity: React.FC = () => { const f = useCurrentFrame(), { c } = cx("gravity"), s = f - c("than three") + 1, k = s >= 0 ? Math.exp(-s / 7) : 0; return <div style={{ position: "absolute", inset: 0, transform: `translate(${(20 * k * Math.sin(f * 2.4)).toFixed(1)}px,${(26 * k * Math.sin(f * 3.1)).toFixed(1)}px) scale(${1 + 0.03 * k})` }}><Rig world={GRAV}><Layer><Two /></Layer><Label on="gravity-2" x={540} y={330} size={190} at={c("ten") - 3} /><Label on="gravity-3" x={540} y={330} size={118} at={c("than three")} color={AMBER} /></Rig></div>; };

export const scenes: Record<string, React.FC> = { hook: Hook, scale: Scale, heart: Heart, gravity: Gravity, guess: Guess, tear: Tear, photo: Photo, crash: Crash, payoff: Payoff };
const seen = (t: unknown) => (a: string, f: number): [number, number] => { const p = track(T(t), a, f); return [p.x, p.y]; };
export const spots: Spots = { ...rigSpots(board, { scale: SCALE, heart: HEART, gravity: GRAV }), hook: seen(hookT), guess: seen(guessT), tear: seen(tearT), crash: seen(crashT), payoff: seen(payT), photo: { real_dot: [542, 572] } };
