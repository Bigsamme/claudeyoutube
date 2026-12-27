import React, { useMemo } from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { EarthCut } from "../../../../templates/remotion/EarthCut";
import { hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Chip, Fill, MantleWall, Motes, Stage, curve, poly, rockPath } from "./B-kit";
import { LANDS, landAt, midAt } from "./B-world";

const c = (p: string, n = 0) => cue("mantle", p, n), e = (p: string, n = 0) => cueEnd("mantle", p, n);
const T = {
  sea: c("sea of lava"), isnt: c("it isn't"), solid: c("it's solid"), rock: c("rock but"), but: c("but it's so"), hot: c("hot"), squeeze: c("squeezed"), hard: e("so hard"), flows: c("flows"),
  just: c("just a few"), cm: c("centimeters"), year: c("a year"), that: c("that's about"), fast: c("fast"), grow: c("grow"), give: c("give it"), hundred: c("a hundred million"), my1: e("hundred million years"), push: c("push whole"), planet: c("planet"),
  and: c("and the mantle"), huge: c("huge"), makes: c("it makes"), eighty: c("more than eighty"), pct: e("eighty percent"), volume: c("volume"),
};
const RED = "#E2342B";

// ---- lava sea that freezes
const wave = (y: number, a: number, k: number, f: number) => { let d = `M-20 1100V${y}`; for (let x = -20; x <= 1950; x += 30) d += `L${x} ${(y + a * Math.sin(x / 130 + k + f / 14) + a * 0.45 * Math.sin(x / 57 - f / 10 + k)).toFixed(1)}`; return d + "V1100Z"; };
const CRACKS = Array.from({ length: 13 }, (_, i) => { let x = 60 + i * 150, y = 470 + 120 * random(`ck${i}`); const p = [[x, y]]; for (let k = 0; k < 7; k++) { x += (random(`cx${i}${k}`) - 0.5) * 170; y += 40 + 60 * random(`cy${i}${k}`); p.push([x, y]); } return poly(p, false); });
const Lava: React.FC<{ f: number }> = ({ f }) => {
  const ice = ramp(f, T.isnt + 4, T.solid - 4), ff = Math.min(f, T.isnt + 4 + 6 * ice);
  const rows: [number, number, string, string][] = [[430, 16, "#C8321A", "#555A33"], [510, 20, "#E2501C", "#666B38"], [610, 24, "#F27A1E", "#59602B"], [730, 28, "#FBA228", "#737A3C"], [870, 30, "#FFC53A", "#4F5730"]];
  return (
    <Stage>
      <defs><linearGradient id="mnS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A0E1E" /><stop offset="0.45" stopColor="#D8481E" /></linearGradient><linearGradient id="mnS2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E3320" /><stop offset="0.45" stopColor="#8C8A50" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#mnS)" /><rect width={1920} height={1080} fill="url(#mnS2)" opacity={ice} />
      <path d={"M0 460V260L160 180L300 270L420 220L560 360L700 460ZM1240 460L1400 330L1520 380L1680 210L1800 280L1920 200V460Z"} fill={ice > 0.5 ? "#3A3F26" : "#6E1A1A"} />
      {rows.map(([y, a, col, cold], i) => <g key={i}>
        <path d={wave(y, a, i * 2.1, ff * (1 + i * 0.12))} fill={col} /><path d={wave(y, a, i * 2.1, ff * (1 + i * 0.12))} fill={cold} opacity={ice} stroke="#FFF0B8" strokeOpacity={0.6 * (1 - ice)} strokeWidth={6} />
        {Array.from({ length: 6 }, (_, k) => {
          const per = 46 + 20 * random(`bp${i}${k}`), t = (ff + per * random(`bo${i}${k}`)) / per, u = t % 1, x = 100 + 1720 * random(`bx${i}${k}${Math.floor(t)}`), r = (16 + 22 * random(`br${i}${k}`)) * (0.6 + i * 0.2);
          const by = y + 14 + a;
          return ice > 0.2 ? null : u < 0.75 ? <g key={k}><path d={`M${x - r * u * 1.4} ${by}A${r * u * 1.4} ${r * u * 1.4} 0 0 1 ${x + r * u * 1.4} ${by}Z`} fill="#FFE07A" stroke="#C8321A" strokeWidth={4} /><path d={`M${x - r * u * 0.8} ${by - r * u * 0.6}q${r * u * 0.3} ${-r * u * 0.45} ${r * u * 0.7} ${-r * u * 0.5}`} stroke="#FFF" strokeWidth={5} fill="none" strokeLinecap="round" /></g>
            : <g key={k}>{[-1, -0.4, 0.4, 1].map((q) => <circle key={q} cx={x + q * r * 5 * (u - 0.55)} cy={by - r * 1.6 - 60 * Math.sin((u - 0.75) * 9) + 8} r={7 * (1.3 - u)} fill="#FFE07A" />)}</g>;
        })}
      </g>)}
      {ice > 0.25 ? <g opacity={ramp(ice, 0.25, 0.6)}>{CRACKS.map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(ice, 0.25 + i * 0.02, 0.95)} fill="none" stroke="#1E2012" strokeWidth={9} strokeLinejoin="round" />)}{CRACKS.map((d, i) => <path key={i} d={d} transform="translate(5 4)" fill="none" stroke="#C8CC8A" strokeWidth={3} opacity={0.4} />)}</g> : null}
      <Motes seed="lv" f={ff} n={40} dy={-2.6} color="#FFD27A" size={6} opacity={0.8 * (1 - ice)} bottom={700} />
      {f >= T.isnt - 1 ? [[[500, 170], [1160, 850], T.isnt], [[1160, 170], [500, 850], T.isnt + 7]].map(([a, b, t], i) => { const [p, q, at] = [a as number[], b as number[], t as number], k = ramp(f, at, at + 6, Easing.out(Easing.quad)); return k > 0 ? <g key={i} strokeLinecap="round"><line x1={p[0]} y1={p[1]} x2={mix(p[0], q[0], k)} y2={mix(p[1], q[1], k)} stroke="#FFF6E4" strokeWidth={74} /><line x1={p[0]} y1={p[1]} x2={mix(p[0], q[0], k)} y2={mix(p[1], q[1], k)} stroke={RED} strokeWidth={50} /></g> : null; }) : null}
    </Stage>
  );
};

// ---- press and toffee rock
const Press: React.FC<{ f: number }> = ({ f }) => {
  const sq = ramp(f, T.squeeze, T.hard, Easing.inOut(Easing.quad)), flow = ramp(f, T.flows - 6, T.just + 6, Easing.inOut(Easing.sin)), hot = ramp(f, T.hot - 8, T.hot + 14);
  const h = mix(430, 250, sq) - 40 * flow, base = 800, w = (470 * 430) / mix(430, 300, sq), cx = 760, jig = (1 - sq) * ramp(f, T.squeeze, T.squeeze + 4) * 3 * Math.sin(f * 2.3);
  // rock maps (u, v) to the screen: it bulges when pressed, then its right side pulls out like toffee over the lip of the lower plate
  const pt = (u: number, v: number): number[] => {
    const bulge = 1 + 0.32 * sq * Math.sin(v * Math.PI), x0 = cx + (u - 0.5) * w * bulge + jig, y0 = base - v * h;
    const s = Math.max(0, u - 0.55) / 0.45, pull = flow * s ** 1.6, bend = 26 * flow * Math.sin(u * 5 + v * 2);
    const thin = mix(1, 0.42, pull);
    const x = x0 + 560 * pull, over = Math.max(0, x - 1235), yy = base - (base - y0) * thin + bend * v;
    return [x - over * 0.35, yy + (over * over) / 330];
  };
  const N = 9, line = (v: number) => Array.from({ length: 26 }, (_, i) => pt(i / 25, v + 0.035 * Math.sin(i * 0.9 + v * 20) * (v > 0 && v < 1 ? 1 : 0)));
  const cols = ["#59602B", "#8E8238", "#6E7431", "#A9853A", "#4C5528", "#8A8F44", "#5D672E", "#B8862F", "#667030"], heat = ["#C8401C", "#F08A2A", "#D85A20", "#FFB23C", "#B8341A", "#F29A34", "#CF4C1E", "#FFC04A", "#D8621F"];
  const top = base - h - 6;
  const band = (i: number) => poly([...line(i / N), ...line((i + 1) / N + 0.004).reverse()]);
  const Plate_ = ({ y, up }: { y: number; up?: boolean }) => <g transform={`translate(${cx} ${y}) scale(1 ${up ? -1 : 1})`}><rect x={-470} y={0} width={940} height={74} rx={12} fill="url(#prP)" stroke="#1B2230" strokeWidth={6} /><rect x={-470} y={8} width={940} height={12} fill="#FFF" opacity={0.28} />{[-420, -210, 0, 210, 420].map((x) => <circle key={x} cx={x} cy={48} r={11} fill="#1B2230" />)}</g>;
  return (
    <>
      <Fill bg="radial-gradient(ellipse at 40% 50%, #E9C37A 0%, #C9853F 45%, #7A3B1E 100%)" />
      <Stage>
        <defs><linearGradient id="prP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FA3B8" /><stop offset="1" stopColor="#4A5B70" /></linearGradient><linearGradient id="prC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5E7086" /><stop offset="0.35" stopColor="#DCE6F0" /><stop offset="1" stopColor="#4A5B70" /></linearGradient><radialGradient id="prG"><stop offset="0" stopColor="#FF7A1E" stopOpacity="0.75" /><stop offset="1" stopColor="#FF7A1E" stopOpacity="0" /></radialGradient></defs>
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 230 - 20} y={0} width={110} height={1080} fill="#5A2A14" opacity={0.08} />)}
        <rect x={170} y={0} width={86} height={960} fill="url(#prC)" stroke="#1B2230" strokeWidth={6} /><rect x={1264} y={0} width={86} height={960} fill="url(#prC)" stroke="#1B2230" strokeWidth={6} opacity={1} />
        <rect y={960} width={1920} height={120} fill="#4A2412" /><rect y={952} width={1920} height={12} fill="#8E4A22" />
        <ellipse cx={cx} cy={base - h / 2} rx={760} ry={420} fill="url(#prG)" opacity={hot * (0.85 + 0.15 * Math.sin(f / 5))} />
        <rect x={cx - 78} y={-20} width={156} height={Math.max(0, top - 60)} fill="url(#prC)" stroke="#1B2230" strokeWidth={6} />
        {/* lower plate stands on a block */}
        <rect x={cx - 300} y={base + 70} width={600} height={90} fill="#33415A" stroke="#1B2230" strokeWidth={6} /><Plate_ y={base} />
        <g strokeLinejoin="round">
          <path d={poly([...line(0), ...line(1).reverse()])} fill="none" stroke="#1E1608" strokeWidth={16} />
          {cols.map((col, i) => <g key={i}><path d={band(i)} fill={col} stroke={col} strokeWidth={2} /><path d={band(i)} fill={heat[i]} opacity={hot * 0.82} /></g>)}
          {[2, 4, 7].map((i) => <path key={i} d={curve(line(i / N))} fill="none" stroke="#FFE7A0" strokeWidth={5} opacity={hot * (0.6 + 0.3 * Math.sin(f / 6 + i))} />)}
          {Array.from({ length: 26 }, (_, i) => { const [x, y] = pt(0.04 + 0.9 * random(`gu${i}`), 0.06 + 0.86 * random(`gv${i}`)); return <ellipse key={i} cx={x} cy={y} rx={7 + 9 * random(`gw${i}`) + 8 * flow} ry={7} fill={i % 2 ? "#8E2C1C" : "#D6DA82"} opacity={0.6} />; })}
        </g>
        <Plate_ y={top} up />
        {sq > 0 ? [-1, 1].map((s) => <path key={s} d={`M${cx + s * 330} ${top - 250 + 14 * Math.sin(f / 4)}v110m-34 -36l34 40l34 -40`} stroke="#FFF6E4" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, T.squeeze, T.squeeze + 5) * (1 - ramp(f, T.flows, T.flows + 8))} />) : null}
        <Motes seed="pr" f={f} n={30} dy={-2.4} color="#FFE0A0" size={6} opacity={hot * 0.8} />
      </Stage>
    </>
  );
};

// ---- ruler: rock plate above, fingernail below, same speed. 100 px per cm from x 560
const PX = 170, R0 = 520;
const Ruler: React.FC<{ f: number }> = ({ f }) => {
  const back = ramp(f, T.that - 2, T.that + 8), hand = springAt(f, T.that + 2, 17, 90);
  const go1 = 3.5 * ramp(f, T.just - 4, T.year + 4, (t) => t), go2 = 3.5 * ramp(f, T.fast - 4, T.grow + 14, (t) => t), cm = f < T.that ? go1 : mix(go1, go2, back);
  const y = mix(560, 470, back), ex = R0 + cm * PX, push = 1 + 0.02 * Math.sin(f / 3) * (cm > 0 && cm < 3.5 ? 1 : 0);
  const edge = (x: number, s: string, y0: number, y1: number) => Array.from({ length: 9 }, (_, i) => [x - 22 * random(`${s}${i}`) * (i % 8 ? 1 : 0), mix(y0, y1, i / 8)]);
  return (
    <>
      <Fill bg="linear-gradient(180deg, #F7D9A0 0%, #EDB56A 55%, #C97A3A 100%)" />
      <Stage>
        <defs>
          <linearGradient id="ruP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E9650" /><stop offset="0.5" stopColor="#6B7236" /><stop offset="1" stopColor="#B4551F" /></linearGradient>
          <linearGradient id="ruF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2BE98" /><stop offset="0.7" stopColor="#D9946C" /><stop offset="1" stopColor="#B06E4C" /></linearGradient>
          <linearGradient id="ruN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4EC" /><stop offset="1" stopColor="#F3C4B2" /></linearGradient>
          <linearGradient id="ruR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFDF4" /><stop offset="1" stopColor="#EADFC2" /></linearGradient>
        </defs>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${120 + i * 130}q480 ${30 * Math.sin(i)} 960 0t960 0`} stroke="#B4652C" strokeWidth={26} opacity={0.08} fill="none" />)}
        {/* the plate */}
        <g>
          <path d={poly([[-50, y - 330], ...edge(ex, "pe", y - 330, y - 14), [-50, y - 14]])} transform="translate(10 14)" fill="#5A2A10" opacity={0.3} />
          <path d={poly([[-50, y - 330], ...edge(ex, "pe", y - 330, y - 14), [-50, y - 14]])} fill="url(#ruP)" stroke="#2E3318" strokeWidth={6} strokeLinejoin="round" />
          <svg x={-50} y={0} width={Math.max(1, ex + 28)} height={1080} overflow="hidden">
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={curve(Array.from({ length: 14 }, (_, k) => [k * 110 - 60 + ((cm * PX) % 220), y - 280 + i * 60 + 10 * Math.sin(k * 1.7 + i * 2)]))} fill="none" stroke={i % 2 ? "#D8B25A" : "#3E4520"} strokeWidth={i % 2 ? 5 : 11} opacity={0.4} />)}
            {Array.from({ length: 34 }, (_, i) => <path key={i} transform={`translate(${random(`pl${i}`) * 1200 - 600 + cm * PX} ${y - 300 + 260 * random(`pm${i}`)})`} d={rockPath(`pr${i}`, 9 + 14 * random(`ps${i}`), 7)} fill={i % 2 ? "#3E4520" : "#C8CC78"} opacity={0.4} />)}
          </svg>
          <path d={curve(Array.from({ length: 20 }, (_, k) => [-50 + (k * (ex + 44)) / 19, y - 330 + 5 * Math.sin(k * 2)]))} stroke="#4E9A46" strokeWidth={22} fill="none" />
          {[0, 1, 2, 3].map((i) => { const x = ex - 130 - i * 150; return <g key={i} transform={`translate(${x} ${y - 338}) scale(${1.5 - i * 0.15})`}><rect x={-4} y={-22} width={8} height={24} fill="#5B3A1E" /><circle cy={-38} r={20} fill={i % 2 ? "#3F8A3E" : "#5BAA4E"} /></g>; })}
          <path d={`M${ex - 250} ${y - 170}h${130 * push}m-34 -34l38 34l-38 34`} stroke="#FFF6E4" strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* ruler */}
        <g transform={`translate(0 ${y})`}><rect x={150} y={8} width={1400} height={118} rx={10} fill="#5A2A10" opacity={0.3} /><rect x={146} y={0} width={1400} height={118} rx={10} fill="url(#ruR)" stroke="#8A6A3A" strokeWidth={5} />
          {Array.from({ length: 77 }, (_, i) => { const x = R0 - 2 * PX + (i * PX) / 10; return x > 160 && x < 1535 ? <line key={i} x1={x} x2={x} y1={0} y2={i % 10 === 0 ? 46 : i % 5 === 0 ? 34 : 20} stroke="#3A2A18" strokeWidth={i % 10 ? 3 : 6} /> : null; })}
          {[0, 1, 2, 3, 4, 5].map((n) => <text key={n} x={R0 + n * PX} y={100} textAnchor="middle" fontSize={46} fontWeight={600} fontFamily="Inter" fill="#3A2A18">{n === 5 ? "5 cm" : n}</text>)}
        </g>
        <line x1={R0} x2={R0} y1={y - 350} y2={mix(y + 118, y + 400, back)} stroke="#7A1610" strokeWidth={5} strokeDasharray="14 10" />
        {cm > 0.05 ? <line x1={ex} x2={ex} y1={y - 330} y2={mix(y + 118, y + 330, back)} stroke={RED} strokeWidth={8} /> : null}
        {/* finger, nail growing along the ruler */}
        <g transform={`translate(${(1 - hand) * -900} ${y + 128})`}>
          <path d="M-80 250C40 262 120 268 200 262C260 330 180 420 60 430L-80 430Z" fill="#C98660" /><path d="M-80 380C60 384 220 330 330 344C420 352 420 432 320 440L-80 470Z" fill="#B87650" />
          <path d={`M-80 40C120 26 300 20 430 34C520 44 566 92 560 140C552 206 470 238 380 240C220 246 60 262 -80 268Z`} fill="url(#ruF)" stroke="#8E5638" strokeWidth={5} />
          <path d="M150 34q-16 40 -2 80M176 32q-14 44 0 88M196 32q-10 40 2 76" stroke="#A8664A" strokeWidth={5} fill="none" opacity={0.6} />
          <path d={`M${R0 - 172} 42C${R0 - 196} 60 ${R0 - 196} 122 ${R0 - 172} 140L${R0 + cm * PX - 26} 132Q${R0 + cm * PX + 4} 88 ${R0 + cm * PX - 26} 44Z`} fill="url(#ruN)" stroke="#B4785E" strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${R0 - 168} 62C${R0 - 146} 72 ${R0 - 146} 110 ${R0 - 168} 122`} fill="#FFF" opacity={0.8} />
          <path d={`M${R0 - 120} 58H${R0 + cm * PX - 40}`} stroke="#FFF" strokeWidth={9} opacity={0.8} strokeLinecap="round" />
        </g>
      </Stage>
    </>
  );
};

// ---- drifting continents, then the flat map rolls into a globe
const GX = 760, GY = 480, GR = 380;
const Drift: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, T.hundred, T.my1 + 14, Easing.inOut(Easing.sin)), roll = ramp(f, T.push + 10, T.push + 32, Easing.inOut(Easing.cubic)), lon0 = mix(20, 90, ramp(f, T.push + 10, T.and + 14, (k) => k));
  const trail = ramp(f, T.my1 + 6, T.push + 2);
  const flat = (x: number, y: number) => [GX + 40 + x * 4.15, 480 - y * 4.7];
  const proj = (x: number, y: number) => {
    const a = flat(x, y); if (roll <= 0) return a;
    const l = ((((x - lon0) % 360) + 540) % 360 - 180) * (Math.PI / 180), p = (y * Math.PI) / 180; let X = Math.cos(p) * Math.sin(l); let Y = Math.sin(p); const Z = Math.cos(p) * Math.cos(l);
    if (Z < 0) { const n = Math.hypot(X, Y) || 1; X /= n; Y /= n; }
    return [mix(a[0], GX + GR * X, roll), mix(a[1], GY - GR * Y, roll)];
  };
  const cols = ["#E0A23C", "#5BAA4E", "#D9683A", "#EAF4F7", "#D9683A", "#8DB548", "#E2B23C", "#E08A3A", "#F2F8FA", "#E0A23C", "#8DB548", "#8DB548", "#5BAA4E", "#5BAA4E", "#5BAA4E", "#8DB548"];
  const seen = (i: number) => { const [x, y] = midAt(i, t), l = ((x - lon0) * Math.PI) / 180, p = (y * Math.PI) / 180; return Math.cos(p) * Math.cos(l) > (i === 5 || i === 2 ? -0.35 : -0.12) || LANDS[i].k === "antarctica" ? 1 : 1 - ramp(roll, 0.3, 0.7); };
  const w = mix(1960, GR, roll), h = mix(1100, GR, roll);
  return (
    <Stage>
      <defs>
        <linearGradient id="drO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FA3CF" /><stop offset="0.5" stopColor="#1F7FB4" /><stop offset="1" stopColor="#2A8CBE" /></linearGradient>
        <radialGradient id="drG" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stopColor="#FFF" stopOpacity="0.28" /><stop offset="0.55" stopColor="#FFF" stopOpacity="0" /><stop offset="1" stopColor="#05122E" stopOpacity="0.65" /></radialGradient>
        <radialGradient id="drB" cx="0.4" cy="0.45" r="0.8"><stop offset="0" stopColor="#D8782E" /><stop offset="0.6" stopColor="#7A3A1C" /><stop offset="1" stopColor="#3A1A10" /></radialGradient>
        <clipPath id="drK"><rect x={GX - w} y={GY - h} width={2 * w} height={2 * h} rx={mix(0, GR, roll)} /></clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#drB)" />
      <Motes seed="dr" f={f} n={30} color="#FFD27A" opacity={roll * 0.7} dy={-1.5} />
      <circle cx={GX} cy={GY} r={GR + 26} fill="#8FD0FF" opacity={0.25 * ramp(roll, 0.8, 1)} />
      <g clipPath="url(#drK)">
        <rect width={1920} height={1080} fill="url(#drO)" />
        {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map((x) => <path key={x} d={poly(Array.from({ length: 13 }, (_, i) => proj(x, -90 + i * 15)), false)} stroke="#BFE8F7" strokeWidth={2} fill="none" opacity={0.25 * (1 - roll)} />)}
        {[-60, -30, 0, 30, 60].map((y) => <path key={y} d={`M0 ${flat(0, y)[1]}H1920`} stroke="#BFE8F7" strokeWidth={2} opacity={0.25 * (1 - roll)} />)}
        {trail > 0 && roll < 0.5 ? LANDS.map((l, i) => (["africa", "samerica", "namerica", "india", "australia"].includes(l.k) ? <path key={l.k} d={poly(landAt(i, 0).map(([x, y]) => flat(x, y)))} fill="#FFF" fillOpacity={0.12} stroke="#FFF" strokeWidth={4} strokeDasharray="12 9" opacity={trail * (1 - roll * 2)} strokeLinejoin="round" /> : null)) : null}
        {LANDS.map((l, i) => { const o = seen(i); if (o <= 0) return null; const d = poly(landAt(i, t).map(([x, y]) => proj(x, y))); return <g key={l.k} opacity={o}><path d={d} transform={`translate(${5 * (1 - roll)} ${8 * (1 - roll)})`} fill="#0A3A5E" opacity={0.4} /><path d={d} fill={cols[i]} stroke="#FFF6E0" strokeWidth={3.5} strokeLinejoin="round" /></g>; })}
        {trail > 0 && roll < 0.5 ? [0, 1, 2, 6, 7].map((i) => { const a = flat(...(midAt(i, 0) as [number, number])), b = flat(...(midAt(i, 1) as [number, number])), k = trail, x = mix(a[0], b[0], k), y = mix(a[1], b[1], k), an = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; return <g key={i} opacity={1 - roll * 2} strokeLinecap="round" fill="none"><path d={`M${a[0]} ${a[1]}L${x} ${y}`} stroke="#7A1610" strokeWidth={24} /><g transform={`translate(${x} ${y}) rotate(${an})`}><path d="M-26 -28L8 0L-26 28" stroke="#7A1610" strokeWidth={24} strokeLinejoin="round" /><path d="M-26 -28L8 0L-26 28" stroke="#FFF" strokeWidth={12} strokeLinejoin="round" /></g><path d={`M${a[0]} ${a[1]}L${x} ${y}`} stroke="#FFF" strokeWidth={12} /></g>; }) : null}
        {roll > 0 ? <circle cx={GX} cy={GY} r={GR + 2} fill="url(#drG)" opacity={ramp(roll, 0.6, 1)} /> : null}
      </g>
    </Stage>
  );
};

// ---- the mantle fills in; 100 blocks
const Volume: React.FC<{ f: number }> = ({ f }) => {
  const open = ramp(f, T.and + 2, T.and + 18), fill = ramp(f, T.huge - 14, T.huge + 8, Easing.out(Easing.cubic)), aside = ramp(f, T.makes - 4, T.makes + 14);
  const cx = mix(GX, 470, aside), r = mix(GR, 330, aside), pulse = hit(f, T.huge + 6, 10);
  const count = Math.round(84 * ramp(f, T.eighty - 4, T.pct - 3, Easing.out(Easing.quad)));
  // 0-83 mantle, 84-98 core, 99 crust, filled from the bottom row up
  const blocks = useMemo(() => Array.from({ length: 100 }, (_, i) => ({ x: 960 + (i % 10) * 57, y: 762 - Math.floor(i / 10) * 57, a: random(`va${i}`) * TAU, q: 0.62 + 0.3 * random(`vq${i}`) })), []);
  const core = (r * 3480) / 6371;
  return (
    <Stage>
      <defs><radialGradient id="voB" cx="0.4" cy="0.45" r="0.8"><stop offset="0" stopColor="#D8782E" /><stop offset="0.6" stopColor="#7A3A1C" /><stop offset="1" stopColor="#3A1A10" /></radialGradient><clipPath id="voK"><circle cx={cx} cy={GY} r={r * open + 1} /></clipPath>
        <radialGradient id="voM" gradientUnits="userSpaceOnUse" cx={cx} cy={GY} r={r}><stop offset="0.5" stopColor="#FFB23C" /><stop offset="0.75" stopColor="#F07A24" /><stop offset="1" stopColor="#A9582A" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#voB)" />
      <Motes seed="vo" f={f} n={36} color="#FFD27A" opacity={0.7} dy={-1.5} />
      <circle cx={cx} cy={GY} r={r + 30 + 40 * pulse} fill="#FFB23C" opacity={0.22 + 0.3 * pulse} />
      <circle cx={cx} cy={GY} r={r} fill="#1F7FB4" />
      <g clipPath="url(#voK)">
        <EarthCut cx={cx} cy={GY} r={r} id="voE" colors={{ crust: "#4A3426", upper: "#6B5648", zone: "#5E4A3E", lower: "#523F36", outer: "#8E7A62", inner: "#C8BBA0" }} glow={0.15} crustPx={9} />
        {fill > 0 ? <circle cx={cx} cy={GY} r={core + ((r - 9 - core) * fill) / 2} fill="none" stroke="url(#voM)" strokeWidth={(r - 9 - core) * fill} /> : null}
        {fill > 0.4 ? [0.62, 0.72, 0.83, 0.93].map((q, i) => <circle key={q} cx={cx} cy={GY} r={r * q} fill="none" stroke={i % 2 ? "#8E9A3C" : "#FFE09A"} strokeWidth={i % 2 ? 11 : 4} strokeDasharray={i % 2 ? "120 60" : "60 34"} strokeDashoffset={f * (i % 2 ? 0.7 : -0.5)} opacity={0.5 * ramp(fill, 0.4, 1)} />) : null}
      </g>
      <circle cx={cx} cy={GY} r={r} fill="none" stroke="#FFE7C0" strokeWidth={5} />
      {aside > 0 ? blocks.map((b, i) => {
        const inn = springAt(f, T.makes + 2 + (i % 10) * 0.6 + Math.floor(i / 10) * 0.6, 16, 150), on = i < count, k = on ? 1 : 0, fr = (i / 84) * (T.pct - T.eighty), fly = i < 84 ? ramp(f, T.eighty - 16 + fr * 0.75, T.eighty - 2 + fr * 0.75) : 0;
        return <g key={i}>
          <rect x={b.x + 25 - 25 * inn} y={b.y + 25 - 25 * inn} width={50 * inn} height={50 * inn} rx={9} fill={k ? (i % 7 === 3 ? "#8E9A3C" : i % 3 ? "#F58A2A" : "#E8701E") : "#5A4236"} stroke={k ? "#FFE09A" : "#8E7464"} strokeWidth={3} />
          {i % 3 === 0 && fly > 0 && fly < 1 ? <rect x={mix(cx + Math.cos(b.a) * r * b.q, b.x, fly)} y={mix(GY + Math.sin(b.a) * r * b.q, b.y, fly) - 90 * Math.sin(fly * Math.PI)} width={44} height={44} rx={9} fill="#FFB23C" stroke="#FFF3CF" strokeWidth={4} /> : null}
        </g>;
      }) : null}
    </Stage>
  );
};

export const Mantle: React.FC = () => {
  const f = useCurrentFrame();
  const grow = ramp(f, 14, 40, Easing.inOut(Easing.cubic)), S1 = T.solid - 4, S2 = T.but - 2, S3 = T.just - 8, S4 = T.give - 6, S5 = T.and;
  const wipe = (at: number, n = 12) => ramp(f, at, at + n, Easing.inOut(Easing.cubic));
  const hAt = c("solid"), swing = f < hAt ? mix(-70, -108, ramp(f, S1, hAt - 6)) + 126 * ramp(f, hAt - 6, hAt, Easing.in(Easing.quad)) : 18 - 40 * springAt(f, hAt + 1, 12, 120), hx = 700, hy = 560;
  const bub = springAt(f, -8, 16, 130), shake = hit(f, hAt, 5);
  const count = Math.round(100 * ramp(f, T.hundred, T.my1 - 2, (t) => t));
  const cmT = f < T.that + 5;
  return (
    <>
      <Fill bg="#59602B" />
      {f < 42 ? <><MantleWall id="mnw" f={f + 282} offset={42} /><Stage><Person x={540 - 400 * grow} y={640 + 200 * grow} h={300} pose="fall" t={f} rot={16} /></Stage></> : null}
      {f < S1 + 12 ? <>
        {f < 42 ? <Stage>{[[590, 330, 20], [660, 300, 32]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r * bub} fill="#FFF6E4" />)}<ellipse cx={1010} cy={400} rx={mix(430, 1500, grow) * bub} ry={mix(300, 1100, grow) * bub} fill="#FFF6E4" /></Stage> : null}
        <div style={{ position: "absolute", inset: 0, clipPath: `ellipse(${mix(410, 1500, grow) * bub}px ${mix(280, 1100, grow) * bub}px at 1010px 400px)` }}><div style={{ position: "absolute", inset: 0, transform: `translate(${50 * (1 - grow)}px, ${-120 * (1 - grow)}px) scale(${mix(0.7, 1, grow)})` }}><Lava f={f} /></div></div>
      </> : null}
      <Chip x={830} y={300} at={T.sea} out={T.isnt - 3} size={260} serif fg="#FFFFFF" bg="#5A0E1E">?</Chip>

      {f >= S1 && f < S2 + 12 ? <div style={{ position: "absolute", inset: 0, clipPath: `circle(${wipe(S1, 9) * 1500}px at 830px 520px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${shake * 14 * Math.sin(f * 3)}px, ${shake * 10 * Math.cos(f * 2.3)}px) scale(1.04)` }}>
          <MantleWall id="mns" f={f} offset={90} />
          <Stage>
            {f >= hAt ? <>
              {[0, 1, 2, 3].map((i) => { const k = (f - hAt - i * 5) / 24; return k > 0 && k < 1 ? <circle key={i} cx={hx} cy={hy} r={60 + 620 * k} fill="none" stroke="#FFF3CF" strokeWidth={18 * (1 - k)} opacity={1 - k} /> : null; })}
              {Array.from({ length: 34 }, (_, i) => { const a = -Math.PI * (0.05 + 0.9 * random(`sk${i}`)), k = f - hAt, v = 14 + 26 * random(`sv${i}`), x = hx + Math.cos(a) * v * k, y = hy + Math.sin(a) * v * k + 0.9 * k * k; return k < 26 ? <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * v * 1.6} y2={y - (Math.sin(a) * v + 1.8 * k) * 1.6} stroke={i % 3 ? "#FFD24A" : "#FFFFFF"} strokeWidth={8} strokeLinecap="round" opacity={1 - k / 26} /> : null; })}
              <path transform={`translate(${hx} ${hy})`} d="M0 0L-60 34L-90 26M0 0L40 58L30 104M0 0L74 12L110 -14M0 0L-26 70" stroke="#1E1608" strokeWidth={9} fill="none" strokeLinecap="round" />
              <circle cx={hx} cy={hy} r={150 * hit(f, hAt, 3)} fill="#FFF6D8" opacity={0.9} />
            </> : null}
            <g transform={`translate(300 860) rotate(${swing - 18}) `}>
              <g transform="rotate(53)"><rect x={-26} y={-470} width={52} height={560} rx={20} fill="#8E5A30" stroke="#3A1E0E" strokeWidth={7} /><rect x={-14} y={-440} width={12} height={500} fill="#D9A268" opacity={0.7} />
                <g transform="translate(0 -480)"><rect x={-118} y={-72} width={240} height={140} rx={16} fill="#6E7F92" stroke="#1B2230" strokeWidth={8} /><rect x={-104} y={-60} width={212} height={26} rx={8} fill="#C9D6E2" /><rect x={100} y={-86} width={40} height={168} rx={10} fill="#8FA3B8" stroke="#1B2230" strokeWidth={8} /></g></g>
            </g>
          </Stage>
        </div>
      </div> : null}
      <Chip x={1110} y={330} at={hAt + 1} out={S2 + 2} size={190} stamp rot={-4} fg="#FFF6D8" bg="#33260F" border="#FFF6D8">SOLID</Chip>

      {f >= S2 && f < S3 + 14 ? <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - wipe(S2)) * 1920}px)` }}><Press f={f} /></div> : null}
      <Chip x={1225} y={320} at={T.flows} out={S3} size={110} fg="#FFF6D8" bg="#6E1E10" align="center">IT FLOWS</Chip>

      {f >= S3 && f < S4 + 14 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - wipe(S3)) * 1080}px)` }}><Ruler f={f} /></div> : null}
      {cmT ? <Chip x={840} y={800} at={T.just + 6} out={T.that - 1} size={104} fg="#FFFFFF" bg="#7A1610">a few cm / year</Chip> : null}
      <Chip x={1330} y={300} at={T.that + 12} out={S4} size={60} fg="#FFFFFF" bg="#4C5528">ROCK</Chip>
      <Chip x={1372} y={690} at={T.that + 18} out={S4} size={50} fg="#FFFFFF" bg="#B4543A">FINGERNAIL</Chip>

      {f >= S4 && f < S5 + 12 ? <div style={{ position: "absolute", inset: 0, clipPath: `circle(${wipe(S4) * 1500}px at 760px 480px)` }}><Drift f={f} /></div> : null}
      <Chip x={790} y={856} at={T.give + 4} out={T.push + 10} size={92} fg="#0D3A66" bg="#FFFFFF">{`${count} million years`}</Chip>
      {f >= S5 ? <div style={{ position: "absolute", inset: 0, opacity: ramp(f, S5, S5 + 8) }}><Volume f={f} /></div> : null}
      <Chip x={1250} y={800} at={T.huge - 2} out={T.makes - 4} size={110} fg="#3A1A10" bg="#FFC04A">MANTLE</Chip>
      <Chip x={1240} y={145} at={T.eighty - 6} size={112} fg="#3A1A10" bg="#FFC04A">{`${count > 0 ? Math.round(84 * ramp(f, T.eighty - 4, T.pct - 3, Easing.out(Easing.quad))) : 0}%`}</Chip>
      <Chip x={1240} y={880} at={T.volume - 6} size={48} fg="#FFF3CF" bg="#4A2410">{"OF EARTH'S VOLUME"}</Chip>
      <Chip x={470} y={880} at={T.makes + 12} size={56} fg="#3A1A10" bg="#FFC04A">MANTLE</Chip>
    </>
  );
};
