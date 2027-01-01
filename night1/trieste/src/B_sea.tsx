import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, mix, ramp, TAU } from "../../../templates/remotion/math";
import { useBeat, useCam } from "../../../templates/remotion/Rig";
import { follow, type Key, route, type View, type World } from "../../../templates/remotion/storyboard";
import { board } from "./film";
import { Ship } from "./Ship";

// The one true-scale ocean of part B. Metres; surface y = 0, depth = +y, floor of the Challenger Deep at FLOOR.
// Everything is drawn in screen space from the camera of the Rig: long shapes (water, rock, mountains) are sampled row by row or column by column inside the view, with only as much detail as
// a pixel can show, and things stand in small groups at their own place (<Put>), so no huge coordinate ever reaches the svg.
export const FLOOR = 10916, W = 1920, H = 1080, CX = 960, CY = 497;
export type Pt = [number, number];
export type Tone = [number, string][];

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const blend = (a: string, b: string, t: number) => { const [p, q] = [rgb(a), rgb(b)], k = clamp01(t); return "#" + p.map((v, i) => Math.round(mix(v, q[i], k)).toString(16).padStart(2, "0")).join(""); };
/** colour at a depth (negative: height in the sky) */
export const tone = (p: Tone, d: number) => { if (d <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (d <= p[i][0]) return blend(p[i - 1][1], p[i][1], (d - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
/** value on a list of [frame, value...] stations, softly eased between them */
export const keys = (f: number, k: number[][]) => { if (f <= k[0][0]) return k[0].slice(1); for (let i = 1; i < k.length; i++) if (f < k[i][0]) { const t = ramp(f, k[i - 1][0], k[i][0], (x) => x * x * (3 - 2 * x)); return k[i].slice(1).map((v, j) => mix(k[i - 1][j + 1], v, t)); } return k[k.length - 1].slice(1); };

// ---------------------------------------------------------------- the camera's own path: how far the water has streamed by (for snow), how fast it streams now
type Flow = { K: Key[]; sx: number[]; sy: number[]; v: number[] };
const flows = new Map<World, Flow>();
const flowOf = (scene: string, world: World, ease: number): Flow => {
  let q = flows.get(world); if (q) return q;
  const K = route(board, scene, world, W, H), n = K[K.length - 1].f + 40, sx = [0], sy = [0], v = [0]; let a: View = follow(K, 0, ease);
  for (let i = 1; i <= n; i++) { const b = follow(K, i, ease), z = Math.sqrt(a.z * b.z), dx = (b.x - a.x) * z, dy = (b.y - a.y) * z; sx.push(sx[i - 1] + dx); sy.push(sy[i - 1] + dy); v.push(dy); a = b; }
  v[0] = v[1]; q = { K, sx, sy, v }; flows.set(world, q); return q;
};
export type SeaView = { f: number; z: number; x: number; y: number; X: (x: number) => number; Y: (y: number) => number; dep: (py: number) => number; v: number; sx: number; sy: number };
export const useSea = (world: World, ease = 0.6): SeaView => {
  const cam = useCam(), f = useCurrentFrame(), { scene } = useBeat(), q = flowOf(scene, world, ease), i = Math.max(0, Math.min(q.v.length - 1, Math.round(f))), { x, y, z } = cam.view;
  return { f, z, x, y, X: (a) => CX + (a - x) * z, Y: (d) => CY + (d - y) * z, dep: (p) => y + (p - CY) / z, v: q.v[i], sx: q.sx[i], sy: q.sy[i] };
};
export const useUid = () => useId().replace(/\W/g, "");
export const Pic: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => o <= 0 ? null : <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o, overflow: "hidden" }}>{children}</svg>;
/** a group at a place on screen, s pixels per unit inside it */
export const Put: React.FC<{ x: number; y: number; s: number; r?: number; flip?: boolean; o?: number; children: React.ReactNode }> = ({ x, y, s, r = 0, flip, o = 1, children }) => o <= 0 ? null : <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${(flip ? -s : s).toPrecision(6)} ${s.toPrecision(6)})`} opacity={o}>{children}</g>;

// ---------------------------------------------------------------- noise with as much detail as the screen can show
const cell = (i: number, seed: number) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const line1 = (x: number, seed: number) => { const i = Math.floor(x), u = x - i; return mix(cell(i, seed), cell(i + 1, seed), u); };
/** broken-rock noise: amp metres for the widest wave (wl metres), half of it for each finer one; waves narrower than `fine` pixels are left out */
export const rough = (x: number, seed: number, amp: number, wl: number, z: number, fine = 9) => { let r = 0, a = amp, l = wl; for (let k = 0; k < 18; k++) { const px = l * z; if (px < fine) break; r += a * clamp01((px - fine) / fine) * line1(x / l + k * 7.31, seed + k); a *= 0.52; l *= 0.5; } return r; };
const path = (p: Pt[], close = true) => "M" + p.map(([a, b]) => `${Math.max(-9000, Math.min(9000, a)).toFixed(1)} ${b.toFixed(1)}`).join("L") + (close ? "Z" : "");
export { path };

// ---------------------------------------------------------------- sky and water
export const Water: React.FC<{ v: SeaView; pal: Tone; sky?: Tone; wave?: (x: number) => number; crest?: string }> = ({ v, pal, sky, wave, crest = "#EAF6F6" }) => {
  const id = useUid(), y0 = v.Y(0), top = Math.max(-150, Math.min(H, y0)), n = 22, amp = 3.4 * v.z, far = 1 - clamp01((v.z - 0.6) / 2);
  const surf = (px: number) => (wave && v.z > 0.6 ? v.Y(wave((px - CX) / v.z + v.x)) : y0) + far * 3.2 * Math.sin(px / 23 + v.f / 9) * Math.sin(px / 71 - v.f / 17);
  const cols = y0 > -150 - amp && y0 < H + 150 + amp ? Array.from({ length: 97 }, (_, i): Pt => [i * 20, surf(i * 20)]) : null;
  return <>
    <defs>
      <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={H}>{Array.from({ length: n }, (_, i) => { const o = (i / (n - 1)) ** 1.35; return <stop key={i} offset={o.toFixed(4)} stopColor={tone(pal, Math.max(0, v.dep(mix(top, H, o))))} />; })}</linearGradient>
      {sky && cols ? <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={Math.max(10, y0)}>{Array.from({ length: 10 }, (_, i) => <stop key={i} offset={(i / 9).toFixed(3)} stopColor={tone(sky, v.dep((i / 9) * y0))} />)}</linearGradient> : null}
    </defs>
    {cols || y0 >= H ? <>
      <rect width={W} height={H} fill={sky && cols ? `url(#${id}s)` : "#9FC6DC"} />
      {!cols && sky ? <SkyFull v={v} sky={sky} /> : null}
      {cols ? <><path d={path([[0, H + 5], ...cols, [W, H + 5]])} fill={`url(#${id}w)`} /><path d={path(cols, false)} fill="none" stroke={crest} strokeWidth={mix(4, 7, 1 - far)} opacity={0.9} strokeLinejoin="round" /></> : null}
    </> : <rect width={W} height={H} fill={`url(#${id}w)`} />}
  </>;
};
const SkyFull: React.FC<{ v: SeaView; sky: Tone }> = ({ v, sky }) => { const id = useUid(); return <><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{Array.from({ length: 8 }, (_, i) => <stop key={i} offset={i / 7} stopColor={tone(sky, v.dep((i / 7) * H))} />)}</linearGradient><rect width={W} height={H} fill={`url(#${id})`} /></>; };

/** slanting light from the surface */
export const Shafts: React.FC<{ v: SeaView; o: number; color?: string; top?: number }> = ({ v, o, color = "#D8F6FF", top }) => {
  const id = useUid(), y0 = top ?? Math.max(-10, v.Y(0)); if (o <= 0.004 || y0 > H) return null;
  return <g opacity={o}><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y0 + 1050}><stop offset="0" stopColor={color} stopOpacity={0.55} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
    {Array.from({ length: 8 }, (_, i) => { const a = (((random(`sh${i}`) * 2300 + i * 290 - v.sx * 0.3) % 2300) + 2300) % 2300 - 200, w = 40 + 100 * random(`sw${i}`), k = 0.55 + 0.45 * Math.sin(v.f / 38 + i * 2.1), s = -210 + 24 * Math.sin(v.f / 60 + i); return <path key={i} d={`M${a} ${y0}h${w}L${a + s + w * 2.6} ${y0 + 1050}h${-w * 2.9}Z`} fill={`url(#${id})`} opacity={k} />; })}</g>;
};
/** soft glow in the water: light behind the subject */
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number; ry?: number }> = ({ x, y, r, c, o = 1, ry = r }) => { const id = useUid(); return o <= 0 ? null : <><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={0.95 * o} /><stop offset="0.45" stopColor={c} stopOpacity={0.4 * o} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id})`} /></>; };

/** marine snow in endless layers of depth: it streams with the camera, spreads when the camera flies in, and draws out into streaks when it falls fast */
export const Snow: React.FC<{ v: SeaView; n?: number; color?: string; o?: number; rise?: number; seed?: string; size?: number }> = ({ v, n = 110, color = "#DDF1F5", o = 0.7, rise = 0.5, seed = "sn", size = 1 }) => {
  const lz = Math.log2(v.z) / 4, wrap = (a: number, r: number) => (((a + r) % (2 * r)) + 2 * r) % (2 * r) - r;
  return <g stroke={color} strokeLinecap="round" opacity={o}>{Array.from({ length: n }, (_, i) => {
    const u0 = random(`${seed}u${i}`) + lz, u = u0 - Math.floor(u0), k = 0.6 * 2 ** (u * 2.4), x = CX + k * wrap(random(`${seed}x${i}`) * 3900 - v.sx * 0.42 + 26 * Math.sin(v.f / 50 + i), 1950), y = CY + k * wrap(random(`${seed}y${i}`) * 2400 - v.sy * 0.42 - v.f * rise, 1200);
    if (x < -60 || x > W + 60 || y < -160 || y > H + 160) return null;
    const run = Math.min(150, Math.abs((v.v * 0.42 + rise) * k) * 0.8), r = (1 + 1.9 * random(`${seed}r${i}`)) * k * 1.15 * size;
    return <path key={i} d={`M${x.toFixed(1)} ${(y - run / 2).toFixed(1)}v${Math.max(0.1, run).toFixed(1)}`} strokeWidth={(2 * r * (run > 30 ? 0.62 : 1)).toFixed(1)} opacity={(Math.sin(Math.PI * u) ** 0.7 * (0.35 + 0.65 * random(`${seed}o${i}`)) * (run > 60 ? 0.6 : 1)).toFixed(2)} />;
  })}</g>;
};

// ---------------------------------------------------------------- rock
/** steep trench walls left and right, near view: three sheets of rock with parallax. gap: metres from the middle to the nearest rock */
export const Walls: React.FC<{ v: SeaView; gap: number; o?: number; near?: string; far?: string; rim?: string }> = ({ v, gap, o = 1, near = "#0B0718", far = "#2C2152", rim = "#8C7BD6" }) => {
  const id = useUid(), fine = Math.max(10, Math.abs(v.v) * 1.6); if (o <= 0) return null;
  return <g opacity={o}>{[0.42, 0.68, 1].map((par, j) => { const z = v.z * par, col = blend(far, near, j / 2); return [-1, 1].map((sd) => {
    const edge = Array.from({ length: 93 }, (_, i): Pt => { const py = -12 + i * 12, d = v.y + (py - CY) / z, g = gap * [1.16, 1.3, 1][j] * (sd > 0 ? 1 : 1.05) + rough(d, 11 * j + (sd > 0 ? 3 : 40), 7.5, 46, z, fine) + 3 * Math.sin(d / 37 + j); return [CX - (v.x * z) + sd * Math.max(2, g) * z, py]; }), out = sd > 0 ? W + 40 : -40;
    const inner = edge.map(([x, y], i): Pt => [x + sd * (46 + 40 * Math.abs(line1((v.y + (y - CY) / z) / 5, 90 + j + sd))) * par, y]);
    return <g key={`${j}${sd}`}><linearGradient id={`${id}${j}${sd}`} gradientUnits="userSpaceOnUse" x1={CX + sd * gap * z * 0.8} y1="0" x2={CX + sd * (gap * z + 420)} y2="0"><stop offset="0" stopColor={blend(col, rim, 0.3 - 0.06 * j)} /><stop offset="1" stopColor={blend(col, "#000000", 0.45)} /></linearGradient>
      <path d={path([[out, -12], ...edge, [out, 1100]])} fill={blend(col, rim, 0.34)} /><path d={path([[out, -12], ...inner, [out, 1100]])} fill={`url(#${id}${j}${sd})`} /><path d={path(edge, false)} fill="none" stroke={rim} strokeWidth={2 + j} opacity={0.22 + 0.16 * j} /></g>;
  }); })}</g>;
};
/** height of the sea floor above FLOOR at x: flat in the middle, then the long slopes of the trench */
const slope = (a: number) => { const q = Math.max(0, a - 420); return 0.46 * q * (q / (q + 1500)); };
/** the true floor and slopes of the Challenger Deep, seen in section, at any zoom. y: another depth for the flat part (an ordinary sea floor) */
export const Bed: React.FC<{ v: SeaView; top: string; low: string; rim: string; o?: number; back?: string }> = ({ v, top, low, rim, o = 1, back }) => {
  const id = useUid(); if (o <= 0 || v.Y(FLOOR - 9000) > H + 20) return null;
  const h = (x: number, k: number, s: number) => { const a = Math.abs(x + (k ? 900 : 0)) * (x < 0 ? 1.1 : 0.95), base = slope(a) * (k ? 1.5 : 1) + k * 260; return base + rough(x, s, Math.min(620, base * 0.24), 2600, v.z, 14) + rough(x, s + 50, 0.1, 9, v.z, 14); };
  const lineOf = (k: number, s: number) => Array.from({ length: 130 }, (_, i): Pt => { const px = i * 15 - 8; return [px, Math.max(-40, Math.min(H + 60, v.Y(FLOOR - h((px - CX) / v.z + v.x, k, s))))]; });
  const a = lineOf(0, 5), far = clamp01((0.6 - v.z) / 0.4), b = far > 0 && back ? lineOf(1, 21) : null;
  return <g opacity={o}><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={Math.min(H - 200, Math.max(0, v.Y(FLOOR - 5000)))} x2="0" y2={Math.min(H + 500, Math.max(H, v.Y(FLOOR + 500)))}><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient>
    {b ? <path d={path([[-20, H + 60], ...b, [W + 20, H + 60]])} fill={back} opacity={0.75 * far} /> : null}
    <path d={path([[-20, H + 60], ...a, [W + 20, H + 60]])} fill={`url(#${id})`} />
    {[34, 90, 170].map((d, i) => <path key={d} d={path(a.map(([x, y], j): Pt => [x, y + d + 14 * line1(j / 7, i + 8)]), false)} fill="none" stroke={rim} strokeWidth={3} opacity={0.16 - 0.04 * i} />)}
    <path d={path(a, false)} fill="none" stroke={rim} strokeWidth={5} opacity={0.75} strokeLinejoin="round" /></g>;
};
/** Mount Everest, 8,849 m, at true height as a pale ghost. tip: depth of its peak. dir 1: standing, base below the tip; -1: hanging, base above it. t: 0..1 grown from its base */
export const Everest: React.FC<{ v: SeaView; x: number; tip: number; dir: 1 | -1; t: number; o?: number }> = ({ v, x, tip, dir, t, o = 1 }) => {
  const id = useUid(), HI = 8849; if (t <= 0 || o <= 0) return null;
  const from = HI * (1 - t), rows: number[] = []; for (let py = -12; py <= H + 12; py += 9) { const h = (v.dep(py) - tip) * dir; if (h >= from && h <= HI) rows.push(h); }
  const ends = [Math.max(0, from), HI].filter((h) => { const p = v.Y(tip + dir * h); return p > -20 && p < H + 20; }); rows.push(...ends); rows.sort((a, b) => a - b); if (rows.length < 2) return null;
  const R = (h: number, sd: number) => h * (0.5 + 0.13 * line1(Math.log2(h + 30) * 1.7, sd > 0 ? 71 : 88)) + rough(h, sd > 0 ? 17 : 29, 300, 1500, v.z) * Math.min(1, h / 500), y = (h: number) => v.Y(tip + dir * h), at = (h: number, u: number) => v.X(x + (u < 0 ? u * R(h, -1) : u * R(h, 1)));
  const mid = (h: number) => 0.1 + 0.26 * line1(Math.log2(h + 40) * 2.4, 5) + 0.12 * line1(h / 420, 9);
  const L = rows.map((h): Pt => [at(h, -1), y(h)]), Q = rows.map((h): Pt => [at(h, 1), y(h)]), M = rows.map((h): Pt => [at(h, mid(h)), y(h)]), rev = (p: Pt[]) => [...p].reverse();
  const strip = (j: number, n: number) => { const a = -1 + (2 * j) / n, w = 2 / n, end = 2000 + 3600 * random(`ev${j}`), r = rows.filter((h) => h < end); if (r.length < 2) return ""; const k = (h: number) => 1 - (h / end) ** 2.2, wob = (h: number) => 0.09 * line1(h / 260, 30 + j); return path([...r.map((h): Pt => [at(h, Math.max(-1, a + (w / 2) * (1 - k(h)) + wob(h) * (1 - k(h)))), y(h)]), ...rev(r.map((h): Pt => [at(h, Math.min(1, a + w - (w / 2) * (1 - k(h)) + wob(h))), y(h)]))]); };
  return <g opacity={o}><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y(0)} x2="0" y2={y(HI)}><stop offset="0" stopColor="#DCE6F2" /><stop offset="0.3" stopColor="#93A6C2" /><stop offset="0.75" stopColor="#5E7196" /><stop offset="1" stopColor="#48597E" stopOpacity={0.75} /></linearGradient>
    <path d={path([...L, ...rev(Q)])} fill={`url(#${id})`} /><path d={path([...M, ...rev(Q)])} fill="#22305A" opacity={0.42} />
    {Array.from({ length: 11 }, (_, j) => <path key={j} d={strip(j, 11)} fill={j > 6 ? "#C6D5EA" : "#FFFFFF"} opacity={0.88} />)}
    <path d={path(L, false)} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.75} /><path d={path(Q, false)} fill="none" stroke="#DCE8F8" strokeWidth={3} opacity={0.5} />
    {t < 1 && y(from) > -20 && y(from) < H + 20 ? <path d={`M${at(Math.max(from, 60), -1.06)} ${y(from)}L${at(Math.max(from, 60), 1.06)} ${y(from)}`} stroke="#F2B33D" strokeWidth={6} strokeLinecap="round" /> : null}</g>;
};

// ---------------------------------------------------------------- the ship in it
/** her name, drawn as lines like paint on steel (PARTS.md: lettering of an object is art; the QA gate would count svg text as a second text layer) */
const GLYPH: Record<string, string> = { T: "M0 0H.7M.35 0V1", R: "M0 1V0H.45Q.7 0 .7 .26T.45 .53H0M.36 .53L.7 1", I: "M.35 0V1", E: "M.65 0H0V1H.65M0 .5H.55", S: "M.66 .12Q.5 0 .33 0Q0 0 0 .26Q0 .47 .35 .5Q.7 .55 .7 .75Q.7 1 .35 1Q.14 1 0 .86", U: "M0 0V.68Q0 1 .35 1T.7 .68V0", N: "M0 1V0L.7 1V0", A: "M0 1L.35 0L.7 1M.13 .65H.57", V: "M0 0L.35 1L.7 0", Y: "M0 0L.35 .5L.7 0M.35 .5V1" };
const Painted: React.FC<{ t: string; h: number; y: number; w: number }> = ({ t, h, y, w }) => <g transform={`translate(${1.83 - ((t.length - 0.3) * h * 0.78) / 2} ${y}) scale(${h * 0.78} ${h})`} fill="none" stroke="#1D242B" strokeWidth={w}>{[...t].map((l, i) => (GLYPH[l] ? <path key={i} transform={`translate(${i} 0)`} d={GLYPH[l]} /> : null))}</g>;
/** The Trieste with her steel ball at a place on screen, s pixels per metre. Far away she is a lamp with a halo, so she can always be found. */
export const Trieste: React.FC<{ x: number; y: number; s: number; lamp?: number; shade?: number; r?: number; o?: number; halo?: string; beam?: boolean }> = ({ x, y, s, lamp = 1, shade = 1, r = 0, o = 1, halo = "#FFD98A", beam }) => {
  const f = useCurrentFrame(), far = clamp01((7 - s) / 5), p = 0.5 + 0.5 * Math.sin(f / 9); if (o <= 0 || x < -2500 || x > W + 2500 || y < -900 || y > H + 9000) return null;
  return <g opacity={o}>
    {far > 0 ? <g opacity={far}><Glow x={x} y={y} r={90 + 14 * p} c={halo} o={0.75} /></g> : null}
    {lamp > 0 && s > 5 && s < 200 ? <Glow x={x - s * 0.8} y={y - s * 2.4} r={s * 17} ry={s * 11} c="#5E86B8" o={0.4 * lamp * shade} /> : null}
    {s > 0.6 ? <Put x={x} y={y} s={s} r={r}><Ship lamp={lamp} shade={shade} name={false} beam={beam ?? s > 3} />{s > 12 ? <><Painted t="TRIESTE" h={0.27} y={-6.98} w={0.22} /><Painted t="U S NAVY" h={0.15} y={-6.45} w={0.18} /></> : null}{shade > 0.4 ? <g fill="none" stroke="#CFE8FF" strokeWidth={0.09} opacity={0.75 * shade} strokeLinecap="round"><path d="M-9.6 -5.38H1M2.7 -5.38H8M1.05 -7.45H2.6M-9.66 -5.2V-3" /><path d="M-1 -0.4A1.08 1.08 0 0 1 -0.2 -1.05" /></g> : null}</Put> : null}
    {far > 0 ? <g opacity={far}><circle cx={x} cy={y} r={6} fill="#FFF3CF" /><circle cx={x} cy={y} r={24 + 5 * p} fill="none" stroke={halo} strokeWidth={5} /></g> : null}
  </g>;
};
/** a dashed depth line with a soft band, over the whole frame. */
export const Line: React.FC<{ y: number; t: number; color?: string; from?: number; to?: number }> = ({ y, t, color = "#F2B33D", from = 0, to = W }) => { const k = ramp(clamp01(t), 0, 1); return k <= 0 || y < -20 || y > H + 20 ? null : <g strokeLinecap="round"><path d={`M${from} ${y}H${mix(from, to, k)}`} stroke="#0E1318" strokeWidth={13} opacity={0.45} strokeDasharray="28 22" /><path d={`M${from} ${y}H${mix(from, to, k)}`} stroke={color} strokeWidth={6} strokeDasharray="28 22" /></g>; };
export { clamp01, mix, ramp, TAU, random };
