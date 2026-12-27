import React from "react";
import { AbsoluteFill, Freeze, random, useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { cue, cueEnd, len } from "./film";
import { H, hit, mix, ramp, S, serif, springAt, T, W } from "./kit";
import { WavesInner } from "./Waves";

const c = (p: string) => cue("child", p), e = (p: string) => cueEnd("child", p);
const YEAR = c("in nineteen"), Y1 = e("nineteen twenty-seven"), SEA = e("out of the sea"), NAME = c("Anak"), N1 = e("Anak Krakatoa"), CHILD = c("The child"), KID = c("child of"), ACT = c("still active"), END = len("child");
/** Colour grade shared by all three Blender shots. */
export const GRADE = "saturate(1.5) contrast(1.07)";

/** Ghost of the 1883 volcano over its child. */
const Ghost: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, CHILD - 4, KID + 8), o = 1 - ramp(f, ACT - 26, ACT - 12); if (t <= 0 || o <= 0) return null;
  const p = "M -260 1500 C -60 1420 90 1290 210 1090 C 270 990 300 880 360 760 C 420 640 470 560 512 470 L 540 500 L 572 474 L 604 508 L 640 462 C 690 580 740 700 800 820 C 850 930 900 1050 980 1160 C 1080 1300 1200 1420 1340 1500";
  return <S style={{ opacity: o }}>
    <defs><linearGradient id="gho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3DC" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF3DC" stopOpacity={0.04} /></linearGradient></defs>
    <path d={`${p} Z`} fill="url(#gho)" opacity={ramp(f, KID, KID + 14)} />
    {[[430, 640, 300, 1050], [560, 560, 520, 900], [690, 640, 800, 1020]].map(([a, b, q, r], i) => <path key={i} d={`M ${a} ${b} Q ${(a + q) / 2 + 20} ${(b + r) / 2} ${q} ${r}`} fill="none" stroke="#FFF9EC" strokeOpacity={0.45 * t} strokeWidth={6} strokeLinecap="round" />)}
    <path d={p} fill="none" stroke="#2A1A2A" strokeOpacity={0.35} strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} transform="translate(4 6)" /><path d={p} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
  </S>;
};

/** Seismograph strip: quiet, then the pen swings and never stops. */
const Seismo: React.FC<{ f: number }> = ({ f }) => {
  const a = ACT - 14; if (f < a) return null;
  const s = springAt(f, a, 16, 130), pen = Math.min(1090, 60 + (f - a) * 26), sc = Math.max(0, 60 + (f - a) * 26 - 1090), big = ramp(f, END - 16, END - 1, (t) => t * t), cy = 236;
  const pts = Array.from({ length: 280 }, (_, i) => { const x = (i / 279) * pen, g = x + sc, tf = (g - 60) / 26 + a, m = 5 + 62 * hit(tf, ACT, 16) + 30 * hit(tf, ACT + 24, 12) + 24 * hit(tf, ACT + 44, 12) + 18 + 380 * big * Math.max(0, x / 1090 - 0.35); return `${x.toFixed(1)} ${(cy + (random(`sg${Math.round(g / 3.9)}`) - 0.5) * 2 * (tf < ACT ? 5 : m)).toFixed(1)}`; });
  return <><AbsoluteFill style={{ translate: `0px ${(1 - s) * -420}px` }}><S>
    <rect x={-10} y={128} width={W + 20} height={228} fill="#2A1A2A" opacity={0.35} /><rect x={-10} y={120} width={W + 20} height={228} fill="#FFF6DF" />
    {Array.from({ length: 29 }, (_, i) => <line key={i} x1={i * 40 - (sc % 40)} x2={i * 40 - (sc % 40)} y1={120} y2={348} stroke="#E0B98A" strokeWidth={i % 4 ? 2 : 2} />)}{[177, 234, 291].map((y) => <line key={y} x1={0} x2={W} y1={y} y2={y} stroke="#E0B98A" strokeWidth={2} />)}
    <path d={`M ${pts.join(" L ")}`} fill="none" stroke="#C8241A" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
  </S></AbsoluteFill></>;
};

/** Loop: a last blast opens onto the first frame of the film. */
const Loop: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, END - 13, END, (x) => x * x), r = t * 1750; if (t <= 0) return null;
  return <><AbsoluteFill style={{ clipPath: `circle(${r}px at 540px 1130px)` }}><Freeze frame={0}><AbsoluteFill style={{ scale: "1.08" }}><Plate name="eruption" fallback="linear-gradient(#3FB4CE,#FFD9A6 58%,#0A7F95 60%)" style={{ filter: GRADE }} /></AbsoluteFill></Freeze></AbsoluteFill><S><circle cx={540} cy={1130} r={r} fill="none" stroke="#FFF6DC" strokeWidth={18} /><circle cx={540} cy={1130} r={r + 30} fill="none" stroke="#FFF6DC" strokeOpacity={0.3} strokeWidth={60} /></S></>;
};

const Inner: React.FC = () => {
  const f = useCurrentFrame(), w = ramp(f, NAME - 3, N1 - 5, (t) => t), yr = Math.round(mix(1883, 1927, ramp(f, YEAR + 2, Y1 - 3)));
  return (
    <AbsoluteFill style={{ background: "#B79AA8", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: `${1.02 + 0.03 * hit(f, ACT, 9)}` }}><Plate name="child" fallback="linear-gradient(#33508A,#F2A07A 40%,#FFC67A 59%,#1D5E80 60%)" style={{ filter: GRADE }} /></AbsoluteFill>
      <T x={540} y={330} size={270} at={12} out={SEA + 2} color="#FFFFFF" edge="#4A2A4A" w={18} font={serif}>{yr}</T>
      <Ghost f={f} />
      {f >= NAME - 3 && f < CHILD + 2 ? <AbsoluteFill style={{ clipPath: `inset(0px ${(1 - w) * 1000 + 40}px 0px 0px)` }}>
        <T x={540} y={270} size={225} out={CHILD - 5} color="#FFFFFF" edge="#4A2A4A" w={18} font={serif}>ANAK</T><T x={540} y={470} size={178} out={CHILD - 5} color="#FFFFFF" edge="#4A2A4A" w={18} font={serif}>KRAKATOA</T>
      </AbsoluteFill> : null}
      <T x={540} y={330} size={104} at={CHILD + 6} out={ACT - 24} color="#FFFFFF" edge="#4A2A4A" w={15}>KRAKATOA 1883</T>
      <T x={540} y={840} size={96} at={KID} out={ACT - 24} color="#FFE3A0" edge="#4A2A4A" w={14} font={serif}>anak = child</T>
      <Seismo f={f} />
      <T x={540} y={450} size={112} at={ACT} out={END - 14} color="#FFFFFF" edge="#7E1408" w={16}>STILL ACTIVE</T>
      <Loop f={f} />
    </AbsoluteFill>
  );
};
/** Night on the coast gives way slowly to the golden evening. */
export const Child: React.FC = () => { const f = useCurrentFrame(), o = 1 - ramp(f, 0, 13); return <AbsoluteFill><Inner />{o > 0 ? <AbsoluteFill style={{ opacity: o }}><Freeze frame={len("waves") - 1}><WavesInner /></Freeze></AbsoluteFill> : null}</AbsoluteFill>; };
void springAt; void H;
