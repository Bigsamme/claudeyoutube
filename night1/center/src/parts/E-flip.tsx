import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp, rnd, springAt } from "../../../../templates/remotion/math";
import { cue, cueEnd } from "../film";
import { blend, Chip, fmt, Globe, Iris, Needle, Pic, rad, T, W, H, serif } from "./E-kit";

const RED = "#D8342B", NAVY = "#17294F";
const Paper: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs><radialGradient id="flp" cx="0.5" cy="0.44" r="0.75"><stop offset="0" stopColor="#FFF9EA" /><stop offset="0.6" stopColor="#F5E8CB" /><stop offset="1" stopColor="#D9BF8E" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#flp)" />
    <g transform={`translate(960 470) rotate(${f * 0.05})`} fill="none" stroke={NAVY} opacity={0.3}>
      {[640, 668, 860, 1010].map((r) => <circle key={r} r={r} strokeWidth={r === 668 ? 5 : 2} />)}
      {new Array(120).fill(0).map((_, i) => <line key={i} y1={-640} y2={i % 10 === 0 ? -600 : i % 5 === 0 ? -615 : -628} transform={`rotate(${i * 3})`} strokeWidth={i % 10 === 0 ? 6 : 3} />)}
      {new Array(16).fill(0).map((_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d={`M 0 ${i % 4 === 0 ? -1000 : i % 2 === 0 ? -850 : -760} L 40 -668 H 0 Z`} fill={i === 0 ? RED : NAVY} fillOpacity={0.55} stroke="none" />)}
    </g>
  </g>
);
/** Dipole field round (0,0), Earth radius r. ang: magnet tilt; mess 0..1: tangle. */
const Field: React.FC<{ r: number; ang: number; mess: number; f: number; n?: number }> = ({ r, ang, mess, f, n = 5 }) => (
  <g transform={`rotate(${ang})`} fill="none" strokeLinecap="round">
    {[1.3, 1.7, 2.3, 3.2, 4.8].slice(0, n).flatMap((L, k) => [-1, 1].map((s) => {
      const d = new Array(45).fill(0).map((_, i) => {
        const th = 0.12 + (i / 44) * (Math.PI - 0.24), m = mess * Math.sin(th);
        const q = L * r * Math.sin(th) ** 2 * (1 + 0.42 * m * Math.sin(5 * th + k * 2.3 + s + f / 9)), a = th + 0.62 * m * Math.sin(3.4 * th + k * 1.7 + s * 2 + f / 13);
        return `${(s * q * Math.sin(a)).toFixed(1)} ${(-q * Math.cos(a)).toFixed(1)}`;
      }).join("L");
      return <g key={`${L}${s}`}><path d={`M${d}`} stroke={k % 2 ? RED : NAVY} strokeWidth={6 - k * 0.6} opacity={0.32} /><path d={`M${d}`} stroke={k % 2 ? RED : NAVY} strokeWidth={6 - k * 0.6} strokeDasharray="34 40" strokeDashoffset={-f * 3.2} /></g>;
    }))}
  </g>
);
const Magnet: React.FC<{ s: number; ang: number }> = ({ s, ang }) => (
  <g transform={`rotate(${ang}) scale(${s})`}>
    <rect x={-46} y={-172} width={104} height={356} rx={18} fill="#04122A" opacity={0.35} /><rect x={-54} y={-180} width={108} height={360} rx={18} fill="#FFFDF4" />
    <path d="M -46 -164 q 0 -8 8 -8 h 76 q 8 0 8 8 V 0 h -92 z" fill={RED} /><path d="M -46 164 q 0 8 8 8 h 76 q 8 0 8 -8 V 0 h -92 z" fill="#2B4C93" /><rect x={-34} y={-160} width={16} height={320} rx={8} fill="#FFF" opacity={0.3} />
  </g>
);

const Barcode: React.FC<{ f: number; age: number }> = ({ f, age }) => {
  // real polarity record, million years: reversed stretches
  const rev = [[0.78, 0.99], [1.07, 1.17], [1.19, 1.78], [1.95, 2.58], [3.04, 3.11], [3.22, 3.33]], S = 1400, X = (a: number) => 960 - (a - age) * S;
  const inY = mix(420, 0, springAt(f, 140, 18, 120)), edge = X(0);
  const marks: [number, boolean][] = [[0.13, false], [0.36, false], [0.6, false], [0.885, true], [1.03, false], [1.12, true], [1.33, true], [1.6, true], [1.865, false]];
  return (
    <g transform={`translate(0 ${inY})`}>
      <rect x={-40} y={578} width={Math.min(edge, W) + 40} height={210} fill="#0B1530" opacity={0.18} />
      <rect x={-40} y={560} width={Math.min(edge, W + 40) + 40} height={210} fill={NAVY} />
      {rev.map(([a, b]) => <rect key={a} x={X(b)} y={560} width={(b - a) * S} height={210} fill="#FFF6DF" />)}
      <rect x={-40} y={560} width={Math.min(edge, W + 40) + 40} height={10} fill={RED} /><rect x={-40} y={760} width={Math.min(edge, W + 40) + 40} height={10} fill={RED} />
      {marks.map(([a, r]) => <Needle key={a} x={X(a)} y={665} len={128} ang={r ? 180 : 0} blue={r ? "#2B4C93" : "#F4EBD8"} />)}
      {new Array(22).fill(0).map((_, i) => <line key={i} x1={X(i / 10)} x2={X(i / 10)} y1={778} y2={i % 5 ? 796 : 812} stroke={NAVY} strokeWidth={5} />)}
      {edge < 1750 ? <Chip x={edge} y={856} size={36} bg={NAVY}>TODAY</Chip> : null}
      <path d="M 960 536 l -26 -40 h 52 z M 960 794 l -26 40 h 52 z" fill={RED} /><line x1={960} x2={960} y1={530} y2={800} stroke={RED} strokeWidth={8} />
    </g>
  );
};

const Penguin: React.FC<{ x: number; y: number; h: number; f: number; wave: number }> = ({ x, y, h, f, wave }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 200}) rotate(${2.5 * Math.sin(f / 8)})`}>
    <ellipse cx={0} cy={2} rx={62} ry={9} fill="#5A8CA8" opacity={0.4} />
    <path d="M -34 0 q -4 -12 16 -12 h 16 v 12 z M 34 0 q 4 -12 -16 -12 h -16 v 12 z" fill="#F2A02B" />
    <path d="M 0 -200 q 34 0 38 40 q 26 40 24 90 q -2 62 -40 64 h -44 q -38 -2 -40 -64 q -2 -50 24 -90 q 4 -40 38 -40 z" fill="#1E2733" />
    <path d="M 0 -148 q 40 6 40 72 q 0 60 -30 64 h -20 q -30 -4 -30 -64 q 0 -66 40 -72 z" fill="#FBFAF2" /><path d="M -28 -150 q 28 26 56 0 q 4 18 -8 26 q -20 10 -40 0 q -12 -8 -8 -26 z" fill="#FFC23E" />
    <circle cx={-14} cy={-172} r={5} fill="#fff" /><circle cx={14} cy={-172} r={5} fill="#fff" /><circle cx={-15} cy={-171} r={2.6} fill="#111" /><circle cx={13} cy={-171} r={2.6} fill="#111" /><path d="M -11 -164 h 22 l -11 15 z" fill="#F28A1F" />
    <path transform={`rotate(${20 + wave * (60 + 26 * Math.sin(f / 2.6))} -52 -118)`} d="M -46 -126 q -26 44 -16 84 q 16 -14 22 -56 z" fill="#141B25" /><path d="M 46 -126 q 26 44 16 84 q -16 -14 -22 -56 z" fill="#141B25" />
  </g>
);
const Acacia: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -8 0 q 4 -70 -30 -118 l 10 -4 q 24 34 30 54 q 10 -34 40 -54 l 8 6 q -40 44 -40 116 z" fill="#5A3A20" /><path d="M -130 -116 q 20 -40 90 -44 q 90 -22 150 20 q 26 14 24 26 q -130 14 -264 -2 z" fill="#6F7F35" /><path d="M -100 -122 q 40 -28 100 -26 q 50 -6 90 14 q -90 -4 -190 12 z" fill="#93A24A" /></g>;

const Holding: React.FC<{ f: number }> = ({ f }) => {
  const swing = springAt(f, cue("flip", "pointed") - 3, 9, 42), pan = ramp(f, 286, 392, (t) => t), cx = 740 - pan * 30, cy = 540;
  const ang = mix(-72, 98, swing) + 3 * Math.sin(f / 6) * (1 - swing * 0.7), ice = springAt(f, cue("flip", "antarctica") - 8, 13, 120), skin = "#8A5636", dark = "#6B3F26";
  return (
    <Pic>
      <defs>
        <linearGradient id="hsky"><stop offset="0" stopColor="#F6B765" /><stop offset="0.42" stopColor="#FBE6BC" /><stop offset="0.66" stopColor="#D6EBEE" /><stop offset="1" stopColor="#8FC7E2" /></linearGradient>
        <linearGradient id="hgr"><stop offset="0" stopColor="#C98F3F" /><stop offset="0.45" stopColor="#D9B668" /><stop offset="0.6" stopColor="#E9F3F4" /><stop offset="1" stopColor="#F8FDFF" /></linearGradient>
        <radialGradient id="hface" cx="0.42" cy="0.36" r="0.75"><stop offset="0" stopColor="#FFFDF2" /><stop offset="0.8" stopColor="#F3E3BE" /><stop offset="1" stopColor="#D9BE88" /></radialGradient>
        <linearGradient id="hbr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7A6" /><stop offset="0.5" stopColor="#C58B34" /><stop offset="1" stopColor="#7A4C14" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#hsky)" /><circle cx={210 - pan * 20} cy={300} r={92} fill="#FFF0B8" /><circle cx={210 - pan * 20} cy={300} r={170} fill="#FFF0B8" opacity={0.3} />
      <path d={`M ${-60 - pan * 24} 560 q 200 -120 420 -20 q 160 -70 360 30 v 200 h -780 z`} fill="#C08A54" opacity={0.6} />
      <g transform={`translate(${-pan * 40} 0)`}><path d="M 1080 640 L 1240 420 L 1320 500 L 1470 320 L 1640 480 L 1760 380 L 2040 620 V 700 H 1080 Z" fill="#B9DBEA" /><path d="M 1470 320 L 1640 480 L 1560 470 L 1500 520 L 1440 440 L 1380 460 Z M 1240 420 L 1320 500 L 1230 520 Z M 1760 380 L 1880 484 L 1790 480 L 1730 500 L 1690 440 Z" fill="#FFFFFF" /></g>
      <path d="M 0 640 Q 480 590 960 650 T 1920 640 V 1080 H 0 Z" fill="url(#hgr)" /><path d="M 1120 700 q 260 -40 800 -20 v 60 q -500 -20 -800 -40 z" fill="#5DA9CC" opacity={0.75} />
      <g transform={`translate(${-pan * 60} 0)`}><Acacia x={170} y={690} s={1.5} /><Acacia x={420} y={650} s={0.75} />{new Array(26).fill(0).map((_, i) => <path key={i} d={`M ${i * 44} ${760 + 170 * random(`gr${i}`)} q -8 -40 -20 -54 m 20 54 q 2 -46 6 -64 m -6 64 q 14 -34 26 -46`} stroke="#8A6428" strokeWidth={6} fill="none" strokeLinecap="round" />)}</g>
      <g transform={`translate(${-pan * 90} ${(1 - ice) * 0})`}><ellipse cx={1560} cy={858} rx={330} ry={60} fill="#7FBBD6" /><ellipse cx={1560} cy={838} rx={320} ry={56} fill="#FFFFFF" /><Penguin x={1560} y={846} h={440} f={f} wave={clamp01(ice)} /></g>
      <T x={1470} y={236 - 60 * (1 - ice)} size={92} fill={NAVY} o={clamp01(ice * 1.5)} track={4}>ANTARCTICA</T>
      {/* hand and compass */}
      <g transform={`translate(${cx} ${cy + 6 * Math.sin(f / 15)}) rotate(${1.2 * Math.sin(f / 19)})`} strokeLinecap="round" fill="none">
        <path d="M -330 640 Q -240 330 -60 190" stroke={dark} strokeWidth={236} /><path d="M -330 640 Q -240 330 -60 190" stroke={skin} strokeWidth={210} />
        {new Array(22).fill(0).map((_, i) => <path key={i} d={`M ${-250 + 160 * random(`h${i}`)} ${330 + 170 * random(`i${i}`)} q 8 20 -4 34`} stroke="#4A2814" strokeWidth={4} opacity={0.7} />)}
        <path d="M -330 640 Q -262 452 -216 390" stroke="#4B3320" strokeWidth={262} strokeLinecap="butt" /><path d="M -330 640 Q -262 452 -216 390" stroke="#7E5A39" strokeWidth={262} strokeDasharray="7 13" strokeLinecap="butt" />
        {[[120, 214, 214, 96], [70, 250, 246, 10], [40, 262, 234, -74], [10, 262, 194, -150]].map(([a, b, c, d], i) => <g key={i}><path d={`M ${a - 60} ${b} Q ${c + 40} ${b - 40} ${c + 26} ${d}`} stroke={dark} strokeWidth={76} /><path d={`M ${a - 60} ${b} Q ${c + 40} ${b - 40} ${c + 26} ${d}`} stroke={skin} strokeWidth={64} /></g>)}
        <ellipse cx={16} cy={26} rx={246} ry={246} fill="#2A1608" opacity={0.35} />
        <circle r={240} fill="url(#hbr)" /><circle r={214} fill="#6B4312" /><circle r={206} fill="url(#hface)" />
        {new Array(72).fill(0).map((_, i) => <line key={i} transform={`rotate(${i * 5})`} y1={-200} y2={i % 18 === 0 ? -168 : i % 6 === 0 ? -178 : -188} stroke={NAVY} strokeWidth={i % 6 === 0 ? 5 : 2.5} strokeLinecap="butt" />)}
        {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a - 72})`} d="M 0 -120 L 18 0 H 0 Z M 0 -120 L -18 0 H 0 Z" fill={NAVY} opacity={0.16} />)}
        <T x={126 * Math.sin(rad(-52))} y={-126 * Math.cos(rad(-52)) + 20} size={58} fill="#A81C16" font={serif} o={ramp(f, 286, 292)}>N</T><T x={126 * Math.sin(rad(128))} y={-126 * Math.cos(rad(128)) + 20} size={58} fill={NAVY} font={serif}>S</T>
        <g transform="translate(7 10)" opacity={0.25}><Needle x={0} y={0} len={300} ang={ang} red="#000" blue="#000" /></g><Needle x={0} y={0} len={300} ang={ang} blue="#2B4C93" />
        <path d="M -150 -120 A 192 192 0 0 1 20 -190" stroke="#fff" strokeWidth={20} opacity={0.6} />
        <path d="M -170 230 Q -262 90 -196 -30" stroke={dark} strokeWidth={92} /><path d="M -170 230 Q -262 90 -196 -30" stroke={skin} strokeWidth={78} /><path d="M -202 -52 q 8 -12 22 -8 q 8 20 -2 40 q -16 4 -24 -6 z" fill="#E2B08A" />
      </g>
    </Pic>
  );
};

const FlowLayer: React.FC<{ f: number; id: string; y: number; h: number; from: number; flow: number; align: number; dir: number; cool: number; seed: string }> = ({ f, id, y, h, from, flow, align, dir, cool, seed }) => {
  const p = ramp(f, from, from + flow, (t) => 1 - (1 - t) ** 1.6), x = -300 + p * 2500;
  const N = useMemo(() => new Array(24).fill(0).map((_, i) => ({ x: 84 + (i % 12) * 160 + 34 * rnd(`${seed}nx${i}`), y: 0.27 + 0.46 * Math.floor(i / 12) + 0.07 * rnd(`${seed}ny${i}`), a: random(`${seed}na${i}`) * 360 - 180 })), [seed]);
  const top = `M -60 ${y + 14} ` + new Array(13).fill(0).map((_, i) => `Q ${i * 170 - 60 + 85} ${y - 20 - 14 * random(`${seed}t${i}`)} ${i * 170 + 110} ${y + 10 * rnd(`${seed}u${i}`)}`).join(" ");
  if (p <= 0) return null;
  return (
    <g>
      <defs><clipPath id={`${id}c`}><path d={`M -80 ${y - 80} H ${x - 120} Q ${x + 60} ${y + h * 0.1} ${x} ${y + h * 0.65} Q ${x - 10} ${y + h} ${x - 60} ${y + h + 20} H -80 Z`} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blend("#FFD35A", "#5B565C", cool)} /><stop offset="0.4" stopColor={blend("#FF8A22", "#454148", cool)} /><stop offset="1" stopColor={blend("#D63E0C", "#2C2A32", cool)} /></linearGradient></defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={`${top} V ${y + h + 6} H -60 Z`} fill={`url(#${id}g)`} />
        {new Array(16).fill(0).map((_, i) => { const xx = i * 130 + 60 * rnd(`${seed}b${i}`), yy = y + 30 + (h - 60) * random(`${seed}v${i}`); return <g key={i}><path d={`M ${xx - 90} ${yy} q 50 ${-26 - 10 * Math.sin(f / 20 + i)} 100 0 t 100 0`} fill="none" stroke={blend("#FFF0A0", "#6B666C", cool)} strokeWidth={9} strokeLinecap="round" opacity={0.6} /><circle cx={xx + 30} cy={yy + 26} r={5 + 6 * random(`${seed}q${i}`)} fill={blend("#C93A08", "#1E1C22", cool)} opacity={0.7} /></g>; })}
        {N.map((n, i) => {
          const a = springAt(f, align + n.x / 70, 9, 60), loose = n.a + (f - from) * 2.2 * Math.sign(n.a) + 20 * Math.sin(f / 7 + i);
          const lock = hit(f, align + 46 + n.x / 90, 8), ang = mix(loose % 360, dir + 4 * Math.sin(f / 4 + i) * (1 - cool), a);
          return <g key={i}><circle cx={n.x} cy={y + n.y * h} r={40} fill={cool > 0.5 ? "#15141A" : "#7A1E04"} opacity={0.45} />{lock > 0.05 ? <circle cx={n.x} cy={y + n.y * h} r={44 + 16 * (1 - lock)} fill="none" stroke="#FFF6DF" strokeWidth={5} opacity={lock} /> : null}<Needle x={n.x} y={y + n.y * h} len={76} ang={ang} red="#FF4A3C" /></g>;
        })}
      </g>
    </g>
  );
};
const Lava: React.FC<{ f: number }> = ({ f }) => {
  const turn = springAt(f, cue("flip", "tiny") - 3, 12, 80), a = mix(-90, 90, turn), c1 = ramp(f, cue("flip", "cools") - 8, cueEnd("flip", "cools") + 4), c2 = ramp(f, 562, 578);
  return (
    <Pic>
      <defs><linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8C48C" /><stop offset="0.35" stopColor="#FBE9C6" /></linearGradient><linearGradient id="lvol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6B5A5A" /><stop offset="1" stopColor="#3E3640" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#lsky)" />
      {new Array(9).fill(0).map((_, i) => { const k = ((f / 90 + i / 9) % 1); return <circle key={i} cx={330 + k * 260 + 30 * Math.sin(i)} cy={130 - k * 160 + 20 * Math.sin(i * 2)} r={50 + 120 * k} fill={i % 2 ? "#8B7B78" : "#A89890"} opacity={0.75 * (1 - k)} />; })}
      <path d="M -120 560 Q 160 430 262 130 H 398 Q 480 420 860 560 Z" fill="url(#lvol)" /><path d="M 262 130 q 68 26 136 0 q 22 90 60 170 q -30 10 -44 -40 q -20 30 -34 100 q -22 -70 -40 -90 q -20 60 -50 50 q -10 -90 -28 -190 z" fill="#FF7A1E" />
      {new Array(16).fill(0).map((_, i) => { const k = ((f / 34 + random(`em${i}`)) % 1), v = rnd(`ev${i}`) * 230; return <circle key={i} cx={330 + v * k} cy={130 - 330 * k + 420 * k * k} r={9 * (1 - k * 0.6)} fill={i % 2 ? "#FFB02E" : "#FF5A1A"} />; })}
      <path d="M 860 420 q 300 -90 560 -10 q 300 -60 560 20 v 200 h -1200 z" fill="#C9A878" opacity={0.6} />
      <rect y={796} width={W} height={300} fill="#26242C" /><FlowLayer f={f} id="l0" y={800} h={236} from={-400} flow={10} align={-300} dir={90} cool={1} seed="z" />
      <FlowLayer f={f} id="l1" y={560} h={242} from={cue("flip", "because") - 34} flow={44} align={cue("flip", "locks") - 6} dir={-90} cool={c1} seed="a" />
      <FlowLayer f={f} id="l2" y={330} h={236} from={cue("flip", "tiny") - 2} flow={34} align={cue("flip", "compass", 1) - 12} dir={90} cool={c2 * 0.7} seed="b" />
      <g transform={`translate(1290 170) rotate(${a}) scale(${0.85 + 0.15 * springAt(f, cue("flip", "direction") - 3)})`}><path d="M -44 230 V -110 H -96 L 0 -250 L 96 -110 H 44 V 230 Z" fill={RED} stroke="#FFFDF4" strokeWidth={10} strokeLinejoin="round" /></g>
      <T x={mix(1325, 1255, clamp01(turn))} y={186} size={46} fill="#FFFFFF" track={4}>FIELD</T>
    </Pic>
  );
};

export const Flip: React.FC = () => {
  const f = useCurrentFrame(), first = cue("flip", "flips") - 8, back = cue("flip", "last") - 8, sw = springAt(f, cue("flip", "north") - 3, 14, 60);
  const age = 0.78 * ramp(f, cue("flip", "time"), cueEnd("flip", "thousand"), (t) => 1 - (1 - t) ** 1.7), past = springAt(f, cueEnd("flip", "thousand") - 6, 12, 110);
  const turn = 180 * springAt(f, first, 13, 48), small = ramp(f, back - 14, back + 10), ang = 11 + turn - 180 * past, mess = Math.exp(-(((f - first - 14) / 15) ** 2)) + 0.8 * Math.exp(-(((f - 258) / 9) ** 2)) + 0.05;
  const cy = mix(470, 212, small), k = mix(1, 0.4, small), badge = 1 - small, iris = ramp(f, 274, 294, (t) => t * t) * 1400, iris2 = ramp(f, 392, 410, (t) => t * t) * 1700;
  const spot = (a: number) => [960 + 372 * Math.cos(rad(a)), 470 + 372 * Math.sin(rad(a))];
  const [n, s] = [spot(-90 + 180 * sw), spot(90 + 180 * sw)];
  return (
    <>
      {f < 296 ? <Pic>
        <Paper f={f} />
        <g transform={`translate(960 ${cy}) scale(${k * mix(0.94, 1, ramp(f, 0, 60))})`}>
          <Field r={296} ang={ang} mess={mess} f={f} />
          <ellipse cx={14} cy={20} rx={310} ry={310} fill="#0B1530" opacity={0.18} />
          <Globe cx={0} cy={0} r={296} lon={-40 + f * 0.35} lat={12} id="flg" ocean={["#4F7FC2", "#17294F"]} land="#F1E2BE" coast="#B99F68" air="#FFF9EA" />
          <Magnet s={1.12} ang={ang} />
        </g>
        {badge > 0.02 ? [[n, "N", RED], [s, "S", NAVY]].map(([p, l, c]) => <g key={l as string} transform={`translate(${(p as number[])[0]} ${(p as number[])[1]}) scale(${badge * (1 + 0.12 * hit(f, cue("flip", "south"), 6))})`}><circle cx={4} cy={7} r={54} fill="#0B1530" opacity={0.25} /><circle r={54} fill={c as string} stroke="#FFFDF4" strokeWidth={7} /><T x={0} y={25} size={70} fill="#FFFFFF">{l as string}</T></g>) : null}
        {f > 138 ? <><Barcode f={f} age={age} /><T x={960} y={474} size={112} fill={NAVY} font={serif} o={ramp(f, 150, 160) * (1 - ramp(f, 276, 281))}>{`${fmt(Math.min(780000, (age * 1e6) / 1000 < 780 ? Math.round((age * 1e6) / 1000) * 1000 : 780000))} years ago`}</T></> : null}
      </Pic> : null}
      {f >= 274 && f < 412 ? <Iris x={960} y={660} r={iris}><Holding f={f} /></Iris> : null}
      {f >= 392 ? <Iris x={710} y={540} r={iris2}><Lava f={f} /></Iris> : null}
    </>
  );
};
