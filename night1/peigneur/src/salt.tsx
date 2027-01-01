import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import { Layer, Rig, useCam, usePx } from "../../../templates/remotion/Rig";
import { Marks } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { AMBER, cx, Label, lin } from "./kit";

// The roof of the mine close up, in metres, y down: the drill hole (14 inches, 0.356 m), the lake over it and a room with its pillars under it. Only the way between them is shortened.
const R = 0.178, UP = -7, DOWN = 6, FLOOR = 27;
export const SALT = { drill_hole: { x: 0.02, y: 0.06, z: 1020 }, lake_above: { x: 0, y: -8.6, z: 150 }, salt_edge: { x: -0.2, y: 0.3, z: 1250 }, wide_hole: { x: 0, y: -0.6, z: 128 }, salt_pillars: { x: 0, y: 15.5, z: 30 } } satisfies World;
const rough = (y: number, s: string) => Math.sin(y * 3.1 + random(s) * 9) * 0.45 + Math.sin(y * 7.7 + random(s + "b") * 9) * 0.3 + Math.sin(y * 17 + random(s + "c") * 9) * 0.25;
/** how far the edge lies from the middle: first a clean drill hole, then eaten wider and wider, most at the top */
const half = (y: number, w: number, s: string) => R + w * (1 + 0.22 * rough(y * 0.5, s) + 0.55 * ((DOWN - y) / 13) ** 2) + Math.min(w, 0.05) * 0.5 * rough(y * 7, s);
const ys = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

const Facets: React.FC<{ x: number; y: number; w: number; h: number; s: number; n: number; seed: string; o?: number }> = ({ x, y, w, h, s, n, seed, o = 0.5 }) => {
  const d = useMemo(() => { const q = ["", "", "", ""]; for (let i = 0; i < n; i++) { const a = x + w * random(`${seed}x${i}`), b = y + h * random(`${seed}y${i}`), k = s * (0.35 + random(`${seed}s${i}`)), t = random(`${seed}t${i}`) * 0.9 - 0.45, c = Math.cos(t) * k, v = Math.sin(t) * k; q[i % 4] += `M${(a - c).toFixed(4)} ${(b - v).toFixed(4)}L${(a + v).toFixed(4)} ${(b - c).toFixed(4)}L${(a + c).toFixed(4)} ${(b + v).toFixed(4)}L${(a - v).toFixed(4)} ${(b + c).toFixed(4)}Z`; } return q; }, [x, y, w, h, s, n, seed]);
  return <>{d.map((p, i) => <path key={i} d={p} fill={["#FFFFFF", "#8F9CB8", "#DDE4F0", "#B7A9A4"][i]} opacity={o * [0.55, 0.5, 0.6, 0.35][i]} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={s * 0.03} />)}</>;
};
const Pizza: React.FC<{ r: number }> = ({ r }) => <g transform={`scale(${r})`}><circle r={1} fill="#C98436" /><circle r={0.97} fill="#DFA04A" /><circle r={0.85} fill="#C23A22" /><circle r={0.82} fill="#F4C552" />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={0.72 * Math.sqrt(random(`pa${i}`)) * Math.cos(i * 2.4)} cy={0.72 * Math.sqrt(random(`pa${i}`)) * Math.sin(i * 2.4)} r={0.05 + 0.08 * random(`pb${i}`)} fill={i % 2 ? "#FBE08C" : "#E8A93C"} />)}{[[0.05, -0.05], [0.45, 0.2], [-0.42, 0.3], [0.1, 0.55], [-0.5, -0.25], [0.02, -0.58], [0.5, -0.38]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={0.155} fill="#8E2216" /><circle cx={x} cy={y} r={0.135} fill="#C43B28" /></g>)}{[0, 45, 90, 135].map((a) => <path key={a} d="M-1 0H1" transform={`rotate(${a + 12})`} stroke="#9A5B20" strokeWidth={0.02} />)}</g>;

const World1: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), { c } = cx("salt"), dis = c("dissolves"), more = c("so the more"), got = c("got"), eat = c("ate"), cave = c("the tunnels") - 2;
  const w = 0.05 * ramp(f, c("fresh"), more, lin) + 2.1 * ramp(f, more, got + 6) + 1.3 * ramp(f, got, cave), near = px < 0.0035;
  const hole = useMemo(() => { const L = ys(UP, DOWN, 170); return { l: L.map((y) => [-half(y, w, "l"), y]), r: L.map((y) => [half(y, w, "r"), y]) }; }, [w]);
  const P = (q: number[][]) => q.map(([x, y]) => `${x.toFixed(4)} ${y.toFixed(4)}`).join("L"), shape = `M${P(hole.l)}L${P([...hole.r].reverse())}Z`;
  const drop = ramp(f, cave - 3, cave + 24, (t) => t * t), thin = ramp(f, eat - 4, cave + 2, lin), pour = ramp(f, c("so the more"), got);
  const pil = (x: number, seed: string) => { const L = ys(DOWN - 0.4, FLOOR + 0.3, 40), at = (y: number, s: string) => { const u = (y - DOWN) / (FLOOR - DOWN); return 4.4 * (1 - thin * (0.3 + 0.62 * clamp01((u - 0.1) / 0.8) ** 1.2)) + 0.28 * rough(y * 0.8, seed + s) * (0.4 + thin); }; return `M${P(L.map((y) => [x - at(y, "l"), y]))}L${P(L.map((y) => [x + at(y, "r"), y]).reverse())}Z`; };
  const level = mix(FLOOR - 0.2, FLOOR - 7.5, ramp(f, got - 10, cave, lin));
  const chunks = useMemo(() => Array.from({ length: 15 }, (_, i) => { const x = -19 + i * 2.75, k = 1.9 + 1.5 * random(`ck${i}`), n = 7; return { x, late: Math.abs(x) * 0.5 + 6 * random(`cl${i}`), rot: (random(`cr${i}`) - 0.5) * 80, d: "M" + Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2, r = k * (0.75 + 0.45 * random(`cd${i},${j}`)); return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r * 0.8).toFixed(2)}`; }).join("L") + "Z" }; }), []);
  return <>
    <defs>
      <linearGradient id="s1" x1="0" y1={UP} x2="0" y2={DOWN} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#CFC4BE" /><stop offset="0.5" stopColor="#C3CAD9" /><stop offset="1" stopColor="#97A3BD" /></linearGradient>
      <linearGradient id="w1" x1="0" y1={-18} x2="0" y2={DOWN} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#B98A52" /><stop offset="0.45" stopColor="#8A5E34" /><stop offset="1" stopColor="#5A3A20" /></linearGradient>
      <linearGradient id="r1" x1="0" y1={DOWN} x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#262230" /><stop offset="1" stopColor="#6B5140" /></linearGradient>
      <radialGradient id="g1"><stop offset="0" stopColor="#FFD98A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFB040" stopOpacity={0} /></radialGradient><clipPath id="bore"><path d={shape} /></clipPath></defs>
    <rect x={-60} y={-40} width={120} height={23} fill="#BFD2DC" /><rect x={-60} y={-17.4} width={120} height={11} fill="url(#w1)" /><path d={`M-60 -17.4${Array.from({ length: 160 }, (_, i) => `L${-24 + i * 0.3} ${(-17.4 + 0.09 * Math.sin(i * 0.8 + f / 6)).toFixed(3)}`).join("")}L60 -17.4`} stroke="#F3DDB4" strokeWidth={0.09} fill="none" />
    {Array.from({ length: 90 }, (_, i) => { const a = random(`va${i}`) * 6.28, u = (random(`vb${i}`) + f / 90) % 1, r = 7 * (1 - u) ** 1.5; return <path key={i} d={`M${(Math.cos(a) * r).toFixed(2)} ${(-7.3 - 8 * (1 - u) * random(`vc${i}`)).toFixed(2)}l${(-Math.cos(a) * 0.5).toFixed(2)} .22`} stroke={i % 2 ? "#E8C995" : "#4E321B"} strokeWidth={0.05} strokeLinecap="round" opacity={0.7 * Math.sin(u * 3.14)} />; })}
    <path d={`M-60 ${UP}L60 ${UP}V${DOWN}H-60Z`} fill="url(#s1)" /><path d={`M-60 ${UP - 0.25}H60V${UP + 0.35}H-60Z`} fill="#6A4A30" />
    <Facets x={-20} y={UP + 0.5} w={40} h={12.3} s={0.55} n={1100} seed="big" o={0.55} />{px < 0.02 ? <Facets x={-1.1} y={-1.5} w={2.2} h={3.4} s={0.075} n={1500} seed="tiny" o={0.85} /> : null}
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-60 ${UP + 1.5 + i * 1.35}Q-20 ${UP + 0.8 + i * 1.35} 0 ${UP + 1.7 + i * 1.35}T60 ${UP + 1.4 + i * 1.35}`} stroke="#7C88A5" strokeWidth={0.07 + 0.1 * random(`bw${i}`)} opacity={0.4} fill="none" />)}
    {/* the hole, full of brown water that runs down */}
    <path d={shape} fill="url(#w1)" stroke="#F5F8FF" strokeWidth={Math.max(0.006, 3.5 * px)} />
    <g clipPath="url(#bore)">{Array.from({ length: near ? 150 : 110 }, (_, i) => { const v = 0.8 + 1.6 * random(`dv${i}`), span = near ? 1.9 : 13.4, y0 = near ? -0.75 : UP, y = y0 + ((random(`dy${i}`) * span + (f / 30) * v * (near ? 1.1 : 6)) % span), x = (random(`dx${i}`) * 2 - 1) * half(y, w, "l") * 0.95, L = near ? 0.05 + 0.1 * random(`dl${i}`) : 0.5 + 0.9 * random(`dl${i}`); return <path key={i} d={`M${x.toFixed(4)} ${y.toFixed(4)}v${L.toFixed(3)}`} stroke={i % 3 ? "#DDB47C" : "#3E2714"} strokeWidth={near ? 0.005 : 0.05} strokeLinecap="round" opacity={0.65} />; })}</g>
    {/* salt crystals at the edge: they come loose, shrink and are gone */}
    {px < 0.02 && f > c("have to") - 8 ? Array.from({ length: 64 }, (_, i) => { const y = -0.42 + 1.25 * random(`ky${i}`), sg = i % 3 ? -1 : 1, t0 = (i < 12 ? c("have to") - 6 : dis - 26) + 62 * random(`kt${i}`), u = clamp01((f - t0) / 30), k = (0.016 + 0.026 * random(`kk${i}`)) * (1 - u) ** 0.7, x = sg * (half(y, w, sg < 0 ? "l" : "r") - 0.006 - 0.11 * u); return u >= 1 ? null : <g key={i} transform={`translate(${x.toFixed(4)} ${(y + 0.22 * u * u).toFixed(4)}) rotate(${(i * 37 + u * 160).toFixed(0)})`}><rect x={-k} y={-k} width={2 * k} height={2 * k} fill="#F4F8FF" stroke="#6F7D9C" strokeWidth={0.0025} /><path d={`M${-k} ${-k}L${k} ${-k}L0 0Z`} fill="#FFFFFF" /><path d={`M${k} ${-k}V${k}L0 0Z`} fill="#AAB7D2" /></g>; }) : null}
    {/* the mine under it */}
    <rect x={-60} y={DOWN} width={120} height={FLOOR - DOWN} fill="url(#r1)" />{[-9, 9, -23, 23].map((x, i) => <circle key={x} cx={x} cy={DOWN + 2} r={7} fill="url(#g1)" opacity={(1 - ramp(f, cave - 6 + i * 2, cave + i * 2)) * (Math.sin(f * 1.9 + i * 3) > -0.8 || f < eat ? 1 : 0.3)} />)}
    <path d={`M${-half(DOWN, w, "l") * 0.9} ${DOWN - 0.2}Q${-half(DOWN, w, "l") * 0.7} 16 ${-1.2 - w * 0.9} ${FLOOR}H${1.2 + w * 0.9}Q${half(DOWN, w, "r") * 0.7} 16 ${half(DOWN, w, "r") * 0.9} ${DOWN - 0.2}Z`} fill="#8A5E34" opacity={0.35 + 0.65 * pour} />{Array.from({ length: 90 }, (_, i) => { const u = (random(`ju${i}`) + f / 22) % 1, x = (random(`jx${i}`) * 2 - 1) * (0.25 + w * 0.8); return <path key={i} d={`M${x.toFixed(2)} ${(DOWN + (level - DOWN) * u * u).toFixed(2)}v${(0.5 + 1.6 * u).toFixed(2)}`} stroke={i % 3 ? "#E3C08C" : "#4E321B"} strokeWidth={0.12} opacity={0.7 * (0.3 + pour)} />; })}
    {[-13.2, 13.2].map((x, i) => <g key={x} transform={`translate(0 ${drop * 7}) rotate(${drop * 16 * Math.sign(x)} ${x} ${FLOOR})`}><path d={pil(x, `p${i}`)} fill="#A9B4CA" stroke="#EEF2FA" strokeWidth={0.12} /><clipPath id={`pc${i}`}><path d={pil(x, `p${i}`)} /></clipPath><g clipPath={`url(#pc${i})`}><Facets x={x - 5} y={DOWN} w={10} h={FLOOR - DOWN} s={0.55} n={200} seed={`pf${i}`} o={0.6} /></g>
      {thin > 0.45 ? <path d={`M${x - 2.6} 9l1.4 2.6l-.7 2.2l1.9 2.1l-.5 2.3M${x + 2.3} 8l-1.2 3l.9 1.7l-1.5 2.9`} stroke="#1B1E28" strokeWidth={0.18} fill="none" pathLength={1} strokeDasharray={`${clamp01((thin - 0.45) * 2.2)} 1.01`} /> : null}</g>)}
    {/* muddy lake in the mine */}
    <path d={`M-60 ${FLOOR + 0.2}V${level}${Array.from({ length: 130 }, (_, i) => `L${(-30 + i * 0.47).toFixed(2)} ${(level + (0.16 + 0.5 * hit(f, cave + 14, 10)) * Math.sin(i * 0.7 - f / 4) + 0.35 * Math.exp(-(((i - 64) / 7) ** 2)) * Math.sin(f / 2 + i)).toFixed(2)}`).join("")}L60 ${level}V${FLOOR + 0.2}Z`} fill="#7A5230" stroke="#E6C793" strokeWidth={0.13} opacity={0.95} />
    {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${(-26 + ((random(`lx${i}`) * 52 + (f / 30) * (2 + 2 * random(`lv${i}`))) % 52)).toFixed(2)} ${(level + 0.5 + (FLOOR - level) * random(`ly${i}`)).toFixed(2)}q.8 -.15 1.6 0`} stroke={i % 2 ? "#C89E68" : "#4E321B"} strokeWidth={0.1} fill="none" opacity={0.55} />)}
    <rect x={-60} y={FLOOR} width={120} height={60} fill="#6F7B95" /><Facets x={-22} y={FLOOR + 0.4} w={44} h={26} s={0.7} n={420} seed="fl" o={0.35} />
    {/* the roof comes down */}
    {drop > 0 ? chunks.map((q, i) => { const t = Math.max(0, f - cave + 3 - q.late * 0.7) / 30, y = Math.min(FLOOR - 1.2 - (i % 3) * 1.1, DOWN - 0.5 + 24 * t * t); return <g key={i} transform={`translate(${q.x} ${y.toFixed(2)}) rotate(${(q.rot * Math.min(1, t * 1.6)).toFixed(1)})`}><path d={q.d} fill={["#B4BED2", "#9EAAC2", "#C6CEDE"][i % 3]} stroke="#F2F5FB" strokeWidth={0.13} /></g>; }) : null}
    {drop > 0 ? Array.from({ length: 44 }, (_, i) => { const u = clamp01((f - cave - 4 - 10 * random(`zt${i}`)) / 34); return u <= 0 || u >= 1 ? null : <circle key={i} cx={-22 + 44 * random(`zx${i}`)} cy={FLOOR - 2 - 11 * u * random(`zy${i}`)} r={1 + 3.6 * u} fill={i % 2 ? "#D9CDBB" : "#A59A92"} opacity={0.5 * (1 - u)} />; }) : null}
  </>;
};
const Over: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("salt"), p = springAt(f, c("only") - 4, 15, 90), on = mix(0, 1, ramp(f, c("large") - 4, c("pizza") + 5)), gone = 1 - ramp(f, c("so how") - 2, c("so how") + 8), b = cam.at([0, 0]), r = R * b.s, x = mix(mix(1400, b.x + r * 2.12, p), b.x, on), y = mix(b.y - r * 0.2, b.y, on), br = ramp(f, -4, c("hole") + 2), q = ramp(f, c("so the more") + 4, c("fell")), wide = cam.at([0, -0.5]);
  return <>
    <Marks>
      {p > 0 && gone > 0 ? <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${mix(70, -8, p) + f * 0.25})`} opacity={gone * mix(1, 0.93, on)}><Pizza r={r} /></g> : null}
      {br > 0 && gone > 0 ? <g opacity={gone} strokeLinecap="round" fill="none">{[["#0E1318", 20, 0.55], [AMBER, 9, 1]].map(([col, sw, o], i) => <path key={i} d={`M${b.x - r} ${b.y - r * 1.42 - 24}v48M${b.x - r} ${b.y - r * 1.42}h${2 * r * br}M${b.x + r * (2 * br - 1)} ${b.y - r * 1.42 - 24}v48`} stroke={col as string} strokeWidth={sw as number} opacity={o as number} />)}</g> : null}
      {q > 0 && f < c("pillars") ? <g opacity={q * (1 - ramp(f, c("even"), c("pillars")))} strokeLinecap="round"><path d={`M${wide.x - R * wide.s} ${cam.at([0, UP]).y}V${cam.at([0, DOWN]).y}M${wide.x + R * wide.s} ${cam.at([0, UP]).y}V${cam.at([0, DOWN]).y}`} stroke={AMBER} strokeWidth={6} strokeDasharray="22 18" /></g> : null}
    </Marks>
    <Label on="salt-1" x={540} y={Math.max(200, b.y - r * 1.42 - 110)} size={140} at={4} color={AMBER} /><Label on="salt-4" x={540} y={290} size={78} at={c("fresh") - 2} color={AMBER} />
    {e("in") < 0 ? null : null}
  </>;
};
export const Salt: React.FC = () => { const f = useCurrentFrame(), { c } = cx("salt"), k = 9 * hit(f, c("the tunnels") + 12, 11); return <div style={{ position: "absolute", inset: 0, transform: `translate(${(k * Math.sin(f * 2.3)).toFixed(1)}px, ${(k * Math.sin(f * 3.1)).toFixed(1)}px) scale(${1 + k * 0.002})` }}><Rig world={SALT}><Layer><World1 /></Layer><Over /></Rig></div>; };
