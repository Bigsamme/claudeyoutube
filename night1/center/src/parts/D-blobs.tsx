import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../../templates/remotion/fonts";
import { EarthCut } from "../../../../templates/remotion/EarthCut";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd, len } from "../film";
import { Cam, Chip, Clip, comma, Full, GlassEarth, hasPlate, hexMix, LAND, mound, n1, pathOf, Shaft, Shot, Stars, wob, type V2 } from "./D-kit";

const CRIM = "#E3295C";

// ---------- lower ----------
export const Lower: React.FC = () => {
  const f = useCurrentFrame(), c = (p: string) => cue("lower", p), e = (p: string) => cueEnd("lower", p);
  const more = c("more than two"), num = e("two thousand kilometers"), near = c("and near"), what = c("something");
  const grow = ramp(f, more, num - 2, Easing.out(Easing.cubic));
  const leave = ramp(f, near - 4, near + 10, Easing.in(Easing.cubic));
  const px = 0.5; // px per km
  const pf = ramp(f, near, near + 60);
  return (
    <AbsoluteFill style={{ background: "#3A0A1A" }}>
      <Clip name="dive" frames={330} alt={(p) => <Shaft p={p} masses={ramp(p, 208, 290, Easing.out(Easing.quad))} />} />
      <Full><defs><radialGradient id="lwG"><stop offset="0" stopColor="#FFC890" stopOpacity="0.5" /><stop offset="1" stopColor="#FFB070" stopOpacity="0" /></radialGradient></defs>
        {Array.from({ length: 34 }, (_, i) => { const t = ((f * (1.4 + random(`v${i}`)) + i * 31) % 100) / 100, a = random(`a${i}`) * TAU, r = 60 + 1100 * t * t; return <line key={i} x1={n1(960 + Math.cos(a) * r)} y1={n1(540 + Math.sin(a) * r)} x2={n1(960 + Math.cos(a) * r * (1 + 0.16 * t))} y2={n1(540 + Math.sin(a) * r * (1 + 0.16 * t))} stroke="#FFC79A" strokeWidth={1 + 4 * t} strokeLinecap="round" opacity={0.5 * t} />; })}
        <ellipse cx={960} cy={mix(470, 560, pf)} rx={mix(330, 200, pf)} ry={mix(330, 200, pf)} fill="url(#lwG)" />
        <Person x={960 + 26 * Math.sin(f / 23)} y={mix(610, 640, pf) + 14 * Math.sin(f / 17)} h={mix(330, 170, pf)} pose="fall" t={f} rot={14 * Math.sin(f / 31)} />
      </Full>
      <Chip x={150} y={160} align="left" at={c("lower mantle")} out={more + 2} size={64} bg="#5A1022" border="#FF9A6A">LOWER MANTLE</Chip>
      {f >= more - 8 && f < near + 12 ? (
        <div style={{ position: "absolute", left: 140, top: 610, width: 1380, height: 310, borderRadius: 34, background: "#FFEBDD", boxShadow: "0 24px 70px rgba(0,0,0,0.5)", transform: `translateY(${(1 - springAt(f, more - 8, 16, 130)) * 480 - leave * 40}px)`, opacity: 1 - ramp(f, near - 4, near + 5) }}>
          <svg width={1380} height={310} style={{ position: "absolute" }}>
            <rect x={50} y={52} width={670 * px} height={74} rx={12} fill="#D9822B" />
            <path d={`M50 64h${670 * px}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={10} />
            <rect x={50} y={182} width={2200 * px * grow} height={92} rx={12} fill="#A3162F" />
            <path d={`M56 196h${Math.max(0, 2200 * px * grow - 12)}`} stroke="#fff" strokeOpacity={0.22} strokeWidth={12} />
            {[0, 1, 2].map((i) => { const s = springAt(f, num + 4 + i * 9, 14, 150), x = 50 + i * 670 * px; return s > 0 ? <g key={i} opacity={Math.min(1, s * 2)} transform={`translate(0 ${(1 - s) * -130})`}><rect x={x + 5} y={186} width={670 * px - 10} height={84} rx={10} fill="#F2A24B" fillOpacity={0.35} stroke="#FFC98A" strokeWidth={6} /></g> : null; })}
          </svg>
          <div style={{ position: "absolute", left: 50 + 670 * px + 28, top: 64, fontFamily: sans, fontWeight: 600, fontSize: 42, color: "#6B3508", whiteSpace: "nowrap" }}>so far: 670 km</div>
          <div style={{ position: "absolute", right: 40, top: 20, fontFamily: serif, fontSize: 128, lineHeight: 1.1, color: "#8E1029", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{`${comma(Math.round((2200 * grow) / 10) * 10)} km`}</div>
          {f > num + 26 ? <div style={{ position: "absolute", left: 1172, top: 200, fontFamily: sans, fontWeight: 600, fontSize: 46, color: "#8E1029", whiteSpace: "nowrap", opacity: ramp(f, num + 26, num + 32) }}>over 3×</div> : null}
        </div>
      ) : null}
      {f > what - 4 ? <div style={{ position: "absolute", left: 660, top: 110, width: 600, textAlign: "center", fontFamily: serif, fontSize: 300, lineHeight: 1, color: "#FFF1D6", textShadow: "0 0 40px #5A0618, 0 0 14px #5A0618, 0 8px 0 #5A0618", transform: `scale(${springAt(f, what - 4, 11, 120) * (1 + 0.05 * Math.sin(f / 6))})` }}>?</div> : null}
    </AbsoluteFill>
  );
};

// ---------- blobs ----------
const S = "blobs", b = (p: string, k = 0) => cue(S, p, k), be = (p: string, k = 0) => cueEnd(S, p, k);
const T = { sect: b("they're thousands") - 4, ever: b("that's more"), quake: b("we only know"), doors: b("so what are they"), one: b("one idea"), two: b("another idea"), past: b("billions of years"), crash: b("crashed"), moon: b("that crash is"), some: b("and some scientists"), still: b("still down there"), end: len(S) };

const Tie: React.FC<{ from: V2; to: V2; at: number; out: number; color?: string }> = ({ from, to, at, out, color = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 6) return null;
  const t = ramp(f, at, at + 9), o = 1 - ramp(f, out, out + 6), x = mix(from[0], to[0], t), y = mix(from[1], to[1], t);
  return <g opacity={o}><path d={`M${from[0]} ${from[1]}L${x} ${y}`} stroke="#10040A" strokeWidth={13} strokeOpacity={0.5} strokeLinecap="round" /><path d={`M${from[0]} ${from[1]}L${x} ${y}`} stroke={color} strokeWidth={6} strokeLinecap="round" /><circle cx={x} cy={y} r={13} fill={color} /><circle cx={to[0]} cy={to[1]} r={18 + 80 * (1 - hit(f, at + 9, 8))} fill="none" stroke={color} strokeWidth={6} opacity={hit(f, at + 9, 10)} /></g>;
};

const lonAt = (p: number) => 7 - 0.09 * p - 156 * ramp(p, 110, 170);
/** Africa on the Blender plate `blobs`: same camera (fov 20, radius 390 px), tilt (-3, 9 deg) and turn as blender/blobs.py. */
const onPlate = ([lon, la]: V2, p: number): V2 => {
  const r = Math.PI / 180, a = (lon - lonAt(p)) * r, q = la * r, x = Math.cos(q) * Math.sin(a), y0 = -Math.cos(q) * Math.cos(a), z0 = Math.sin(q);
  const y = y0 * Math.cos(-3 * r) - z0 * Math.sin(-3 * r), z = y0 * Math.sin(-3 * r) + z0 * Math.cos(-3 * r), F = 540 / Math.tan(10 * r), k = F / (1 / Math.sin(Math.atan(390 / F)) + y);
  return [960 + (x * Math.cos(9 * r) + z * Math.sin(9 * r)) * k, 480 - (z * Math.cos(9 * r) - x * Math.sin(9 * r)) * k];
};
const Globe: React.FC = () => {
  const f = useCurrentFrame(), af = b("africa"), pa = b("pacific");
  return (
    <AbsoluteFill>
      <Clip name="blobs" frames={420} alt={(p) => <><AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2B2258 0%, #120E33 55%, #090720 100%)" }} /><Full><Stars /><GlassEarth lon={lonAt(p)} p={p} africa={ramp(f, af - 5, af + 2) * (1 - ramp(f, 112, 122))} /></Full></>} />
      <Full>
        {hasPlate("blobs") && f < 122 ? <path d={pathOf(LAND.africa.map((q) => onPlate(q, f)), true)} fill="#A0E1FF" fillOpacity={0.28} stroke="#FFFFFF" strokeWidth={6} strokeLinejoin="round" opacity={ramp(f, af - 5, af + 2) * (1 - ramp(f, 108, 118))} /> : null}
        <Tie from={[1420, 300]} to={[1010, 515]} at={af - 9} out={116} color="#FFE08A" />
        <Tie from={[500, 300]} to={[955, 480]} at={pa - 7} out={T.sect + 6} color="#FFE08A" />
      </Full>
      <Chip x={150} y={170} align="left" at={b("two gigantic")} out={82} size={76} bg="#8C1040" border="#FF7FA6">TWO BLOBS</Chip>
      <Chip x={1500} y={260} at={af - 4} out={116} size={72} bg="#FFE08A" color="#2A1030">AFRICA</Chip>
      <Chip x={420} y={260} at={pa - 2} out={T.sect + 4} size={72} bg="#FFE08A" color="#2A1030">PACIFIC</Chip>
    </AbsoluteFill>
  );
};

// Section to scale: 0.24 px per km, Earth's centre at (960, 1665)
const K = 0.24, CY = 1665, RS = 6371 * K, RC = 3480 * K, BH = 1000 * K;
const onEarth = (deg: number, r = RS): V2 => [960 + Math.sin((deg * Math.PI) / 180) * r, CY - Math.cos((deg * Math.PI) / 180) * r];
const bez = (p: V2, q: V2, r: V2, t: number): V2 => [0, 1].map((i) => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * q[i] + t * t * r[i]) as V2;
const Packet: React.FC<{ p: V2; q: V2; r: V2; t: number; squeeze?: number; color: string }> = ({ p, q, r, t, squeeze = 1, color }) => {
  const w = 0.13 * squeeze, pts: V2[] = [];
  for (let i = 0; i <= 44; i++) {
    const s = t - w + (w * i) / 44; if (s < 0 || s > 1) continue;
    const [x, y] = bez(p, q, r, s), [x2, y2] = bez(p, q, r, s + 0.002), L = Math.hypot(x2 - x, y2 - y) || 1, o = 26 * Math.sin((i / 44) * TAU * 3.5) * Math.sin((i / 44) * Math.PI);
    pts.push([x - ((y2 - y) / L) * o, y + ((x2 - x) / L) * o]);
  }
  return <><path d={pathOf(pts)} fill="none" stroke="#200610" strokeOpacity={0.45} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" /><path d={pathOf(pts)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></>;
};
const Section: React.FC = () => {
  const f = useCurrentFrame();
  const flakes = useMemo(() => Array.from({ length: 150 }, (_, i) => { const r = mix(RC + 20, RS - 26, random(`fr${i}`)), a = mix(-42, 42, random(`fa${i}`)), w = 1 + 4 * random(`fw${i}`); return { d: pathOf([onEarth(a, r), onEarth(a + w / 2, r + 5), onEarth(a + w, r)]), c: random(`fc${i}`) > 0.5 ? "#FFB079" : "#5A1220", o: 0.15 + 0.25 * random(`fo${i}`), s: 2 + 5 * random(`fs${i}`) }; }), []);
  const zin = ramp(f, T.ever - 6, T.ever + 16), zout = ramp(f, T.quake - 4, T.quake + 15), k = zin * (1 - zout);
  const blob = useMemo(() => mound(960, CY, RC, -29, 29, BH, 1), []);
  const wA = b("thousands of kilometers"), wB = be("kilometers wide"), hA = b("around a thousand"), hB = be("thousand kilometers tall");
  const wt = ramp(f, wA, wB), ht = ramp(f, hA, hB - 4), dim = 1 - ramp(f, T.ever - 6, T.ever + 4);
  const arc = pathOf(Array.from({ length: 40 }, (_, i) => onEarth(-29 + 58 * wt * (i / 39), RC - 26)));
  // Everests: 8.85 km each, 113 of them make 1,000 km
  const hun = be("a hundred times"), cnt = 100 * ramp(f, b("more than a hundred"), hun - 2, Easing.inOut(Easing.quad)) + 13 * ramp(f, hun, b("everest"));
  const ev = 8.85 * K, ex = 985;
  // waves
  const q0 = onEarth(-30), sR = onEarth(22), sB = onEarth(30), cR: V2 = [900, 756], cB: V2 = [960, 1099];
  const go = b("only know"), arr = b("slow down") - 2, late = arr + 32;
  const tR = (f - go) / (arr - go), tB = f < arr - 22 ? mix(0, 0.33, (f - go) / (arr - 22 - go)) : f < arr + 20 ? mix(0.33, 0.67, (f - arr + 22) / 42) : mix(0.67, 1, (f - arr - 20) / 12);
  const inBlob = tB > 0.33 && tB < 0.72;
  const waves = f >= T.quake;
  const tx = (g: number) => 800 + ((g - go) / (T.doors + 8 - go)) * 440;
  const trace = (hitF: number, y: number) => pathOf(Array.from({ length: 111 }, (_, i) => { const g = go + ((T.doors + 8 - go) * i) / 110; if (g > f) return null; const d = g - hitF; return [tx(g), y + 2 * Math.sin(i * 1.7) - (d > 0 ? 46 * Math.exp(-d / 9) * Math.sin(d * 1.5) : 0)] as V2; }).filter(Boolean) as V2[]);
  const pulse = 1 + 0.02 * Math.sin(f / 7);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#14204C, #3B5B94 40%)" }}>
      <Full>
        <defs>
          <radialGradient id="bsM" gradientUnits="userSpaceOnUse" cx={960} cy={CY} r={RS}><stop offset="0.54" stopColor="#FF8A3C" /><stop offset="0.62" stopColor="#C4452C" /><stop offset="0.8" stopColor="#8F2B2C" /><stop offset="0.97" stopColor="#6B2A2A" /></radialGradient>
          <radialGradient id="bsC" gradientUnits="userSpaceOnUse" cx={960} cy={CY} r={RC}><stop offset="0.7" stopColor="#FFF1B8" /><stop offset="0.93" stopColor="#FFC23F" /><stop offset="1" stopColor="#FF9A2B" /></radialGradient>
          <linearGradient id="bsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF5C93" /><stop offset="0.5" stopColor="#C31452" /><stop offset="1" stopColor="#7A0A38" /></linearGradient>
        </defs>
        <Stars n={40} seed="sc" />
        <Cam cx={mix(960, 930, k)} cy={mix(540, 720, k)} z={mix(1, 3, k)}>
          <circle cx={960} cy={CY} r={RS + 22} fill="#7FC4FF" opacity={0.25} />
          <circle cx={960} cy={CY} r={RS} fill="url(#bsM)" />
          {flakes.map((q, i) => <path key={i} d={q.d} fill="none" stroke={q.c} strokeWidth={q.s} strokeLinecap="round" opacity={q.o} />)}
          <circle cx={960} cy={CY} r={RS - 5} fill="none" stroke="#3E7C54" strokeWidth={12} />
          <circle cx={960} cy={CY} r={RC + 8} fill="none" stroke="#FFD27A" strokeWidth={14} opacity={0.35 + 0.1 * Math.sin(f / 5)} />
          <circle cx={960} cy={CY} r={RC} fill="url(#bsC)" />
          <g transform={`translate(960 830) scale(${pulse}) translate(-960 -830)`}>
            <path d={blob} fill="url(#bsB)" stroke="#FF9DBD" strokeWidth={4} />
            {Array.from({ length: 16 }, (_, i) => { const a = mix(-24, 24, random(`ba${i}`)), h = BH * (0.12 + 0.6 * random(`bh${i}`)) * Math.cos((a / 30) * 1.3), [x, y] = onEarth(a, RC + h); return <ellipse key={i} cx={x} cy={y} rx={24 + 40 * random(`bx${i}`)} ry={8 + 10 * random(`by${i}`)} fill={i % 2 ? "#FF86AC" : "#6A0730"} opacity={0.28} transform={`rotate(${a} ${x} ${y})`} />; })}
          </g>
          {wt > 0 && dim > 0 ? <g opacity={dim}><path d={arc} fill="none" stroke="#5A1500" strokeWidth={9} />{[-29, -29 + 58 * wt].map((a, i) => <path key={i} d={pathOf([onEarth(a, RC - 46), onEarth(a, RC + 10)])} stroke="#5A1500" strokeWidth={9} strokeLinecap="round" />)}</g> : null}
          {ht > 0 && dim > 0 ? <g opacity={dim} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round"><path d={`M960 826V${826 - BH * 0.93 * ht}`} /><path d="M934 826H986" /><path d={`M934 ${826 - BH * 0.93 * ht}H986`} /></g> : null}
          {k > 0.05 ? Array.from({ length: Math.floor(cnt) }, (_, i) => { const y = CY - RC - i * ev; return <g key={i} transform={`translate(${ex} ${n1(y * 10) / 10})`}><path d={`M-12 0L-4 ${-ev * 0.62}L0 ${-ev * 1.2}L4.5 ${-ev * 0.55}L12 0Z`} fill={i % 10 === 9 ? "#FFE08A" : "#33507A"} /><path d={`M-4.5 ${-ev * 0.6}L0 ${-ev * 1.2}L5 ${-ev * 0.5}L1 ${-ev * 0.62}Z`} fill="#FFFFFF" /></g>; }) : null}
        </Cam>
        {k > 0.2 ? <g opacity={ramp(f, T.ever + 4, T.ever + 12) * (1 - ramp(f, T.quake - 6, T.quake))}>
          <path d="M1138 806L1300 690M1138 784L1330 330" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
          <clipPath id="evL"><circle cx={1500} cy={520} r={262} /></clipPath>
          <circle cx={1500} cy={520} r={274} fill="#FFFFFF" />
          <g clipPath="url(#evL)"><rect x={1230} y={250} width={540} height={540} fill="#8FC7F2" />
            {[0, 1, 2].map((i) => { const y = 800 - i * 185 - 6 * Math.sin(f / 9); return <g key={i} transform={`translate(1500 ${y})`}><path d="M-290 0L-170 -80L-110 -70L-28 -205L20 -190L96 -92L150 -110L290 0Z" fill={i % 2 ? "#3C5C8A" : "#2C4670"} /><path d="M-110 -70L-28 -205L20 -190L96 -92L48 -112L18 -84L-20 -128L-54 -80Z" fill="#FFFFFF" /><path d="M-28 -205L20 -190L96 -92L150 -110L290 0H60Z" fill="#0F2348" opacity={0.3} /></g>; })}
          </g>
        </g> : null}
        {waves ? <g>
          <path d={`M${q0}Q${cR} ${sR}`} fill="none" stroke="#FFE7B0" strokeWidth={4} strokeDasharray="4 14" opacity={0.6} /><path d={`M${q0}Q${cB} ${sB}`} fill="none" stroke="#FFE7B0" strokeWidth={4} strokeDasharray="4 14" opacity={0.6} />
          {tR > 0 && tR < 1.13 ? <Packet p={q0} q={cR} r={sR} t={tR} color="#FFE36B" /> : null}
          {tB > 0 && tB < 1.13 ? <Packet p={q0} q={cB} r={sB} t={tB} squeeze={inBlob ? 0.62 : 1} color={inBlob ? "#FFFFFF" : "#8DF0FF"} /> : null}
          {[0, 1, 2].map((i) => { const t = ((f - go + 60 + i * 9) % 27) / 27; return <circle key={i} cx={q0[0]} cy={q0[1]} r={20 + 70 * t} fill="none" stroke="#FFE36B" strokeWidth={6} opacity={1 - t} />; })}
          <path d={pathOf(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, r = i % 2 ? 20 : 44; return [q0[0] + Math.cos(a) * r, q0[1] + Math.sin(a) * r] as V2; }), true)} fill="#FF4A2E" stroke="#FFF2C0" strokeWidth={5} />
          {[[sR, arr, "#FFE36B"], [sB, late, "#8DF0FF"]].map(([s, a, col], i) => { const [x, y] = s as V2, h = hit(f, a as number, 9); return <g key={i} transform={`translate(${x + 5 * Math.sin(f * 2) * h} ${y}) rotate(${i ? 30 : 22})`}><path d="M-34 0L0 -62L34 0Z" fill={f >= (a as number) ? (col as string) : "#C9D3E8"} stroke="#101A38" strokeWidth={6} strokeLinejoin="round" /><circle cy={-28} r={8} fill="#101A38" /></g>; })}
        </g> : null}
      </Full>
      <Chip x={125} y={640} align="left" at={wA} out={T.ever - 6} size={50} bg="#4A1204" color="#FFE7B8">THOUSANDS OF KM WIDE</Chip>
      <Chip x={1010} y={520} align="left" at={hA} out={T.ever - 6} size={92} bg="#FFFFFF" color="#8C1040">{`~${comma(Math.round((1000 * ht) / 10) * 10)} km`}</Chip>
      <Chip x={140} y={300} align="left" at={T.ever + 6} out={T.quake} size={150} bg="#FFFFFF" color="#8C1040">{cnt >= 99.5 ? "100+" : `${Math.floor(cnt)}`}</Chip>
      <Chip x={140} y={470} align="left" at={T.ever + 10} out={T.quake} size={56} bg="#2C4670">EVERESTS</Chip>
      {waves ? <div style={{ position: "absolute", left: 610, top: 110, width: 690, height: 270, borderRadius: 26, background: "#FFF6E6", boxShadow: "0 18px 50px rgba(0,0,0,0.45)", opacity: ramp(f, T.quake, T.quake + 6), transform: `scale(${mix(0.85, 1, springAt(f, T.quake, 16, 160))})` }}>
        <svg width={690} height={270} style={{ position: "absolute" }}><g transform="translate(-610 -190)" fill="none" strokeWidth={6} strokeLinejoin="round"><path d="M640 325H1275" stroke="#E2D2B4" strokeWidth={3} /><path d={trace(arr, 260)} stroke="#B07A00" /><path d={trace(late, 392)} stroke="#0B7A96" />
          {f > arr ? <path d={`M${tx(arr)} 215V435`} stroke="#B07A00" strokeWidth={4} strokeDasharray="8 8" /> : null}
          {f > late ? <path d={`M${tx(arr) + 6} 340H${tx(late)}`} stroke={CRIM} strokeWidth={8} /> : null}</g></svg>
        <div style={{ position: "absolute", left: 28, top: 46, fontFamily: sans, fontWeight: 600, fontSize: 40, color: "#7A5400" }}>ROCK</div>
        <div style={{ position: "absolute", left: 28, top: 178, fontFamily: sans, fontWeight: 600, fontSize: 40, color: "#A00F42" }}>BLOB</div>
      </div> : null}
      <Chip x={1400} y={520} at={late} size={84} bg={CRIM} rot={-5} border="#FFFFFF">LATE</Chip>
    </AbsoluteFill>
  );
};

const Door: React.FC<{ x: number; n: string; open: number; lit: number; inside: React.ReactNode; ink?: number }> = ({ x, n, open, lit, inside, ink = 1 }) => {
  const a = open * 1.32, w = 400, h = 640;
  return (
    <g transform={`translate(${x - w / 2} 190)`}>
      <ellipse cx={w / 2} cy={h + 20} rx={330} ry={46} fill="#1C0410" opacity={0.6} />
      <rect x={-34} y={-34} width={w + 68} height={h + 40} rx={26} fill="#2B0A1C" /><rect x={-34} y={-34} width={w + 68} height={h + 40} rx={26} fill="none" stroke={hexMix("#8A3A56", "#FFC48A", lit)} strokeWidth={9} />
      <svg x={0} y={0} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{inside}</svg>
      <g transform={`matrix(${Math.cos(a)} ${-0.2 * Math.sin(a)} 0 1 0 0)`}>
        <rect width={w} height={h} fill={hexMix("#8C2145", "#4A0D28", open)} /><rect x={8} y={8} width={w - 16} height={h - 16} fill="none" stroke="#FF9FBB" strokeOpacity={0.35} strokeWidth={5} />
        <rect x={42} y={46} width={w - 84} height={300} rx={14} fill="#6E1535" stroke="#3B081D" strokeWidth={8} /><rect x={42} y={390} width={w - 84} height={200} rx={14} fill="#6E1535" stroke="#3B081D" strokeWidth={8} />
        <text x={w / 2} y={292} textAnchor="middle" fontFamily={serif} fontSize={280} fill="#FFE9D2" opacity={ink}>{n}</text>
        <circle cx={w - 38} cy={368} r={19} fill="#FFC95C" stroke="#5A2A08" strokeWidth={5} />
      </g>
    </g>
  );
};
const Doors: React.FC = () => {
  const f = useCurrentFrame(), back = f >= T.two - 20;
  const o1 = back ? 0.92 : ramp(f, T.one, T.one + 18), o2 = back ? 0.12 * ramp(f, b("another idea") + 8, b("another idea") + 20) + 0.8 * ramp(f, b("much stranger"), T.past + 2) : 0;
  const push = back ? ramp(f, T.past - 10, T.past + 24, Easing.in(Easing.cubic)) : ramp(f, T.one + 6, T.one + 30, Easing.in(Easing.cubic)), tx = back ? 1370 : 550;
  const q = springAt(f, b("what are they"), 11, 140), ink = 1 - ramp(push, 0.02, 0.2); // numbers fade as the camera dives through a door
  return (
    <AbsoluteFill style={{ background: "#4A1026" }}><Full>
      <defs><radialGradient id="dwB" cx="0.5" cy="0.42"><stop offset="0" stopColor="#B4385A" /><stop offset="0.6" stopColor="#6A1737" /><stop offset="1" stopColor="#340A20" /></radialGradient><linearGradient id="dwF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A2A4A" /><stop offset="1" stopColor="#2C0818" /></linearGradient>
        <radialGradient id="dwP" cx="0.35" cy="0.35"><stop offset="0" stopColor="#FFC08A" /><stop offset="0.5" stopColor="#D8432A" /><stop offset="1" stopColor="#5C0F16" /></radialGradient></defs>
      <Cam cx={mix(960, tx, push)} cy={mix(540, 510, push)} z={mix(1, 3.2, push)}>
        <rect width={1920} height={1080} fill="url(#dwB)" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={pathOf(Array.from({ length: 33 }, (_, k) => [k * 60, 60 + i * 95 + 26 * wob(k * 0.5, i)] as V2))} fill="none" stroke={i % 2 ? "#E0607F" : "#2E0818"} strokeWidth={5 + (i % 3) * 7} opacity={0.17} />)}
        <path d="M0 850Q960 800 1920 850V1080H0Z" fill="url(#dwF)" />
        {o1 > 0.05 ? <path d="M360 850L750 850L980 1080H80Z" fill="#7FE3E0" opacity={0.28 * o1} /> : null}
        {o2 > 0.03 ? <path d="M1170 850L1570 850L1880 1080H900Z" fill="#FF5A3A" opacity={0.55 * o2 + 0.05 * Math.sin(f / 2)} /> : null}
        <Door x={550} n="1" ink={ink} open={o1} lit={Math.max(o1, 0.4)} inside={<><rect width={400} height={640} fill="#C24A2A" />{[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 34} y={600 - i * 74} width={260} height={56} rx={12} fill={i % 2 ? "#2F8F98" : "#53B7B6"} transform={`rotate(${i % 2 ? 12 : -9} 200 ${600 - i * 74})`} />)}</>} />
        <Door x={1370} n="2" ink={ink} open={o2} lit={Math.max(o2, 0.4)} inside={<><rect width={400} height={640} fill="#1C0B2E" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={random(`dx${i}`) * 400} cy={random(`dy${i}`) * 640} r={3} fill="#FFE9D2" />)}<circle cx={200} cy={320} r={205} fill="#FF4A2A" opacity={0.25} /><circle cx={200} cy={320} r={160} fill="url(#dwP)" /><path d="M70 290q80 -40 150 0t120 -10M90 380q60 30 130 0t110 10" stroke="#7A1A14" strokeWidth={12} fill="none" opacity={0.6} /></>} />
        {!back ? <text x={960} y={640} textAnchor="middle" fontFamily={serif} fontSize={420} fill="#FFE08A" transform={`translate(960 540) scale(${q}) rotate(${6 * Math.sin(f / 6)}) translate(-960 -540)`}>?</text>
          : <g transform={`translate(960 860) scale(1 1)`}><Person x={0} y={40} h={330} pose="point" t={f} /></g>}
      </Cam>
    </Full></AbsoluteFill>
  );
};

const SLABS = Array.from({ length: 13 }, (_, i) => { const row = i < 6 ? 0 : i < 10 ? 1 : 2, n = [6, 4, 3][row], k = i - [0, 6, 10][row]; const x = 960 + (k - (n - 1) / 2) * [235, 250, 235][row] + 26 * (random(`slx${i}`) - 0.5); return { x, y: 850 + ((x - 960) / 1000) ** 2 * 330 - row * 92 - 26, rot: 26 * (random(`slr${i}`) - 0.5) + (x - 960) / 40, w: 330 + 90 * random(`slw${i}`), t: -60 + i * 11 }; });
const Graveyard: React.FC = () => {
  const f = useCurrentFrame(), g = f - T.one;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#7C2320,#D2572B 60%,#FF9A3C)" }}><Full>
      <defs><linearGradient id="gyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7FE0D8" /><stop offset="0.35" stopColor="#2F98A0" /><stop offset="1" stopColor="#15505F" /></linearGradient><radialGradient id="gyC"><stop offset="0.8" stopColor="#FFF3C0" /><stop offset="1" stopColor="#FFB02E" /></radialGradient><radialGradient id="gyH"><stop offset="0" stopColor="#FF3D78" stopOpacity="0.55" /><stop offset="1" stopColor="#FF3D78" stopOpacity="0" /></radialGradient></defs>
      <Cam cx={960} cy={mix(500, 540, ramp(g, 0, 90))} z={mix(1.12, 1, ramp(g, 10, 95))}>
        {Array.from({ length: 60 }, (_, i) => { const x = random(`gx${i}`) * 2100 - 90, y = ((random(`gy${i}`) * 1000 - g * (0.4 + 0.5 * random(`gz${i}`))) % 1000 + 1000) % 1000; return <path key={i} d={`M${n1(x)} ${n1(y)}q30 -14 ${n1(60 + 80 * random(`gw${i}`))} 0`} fill="none" stroke={i % 2 ? "#FFC083" : "#551018"} strokeWidth={n1(3 + 6 * random(`gs${i}`))} strokeLinecap="round" opacity={0.3} />; })}
        <circle cx={960} cy={2380} r={1530} fill="url(#gyC)" /><circle cx={960} cy={2380} r={1530} fill="none" stroke="#FFF6D0" strokeWidth={8} opacity={0.7} />
        <ellipse cx={960} cy={780} rx={940} ry={330} fill="url(#gyH)" />
        {SLABS.map((s, i) => { const t = ramp(g, s.t, s.t + 52, Easing.in(Easing.quad)), y = mix(-420, s.y, t) + (t >= 1 ? 10 * hit(g, s.t + 52, 4) : 0), r = s.rot + (1 - t) * (i % 2 ? 50 : -46); return (
          <g key={i} transform={`translate(${n1(s.x + (1 - t) * (i % 2 ? 160 : -160))} ${n1(y)}) rotate(${n1(r)})`}>
            <path d={`M${-s.w / 2} -44Q0 -58 ${s.w / 2} -40L${s.w / 2 - 16} 46Q0 36 ${-s.w / 2 + 12} 50Z`} fill="url(#gyS)" stroke="#0E3A46" strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${-s.w / 2 + 2} -36Q0 -50 ${s.w / 2 - 2} -32`} fill="none" stroke="#E9FFF4" strokeWidth={11} opacity={0.8} />
            {[-0.25, 0.05, 0.3].map((q) => <path key={q} d={`M${q * s.w} -20l14 26l-10 22`} fill="none" stroke="#0E3A46" strokeWidth={4} opacity={0.6} />)}
            <path d={`M${-s.w / 2 + 12} 50Q0 36 ${s.w / 2 - 16} 46`} fill="none" stroke="#FF7A4A" strokeWidth={7} opacity={0.8} />
          </g>); })}
      </Cam>
    </Full><Chip x={960} y={140} at={b("old ocean floor")} out={T.two - 2} size={76} bg="#0F4A58" border="#7FE0D8">OLD OCEAN FLOOR</Chip></AbsoluteFill>
  );
};

const HotEarth: React.FC<{ cx: number; cy: number; r: number; p: number; id: string }> = ({ cx, cy, r, p, id }) => {
  const cracks = useMemo(() => Array.from({ length: 22 }, (_, i) => { let a = random(`ca${i}`) * TAU, q = Math.sqrt(random(`cq${i}`)) * 0.9, x = Math.cos(a) * q, y = Math.sin(a) * q; const out: V2[] = [[x, y]]; for (let k = 0; k < 6; k++) { a += (random(`cb${i}${k}`) - 0.5) * 1.6; x += Math.cos(a) * 0.1; y += Math.sin(a) * 0.1; if (Math.hypot(x, y) > 0.97) break; out.push([x, y]); } return out; }), []);
  return <g>
    <defs><radialGradient id={`${id}e`} cx="0.36" cy="0.34"><stop offset="0" stopColor="#D8502C" /><stop offset="0.6" stopColor="#7E1E1A" /><stop offset="1" stopColor="#2E0A12" /></radialGradient><radialGradient id={`${id}g`}><stop offset="0.68" stopColor="#FF7A2E" stopOpacity="0.7" /><stop offset="1" stopColor="#FF7A2E" stopOpacity="0" /></radialGradient></defs>
    <circle cx={cx} cy={cy} r={r * 1.35} fill={`url(#${id}g)`} /><circle cx={cx} cy={cy} r={r} fill={`url(#${id}e)`} />
    {cracks.map((c, i) => <path key={i} d={pathOf(c.map(([x, y]) => [cx + x * r, cy + y * r]))} fill="none" stroke={i % 3 ? "#FFA63C" : "#FFE28A"} strokeWidth={n1(3 + 5 * random(`cw${i}`))} strokeLinecap="round" strokeLinejoin="round" opacity={n1(0.75 + 0.25 * Math.sin(p / 6 + i))} />)}
  </g>;
};
const Space: React.FC = () => <><AbsoluteFill style={{ background: "radial-gradient(circle at 56% 46%, #5A1F3E 0%, #2A1240 45%, #120A2A 100%)" }} /></>;
const ImpactAlt: React.FC<{ p: number }> = ({ p }) => {
  const t = Math.min(1, p / 78), x = mix(120, 880, t), y = mix(40, 330, t), a = p - 78;
  return <><Space /><Full><Stars seed="im" />
    <defs><radialGradient id="ihT" cx="0.6" cy="0.65"><stop offset="0" stopColor="#D79A86" /><stop offset="0.6" stopColor="#8A4844" /><stop offset="1" stopColor="#3A1A26" /></radialGradient><radialGradient id="ihF"><stop offset="0" stopColor="#FFF9E0" /><stop offset="0.4" stopColor="#FFC25A" stopOpacity="0.85" /><stop offset="1" stopColor="#FF6A2A" stopOpacity="0" /></radialGradient></defs>
    <HotEarth cx={1080 + 14 * hit(p, 78, 12) * Math.sin(p * 1.4)} cy={500} r={260} p={p} id="ihE" />
    {a < 14 ? <circle cx={x + Math.max(0, a) * 7} cy={y + Math.max(0, a) * 5} r={138 * (1 - 0.5 * clamp01(a / 14))} fill="url(#ihT)" opacity={1 - clamp01((a - 4) / 10)} /> : null}
    {a >= 0 ? <><circle cx={910} cy={360} r={140 + 420 * (1 - Math.exp(-a / 9))} fill="url(#ihF)" opacity={0.25 + 0.75 * Math.exp(-a / 16)} />
      {Array.from({ length: 170 }, (_, i) => { const an = -2.6 + (random(`da${i}`) - 0.5) * 3.4, v = 90 + 760 * random(`dv${i}`), k = 1 - Math.exp(-a / 42); return <circle key={i} cx={n1(910 + Math.cos(an) * v * k)} cy={n1(360 + Math.sin(an) * v * k + 130 * k * k)} r={n1((3 + 13 * random(`dr${i}`) ** 3) * (1 - 0.4 * k))} fill={hexMix(["#FFE9A0", "#FFA13C", "#FF6A3A"][i % 3], "#8A2A26", k * 0.6)} />; })}</> : null}
  </Full></>;
};
const Impact: React.FC = () => <AbsoluteFill><Clip name="impact" frames={170} start={T.crash - 78} alt={(p) => <ImpactAlt p={p} />} />
  <Chip x={150} y={820} align="left" at={T.past + 22} out={b("a world about") + 10} size={58} bg="#3A1230" border="#FFB48A">BILLIONS OF YEARS AGO</Chip>
  <Chip x={150} y={820} align="left" at={b("size of mars")} out={T.moon - 8} size={64} bg="#FFD9C2" color="#5C1A1A">MARS-SIZED</Chip>
</AbsoluteFill>;

const MoonMaking: React.FC = () => {
  const f = useCurrentFrame(), g = f - T.moon, land = b("the moon") + 1, form = ramp(f, T.moon + 16, land + 4), MA = 2.45 + g * 0.0035;
  const at = (a: number, k: number): [number, number, number] => { const x = Math.cos(a) * 690 * k, y = Math.sin(a) * 215 * k, r = -0.16; return [1080 + x * Math.cos(r) - y * Math.sin(r), 500 + x * Math.sin(r) + y * Math.cos(r), Math.sin(a)]; };
  const bits = Array.from({ length: 330 }, (_, i) => { const a0 = random(`ra${i}`) * TAU, k0 = 0.62 + 0.5 * random(`rk${i}`), spin = a0 + g * 0.03, d = ((MA - spin) % TAU + TAU * 1.5) % TAU - Math.PI, own = clamp01(form * 1.7 - random(`ro${i}`) * 0.7), [x, y, z] = at(spin + d * own, mix(k0, 1, own)); return { x, y, z, r: (2.5 + 9 * random(`rr${i}`) ** 3) * (own > 0.97 ? 0 : 1), c: ["#FFD08A", "#FF8A4A", "#C9B2A8"][i % 3] }; });
  const [mx, my] = at(MA, 1), mr = 105 * form ** 0.7;
  const dot = (q: (typeof bits)[0], i: number) => (q.r ? <circle key={i} cx={n1(q.x)} cy={n1(q.y)} r={n1(q.r)} fill={q.c} /> : null);
  return <AbsoluteFill><Space /><Full><Stars seed="im" />
    <defs><radialGradient id="mmG"><stop offset="0.55" stopColor="#FFB070" stopOpacity="0.7" /><stop offset="1" stopColor="#FFB070" stopOpacity="0" /></radialGradient><radialGradient id="mmM" cx="0.62" cy="0.36"><stop offset="0" stopColor="#FFF6E8" /><stop offset="0.6" stopColor="#CFC6C4" /><stop offset="1" stopColor="#6E6480" /></radialGradient></defs>
    {bits.filter((q) => q.z < 0).map(dot)}<HotEarth cx={1080} cy={500} r={260} p={f} id="mmE" />{bits.filter((q) => q.z >= 0).map(dot)}
    <circle cx={mx} cy={my} r={mr * 1.7} fill="url(#mmG)" opacity={ (1 - ramp(f, land, land + 10))} /><circle cx={mx} cy={my} r={mr} fill="url(#mmM)" />
    {[[-0.3, -0.2, 0.22], [0.25, 0.3, 0.17], [-0.1, 0.45, 0.12], [0.35, -0.3, 0.12]].map(([x, y, r], i) => <circle key={i} cx={mx + x * mr} cy={my + y * mr} r={r * mr} fill="#A79DA6" opacity={0.7} />)}
  </Full><Chip x={Math.max(330, mx)} y={my - 190} at={land - 4} out={T.some - 2} size={84} bg="#FFF6E8" color="#3A2A4A">MOON</Chip></AbsoluteFill>;
};

const CHUNKS = Array.from({ length: 34 }, (_, i) => { const a = random(`ka${i}`) * TAU, q = Math.sqrt(random(`kq${i}`)); return { x: 300 + Math.cos(a) * q * 165, y: 330 + Math.sin(a) * q * 165, s: 22 + 34 * random(`ks${i}`), side: i % 2 ? 1 : -1, ang: (random(`kg${i}`) - 0.5) * 62, h: random(`kh${i}`), mid: (random(`km${i}`) - 0.5) * 90 }; });
const Sinking: React.FC = () => {
  const f = useCurrentFrame(), a0 = T.some + 8, a1 = b("other planet", 0) - 6, cx = 1010, cy = 495, R = 425, rc = R * 0.546, spin = (f - T.some) * 0.05;
  const settle = ramp(f, a1 - 20, a1 + 8, Easing.out(Easing.quad));
  const pos = (deg: number, r: number): V2 => [cx + Math.sin((deg * Math.PI) / 180) * r, cy - Math.cos((deg * Math.PI) / 180) * r];
  return <AbsoluteFill><Space /><Full><Stars seed="im" />
    <defs><radialGradient id="skG"><stop offset="0.74" stopColor="#FF7A3C" stopOpacity="0.6" /><stop offset="1" stopColor="#FF7A3C" stopOpacity="0" /></radialGradient><linearGradient id="skB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF6A96" /><stop offset="1" stopColor="#8A0C40" /></linearGradient></defs>
    <circle cx={cx} cy={cy} r={R * 1.3} fill="url(#skG)" />
    <EarthCut cx={cx} cy={cy} r={R} id="skE" glow={0.9} crustPx={12} />
    {Array.from({ length: 70 }, (_, i) => { const d = random(`wa${i}`) * 360 + spin, r = mix(rc + 14, R - 24, random(`wr${i}`)); return <path key={i} d={pathOf([pos(d, r), pos(d + 3, r + 4), pos(d + 6, r)])} fill="none" stroke={i % 2 ? "#FFB079" : "#5A1220"} strokeWidth={5} strokeLinecap="round" opacity={0.35} />; })}
    <circle cx={300} cy={330} r={172} fill="none" stroke="#FFC7B0" strokeWidth={5} strokeDasharray="14 14" opacity={0.85} />
    {settle > 0.02 ? [-1, 1].map((s) => <path key={s} d={mound(cx, cy, rc, s * 88 - 36 + spin, s * 88 + 36 + spin, 92, s + 3, settle)} fill="url(#skB)" stroke="#FFC0D2" strokeWidth={4} />) : null}
    {CHUNKS.map((c, i) => {
      const t0 = a0 + i * 1.1, u = ramp(f, t0, t0 + 30), v = ramp(f, t0 + 26, a1 - 2 + 4 * random(`kz${i}`), Easing.in(Easing.quad));
      const deg = c.side * 88 + c.ang + spin, m = pos(-45 + c.side * 60 + c.mid, R - 60), end = pos(deg, rc + 14 + 46 * c.h * Math.cos((c.ang / 36) * 1.4));
      const x = mix(mix(c.x, m[0], u), end[0], v), y = mix(mix(c.y, m[1], u), end[1], v), sz = c.s * (1 - 0.25 * v);
      return <path key={i} d={pathOf(Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * TAU + i, r = sz * (0.75 + 0.4 * random(`kk${i}${k}`)); return [x + Math.cos(a) * r, y + Math.sin(a) * r] as V2; }), true)} fill={hexMix("#8A5A58", "#D01A54", Math.max(u * 0.6, v))} stroke="#2A0A18" strokeWidth={4} strokeLinejoin="round" opacity={1 - ramp(f, a1 + 2, a1 + 14)} />;
    })}
  </Full></AbsoluteFill>;
};

const Buried: React.FC = () => {
  const f = useCurrentFrame(), g = f - T.still, z = 1 + 0.32 * ramp(g, 0, 108, Easing.inOut(Easing.quad)), go = ramp(f, b("buried inside") - 8, b("ours") + 2), o = ramp(g, 4, 16) * (1 - 0.7 * ramp(f, b("ours") + 4, b("ours") + 24)), rr = mix(172, 120, go);
  return <AbsoluteFill>
    <Clip name="blobs" frames={420} start={T.still} offset={250} style={{ transform: `scale(${z})`, transformOrigin: "960px 480px" }} alt={(p) => <><AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2B2258 0%, #120E33 55%, #090720 100%)" }} /><Full><Stars /><GlassEarth lon={lonAt(p)} p={p} /></Full></>} />
    <Full><g transform={`translate(${mix(385, 970, go)} ${mix(560, 520, go) - 40 * Math.sin(go * Math.PI)})`} opacity={o}><circle r={rr} fill="#FF9DBD" opacity={0.3 - 0.15 * go} /><circle r={rr} fill="none" stroke="#1A0618" strokeOpacity={0.55} strokeWidth={13} /><circle r={rr} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeDasharray="20 16" strokeDashoffset={-g * 0.8} strokeLinecap="round" /></g></Full>
    <Chip x={385} y={310} at={T.still + 12} size={56} bg="#FFFFFF" color="#8C1040">LOST PLANET?</Chip>
  </AbsoluteFill>;
};

export const Blobs: React.FC = () => (
  <AbsoluteFill style={{ background: "#120E33" }}>
    <Shot a={0} b={T.sect + 15}><Globe /></Shot>
    <Shot a={T.sect} b={T.doors + 17} enter="iris" x={960} y={490}><Section /></Shot>
    <Shot a={T.doors + 2} b={T.one + 45} enter="zoom"><Doors /></Shot>
    <Shot a={T.one + 18} b={T.two + 10} enter="iris" x={550} y={510} dur={18}><Graveyard /></Shot>
    <Shot a={T.two - 6} b={T.past + 32} enter="zoom"><Doors /></Shot>
    <Shot a={T.past + 6} b={T.moon + 10} enter="iris" x={1370} y={510} dur={22}><Impact /></Shot>
    <Shot a={T.moon - 4} b={T.some + 14} enter="fade" dur={12}><MoonMaking /></Shot>
    <Shot a={T.some - 2} b={T.still + 14} enter="iris" x={1080} y={500}><Sinking /></Shot>
    <Shot a={T.still - 2} b={T.end} enter="fade"><Buried /></Shot>
    <Chip x={1790} y={110} align="right" at={b("may have crashed")} size={50} bg="#FFE08A" color="#3A1230">HYPOTHESIS</Chip>
  </AbsoluteFill>
);
