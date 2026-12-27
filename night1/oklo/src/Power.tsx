import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Boulder, Defs, INK, LG, Pic, Shadow, Shot, T, mix, ramp, random, springAt } from "./kit";

const c = (p: string, n = 0) => cue("power", p, n), e = (p: string, n = 0) => cueEnd("power", p, n);
const K = { very: c("very"), under: c("under a"), kw: e("hundred kilowatts"), that: c("that's"), run: c("run about"), hund: c("hundred toasters"), toast: e("toasters"), end: 198 };

const Meter: React.FC<{ f: number }> = ({ f }) => {
  const up = ramp(f, K.very - 5, K.very + 7), a = -78 + 9 * up + 1.6 * Math.sin(f / 2.3) * up, z = ramp(f, K.under - 6, K.under + 8);
  return (
    <>
      <Pic><Defs /><defs><LG id="pw-w" c={["#FFE98F", "#FFD84A"]} /></defs><rect width={1080} height={1920} fill="url(#pw-w)" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 120} y={0} width={60} height={1300} fill="#FFFFFF" opacity={0.28} />)}
        <path d="M0 0H620L160 1300H0Z" fill="#FFFFFF" opacity={0.25} />
        <rect x={-20} y={1300} width={1120} height={660} fill="#FFFFFF" /><rect x={-20} y={1300} width={1120} height={40} fill="#E9EEF2" />{[0, 1, 2].map((i) => <g key={i}><rect x={30 + i * 350} y={1400} width={320} height={480} rx={18} fill="#FDF6E2" stroke="#F0D79A" strokeWidth={8} /><circle cx={310 + i * 350} cy={1640} r={16} fill="#E8743B" /></g>)}
        <g transform={`translate(540 ${mix(720, 760, z)})`}>
          <circle r={424} fill="#8A5A10" opacity={0.25} transform="translate(0 22)" /><circle r={424} fill="#FFFFFF" stroke="#E8743B" strokeWidth={34} />
          {Array.from({ length: 21 }, (_, i) => <rect key={i} x={-6} y={-376} width={12} height={i % 5 ? 36 : 70} rx={5} fill={i < 14 ? "#4DB95A" : i < 18 ? "#F2BF27" : "#E3281E"} transform={`rotate(${-80 + i * 8})`} />)}
          <rect x={-306} y={150} width={612} height={130} rx={26} fill={INK} stroke="#C7D2DA" strokeWidth={8} />
          <g transform={`rotate(${a})`}><path d="M-16 50L0 -330L16 50Z" fill="#E3281E" /></g><circle r={44} fill={INK} /><circle r={16} fill="#FFFFFF" />
        </g>
        <path d={`M250 1300Q250 1210 330 1180L400 ${1120 + 40 * z}`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" /><Shadow x={230} y={1420} rx={230} /><Boulder x={230} y={1330} s={150} g={0.6 + 0.2 * Math.sin(f / 4)} seed="rx" />
      </Pic>
      <T x={540} y={975} size={84} at={K.under} color="#7DFFB8" edge={INK} w={4}>Under 100 kW</T>
    </>
  );
};

const COLS = ["#E3281E", "#23A08F", "#FFFFFF", "#E8743B", "#4FA6DC"];
const Toasters: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, K.that - 2, K.hund + 2), s = mix(4.6, 1, z), ox = 540, oy = 860;
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#FFE27A" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M540 860L430 -900H650Z" fill="#FFFFFF" opacity={0.3} transform={`rotate(${i * 30 + f * 0.5} 540 860)`} />)}
        <g transform={`translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}>
          {Array.from({ length: 10 }, (_, r) => oy + (348 + r * 126 - oy) * s > 1560 ? null : <rect key={r} x={24} y={334 + r * 126} width={1032} height={14} rx={7} fill="#D99A2B" />)}
          {Array.from({ length: 100 }, (_, i) => { const k = i % 10, r = Math.floor(i / 10), x = 82 + k * 102, y = 334 + r * 126, d = Math.hypot(k - 4.5, r - 4.5), at = i === 44 || i === 45 || i === 54 || i === 55 ? K.that - 9 : K.run - 6 + d * 3.2, p = springAt(f, at, 13, 220); if (p <= 0 || oy + (y - oy) * s > 1545) return null;
            const jt = f - (K.hund + 4 + random(`tj${i}`) * 12), per = 22, q = jt > 0 ? (jt % per) / per : 0, j = 4 * q * (1 - q) * 56, col = COLS[(k * 2 + r * 3) % 5]; return (
              <g key={i} transform={`translate(${x} ${y}) scale(${p})`}><rect x={-20} y={-62 - j} width={40} height={42} rx={9} fill="#D9964A" stroke="#8A4A1C" strokeWidth={4} transform={`rotate(${j * 0.2 * (i % 2 ? 1 : -1)} 0 ${-40 - j})`} /><path d="M-43 0V-34Q-43 -52 -26 -52H26Q43 -52 43 -34V0Z" fill={col} stroke={INK} strokeWidth={4} /><rect x={-24} y={-53} width={48} height={7} rx={3} fill={INK} /><rect x={-32} y={-40} width={9} height={26} rx={4} fill="#FFFFFF" opacity={0.6} /><circle cx={26} cy={-14} r={6} fill={INK} /></g>); })}
        </g>
      </Pic>
      <T x={540} y={150} size={118} at={K.hund} color="#FFFFFF" edge="#B9521F">100 toasters</T>
    </>
  );
};
export const Power: React.FC = () => {
  useCurrentFrame();
  return <AbsoluteFill><Shot a={0} b={K.that + 8}>{(f) => <Meter f={f} />}</Shot><Shot a={K.that - 5} b={K.end + 9} enter="up">{(f) => <Toasters f={f} />}</Shot></AbsoluteFill>;
};
