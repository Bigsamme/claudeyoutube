import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Chip, Fill, MantleWall, Stage, curve, rockPath } from "./B-kit";
import { Cloud } from "./B-mohole";

const c = (p: string) => cue("crust", p), e = (p: string) => cueEnd("crust", p);
const T = { thirty: c("around thirty-five"), km: e("thirty-five kilometers"), oceans: c("under the oceans"), seven: c("seven"), seven1: e("seven"), hit: c("hit the mantle"), mantle: c("mantle") };

// true vertical scale: 17 px per km, sea level at y 262
const S = 262, KM = 17, RED = "#E2342B";
const PEAKS: [number, number, number][] = [[130, 150, 170], [330, 215, 210], [560, 170, 180], [40, 120, 150]];
const land = (x: number) => S - 14 - 12 * Math.sin(x / 120) - 6 * Math.sin(x / 43);
const top = (x: number) => mix(land(x), S + 4 * KM + 5 * Math.sin(x / 47), ramp(x, 1560, 2020));
const moho = (x: number) => mix(S + 35 * KM - 12 + 46 * Math.exp(-(((x - 330) / 240) ** 2)), S + 11 * KM, ramp(x, 1500, 2180));
const xs = Array.from({ length: 74 }, (_, i) => -160 + i * 52);
const at = (q: number, wob = 0) => curve(xs.filter((_, i) => i % 2 === 0).map((x) => [x, mix(top(x), moho(x), q) + wob * Math.sin(x / 110 + q * 9)]));
const CR = "M" + xs.map((x) => `${x} ${top(x).toFixed(1)}`).join("L") + "L" + [...xs].reverse().map((x) => `${x} ${moho(x).toFixed(1)}`).join("L") + "Z";
const MO = curve(xs.map((x) => [x, moho(x)]));

export const Crust: React.FC = () => {
  const f = useCurrentFrame();
  const slide = ramp(f, T.oceans - 2, T.oceans + 34), cam = mix(0, 1500, slide), dive = ramp(f, T.hit - 16, T.mantle + 4, Easing.in(Easing.cubic));
  const bx = mix(900, 2420, slide), t0 = top(bx), m0 = moho(bx), grow = ramp(f, T.thirty, T.km - 2, Easing.out(Easing.cubic));
  const km = slide > 0 ? Math.round(7 + 28 * clamp01(((m0 - t0) / KM - 7.3) / 27.5)) : Math.round(35 * grow);
  const z = (1 + 0.5 * ramp(f, T.oceans + 10, T.seven)) * Math.exp(dive * 2.3), fx = mix(960, 2420 - 1500, slide), fy = mix(S + 60, mix(330, 449, dive), ramp(slide + dive, 0, 1));
  const flood = ramp(f, T.mantle - 8, T.mantle + 5), px = 2170;
  const fall = ramp(f, T.seven1 - 4, T.mantle + 2, Easing.in(Easing.quad));
  const by = slide > 0 ? m0 : mix(t0, m0, grow);
  const scr = (x: number, y: number) => [fx + z * (x - cam - fx), fy + z * (y - fy)] as const;
  const [lx, ly] = scr(bx, (t0 + by) / 2);
  return (
    <>
      <Fill bg="#8E2E18" />
      <Stage>
        <defs>
          <linearGradient id="ckS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D9FE3" /><stop offset="1" stopColor="#D5F1FB" /></linearGradient>
          <linearGradient id="ckC" gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="880"><stop offset="0" stopColor="#C99860" /><stop offset="0.5" stopColor="#A06A3E" /><stop offset="1" stopColor="#6E4128" /></linearGradient>
          <linearGradient id="ckM" gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="1000"><stop offset="0" stopColor="#D8782E" /><stop offset="0.5" stopColor="#8A7A34" /><stop offset="1" stopColor="#A8501F" /></linearGradient>
          <linearGradient id="ckW" gradientUnits="userSpaceOnUse" x1="0" y1="260" x2="0" y2="335"><stop offset="0" stopColor="#39B5DD" /><stop offset="1" stopColor="#125F95" /></linearGradient>
          <linearGradient id="ckP" x1="0" y1="0" x2="1" y2="0"><stop offset="0.45" stopColor="#A9876A" /><stop offset="0.55" stopColor="#7A5A46" /></linearGradient>
          <clipPath id="ckK"><path d={CR} /></clipPath>
        </defs>
        <rect width={1920} height={1080} fill="url(#ckS)" />
        <g transform={`translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`}>
          <g transform={`translate(${-cam * 0.35} 0)`}><Cloud x={700 + f * 0.4} y={110} s={0.9} /><Cloud x={1350 + f * 0.3} y={90} s={0.7} /><Cloud x={1900 + f * 0.3} y={130} s={0.8} /></g>
          <g transform={`translate(${-cam} 0)`}>
            <path d={curve([[600, 262], [800, 196], [1000, 236], [1230, 188], [1450, 240], [1620, 270]]) + "L600 280Z"} fill="#8FBFA0" opacity={0.8} />
            {PEAKS.map(([x, h, w], i) => <g key={i} transform={`translate(${x} ${S + 6}) scale(1 ${mix(0.55, 1, springAt(f, 6 + i * 6, 11, 110))})`}><path d={`M${-w} 0L${-w * 0.4} ${-h * 0.55}L${-w * 0.25} ${-h * 0.5}L0 ${-h}L${w * 0.32} ${-h * 0.52}L${w * 0.5} ${-h * 0.56}L${w} 0Z`} fill="url(#ckP)" /><path d={`M${-w * 0.2} ${-h * 0.62}L0 ${-h}L${w * 0.24} ${-h * 0.64}L${w * 0.1} ${-h * 0.7}L${w * 0.02} ${-h * 0.58}L${-w * 0.08} ${-h * 0.7}Z`} fill="#FFF" /></g>)}
            <rect x={-200} y={430} width={4200} height={900} fill="url(#ckM)" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={curve(xs.filter((_, k) => k % 3 === 0).map((x) => [x, moho(x) + 30 + i * 60 + 14 * Math.sin(x / 170 + i * 1.4 + f / 40)]))} fill="none" stroke={i % 2 ? "#FFC46A" : "#59602B"} strokeWidth={i % 2 ? 7 : 24} opacity={i % 2 ? 0.45 : 0.5} />)}
            <path d={CR} fill="url(#ckC)" />
            <g clipPath="url(#ckK)">
              {[0.1, 0.22, 0.36, 0.5, 0.66, 0.82].map((q, i) => <path key={q} d={at(q, 9)} fill="none" stroke={i % 2 ? "#4E2C16" : "#EAC48E"} strokeWidth={i % 2 ? 4 : 13} opacity={0.34} />)}
              {Array.from({ length: 90 }, (_, i) => { const x = random(`a${i}`) * 1700, y = mix(top(x) + 16, moho(x) - 8, random(`b${i}`)); return <path key={i} transform={`translate(${x} ${y})`} d={rockPath(`c${i}`, 8 + 20 * random(`d${i}`), 7)} fill={i % 3 ? "#4E2C16" : "#E3B377"} opacity={0.24} />; })}
              <path d="M760 240L720 420L760 520L700 700" stroke="#3A1E0E" strokeWidth={6} fill="none" opacity={0.6} /><path d="M1290 240L1330 400L1300 560" stroke="#3A1E0E" strokeWidth={5} fill="none" opacity={0.5} />
            </g>
            <path d={"M" + xs.filter((x) => x < 1640).map((x) => `${x} ${top(x).toFixed(1)}`).join("L")} fill="none" stroke="#4E9A46" strokeWidth={14} strokeLinejoin="round" />
            {/* small town and trees */}
            {Array.from({ length: 11 }, (_, i) => { const x = 1090 + i * 30, h = 24 + 54 * random(`tw${i}`); return <g key={i}><rect x={x} y={top(x) - h} width={24} height={h + 4} fill={["#E9DFCB", "#C8553A", "#7895B0", "#F0C35A"][i % 4]} /><path d={`M${x + 6} ${top(x) - h + 9}h12M${x + 6} ${top(x) - h + 20}h12`} stroke="#3A3F4A" strokeWidth={4} /></g>; })}
            {Array.from({ length: 13 }, (_, i) => { const x = 690 + i * 31 + 8 * random(`tr${i}`); return Math.abs(x - 900) < 90 ? null : <g key={i} transform={`translate(${x} ${top(x)})`}><rect x={-3} y={-14} width={6} height={14} fill="#5B3A1E" /><circle cy={-24} r={13} fill={i % 2 ? "#3F8A3E" : "#5BAA4E"} /></g>; })}
            <path d={"M1640 " + S + xs.filter((x) => x > 1640).map((x) => `L${x} ${(S + 4 * Math.sin(x / 40 + f / 11)).toFixed(1)}`).join("") + "L" + [...xs].reverse().filter((x) => x > 1620).map((x) => `${x} ${top(x).toFixed(1)}`).join("L") + "Z"} fill="url(#ckW)" opacity={0.95} />
            <path d={"M1650 " + S + xs.filter((x) => x > 1650).map((x) => `L${x} ${(S + 4 * Math.sin(x / 40 + f / 11)).toFixed(1)}`).join("")} fill="none" stroke="#FFF" strokeWidth={4} />
            <g transform={`translate(${2640 + f * 0.3} ${S + 2 * Math.sin(f / 10)}) scale(1.1)`}><path d="M-46 -8H46L34 12H-34Z" fill="#C8352A" /><path d="M-4 -12V-84L38 -14Z" fill="#FFF" /><path d="M-9 -12V-74L-36 -14Z" fill="#F0E4C8" /></g>
            <path d={CR} fill="#FFD98A" opacity={0.5 * hit(f, c("the crust is"), 12)} />
            <path d={MO} fill="none" stroke="#FFF3D0" strokeWidth={13} /><path d={MO} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="26 15" strokeDashoffset={-f * 0.7} />
            <Person x={mix(px, px, fall)} y={mix(S + 2, 640, fall)} h={64} pose={fall > 0 ? "fall" : "stand"} t={f} rot={fall * 20} />
            {fall > 0.3 ? <g opacity={hit(f, T.hit + 3, 10)}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`translate(${px + (random(`j${i}`) - 0.5) * 120} ${449 - 60 * random(`jj${i}`)})`} d={rockPath(`jr${i}`, 9, 6)} fill="#6E4128" />)}</g> : null}
          </g>
        </g>
        {/* bracket that rides along the section */}
        {grow > 0 ? (() => { const [x, a] = scr(bx, t0 + 4), [, b] = scr(bx, by - 4), o = 1 - ramp(f, T.hit - 14, T.hit - 6); return <g opacity={o} fill="none" strokeLinecap="round"><path d={`M${x - 40} ${a}H${x + 40}M${x} ${a}V${b}M${x - 40} ${b}H${x + 40}`} stroke="#2A1408" strokeWidth={22} /><path d={`M${x - 40} ${a}H${x + 40}M${x} ${a}V${b}M${x - 40} ${b}H${x + 40}`} stroke="#FFD23C" strokeWidth={12} /></g>; })() : null}
      </Stage>
      {flood > 0 ? <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - flood) * 100}% 0 0 0)` }}><div style={{ position: "absolute", inset: 0, transform: `scale(${1.25 - 0.2 * ramp(f, T.mantle, 282, Easing.out(Easing.quad))})` }}><MantleWall id="ckf" f={f} /></div></div> : null}
      {flood > 0 && flood < 1 ? <Stage><rect y={(1 - flood) * 1080 - 14} width={1920} height={28} fill="#FFE2A0" /></Stage> : null}
      {f > T.mantle - 4 ? <Stage><Person x={540} y={mix(260, 640, springAt(f, T.mantle - 3, 20, 60))} h={300} pose="fall" t={f} rot={16} /></Stage> : null}
      <Chip x={Math.min(lx + 70, 1220)} y={slide > 0.02 ? mix(520, 700, slide) : Math.max(ly, 400)} at={T.thirty} out={T.hit - 14} size={150} align="left" fg="#2A1408" bg="#FFD23C">{`${km} km`}</Chip>
      <Chip x={1180} y={600} at={T.mantle} size={110} fg="#FFF6D8" bg="#4A2410">THE MANTLE</Chip>
    </>
  );
};
