import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";

import { clamp01, hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { cue, cueEnd, len } from "../film";
import { Cam, Chip, comma, Full, hexMix, LAND, n1, pathOf, Shot, wob, type V2 } from "./D-kit";

const S = "plume", c = (p: string, k = 0) => cue(S, p, k), e = (p: string, k = 0) => cueEnd(S, p, k);
const T = { cols: c("scientists think"), rise: c("slowly rise"), crust: e("to the crust"), one: c("one of them"), hawaii: c("hawaii"), stays: c("the plume stays"), plate: c("while the pacific"), so: c("so it keeps"), line: c("in a line"), map: c("that line is"), old: c("and the oldest"), dino: c("they were erupting"), end: len(S) };

// World: sea level 430, sea floor 580, plate 580-690, mantle down to the core at 2990 (heights not to scale)
const SEA = 430, FLOOR = 580, BASE = 690, CORE = 2990, PX = 1250;
const BIRTH = [T.hawaii - 10, ...[0, 1, 2, 3, 4].map((i) => c("punching out") + 2 + i * 23)];
// Plate offset in px at a frame: drifts during beat 4, then one step per new volcano
const slide = (f: number) => 430 * ramp(f, T.plate - 2, T.so + 16, Easing.inOut(Easing.quad)) + BIRTH.slice(1).reduce((s, b0) => s + 235 * ramp(f, b0 + 9, b0 + 23, Easing.inOut(Easing.quad)), 0) + Math.max(0, f - T.line - 26) * 0.5;

const Palm: React.FC<{ x: number; y: number; h: number; f: number }> = ({ x, y, h, f }) => { const s = 4 * Math.sin(f / 13 + x); return <g transform={`translate(${x} ${y})`}><path d={`M0 0Q${h * 0.12} ${-h * 0.5} ${h * 0.22 + s * 0.3} ${-h}`} fill="none" stroke="#6A4526" strokeWidth={h * 0.1} strokeLinecap="round" />{[-165, -130, -80, -40, -5, 30].map((a, i) => <path key={i} d={`M0 0Q${h * 0.32} ${-h * 0.2} ${h * 0.6} ${h * 0.14}Q${h * 0.3} ${-h * 0.02} 0 0Z`} transform={`translate(${h * 0.22 + s * 0.3} ${-h}) rotate(${a + s})`} fill={i % 2 ? "#2F8F45" : "#46B35A"} />)}</g>; };

/** Volcano on the sea floor. up 0..1 grows out of the plate, live 0..1 eruption, age 0..1 worn down and green. */
const Volcano: React.FC<{ x: number; up: number; live: number; age: number; f: number; w?: number; seed: number }> = ({ x, up, live, age, f, w = 300, seed }) => {
  const H = (300 - 105 * age) * up; if (up <= 0) return null;
  const top = FLOOR - H, r = 19 + 20 * age, shape = pathOf([[-w / 2, FLOOR + 6], [-w * 0.37, FLOOR - H * 0.3], [-w * 0.225, FLOOR - H * 0.62], [-w * 0.13, FLOOR - H * 0.84], [-r, top], [r, top], [w * 0.14, FLOOR - H * 0.83], [w * 0.23, FLOOR - H * 0.6], [w * 0.38, FLOOR - H * 0.28], [w / 2, FLOOR + 6]], true);
  return (
    <g transform={`translate(${n1(x)} 0)`}>
      {live > 0 ? <>
        {Array.from({ length: 11 }, (_, i) => { const t = ((f + i * 9) % 99) / 99; return <circle key={i} cx={n1(-120 * t * t + 24 * Math.sin(i * 2 + t * 5))} cy={n1(top - 20 - 260 * t)} r={n1((22 + 62 * t) * Math.min(1, live * 1.4))} fill={hexMix("#6B5560", "#E9E2E6", t)} opacity={n1(0.75 * (1 - t) * live)} />; })}
        {Array.from({ length: 18 }, (_, i) => { const t = ((f * 1.6 + i * 7) % 34) / 34, vx = (random(`l${seed}${i}`) - 0.5) * 170; return <circle key={i} cx={n1(vx * t)} cy={n1(top - 190 * t * (1.5 - t * 1.4) * live)} r={n1(9 * (1 - t * 0.6) * live)} fill={i % 3 ? "#FF7A2A" : "#FFE07A"} />; })}
      </> : null}
      <path d={shape} fill={hexMix("#5B4038", "#4E7A4A", age * 0.9)} />
      <path d={pathOf([[r, top], [w * 0.14, FLOOR - H * 0.83], [w * 0.23, FLOOR - H * 0.6], [w * 0.38, FLOOR - H * 0.28], [w / 2, FLOOR + 6], [w * 0.1, FLOOR + 6], [r * 0.3, top]], true)} fill="#1A0C14" opacity={0.28} />
      {FLOOR - H < SEA - 20 ? <path d={pathOf([[-w * 0.24, SEA + 2], [-w * 0.17, FLOOR - H * 0.72], [-r, top + 26 * (1 - age) + 2], [0, top + 50 * (1 - age) + 2], [r, top + 22 * (1 - age) + 2], [w * 0.2, SEA + 2]], true)} fill="#3FA053" opacity={0.35 + 0.6 * Math.max(age, 0.3)} /> : null}
      <ellipse cx={0} cy={top} rx={r} ry={live > 0.1 ? 7 : 7 + 12 * age} fill={live > 0.1 ? "#FFC24A" : hexMix("#33241F", "#4E8F50", age * 2)} />
      {live > 0.1 ? <path d={`M-6 ${top + 4}q-22 50 -8 90t-18 60M10 ${top + 4}q24 40 14 74`} fill="none" stroke="#FF6A22" strokeWidth={13 * live} strokeLinecap="round" /> : null}
    </g>
  );
};

/** Mushroom-headed column: head top at y, flattening under the plate as flat goes to 1. */
const Plume: React.FC<{ y: number; flat: number; f: number; w?: number; x?: number; s?: number }> = ({ y, flat, f, w = 150, x = PX, s = 1 }) => {
  const hw = mix(430, 480, flat) * s, hh = mix(400, 105, flat) * s, neck = y + hh;
  const L: V2[] = [], R: V2[] = [];
  for (let i = 0; i <= 26; i++) { const t = i / 26, yy = mix(neck, CORE + 30, t), k = w * s * (0.5 + 0.12 * wob(yy / 160 + f * 0.06, 2) + 1.4 * Math.max(0, t - 0.86) * 7 * (t - 0.86)), m = 14 * wob(yy / 300 - f * 0.03, 5); L.push([x + m - k, yy]); R.unshift([x + m + k, yy]); }
  const cap = `M${x - w * s * 0.5} ${neck}C${x - hw * 0.55} ${neck + hh * 0.18} ${x - hw * 1.12} ${neck - hh * 0.05} ${x - hw} ${y + hh * 0.45}C${x - hw * 0.86} ${y - hh * 0.06} ${x - hw * 0.4} ${y} ${x} ${y}C${x + hw * 0.4} ${y} ${x + hw * 0.86} ${y - hh * 0.06} ${x + hw} ${y + hh * 0.45}C${x + hw * 1.12} ${neck - hh * 0.05} ${x + hw * 0.55} ${neck + hh * 0.18} ${x + w * s * 0.5} ${neck}Z`;
  return <g>
    <ellipse cx={x} cy={y + hh * 0.5} rx={hw * 1.35} ry={hh * 0.95 + 60} fill="url(#plG)" />
    <path d={pathOf([...L, ...R], true)} fill="url(#plS)" stroke="#FFD98A" strokeWidth={6} strokeOpacity={0.55} />
    <path d={cap} fill="url(#plH)" stroke="#FFE2A0" strokeWidth={7} strokeOpacity={0.6} />
    {[-1, 1].map((d) => <path key={d} d={`M${x + d * w * 0.3 * s} ${neck}C${x + d * hw * 0.5} ${neck} ${x + d * hw * 0.85} ${y + hh * 0.75} ${x + d * hw * 0.62} ${y + hh * 0.42}C${x + d * hw * 0.5} ${y + hh * 0.28} ${x + d * hw * 0.32} ${y + hh * 0.45} ${x + d * hw * 0.42} ${y + hh * 0.62}`} fill="none" stroke="#A8261A" strokeWidth={13 * s} strokeLinecap="round" opacity={0.5} />)}
    {Array.from({ length: 22 }, (_, i) => { const t = ((f * 1.1 + i * 23) % 120) / 120, yy = mix(CORE, neck, t); return <ellipse key={i} cx={n1(x + (random(`pe${i}`) - 0.5) * w * 0.7 * s)} cy={n1(yy)} rx={9} ry={22} fill="#FFF1B8" opacity={n1(0.7 * Math.sin(t * Math.PI))} />; })}
  </g>;
};

const Column: React.FC = () => {
  const f = useCurrentFrame();
  const flakes = useMemo(() => Array.from({ length: 170 }, (_, i) => ({ x: mix(-2000, 4500, random(`px${i}`)), y: mix(BASE + 60, CORE - 40, random(`py${i}`)), w: 60 + 170 * random(`pw${i}`), h: 5 + 11 * random(`ph${i}`), c: random(`pc${i}`) > 0.5 ? "#FFB277" : "#571319" })), []);
  const wide = ramp(f, T.cols - 4, T.rise - 4), near = ramp(f, T.crust - 4, T.one + 34), full = ramp(f, T.stays - 12, T.stays + 22);
  const z0 = mix(1, 0.3, wide), z = mix(mix(z0, 1.25, near), 1, full), cx = mix(mix(mix(1250, 1250, wide), 1200, near), 960, full), cy = mix(mix(mix(2590, 1640, wide), 430, near), 560, full);
  const y = mix(2850, BASE - 4, ramp(f, 34, T.rise, Easing.inOut(Easing.quad)) * 0.18 + 0.82 * ramp(f, T.rise, T.crust - 4, Easing.inOut(Easing.quad))), flat = ramp(f, T.crust - 26, T.crust + 14);
  const sz = mix(0.5, 1.35, ramp(f, 20, T.rise + 30)) - 0.35 * flat, off = slide(f), wave = (a: number, k: number) => pathOf(Array.from({ length: 98 }, (_, i) => [-2200 + i * 70, SEA + a + 7 * Math.sin(i * 1.3 + f / 9 + k)] as V2));
  const sX = (i: number) => PX - (off - slide(BIRTH[i]));
  return (
    <AbsoluteFill style={{ background: "#63C1EE" }}><Full>
      <defs>
        <linearGradient id="plSky" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="430"><stop offset="0" stopColor="#1F86D6" /><stop offset="0.6" stopColor="#6CC9F2" /><stop offset="1" stopColor="#FFE9BE" /></linearGradient>
        <linearGradient id="plSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#23B4C6" /><stop offset="1" stopColor="#0C4F83" /></linearGradient>
        <linearGradient id="plM" gradientUnits="userSpaceOnUse" x1="0" y1={BASE} x2="0" y2={CORE}><stop offset="0" stopColor="#8E2F24" /><stop offset="0.5" stopColor="#A83A26" /><stop offset="0.9" stopColor="#C8502A" /><stop offset="1" stopColor="#F0812F" /></linearGradient>
        <linearGradient id="plP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6F7F86" /><stop offset="0.3" stopColor="#46545E" /><stop offset="1" stopColor="#38323A" /></linearGradient>
        <linearGradient id="plC" gradientUnits="userSpaceOnUse" x1="0" y1={CORE} x2="0" y2={CORE + 500}><stop offset="0" stopColor="#FFF4C4" /><stop offset="0.5" stopColor="#FFC23F" /></linearGradient>
        <linearGradient id="plS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F0541E" /><stop offset="0.5" stopColor="#FFD267" /><stop offset="1" stopColor="#E8481C" /></linearGradient>
        <radialGradient id="plH" cx="0.5" cy="0.35"><stop offset="0" stopColor="#FFE58F" /><stop offset="0.55" stopColor="#FF9238" /><stop offset="1" stopColor="#E8481C" /></radialGradient>
        <radialGradient id="plG"><stop offset="0" stopColor="#FFC060" stopOpacity="0.8" /><stop offset="1" stopColor="#FF8A3A" stopOpacity="0" /></radialGradient>
      </defs>
      <Cam cx={cx} cy={cy} z={z}>
        <rect x={-2400} y={-900} width={7400} height={1400} fill="url(#plSky)" />
        <circle cx={620} cy={120} r={62} fill="#FFF6CF" /><circle cx={620} cy={120} r={120} fill="#FFF6CF" opacity={0.3} />
        {Array.from({ length: 16 }, (_, i) => { const x = -2300 + i * 470 + ((f * 0.35) % 470), yy = 30 + 170 * random(`cl${i}`); return <g key={i} fill="#FFFFFF" opacity={0.85}><ellipse cx={x} cy={yy} rx={110} ry={24} /><ellipse cx={x - 26} cy={yy - 20} rx={46} ry={28} /><ellipse cx={x + 36} cy={yy - 14} rx={36} ry={22} /></g>; })}
        <rect x={-2400} y={BASE - 6} width={7400} height={CORE - BASE + 20} fill="url(#plM)" />
        {flakes.map((q, i) => <path key={i} d={`M${n1(q.x)} ${n1(q.y)}q${n1(q.w / 2)} -22 ${n1(q.w)} 0`} fill="none" stroke={q.c} strokeWidth={n1(q.h)} strokeLinecap="round" opacity={0.3} />)}
        {[-150, 560, 2050, 2700].map((x, i) => { const g = ramp(f, 4 + i * 7, 60 + i * 9), hh = (150 + 90 * random(`hs${i}`)) * g * (1 + 0.06 * Math.sin(f / 8 + i)); return <g key={i}><ellipse cx={x} cy={CORE} rx={360} ry={210} fill="url(#plG)" opacity={0.5 + 0.5 * g} /><path d={`M${x - 190} ${CORE + 10}Q${x - 70} ${CORE - hh * 0.4} ${x - 46} ${CORE - hh}Q${x} ${CORE - hh * 1.5} ${x + 46} ${CORE - hh}Q${x + 70} ${CORE - hh * 0.4} ${x + 190} ${CORE + 10}Z`} fill="url(#plH)" opacity={0.9} /></g>; })}
        <Plume y={y} flat={flat} f={f} s={sz} />
        <rect x={-2400} y={CORE} width={7400} height={900} fill="url(#plC)" /><path d={pathOf(Array.from({ length: 98 }, (_, i) => [-2200 + i * 70, CORE + 9 * Math.sin(i + f / 8)] as V2))} fill="none" stroke="#FFFFFF" strokeWidth={14} opacity={0.75} />
        {BIRTH.map((b0, i) => { const old = clamp01((off - slide(b0)) / 1150), x = sX(i); return x < -900 ? null : <Volcano key={i} seed={i} x={x} up={f < b0 - 4 ? 0 : springAt(f, b0 - 4, 14, 120)} live={ramp(f, b0 - 2, b0 + 6) * (1 - ramp(off - slide(b0), 90, 230))} age={old} f={f} w={i ? 270 : 400} />; })}
        <rect x={-2400} y={SEA} width={7400} height={FLOOR - SEA + 4} fill="url(#plSea)" opacity={0.72} />
        <path d={wave(0, 0)} fill="none" stroke="#FFFFFF" strokeWidth={9} opacity={0.75} /><path d={wave(24, 2)} fill="none" stroke="#C8F7FF" strokeWidth={5} opacity={0.4} />
        {f >= T.hawaii - 4 ? <g transform={`translate(${sX(0)} 0)`} opacity={ramp(f, T.hawaii - 2, T.hawaii + 6)}><Palm x={-86} y={SEA - 4} h={92} f={f} /><Palm x={78} y={SEA - 2} h={74} f={f} /><Palm x={-118} y={SEA + 2} h={62} f={f} /></g> : null}
        <rect x={-2400} y={FLOOR} width={7400} height={BASE - FLOOR} fill="url(#plP)" /><path d={`M-2400 ${FLOOR + 4}H5000`} stroke="#A9BDC2" strokeWidth={9} />
        {Array.from({ length: 44 }, (_, i) => { const x = -2200 + ((i * 160 - off) % 7040 + 7040) % 7040; return <path key={i} d={`M${n1(x)} ${FLOOR + 14}l-26 46l16 40`} fill="none" stroke="#20242C" strokeWidth={6} opacity={0.6} />; })}
        {f > T.crust - 14 ? <ellipse cx={PX} cy={BASE} rx={360} ry={70} fill="url(#plG)" opacity={0.6 * ramp(f, T.crust - 14, T.crust)} /> : null}
        {f > T.hawaii - 14 ? <path d={`M${PX - 16} ${BASE}L${PX - 7} ${FLOOR}H${PX + 7}L${PX + 16} ${BASE}Z`} fill="#FFB640" opacity={0.65 + 0.35 * Math.sin(f / 3)} /> : null}
        {full > 0 ? Array.from({ length: 5 }, (_, i) => { const on = ramp(f, T.plate, T.plate + 10) * (1 - ramp(f, T.line + 10, T.line + 20)), x = 1690 - i * 430 - ((off * 1) % 430); return <path key={i} d={`M${n1(x + 60)} ${FLOOR + 58}h-88v-24l-52 38l52 38v-24h88z`} fill="#FFE08A" opacity={on} />; }) : null}
      </Cam>
      {full > 0.6 ? <g transform={`translate(${PX} 850)`} opacity={ramp(f, T.stays + 14, T.stays + 22)}><circle r={mix(100, 62, springAt(f, T.stays + 14, 12, 150))} fill="none" stroke="#FFFFFF" strokeWidth={9} /><path d="M0 -26V26M-26 0H26" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" /></g> : null}
    </Full>
    <Chip x={1170} y={Math.max(320, 540 + (y - 1640) * 0.3 + 60)} align="left" at={c("called plumes") + 4} out={T.crust - 2} size={84} bg="#FFE3A0" color="#6B1A10">PLUME</Chip>
    <Chip x={200} y={885} align="left" at={c("near the bottom")} out={T.crust - 2} size={48} bg="#6B2A08" color="#FFF1C4">CORE</Chip>
    <Chip x={200} y={238} align="left" at={c("the crust") - 2} out={T.one - 2} size={52} bg="#26323A">CRUST</Chip>
    <Chip x={640} y={330} at={T.hawaii} out={T.stays - 2} size={108} bg="#FFFFFF" color="#0B5E86" rot={-4}>HAWAII</Chip>
    <Chip x={1380} y={850} align="left" at={c("in place")} out={T.map - 6} size={60} bg="#FFE3A0" color="#6B1A10">STAYS PUT</Chip>
    <Chip x={430} y={790} at={c("pacific floor")} out={T.map - 6} size={56} bg="#26323A" border="#FFE08A">PACIFIC FLOOR</Chip>
    </AbsoluteFill>
  );
};

// ---------- map ----------
const mapXY = (lon: number, lat: number): V2 => { const l = lon < -30 ? lon + 360 : lon, m = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)); return [180 + (l - 135) * 16.2, 1130 - m * 910]; };
const CHAIN: [number, number][] = [[-155.3, 19.2], [-157, 20.8], [-159.5, 22], [-164, 23.4], [-168, 25], [-172, 25.8], [-176, 27.8], [178, 29.2], [172.3, 32], [171, 36], [170.4, 40], [170, 44.5], [168.3, 48.5], [164.7, 51.3]];
const CH = CHAIN.map(([a, q]) => mapXY(a, q));
const SEG = CH.slice(1).map((p, i) => Math.hypot(p[0] - CH[i][0], p[1] - CH[i][1])), TOT = SEG.reduce((a, q) => a + q, 0);
const along = (t: number): V2 => { let d = clamp01(t) * TOT; for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i]) return [mix(CH[i][0], CH[i + 1][0], d / SEG[i]), mix(CH[i][1], CH[i + 1][1], d / SEG[i])]; d -= SEG[i]; } return CH[CH.length - 1]; };
const MapShot: React.FC = () => {
  const f = useCurrentFrame(), t = ramp(f, T.map + 6, e("six thousand") + 2, Easing.inOut(Easing.quad)), a = ramp(f, T.old + 6, e("eighty million") - 2, Easing.inOut(Easing.quad));
  const inAge = f >= T.old - 2, z = 1 + 0.05 * ramp(f, T.map, T.dino), done = f > e("six thousand") + 2, [mx, my] = along(inAge ? a : t);
  const lands = useMemo(() => [LAND.eurasia, LAND.japan, LAND.northam, LAND.philippines, LAND.guinea].map((p) => pathOf(p.map(([lo, la]) => mapXY(lo, Math.min(la, 78))), true)), []);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #2C9CC4 0%, #12689C 55%, #0B4675 100%)" }}><Full>
      <defs><radialGradient id="mpG"><stop offset="0" stopColor="#FFC24A" stopOpacity="0.95" /><stop offset="1" stopColor="#FF7A2A" stopOpacity="0" /></radialGradient></defs>
      <Cam cx={960} cy={540} z={z}>
        {Array.from({ length: 46 }, (_, i) => { const x = random(`mw${i}`) * 1920, y = random(`mv${i}`) * 1080; return <path key={i} d={`M${n1(x + 14 * Math.sin(f / 22 + i))} ${n1(y)}q14 -11 28 0t28 0`} fill="none" stroke="#BDEBFA" strokeWidth={4} strokeLinecap="round" opacity={0.3} />; })}
        {[0, 20, 40, 60].map((la) => { const y = mapXY(140, la)[1]; return <path key={la} d={`M-100 ${y}H2020`} stroke="#CDEFFB" strokeWidth={2} opacity={0.2} strokeDasharray="10 12" />; })}
        {lands.map((d, i) => <g key={i}><path d={d} fill="#0A3B5E" opacity={0.5} transform="translate(7 11)" /><path d={d} fill="#E9D6A2" stroke="#B98F4E" strokeWidth={5} strokeLinejoin="round" /></g>)}
        <path d={pathOf(Array.from({ length: 61 }, (_, i) => along((i / 60) * t)))} fill="none" stroke="#08324F" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
        <path d={pathOf(Array.from({ length: 61 }, (_, i) => along((i / 60) * t)))} fill="none" stroke="#FFE08A" strokeWidth={7} strokeDasharray="2 16" strokeLinecap="round" />
        {Array.from({ length: 44 }, (_, i) => { const u = i / 43; if (u > t) return null; const [x, y] = along(u), s = springAt(f, T.map + 6, 12, 200), k = (0.72 + 0.5 * random(`mk${i}`)) * (1.25 - 0.5 * u) * s, lit = inAge && u <= a; return <g key={i} transform={`translate(${n1(x + 12 * (random(`mj${i}`) - 0.5))} ${n1(y + 12 * (random(`ml${i}`) - 0.5))}) scale(${n1(k * 10) / 10})`}><path d="M-24 14L-7 -18L6 -18L24 14Z" fill={lit ? hexMix("#FF6A2A", "#6B7A8C", u * 1.1) : i < 5 ? "#3FA053" : "#5E7C8E"} stroke="#0B2E47" strokeWidth={4} strokeLinejoin="round" /></g>; })}
        <circle cx={CH[0][0]} cy={CH[0][1]} r={80 + 8 * Math.sin(f / 5)} fill="url(#mpG)" />
        <circle cx={mx} cy={my} r={30} fill="none" stroke="#FFFFFF" strokeWidth={8} /><circle cx={mx} cy={my} r={9} fill="#FFFFFF" />
        {done && inAge && a >= 1 ? <circle cx={CH[13][0]} cy={CH[13][1]} r={30 + 90 * (1 - hit(f, e("eighty million") - 2, 10))} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={hit(f, e("eighty million") - 2, 14)} /> : null}
      </Cam>
    </Full>
    <Chip x={mapXY(-155, 19)[0] + 70} y={mapXY(-155, 19)[1] + 50} align="left" at={T.map + 4} out={T.dino - 9} size={48} bg="#FFFFFF" color="#0B5E86">HAWAII</Chip>
    <Chip x={1250} y={480} at={T.map + 14} out={T.old - 4} size={140} bg="#0A2F4D">{`${comma(Math.round((6000 * t) / 50) * 50)} km`}</Chip>
    <Chip x={1250} y={480} at={T.old + 5} out={T.dino - 9} size={92} bg="#8E2A12" color="#FFF3DC">{`${Math.round(80 * a)} million years`}</Chip>
    </AbsoluteFill>
  );
};

// ---------- dinosaurs ----------
const Leg: React.FC<{ x: number; y: number; a: number; b: number; w: number; ph: number; fill: string; back?: boolean }> = ({ x, y, a, b, w, ph, fill, back }) => {
  const s = Math.sin(ph), k = Math.max(0, Math.cos(ph)), t = 24 * s, sh = t - (back ? -1 : 1) * 8 - 34 * k;
  const kx = x + Math.sin((t * Math.PI) / 180) * a, ky = y + Math.cos((t * Math.PI) / 180) * a, fx = kx + Math.sin((sh * Math.PI) / 180) * b, fy = ky + Math.cos((sh * Math.PI) / 180) * b;
  return <g stroke={fill} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M${n1(x)} ${n1(y)}L${n1(kx)} ${n1(ky)}`} strokeWidth={w} /><path d={`M${n1(kx)} ${n1(ky)}L${n1(fx)} ${n1(fy)}`} strokeWidth={w * 0.62} /><path d={`M${n1(fx - 4)} ${n1(fy + 2)}h${w * 0.62}`} strokeWidth={w * 0.5} /></g>;
};
const Rex: React.FC<{ x: number; y: number; s: number; f: number; col: string; dark: string }> = ({ x, y, s, f, col, dark }) => { const p = f / 6.5, bob = 5 * Math.sin(p * 2), jaw = 8 + 7 * Math.max(0, Math.sin(f / 15)); return (
  <g transform={`translate(${n1(x)} ${n1(y + bob)}) scale(${s})`}>
    <Leg x={2} y={-140} a={66} b={70} w={42} ph={p + Math.PI} fill={dark} />
    <path d="M-262 -196Q-150 -204 -70 -196Q-10 -208 46 -236Q74 -262 92 -296Q104 -322 138 -324L196 -316Q220 -308 220 -290L216 -280L130 -270Q120 -236 96 -200Q66 -138 8 -128Q-44 -128 -78 -158Q-160 -186 -262 -196Z" fill={col} />
    <path d={`M128 -276L208 -276Q200 -258 176 -256L128 -254Z`} fill={col} transform={`rotate(${jaw} 128 -272)`} />
    <path d="M136 -276l7 11l8 -11l7 11l8 -11l7 11l8 -11l7 10l8 -10" fill="#FFF3DC" />
    <circle cx={152} cy={-303} r={5.5} fill="#FFD25A" /><path d="M86 -204q22 10 30 26l12 -4M80 -196q16 14 18 28" fill="none" stroke={dark} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    <Leg x={-18} y={-148} a={72} b={72} w={52} ph={p} fill={col} />
  </g>); };
const Sauropod: React.FC<{ x: number; y: number; s: number; f: number; col: string; dark: string }> = ({ x, y, s, f, col, dark }) => { const p = f / 11, sw = 10 * Math.sin(f / 21); return (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <Leg x={-88} y={-130} a={62} b={60} w={42} ph={p + 1.4} fill={dark} back /><Leg x={84} y={-130} a={62} b={60} w={40} ph={p + 4.4} fill={dark} back />
    <path d={`M-420 ${-96 + sw}Q-270 -170 -160 -214Q-60 -262 40 -246Q120 -240 170 -300Q220 -390 ${262 + sw} -440Q${290 + sw} -470 ${336 + sw} -452Q${352 + sw} -440 ${336 + sw} -430L${292 + sw} -418Q262 -370 226 -290Q196 -190 134 -140Q20 -96 -110 -122Q-190 -150 -420 ${-96 + sw}Z`} fill={col} />
    <circle cx={304 + sw} cy={-446} r={5} fill="#FFD25A" />
    <Leg x={-114} y={-136} a={64} b={62} w={48} ph={p} fill={col} back /><Leg x={112} y={-136} a={64} b={62} w={44} ph={p + 3} fill={col} back />
  </g>); };
const Dinos: React.FC = () => {
  const f = useCurrentFrame(), g = f - T.dino, top = 452;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#6A3D8C 0%, #E2627A 32%, #FFB25E 56%, #FFE2A0 64%)" }}><Full>
      <defs><radialGradient id="dnS"><stop offset="0" stopColor="#FFF6CE" /><stop offset="0.3" stopColor="#FFE08A" stopOpacity="0.8" /><stop offset="1" stopColor="#FFB25E" stopOpacity="0" /></radialGradient><linearGradient id="dnW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFCF8A" /><stop offset="1" stopColor="#B4506E" /></linearGradient><linearGradient id="dnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E3A34" /><stop offset="1" stopColor="#2C1826" /></linearGradient><linearGradient id="dnV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8E4A58" /><stop offset="1" stopColor="#5A2B4A" /></linearGradient></defs>
      <circle cx={420} cy={600} r={420} fill="url(#dnS)" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${n1(((i * 330 + g * 0.6) % 2300) - 260)} ${90 + 46 * (i % 4)}q90 -26 200 0q70 16 160 2q-90 40 -190 26q-100 10 -170 -28z`} fill="#FFD9B8" opacity={0.4} />)}
      {Array.from({ length: 18 }, (_, i) => { const t = ((g + 60 + i * 11) % 198) / 198; return <circle key={i} cx={n1(1330 + 330 * t * t + 30 * Math.sin(i * 2.1 + t * 6))} cy={n1(top - 20 - 420 * t)} r={n1(30 + 105 * t)} fill={hexMix("#4A2C42", "#C98A90", t)} opacity={n1(0.85 * (1 - t))} />; })}
      {Array.from({ length: 26 }, (_, i) => { const t = ((g * 1.5 + i * 7) % 46) / 46; return <circle key={i} cx={n1(1330 + (random(`dl${i}`) - 0.5) * 330 * t)} cy={n1(top - 330 * t * (1.35 - t * 1.25))} r={n1(10 * (1 - t * 0.5))} fill={i % 3 ? "#FF6A2A" : "#FFE07A"} />; })}
      <path d={`M990 742Q1180 640 1272 ${top}H1388Q1470 640 1690 742Z`} fill="url(#dnV)" /><path d={`M1290 ${top}q18 70 -14 130t10 110M1360 ${top}q-6 60 30 120t10 90`} fill="none" stroke="#FF6A2A" strokeWidth={14} strokeLinecap="round" /><ellipse cx={1330} cy={top} rx={58} ry={12} fill="#FFD25A" />
      <rect y={726} width={1920} height={200} fill="url(#dnW)" />
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={n1(random(`dw${i}`) * 1850 + 24 * Math.sin(f / 13 + i))} y={n1(738 + 90 * random(`dv${i}`))} width={n1(50 + 130 * random(`du${i}`))} height={5} rx={2.5} fill="#FFF1C4" opacity={0.5} />)}
      {[0, 1, 2].map((i) => { const x = 260 + i * 250 + g * 3.4, y = 210 + i * 62 + 14 * Math.sin(f / 13 + i), w = 34 * Math.sin(f / 5 + i * 1.6); return <path key={i} d={`M${n1(x)} ${n1(y)}q-40 ${n1(-w)} -104 ${n1(-w * 0.6)}q50 14 78 26l-24 22l40 -14l70 -14l-46 -8q40 -14 86 ${n1(-w * 0.7 - 20)}q-70 ${n1(-w * 0.3)} -100 8z`} fill="#4A2340" />; })}
      <path d="M-20 838Q300 800 700 826T1500 818T1960 832V1090H-20Z" fill="url(#dnG)" />
      <Sauropod x={-150 + g * 4.4} y={850} s={1.05} f={f} col="#7A4652" dark="#59303F" />
      <Rex x={640 + g * 6.4} y={905} s={1.32} f={f} col="#4B2436" dark="#331628" />
      {[60, 190, 1700, 1830].map((x, i) => <g key={x} transform={`translate(${x} ${960 + 12 * (i % 2)})`}>{[-62, -36, -12, 12, 36, 62].map((a) => <path key={a} d="M0 0Q-26 -110 0 -230Q26 -110 0 0Z" transform={`rotate(${a + 3 * Math.sin(f / 17 + i)}) scale(${0.85 + 0.12 * (i % 3)})`} fill={Math.abs(a) > 40 ? "#2A4A34" : "#1F3A2E"} />)}</g>)}
    </Full></AbsoluteFill>
  );
};

export const PlumeScene: React.FC = () => (
  <AbsoluteFill style={{ background: "#A83A26" }}>
    <Shot a={0} b={T.map + 14}><Column /></Shot>
    <Shot a={T.map - 4} b={T.dino + 14} enter="zoom" x={960} y={500}><MapShot /></Shot>
    <Shot a={T.dino - 4} b={T.end} enter="left"><Dinos /></Shot>
  </AbsoluteFill>
);
