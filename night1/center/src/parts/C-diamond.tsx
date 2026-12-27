import React from "react";
import { AbsoluteFill, Easing, Sequence, getStaticFiles, random, useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "../film";
import { Brackets } from "../../../../templates/remotion/Callouts";
import { Plate } from "../../../../templates/remotion/Film";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { Rock } from "../../../../templates/remotion/Strata";
import { Ball, Cam, Chip, EMBER, Facet, flash, Gem, in2, JOIN, line, Motes, out3, Pt, RockRun, S, Shot, Star, turn } from "./C-kit";

const q = (p: string, n = 0) => cue("diamond", p, n), qe = (p: string, n = 0) => cueEnd("diamond", p, n);
const T = {
  km: qe("fifty kilometers"), place: q("place"), dia: q("diamonds"), born: q("born"), carbon: q("carbon"), crushed: q("crushed"), deg0: q("more than a thousand"), deg: qe("thousand degrees"), weight: q("weight"), rock: q("all that rock"),
  so: q("so how"), down: q("from down here"), ring: q("ring"), volc: q("volcanoes"), rare: q("rare"), punch: q("punched"), crust: q("crust"), carried: q("carried"), like: q("like an elevator"), only: q("only goes"), up: qe("goes up"),
  every: q("every natural"), tiny: q("tiny piece"), deep: q("deep earth"), some: q("and some of them"), something: q("something"),
};
/** Plate frame 206 falls on "And some of them", so the grain lights on "something"; one unbroken run from the first diamond shot into the next scene. */
export const PLATE_FROM = T.every - 10, PLATE_OFF = 206 - (T.some - PLATE_FROM);

export const DiamondPlate: React.FC<{ from: number; offset: number; f0?: number }> = ({ from, offset, f0 = 0 }) => {
  const f = useCurrentFrame(), k = f - from + offset;
  if (getStaticFiles().some((x) => x.name === "plates/diamond.mp4")) return <Sequence from={from}><Plate name="diamond" offset={offset + f0} /></Sequence>;
  const s = 1 + 0.9 * ramp(k, 200, 330), spark = Math.max(0, Math.sin(k / 9)) ** 6, lit = ramp(k, 215, 258);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 42%, #F4FCFF 0%, #A9D9F0 34%, #3F7FAE 72%, #1D4A78 100%)" }}>
      <S>
        <g transform={`translate(800 470) scale(${s}) translate(-800 -470)`}>
          <ellipse cx={800} cy={760} rx={230} ry={26} fill="#0E3358" opacity={0.35} />
          <Gem x={800} y={470} h={262} a={k / 46} tilt={0.24} />
          <circle cx={800} cy={470} r={34} fill="#0E3FC0" opacity={lit * 0.3} /><Facet x={800} y={470} r={19 * lit} n={7} wob={0.25} pal={["#0A2A8C", "#1450D0", "#3F8CF5", "#A9DBFF"]} t={k} />
          <Star x={690} y={330} r={90 * spark} /><Star x={905} y={560} r={60 * Math.max(0, Math.sin(k / 7 + 2)) ** 6} />
        </g>
        <Motes f={k} c="#FFFFFF" />
      </S>
    </AbsoluteFill>
  );
};

// 1. falling past hot rock to the 150 km line, crystals light up like stars
const BORN = Array.from({ length: 22 }, (_, i) => ({ x: 90 + ((i * 397) % 1480) + 30 * random(`bx${i}`), y: 90 + ((i * 211) % 560), h: 22 + 34 * random(`bh${i}`), r: random(`br${i}`) }));
const Born: React.FC = () => {
  const f = useCurrentFrame();
  const y = -1750 * (1 - ramp(f, -30, T.km, Easing.out(Easing.quad))) + 14 * Math.sin(f / 30), L = 330 - y, fall = 1 - ramp(f, 10, T.km);
  return (
    <>
      <RockRun y={4000 + y} palette={EMBER} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 65%, rgba(255,120,40,0.28), rgba(40,8,4,0.55) 75%)" }} />
      <S>
        <defs><linearGradient id="cd1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8FD8FF" stopOpacity={0.4} /><stop offset="1" stopColor="#8FD8FF" stopOpacity={0} /></linearGradient><radialGradient id="cd1g"><stop offset="0" stopColor="#CFF2FF" stopOpacity={0.85} /><stop offset="1" stopColor="#6CC4FF" stopOpacity={0} /></radialGradient></defs>
        {Array.from({ length: 26 }, (_, i) => <rect key={i} x={random(`sx${i}`) * 1900} y={((random(`sy${i}`) * 1500 - f * 62) % 1500 + 1500) % 1500 - 200} width={3} height={260} fill="#FFC79A" opacity={0.35 * fall} />)}
        <rect x={0} y={L} width={1920} height={420} fill="url(#cd1)" />
        <rect x={0} y={L - 4} width={1920} height={8} fill="#DDF5FF" /><rect x={0} y={L - 14} width={1920} height={28} fill="#8FD8FF" opacity={0.3} />
        {BORN.map((b, i) => {
          const at = i < 4 ? T.place + i * 5 : T.dia - 4 + (i - 4) * 1.9, k = springAt(f, at, 13, 160), y0 = L + b.y + 40;
          return <g key={i}><circle cx={b.x} cy={y0} r={b.h * 3.6} fill="url(#cd1g)" opacity={k * (0.6 + 0.25 * Math.sin(f / 7 + i))} /><Gem x={b.x} y={y0} h={b.h * (1 + 0.25 * k)} a={b.r * 6 + f / 60} rot={b.r * 60 - 30} lit={0.15 + 0.85 * k} /><Star x={b.x - b.h * 0.4} y={y0 - b.h * 0.5} r={b.h * 1.8 * hit(f, at, 9) + 16 * k * Math.max(0, Math.sin(f / 8 + i * 2)) ** 4} /></g>;
        })}
        <g><circle cx={800} cy={L + 330} r={330} fill="url(#cd1g)" opacity={springAt(f, T.dia, 13, 160)} /><Gem x={800} y={L + 330} h={104 + 20 * springAt(f, T.dia, 10, 160)} a={f / 40} lit={0.15 + 0.85 * springAt(f, T.dia, 13, 160)} /><Star x={760} y={L + 270} r={190 * hit(f, T.dia, 9)} /></g>
        <Person x={330} y={L + 60 - 40 * fall} h={310} pose={fall > 0.4 ? "fall" : "float"} t={f} rot={10 * Math.sin(f / 24) - 14 * fall} />
        <Motes f={f} c="#FFC48A" up={1 + 10 * fall} />
      </S>
    </>
  );
};

// 2. carbon atoms, pressed and heated until they lock into a diamond lattice
const LAT = (() => {
  const o: number[][] = [], fcc = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) for (const b of fcc) for (const s of [0, 0.25]) {
    const p = [i + b[0] + s - 0.125, j + b[1] + s - 0.125, k + b[2] + s - 0.125];
    if (Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]) <= 2.2) o.push(p);
  }
  return o;
})();
const BONDS: [number, number][] = LAT.flatMap((p, i) => LAT.flatMap((r, j) => (j > i && Math.abs(Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]) - 0.433) < 0.02 ? [[i, j] as [number, number]] : [])));
const jaw = (side: "l" | "r" | "t") => Array.from({ length: 15 }, (_, i) => { const u = i / 14, r = 46 * random(`jaw${side}${i}`); return side === "t" ? `${u * 1920}px ${1080 - r}px` : side === "l" ? `${1920 - r}px ${u * 1080}px` : `${r}px ${u * 1080}px`; }).join(",");
const JAW = { l: `polygon(0px 0px,${jaw("l")},0px 1080px)`, r: `polygon(1920px 0px,${jaw("r")},1920px 1080px)`, t: `polygon(0px 0px,1920px 0px,${jaw("t").split(",").reverse().join(",")})` };
const Lattice: React.FC = () => {
  const f = useCurrentFrame();
  const sq = 0.5 * springAt(f, T.crushed, 18, 90) + 0.35 * ramp(f, T.deg0, T.deg) + 0.15 * springAt(f, T.weight, 14, 140), heat = ramp(f, T.crushed, T.deg), lock = ramp(f, T.rock - 6, T.rock + 14), a = f / 70;
  const w = [mix(560, 320, sq), mix(400, 270, sq)];
  const P = LAT.map((p, i) => {
    const t = springAt(f, T.rock - 8 + 12 * random(`lk${i}`), 15, 150), g = turn(p.map((v) => v * 126), a, 0.24), an = random(`la${i}`) * TAU, rr = Math.sqrt(random(`lr${i}`)), j = (1 + 5 * heat) * (1 - t);
    return [mix(Math.cos(an + f / 160) * rr * w[0] + j * Math.sin(f * 1.3 + i * 3), g[0], t) + 800, mix(Math.sin(an + f / 160) * rr * w[1] + j * Math.cos(f * 1.7 + i * 5), g[1], t) + 480, g[2]] as const;
  });
  const deg = Math.round(1000 * ramp(f, T.crushed + 4, T.deg - 3, Easing.out(Easing.quad)));
  const J = (k: "l" | "r" | "t", style: React.CSSProperties) => <div style={{ position: "absolute", width: 1920, height: 1080, clipPath: JAW[k], ...style }}><Rock width={1920} height={1080} palette={EMBER} seed={3} band={170} contrast={0.8} /><AbsoluteFill style={{ background: k === "t" ? "linear-gradient(0deg, rgba(255,150,60,0.55), rgba(0,0,0,0.1) 16%, rgba(0,0,0,0.45))" : `linear-gradient(${k === "l" ? 270 : 90}deg, rgba(255,150,60,0.55), rgba(0,0,0,0.1) 10%, rgba(0,0,0,0.4))` }} /></div>;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 45%, #FFB14A 0%, #E2571E 38%, #6A1A10 80%)", opacity: 0.55 + 0.45 * heat }} />
      <AbsoluteFill style={{ background: "#3A0D08", opacity: 0.45 * (1 - heat) }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 45%, #FFFFFF 0%, #A8E0FA 26%, #2A78B0 55%, #0C2E58 90%)", opacity: lock }} />
      <S>
        <defs><Ball id="cdc" c={["#C9CED8", "#4A5060", "#12141C"]} /><Ball id="cdi" c={["#FFFFFF", "#7CC4EA", "#1A5488"]} /></defs>
        <g stroke={lock > 0.5 ? "#FFFFFF" : "#FFD9A8"} strokeWidth={7} strokeLinecap="round" opacity={lock * 0.85}>{BONDS.map(([i, j], k) => <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} />)}</g>
        {P.map((p, i) => [p, i] as const).sort((m, n) => m[0][2] - n[0][2]).map(([p, i]) => <g key={i}><circle cx={p[0]} cy={p[1]} r={(19 + p[2] / 60)} fill="url(#cdc)" />{lock > 0 ? <circle cx={p[0]} cy={p[1]} r={(19 + p[2] / 60)} fill="url(#cdi)" opacity={lock} /> : null}</g>)}
        <g opacity={0.42 * ramp(f, T.rock + 8, T.rock + 20)}><Gem x={800} y={480} h={274} a={a} tilt={0.24} w={1} /></g>
        <Star x={690} y={300} r={240 * hit(f, T.rock + 12, 7)} />
      </S>
      {J("l", { left: mix(-1840, -1560, sq) })}
      {J("r", { left: mix(1530, 1240, sq) })}
      {J("t", { top: mix(-1100, -930, springAt(f, T.weight - 4, 15, 120)) })}
      <Chip text={`${deg.toLocaleString("en-US")}${deg >= 1000 ? "+" : ""} °C`} x={800} y={858} at={T.crushed + 2} size={92} tone="hot" />
    </>
  );
};

// 3. from a crystal in the deep, a dotted line up to a ring on a hand
const PATH: Pt[] = Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [mix(800, 890, u) + 190 * Math.sin(u * 7.2) * Math.sin(u * Math.PI) + 130 * Math.exp(-(((u - 0.88) / 0.08) ** 2)), mix(1690, 285, u)]; });
const Finger: React.FC<{ y: number; a: number; l: number; w?: number }> = ({ y, a, l, w = 88 }) => (
  <g transform={`translate(470 ${y}) rotate(${a})`} strokeLinecap="round">
    <line x1={0} y1={6} x2={l} y2={6} stroke="#A9653F" strokeWidth={w} /><line x1={0} y1={0} x2={l} y2={0} stroke="#E2A37C" strokeWidth={w - 4} /><line x1={20} y1={-w * 0.24} x2={l - 6} y2={-w * 0.24} stroke="#F4C19C" strokeWidth={w * 0.26} opacity={0.8} />
    {[0.46, 0.5].map((k) => <path key={k} d={`M ${l * k + 14} ${-w * 0.26} q 9 ${w * 0.26} 0 ${w * 0.52}`} fill="none" stroke="#B9764E" strokeWidth={3.5} />)}
    <path d={`M ${l - 4} ${-w * 0.27} h 24 q 18 ${w * 0.27} 0 ${w * 0.54} h -24 q -9 ${-w * 0.27} 0 ${-w * 0.54} z`} fill="#FBDCC6" stroke="#C98A63" strokeWidth={2.5} />
  </g>
);
const RingTale: React.FC = () => {
  const f = useCurrentFrame();
  const up = ramp(f, T.down + 4, T.ring - 2), t = ramp(f, T.down - 10, T.ring, Easing.inOut(Easing.quad)), head = PATH[Math.round(t * 60)], shown = PATH.slice(0, Math.max(2, Math.round(t * 60) + 1)), glint = springAt(f, T.ring - 3, 10, 170);
  return (
    <Cam x={960} y={mix(1750, 540, up)} s={mix(1.7, 1, ramp(f, T.so - 4, T.so + 26, out3))}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 660, background: "linear-gradient(#8FCBEB, #E9F8FF)" }} />
      <div style={{ position: "absolute", left: 0, top: 656, width: 1920, height: 1080, overflow: "hidden" }}><Rock width={1920} height={1080} palette={EMBER} band={170} contrast={0.8} /></div>
      <div style={{ position: "absolute", left: 0, top: 1576, width: 1920, height: 1080 }}><Rock width={1920} height={1080} palette={EMBER} band={170} contrast={0.8} style={JOIN} /></div>
      <div style={{ position: "absolute", left: -800, top: 656, width: 3520, height: 2200, background: "linear-gradient(rgba(150,100,60,0.45), rgba(60,16,8,0.2) 30%, rgba(255,110,40,0.25))" }} />
      <S>
        <defs><radialGradient id="cd3g"><stop offset="0" stopColor="#CFF2FF" stopOpacity={0.95} /><stop offset="1" stopColor="#6CC4FF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={1330} cy={170} r={420} fill="#FFFFFF" opacity={0.35} /><circle cx={1330} cy={170} r={250} fill="#FFFFFF" opacity={0.4} />
        <path d="M 0 640 q 240 -26 480 -6 t 520 -8 t 500 6 t 420 -4 v 44 H 0 z" fill="#5E8F3C" /><path d="M 0 664 q 240 -16 480 0 t 520 0 t 500 4 t 420 -4 v 26 H 0 z" fill="#4B2F1C" />
        {BORN.slice(0, 14).map((b, i) => <Gem key={i} x={b.x} y={1400 + b.y * 1.2} h={b.h * 0.9} a={b.r * 6} rot={b.r * 60 - 30} lit={0.75} o={Math.hypot(b.x - 800, 1400 + b.y * 1.2 - 1690) < 210 ? 0 : 0.85} />)}
        <circle cx={800} cy={1690} r={330} fill="url(#cd3g)" /><Gem x={800} y={1690} h={170} a={f / 60} />
        <path d={line(shown, false)} fill="none" stroke="#FFFFFF" strokeWidth={11} strokeDasharray="4 30" strokeLinecap="round" />
        <g transform={`translate(${40 * Math.sin(f / 40) - 30} ${8 * Math.sin(f / 23)})`}>
          <path d="M -200 130 L 190 158 L 196 552 L -200 590 Z" fill="#F26B2A" /><path d="M -200 480 L 194 460 L 196 552 L -200 590 Z" fill="#C64E17" /><path d="M 168 140 h 52 q 16 210 0 424 h -52 q 14 -210 0 -424 z" fill="#FFD9A8" />
          <path d="M 330 500 Q 470 590 610 596" fill="none" stroke="#A9653F" strokeWidth={94} strokeLinecap="round" /><path d="M 330 492 Q 470 582 610 588" fill="none" stroke="#E2A37C" strokeWidth={90} strokeLinecap="round" />
          <Finger y={205} a={-9} l={270} w={76} /><Finger y={462} a={9} l={345} /><Finger y={378} a={3} l={410} />
          <path d="M 214 170 Q 400 128 500 180 Q 545 340 505 508 Q 400 566 216 540 Z" fill="#E2A37C" /><path d="M 230 190 Q 390 150 480 196 Q 500 230 498 260 Q 380 210 232 260 Z" fill="#F4C19C" opacity={0.7} />
          <Finger y={291} a={-3} l={385} />
          <g transform="translate(470 291) rotate(-3)"><path d="M 236 -50 q 26 50 0 102 h 34 q 26 -52 0 -102 z" fill="#E8B33A" /><path d="M 246 -50 q 26 50 0 102 h 8 q 26 -52 0 -102 z" fill="#FFF0B0" />
            <Facet x={268} y={0} r={66 + 12 * glint} n={8} t={f} a={0.39} /></g>
          <Star x={705} y={232} r={150 * glint * (0.8 + 0.2 * Math.sin(f / 4))} /><Star x={790} y={318} r={60 * glint} />
        </g>
        <g transform={`translate(${head[0] + 160} ${head[1] + 40}) rotate(${8 * Math.sin(f / 9)})`} opacity={ramp(f, T.down - 8, T.down - 2)}>
          <circle r={82} fill="#EAF7FF" stroke="#2A78B0" strokeWidth={7} /><text x={0} y={44} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={126} fill="#0A2C52">?</text>
        </g>
      </S>
    </Cam>
  );
};

// 4, 5. a narrow pipe fires up from the diamonds, opens into a carrot at the surface and brings them up
const GY = 270, CB = 470, DY = 930;
const half = (y: number, open: number) => y > 640 ? mix(20, 9, (y - 640) / (DY - 640)) : mix(20 + 92 * open, 20, ((y - GY) / (640 - GY)) ** 0.85);
const Pipe: React.FC = () => {
  const f = useCurrentFrame();
  const front = mix(DY, GY, ramp(f, T.volc - 4, T.volc + 9, in2)), open = 0.25 * springAt(f, T.volc + 8, 14, 120) + 0.75 * springAt(f, T.punch + 2, 13, 90), blow = f - T.volc - 8, z = ramp(f, T.rare - 6, T.rare + 26), ys = Array.from({ length: 25 }, (_, i) => mix(DY + 20, front, i / 24));
  const wob = (y: number) => 5 * Math.sin(y / 23) + 3 * Math.sin(y / 9);
  const body = line([...ys.map((y) => [800 - half(y, open) + wob(y), y] as Pt), ...[...ys].reverse().map((y) => [800 + half(y, open) + wob(y + 40), y] as Pt)]);
  const core = line([...ys.map((y) => [800 - half(y, open) * 0.5 + wob(y + f * 7), y] as Pt), ...[...ys].reverse().map((y) => [800 + half(y, open) * 0.5 + wob(y + 60 + f * 7), y] as Pt)]);
  const power = blow < 0 ? 0 : 0.65 + 0.35 * hit(f, T.volc + 8, 14) + 0.3 * hit(f, T.punch + 2, 12);
  return (
    <Cam x={mix(960, 880, z)} y={mix(540, 400, z)} s={mix(1, 1.62, z)}>
      <div style={{ position: "absolute", left: 0, top: -400, width: 1920, height: 700, background: "linear-gradient(#2E5E88, #F3B27A 88%, #FFE2B0)" }} />
      <div style={{ position: "absolute", left: 0, top: GY, width: 1920, height: 1080, overflow: "hidden" }}><Rock width={1920} height={1080} palette={EMBER} band={170} contrast={0.8} /></div>
      <S>
        <defs>
          <linearGradient id="cd4c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#A98258" /><stop offset="1" stopColor="#7A5636" /></linearGradient>
          <linearGradient id="cd4p" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={GY} y2={DY}><stop offset="0" stopColor="#FF8A2B" /><stop offset="0.35" stopColor="#E9481A" /><stop offset="1" stopColor="#FFB347" /></linearGradient>
          <radialGradient id="cd4g"><stop offset="0" stopColor="#FFF3C8" /><stop offset="0.3" stopColor="#FF9A3A" stopOpacity={0.8} /><stop offset="1" stopColor="#FF5A1A" stopOpacity={0} /></radialGradient>
        </defs>
        <path d={`M 0 ${GY} H 1920 V ${CB} Q 1700 ${CB + 26} 1440 ${CB} T 960 ${CB + 6} T 480 ${CB} T 0 ${CB + 8} Z`} fill="url(#cd4c)" />
        {[0.28, 0.55, 0.8].map((k, i) => <path key={k} d={`M 0 ${GY + 200 * k} q 240 ${14 - i * 9} 480 0 t 480 4 t 480 -6 t 480 4`} fill="none" stroke="#5B3E26" strokeWidth={5} opacity={0.5} />)}
        <path d={`M 0 ${CB + 8} Q 240 ${CB + 26} 480 ${CB} T 960 ${CB + 6} T 1440 ${CB} T 1920 ${CB}`} fill="none" stroke="#FFD9A0" strokeWidth={4} opacity={0.6} />
        <ellipse cx={800} cy={DY + 40} rx={760} ry={190} fill="url(#cd4g)" opacity={0.45 + 0.1 * Math.sin(f / 5)} />
        {BORN.slice(0, 16).map((b, i) => <Gem key={i} x={260 + ((b.x * 0.75) % 1100)} y={DY - 20 + (b.y % 150)} h={16 + b.h * 0.3} a={b.r * 6} rot={b.r * 50} lit={0.9} />)}
        <path d={body} fill="#3A0D08" stroke="#3A0D08" strokeWidth={14} strokeLinejoin="round" /><path d={body} fill="url(#cd4p)" /><path d={core} fill="#FFE9A8" opacity={0.8} />
        <circle cx={800} cy={front} r={130} fill="url(#cd4g)" opacity={blow < 0 ? 1 : 0.5} />
        {Array.from({ length: 34 }, (_, i) => { // gems riding up the pipe and out
          const t0 = T.carried - 8 + i * 1.7, u = (f - t0) / 24; if (u < 0) return null;
          const s = random(`gp${i}`) - 0.5, yy = DY - u * (DY - GY), k = u - 1, dir = s < 0 ? -1 : 1;
          return u < 1 ? <Gem key={i} x={800 + s * half(yy, open) * 1.5} y={yy} h={13} a={f / 6 + i} /> : <Gem key={i} x={800 + dir * (120 + Math.min(k, 1) * (60 + 620 * Math.abs(s)))} y={Math.min(GY - 8, GY - 8 - 640 * Math.min(k, 1) * (1 - Math.min(k, 1)))} h={16} a={Math.min(f, t0 + 48) / 5 + i} rot={dir * 14} />;
        })}
        {power > 0 ? <g>
          {Array.from({ length: 26 }, (_, i) => { const t = (blow + i * 5) % 60 / 60, age = blow - 60 + i * 5, on = blow > i * 1.2 || age > 0; return on ? <circle key={i} cx={800 + (random(`px${i}`) - 0.5) * (120 + 520 * t) + 110 * t} cy={GY - 40 - t * 420 * power} r={26 + 95 * t} fill={["#6A4B44", "#83605A", "#A67F70", "#5A3F3C"][i % 4]} opacity={0.85 * (1 - t) ** 0.7} /> : null; })}
          <path d={`M ${800 - 70 * power} ${GY + 10} Q ${780 + 8 * Math.sin(f)} ${GY - 210 * power} ${800 + 12 * Math.sin(f / 2)} ${GY - 330 * power} Q ${826 + 8 * Math.cos(f)} ${GY - 200 * power} ${800 + 70 * power} ${GY + 10} Z`} fill="#FF8A2B" /><path d={`M ${800 - 36 * power} ${GY + 10} Q 792 ${GY - 150 * power} ${800 + 9 * Math.sin(f / 2)} ${GY - 230 * power} Q 812 ${GY - 140 * power} ${800 + 36 * power} ${GY + 10} Z`} fill="#FFF0B8" />
          {Array.from({ length: 46 }, (_, i) => { const t = ((blow * 1.0 + i * 7.3) % 44) / 44, vx = (random(`ex${i}`) - 0.5) * 900, vy = 520 + 420 * random(`ey${i}`); return blow > (i % 12) ? <circle key={i} cx={800 + vx * t} cy={GY - vy * t * power + 780 * t * t} r={4 + 9 * random(`er${i}`)} fill={i % 3 ? "#FF9A3A" : "#3A1A12"} opacity={GY - vy * t * power + 780 * t * t > GY ? 0 : 1} /> : null; })}
        </g> : null}
        <path d={`M 0 ${GY + 4} H ${800 - 40 - 90 * open} l -30 -34 q -120 26 -260 30 H 0 z M 1920 ${GY + 4} H ${800 + 40 + 90 * open} l 30 -34 q 120 26 260 30 H 1920 z`} fill="#4C5E30" />
        {Array.from({ length: 12 }, (_, i) => { const x = 60 + i * 158 + 40 * random(`tr${i}`); return Math.abs(x - 800) < 260 ? null : <path key={i} d={`M ${x} ${GY - 46} l 17 48 h -34 z`} fill="#2F4524" transform={`rotate(${6 * Math.sin(f / 2 + i) * hit(f, T.volc + 8, 14)} ${x} ${GY})`} />; })}
      </S>
    </Cam>
  );
};

// 5b. the elevator that only goes up
const Lift: React.FC = () => {
  const f = useCurrentFrame();
  const v = 16, dist = (f - T.like) * v + 34 * Math.max(0, f - T.only - 4) ** 1.6, go = ramp(f, T.up - 24, T.up + 2, in2), y = 500 - 900 * go + 6 * Math.sin(f * 1.7), on = springAt(f, T.only - 3, 12, 190), press = hit(f, T.only, 5);
  return (
    <>
      <RockRun y={90000 - dist} palette={EMBER} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(30,8,6,0.65), rgba(255,140,60,0.16) 33%, rgba(30,8,6,0.55) 70%)" }} />
      <S>
        <defs>
          <linearGradient id="cd5s"><stop offset="0" stopColor="#150C10" /><stop offset="0.5" stopColor="#3B2622" /><stop offset="1" stopColor="#150C10" /></linearGradient>
          <linearGradient id="cd5m" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#F2F6F9" /><stop offset="0.5" stopColor="#B9C6D0" /><stop offset="1" stopColor="#8795A2" /></linearGradient>
          <radialGradient id="cd5l"><stop offset="0" stopColor="#DFF6FF" stopOpacity={0.9} /><stop offset="1" stopColor="#8FD8FF" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={350} y={0} width={580} height={1080} fill="url(#cd5s)" />
        {Array.from({ length: 6 }, (_, i) => { const gy = ((i * 230 + dist) % 1380) - 150; return <g key={i}><rect x={350} y={gy} width={580} height={24} fill="#5B4038" /><path d={`M 350 ${gy + 24} L 930 ${gy + 230} M 930 ${gy + 24} L 350 ${gy + 230}`} stroke="#4A332D" strokeWidth={9} /></g>; })}
        {[372, 890].map((x) => <rect key={x} x={x} y={0} width={18} height={1080} fill="#A9866E" />)}
        {[622, 650].map((x) => <rect key={x} x={x} y={0} width={7} height={Math.max(0, y - 230)} fill="#D8C2AE" />)}
        <circle cx={640} cy={y} r={520} fill="url(#cd5l)" opacity={0.6} />
        <g transform={`translate(640 ${y})`}>
          <path d="M -60 -270 h 120 l 26 46 h -172 z" fill="#5E6C78" /><circle cy={-262} r={24} fill="#C6D2DA" />
          <rect x={-232} y={-228} width={464} height={478} rx={26} fill="url(#cd5m)" /><rect x={-196} y={-190} width={392} height={400} rx={14} fill="#BFE6F8" /><rect x={-196} y={-190} width={392} height={90} rx={14} fill="#FFFFFF" opacity={0.7} />
          <clipPath id="cd5cl"><rect x={-196} y={-190} width={392} height={400} rx={14} /></clipPath>
          <g clipPath="url(#cd5cl)">{Array.from({ length: 21 }, (_, i) => { const row = i < 7 ? 0 : i < 13 ? 1 : i < 18 ? 2 : 3, c = [7, 6, 5, 3][row], k = i - [0, 7, 13, 18][row]; return <Gem key={i} x={(k - (c - 1) / 2) * 58 + 8 * random(`lx${i}`)} y={172 - row * 70 + 5 * Math.sin(f * 1.3 + i * 2)} h={50} a={i * 1.3 + f / 50} rot={40 * (random(`lr${i}`) - 0.5)} />; })}
            <path d="M -196 210 L -40 -190 H 30 L -126 210 Z" fill="#FFFFFF" opacity={0.18} /></g>
          <rect x={-5} y={-190} width={10} height={400} fill="#8795A2" /><rect x={-232} y={226} width={464} height={24} rx={10} fill="#5E6C78" />
        </g>
        {Array.from({ length: 18 }, (_, i) => <rect key={i} x={365 + random(`ls${i}`) * 550} y={((random(`lt${i}`) * 1500 + dist * 1.6) % 1500) - 250} width={4} height={200 + 200 * go} fill="#FFFFFF" opacity={0.18 + 0.3 * go} />)}
        <g transform="translate(1235 490)">
          <rect x={-206} y={-316} width={428} height={650} rx={38} fill="#000" opacity={0.35} /><rect x={-214} y={-330} width={428} height={650} rx={38} fill="url(#cd5m)" stroke="#6C7A86" strokeWidth={6} />
          {[[-182, -298], [182, -298], [-182, 288], [182, 288]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b} r={13} fill="#73818D" /><path d={`M ${a - 8} ${b - 5} l 16 10`} stroke="#3C464E" strokeWidth={4} /></g>)}
          <circle cy={-120} r={150} fill="#5E6C78" /><circle cy={-120 + 6 * press} r={132 - 6 * press} fill={on > 0.5 ? "#FFB02E" : "#E7EDF2"} /><circle cy={-120} r={190} fill="none" stroke="#FFC75A" strokeWidth={16} opacity={on * 0.6 * (0.6 + 0.4 * Math.sin(f / 3))} />
          <path d="M 0 -218 l 66 74 h -36 v 30 h -60 v -30 h -36 z" fill="#1D1306" transform={`translate(0 ${6 * press})`} />
          <rect x={-120} y={112} width={240} height={150} rx={16} fill="#A3B1BC" stroke="#73818D" strokeWidth={5} />{[[-98, 134], [98, 134], [-98, 240], [98, 240]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={9} fill="#5E6C78" />)}
          <g transform="translate(0 187)" opacity={0.55}><path d="M -34 -38 h 68 l -34 60 z" fill="#5E6C78" /><path d="M -62 40 L 62 -46" stroke="#C23A2A" strokeWidth={15} strokeLinecap="round" opacity={on} /></g>
        </g>
      </S>
      <div style={{ position: "absolute", left: 1235, top: 417 + 6 * press, transform: "translate(-50%,-50%)", fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 74, lineHeight: 1, color: "#1D1306" }}>UP</div>
    </>
  );
};

// 6, 7. the real stone (Blender plate) with where it came from, then the speck inside
const Stone: React.FC = () => {
  const f = useCurrentFrame();
  const s = springAt(f, T.every + 26, 17, 120) * (1 - ramp(f, T.some - 8, T.some + 2)), drop = ramp(f, T.tiny - 6, T.deep - 2), gx = 1330, gy = mix(196, 640, drop);
  return (
    <>
      <DiamondPlate from={PLATE_FROM} offset={PLATE_OFF} />
      <S>
        {s > 0.01 ? <g transform={`translate(${(1 - s) * 500} 0)`}>
          <defs><clipPath id="cd6"><rect x={1230} y={130} width={200} height={590} rx={36} /></clipPath><linearGradient id="cd6r" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8A6A4E" /><stop offset="0.25" stopColor="#7A4A2E" /><stop offset="0.27" stopColor="#6E7434" /><stop offset="1" stopColor="#C8602C" /></linearGradient></defs>
          <rect x={1238} y={142} width={200} height={590} rx={36} fill="#0A2C52" opacity={0.35} />
          <g clipPath="url(#cd6)"><rect x={1230} y={130} width={200} height={590} fill="#BFE8FA" /><rect x={1230} y={206} width={200} height={520} fill="url(#cd6r)" /><rect x={1230} y={198} width={200} height={14} fill="#5E8F3C" />
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 1230 ${250 + i * 54} q 50 ${i % 2 ? 16 : -12} 100 0 t 100 0`} fill="none" stroke="#2E1408" strokeWidth={4} opacity={0.3} />)}</g>
          <rect x={1230} y={130} width={200} height={590} rx={36} fill="none" stroke="#FFFFFF" strokeWidth={7} />
          <line x1={gx} y1={196} x2={gx} y2={gy} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="3 18" strokeLinecap="round" /><circle cx={gx} cy={gy} r={52 + 6 * Math.sin(f / 4)} fill="#CFF2FF" opacity={0.45} /><Gem x={gx} y={gy} h={36} a={f / 20} />
        </g> : null}
      </S>
      <Chip text="FROM 150 KM DOWN" x={1210} y={820} at={T.deep - 8} out={T.some - 6} size={56} tone="ice" />
      <Brackets x={800} y={470} w={210} h={210} at={T.something} color="#FFFFFF" />
    </>
  );
};

export const Diamond: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#2A0C08" }}>
      <Shot a={0} b={T.carbon + 6} exit="zoom" n={16} ox={800} oy={660}><Born /></Shot>
      <Chip text="150 KM" x={1290} y={330} at={T.km - 16} out={T.carbon - 1} size={92} tone="ice" />
      <Chip text="WHERE DIAMONDS ARE BORN" x={1000} y={140} at={T.place} out={T.carbon - 1} size={62} tone="hot" />
      <Shot a={T.carbon - 6} b={T.so + 6} enter="iris" oy={660} n={14} shake={3 * clamp01(hit(f, T.crushed, 12) + hit(f, T.weight, 12))}><Lattice /></Shot>
      <Shot a={T.so - 4} b={T.volc - 2} enter="iris" n={12}><RingTale /></Shot>
      <Shot a={T.volc - 5} b={T.like + 4} exit="down" n={12} shake={14 * hit(f, T.volc + 8, 10) + 7 * hit(f, T.punch + 2, 9)}><Pipe /></Shot>
      <Chip text="CRUST" x={300} y={400} at={T.crust - 2} out={T.like - 8} size={60} tone="hot" />
      <Shot a={T.like - 8} b={T.every + 14} enter="fromTop" n={12}><Lift /></Shot>
      <Shot a={T.every} b={len("diamond")} enter="iris" oy={470} n={14}><Stone /></Shot>
      {flash(f, T.volc + 8, 0.45)}
    </AbsoluteFill>
  );
};
