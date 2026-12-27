import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { cue, cueEnd } from "../film";
import { Chip, Fill, Motes, Stage, curve, rockPath } from "./B-kit";

const c = (p: string, n = 0) => cue("mohole", p, n), e = (p: string, n = 0) => cueEnd("mohole", p, n);
const T = {
  in61: c("in nineteen"), y61: c("sixty-one"), went: c("team"), pac: c("pacific"), thin: c("crust is thinnest"), drill: c("and drilled"), sea: c("seafloor"), got: c("they got"), n0: c("a hundred and eighty-three"), n1: e("eighty-three"), 
  few: c("a few years"), money: c("money"), cut: c("cut"), day: c("and to this day"), nobody: c("nobody"), ever: c("drilled all"), so: c("so from here"), quakes: c("earthquakes"), eyes: c("eyes"),
};
const RED = "#E2342B";

/** Floating drill ship seen from the side; 0,0 is the waterline under the derrick, about 420 wide. ghost 0..1 turns it into a dashed outline. */
export const Ship: React.FC<{ x: number; y: number; s?: number; f: number; ghost?: number }> = ({ x, y, s = 1, f, ghost = 0 }) => {
  const bob = 4 * Math.sin(f / 13), tilt = 1.3 * Math.sin(f / 17), o = 1 - ghost;
  const hull = "M-214 -46L-196 26Q-190 36 -176 36H168Q196 34 224 -52L150 -46Z";
  const body = (
    <>
      <path d={hull} fill="#B8352A" /><path d="M-214 -46L-205 -12H208L224 -52L150 -46Z" fill="#26364E" /><path d="M-206 -14H209" stroke="#FFF" strokeWidth={4} />
      <path d="M-200 26Q-190 36 -176 36H168Q190 34 204 6L-201 10Z" fill="#000" opacity={0.18} />
      <rect x={-186} y={-112} width={86} height={66} fill="#F4F1E6" /><rect x={-176} y={-150} width={58} height={40} fill="#E2DECD" /><rect x={-146} y={-184} width={22} height={36} fill="#E8A02E" /><rect x={-146} y={-176} width={22} height={8} fill="#26364E" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-178 + i * 20} y={-100} width={12} height={14} fill="#3C6D8E" />)}{[0, 1, 2].map((i) => <rect key={i} x={-170 + i * 18} y={-140} width={11} height={12} fill="#3C6D8E" />)}
      <rect x={70} y={-72} width={70} height={26} fill="#D9A33A" /><path d="M150 -48L172 -120L176 -120L160 -48Z" fill="#8A95A3" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={78 + i * 12} y={-86 - i * 0} width={7} height={14} fill="#7D8894" />)}
      {/* derrick */}
      <g stroke="#2B3340" strokeWidth={7} fill="none" strokeLinejoin="round"><path d="M-44 -46L-14 -290H14L44 -46" />{[0, 1, 2, 3, 4, 5].map((i) => { const w = (q: number) => 44 - (30 * q) / 6, yy = (q: number) => -46 - (244 * q) / 6; return <path key={i} strokeWidth={4} d={`M${-w(i)} ${yy(i)}L${w(i + 1)} ${yy(i + 1)}M${w(i)} ${yy(i)}L${-w(i + 1)} ${yy(i + 1)}M${-w(i + 1)} ${yy(i + 1)}H${w(i + 1)}`} />; })}</g>
      <rect x={-22} y={-304} width={44} height={16} fill="#E8A02E" /><path d={`M0 -304v-34q18 ${5 * Math.sin(f / 5)} 40 3v20q-22 ${-5 * Math.sin(f / 5)} -40 -3`} fill={RED} stroke="#2B3340" strokeWidth={3} />
      <rect x={-13} y={-150 - 30 * Math.sin(f / 9)} width={26} height={24} fill="#E8A02E" />
    </>
  );
  return (
    <g transform={`translate(${x} ${y + bob * s}) scale(${s}) rotate(${tilt})`}>
      {o > 0 ? <g opacity={o}>{body}</g> : null}
      {ghost > 0 ? <g opacity={ghost} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round"><path d={hull} fill="#FFFFFF" fillOpacity={0.1} /><path d="M-186 -46V-112H-176V-150H-146V-184H-124V-150H-118V-112H-100V-46M-44 -46L-14 -290H14L44 -46M-36 -110H36M-28 -180H28M70 -46V-72H140V-46" /></g> : null}
    </g>
  );
};
const LandRig: React.FC<{ x: number; y: number; s?: number; f: number; bit?: number }> = ({ x, y, s = 1, f, bit = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={10} cy={4} rx={120} ry={10} fill="#000" opacity={0.2} />
    <rect x={-104} y={-52} width={62} height={52} fill="#D9A33A" /><rect x={-96} y={-44} width={18} height={18} fill="#3C6D8E" /><rect x={-70} y={-44} width={18} height={18} fill="#3C6D8E" /><path d="M-110 -52L-73 -78L-36 -52Z" fill="#8E3B26" />
    <g stroke="#2B3340" strokeWidth={8} fill="none" strokeLinejoin="round"><path d="M-52 0L-15 -300H15L52 0" />{[0, 1, 2, 3, 4, 5].map((i) => { const w = (q: number) => 52 - (37 * q) / 6, yy = (q: number) => -50 * q; return <path key={i} strokeWidth={4.5} d={`M${-w(i)} ${yy(i)}L${w(i + 1)} ${yy(i + 1)}M${w(i)} ${yy(i)}L${-w(i + 1)} ${yy(i + 1)}M${-w(i + 1)} ${yy(i + 1)}H${w(i + 1)}`} />; })}</g>
    <rect x={-24} y={-316} width={48} height={18} fill={RED} />
    <rect x={-7} y={-200} width={14} height={150 + bit} fill="#6A7480" /><rect x={-20} y={-206 + 8 * Math.sin(f / 5)} width={40} height={30} fill="#E8A02E" />
    <path d={`M-18 ${-54 + bit}h36l-8 26l-10 12l-10 -12Z`} fill="#4A535E" stroke="#1E242C" strokeWidth={3} />
  </g>
);
export const Cloud: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 0.9 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFF" opacity={o}><ellipse rx={120} ry={30} /><circle cx={-46} cy={-22} r={40} /><circle cx={14} cy={-36} r={54} /><circle cx={70} cy={-16} r={36} /></g>;
/** Sea surface line at y, moving. */
const sea = (x0: number, x1: number, y: number, f: number, a = 8, k = 0) => { let d = `M${x0} ${y}`; for (let x = x0; x <= x1; x += 24) d += `L${x} ${(y + a * Math.sin(x / 62 + f / 12 + k) + a * 0.5 * Math.sin(x / 27 - f / 9 + k)).toFixed(1)}`; return d; };

// ---- wide section, 16 px per km, land on the left, Pacific on the right
const WS = 330;
const wTop = (x: number) => x < 1380 ? WS - 10 - 26 * Math.sin(x / 190) * Math.sin(x / 71) : x > 1840 ? WS + 78 + 5 * Math.sin(x / 40) : mix(WS - 6, WS + 78, ramp(x, 1380, 1840));
const wMoho = (x: number) => mix(890, 508, ramp(x, 1330, 2060)) + 8 * Math.sin(x / 160);
const xs = Array.from({ length: 78 }, (_, i) => -200 + i * 54);
const wCrust = "M" + xs.map((x) => `${x} ${wTop(x).toFixed(1)}`).join("L") + "L" + [...xs].reverse().map((x) => `${x} ${wMoho(x).toFixed(1)}`).join("L") + "Z";
const wLine = curve(xs.filter((_, i) => i % 3 === 0).map((x) => [x, wMoho(x)]));
const Wide: React.FC<{ f: number }> = ({ f }) => {
  const shipX = mix(2080, 2560, ramp(f, T.went - 26, T.pac + 14, Easing.out(Easing.quad)));
  const camX = f < T.thin - 14 ? mix(0, 1640, ramp(f, T.in61 - 2, T.went + 24)) : mix(1640, 860, ramp(f, T.thin - 14, T.thin + 8));
  const z = 1 + 2.3 * ramp(f, T.drill - 4, T.drill + 16, Easing.in(Easing.cubic));
  const px = mix(960, 2560 - camX, ramp(z, 1, 1.4)), glide = (880 - 1700) * ramp(f, T.drill - 4, T.drill + 15), bars = springAt(f, T.thin - 2, 16, 120), draw = ramp(f, 4, 32);
  return (
    <Stage>
      <defs>
        <linearGradient id="mwS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F9BE0" /><stop offset="1" stopColor="#CDEFFA" /></linearGradient>
        <linearGradient id="mwC" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="900"><stop offset="0" stopColor="#C08A50" /><stop offset="1" stopColor="#7A4A2C" /></linearGradient>
        <linearGradient id="mwM" gradientUnits="userSpaceOnUse" x1="0" y1="480" x2="0" y2="1100"><stop offset="0" stopColor="#D8682C" /><stop offset="1" stopColor="#8E2E18" /></linearGradient>
        <linearGradient id="mwW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2FA9D6" /><stop offset="1" stopColor="#0E5E94" /></linearGradient>
        <clipPath id="mwK"><path d={wCrust} /></clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#mwS)" />
      <circle cx={1560} cy={120} r={62} fill="#FFF4C2" /><circle cx={1560} cy={120} r={110} fill="#FFF4C2" opacity={0.3} />
      <g transform={`translate(${px + glide} ${WS}) scale(${z}) translate(${-px} ${-WS})`}>
        <g transform={`translate(${-camX * 0.4} 0)`}><Cloud x={260 + f * 0.4} y={110} s={0.9} /><Cloud x={980 + f * 0.3} y={170} s={0.6} /><Cloud x={1700 + f * 0.3} y={100} s={1} /><Cloud x={2300 + f * 0.3} y={180} s={0.7} /></g>
        <g transform={`translate(${-camX} 0)`}>
          <path d={curve([[-200, 300], [120, 214], [330, 286], [820, 190], [1060, 282], [1300, 260], [1460, 340]]) + "L-200 340Z"} fill="#7FB58A" opacity={0.8} />
          <path d="M700 260L820 190L900 232L860 226L826 214L780 236Z" fill="#FFF" opacity={0.7} />
          <rect x={-200} y={480} width={4400} height={800} fill="url(#mwM)" />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={curve(xs.filter((_, k) => k % 3 === 0).map((x) => [x, wMoho(x) + 40 + i * 62 + 12 * Math.sin(x / 210 + i + f / 40)]))} fill="none" stroke="#FFB45C" strokeWidth={i % 2 ? 4 : 9} opacity={0.24} />)}
          <path d={wCrust} fill="url(#mwC)" />
          <g clipPath="url(#mwK)">{[0.14, 0.28, 0.43, 0.6, 0.78].map((q, i) => <path key={i} d={curve(xs.filter((_, k) => k % 2 === 0).map((x) => [x, mix(wTop(x), wMoho(x), q) + 10 * Math.sin(x / 90 + i * 2)]))} fill="none" stroke={i % 2 ? "#5A3218" : "#E3B377"} strokeWidth={i % 2 ? 4 : 10} opacity={0.38} />)}
            {Array.from({ length: 60 }, (_, i) => { const x = random(`w${i}`) * 1500, y = mix(wTop(x) + 20, wMoho(x) - 10, random(`v${i}`)); return <path key={i} transform={`translate(${x} ${y})`} d={rockPath(`wr${i}`, 9 + 14 * random(`u${i}`), 6)} fill="#4E2C16" opacity={0.22} />; })}</g>
          <path d={"M" + xs.filter((x) => x < 1500).map((x) => `${x} ${wTop(x).toFixed(1)}`).join("L")} fill="none" stroke="#4E9A46" strokeWidth={16} strokeLinejoin="round" />
          {Array.from({ length: 24 }, (_, i) => { const x = 20 + i * 56 + 20 * random(`k${i}`); return Math.abs(x - 620) < 120 ? null : <g key={i} transform={`translate(${x} ${wTop(x)})`}><rect x={-3} y={-16} width={6} height={16} fill="#5B3A1E" /><circle cy={-26} r={13 + 6 * random(`kk${i}`)} fill={i % 2 ? "#3F8A3E" : "#58A64C"} /></g>; })}
          <path d={sea(1420, 4000, WS, f, 6) + `L4000 ${WS + 80}` + "L" + [...xs].reverse().filter((x) => x > 1430 && x < 4000).map((x) => `${x} ${wTop(x).toFixed(1)}`).join("L") + "Z"} fill="url(#mwW)" opacity={0.94} />
          <path d={sea(1430, 4000, WS, f, 6)} fill="none" stroke="#FFF" strokeWidth={5} opacity={0.8} />
          <path d={wLine} fill="none" stroke="#FFF3D0" strokeWidth={15} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {draw > 0.02 ? <path d={wLine} fill="none" stroke={RED} strokeWidth={9} strokeDasharray="34 20" strokeDashoffset={-f * 0.8} opacity={draw} /> : null}
          <LandRig x={620} y={wTop(620)} s={0.86} f={f} bit={-26 + 16 * Math.sin(f / 7)} />
          {/* the target the drill waits for */}
          <g transform={`translate(620 ${wMoho(620)}) scale(${springAt(f, 10, 13, 130) * (1 + 0.06 * Math.sin(f / 6))})`} fill="none"><circle r={52} fill="#FFF" /><circle r={42} stroke={RED} strokeWidth={13} /><circle r={16} fill={RED} /></g>
          <line x1={620} x2={620} y1={wTop(620) + 30} y2={wMoho(620) - 60} stroke="#FFF" strokeWidth={5} strokeDasharray="6 18" strokeDashoffset={-f} opacity={0.85} strokeLinecap="round" />
          <Ship x={shipX} y={WS} s={0.72} f={f} />
          {shipX < 2550 ? <path d={`M${shipX - 160} ${WS + 4}q-60 -16 -130 2`} stroke="#FFF" strokeWidth={9} fill="none" opacity={0.7} strokeLinecap="round" /> : null}
          {/* thick and thin bars */}
          {([[1240, 890], [2240, 508]] as const).map(([x]) => { const a = x === 1240 ? wTop(x) + 8 : wTop(x), b = mix(a, wMoho(x) - 6, bars); return bars > 0 ? <g key={x} opacity={1 - ramp(f, T.drill - 2, T.drill + 6)}><rect x={x - 36} y={a} width={72} height={Math.max(2, b - a)} rx={8} fill="#FFD23C" stroke="#3A1E0C" strokeWidth={6} /><path d={`M${x - 64} ${a}h128M${x - 64} ${b}h128`} stroke="#3A1E0C" strokeWidth={8} strokeLinecap="round" /></g> : null; })}
        </g>
      </g>
    </Stage>
  );
};

// ---- close on the ship; floor at 830, ship at x 880
const FL = 830, SX = 880;
const floorY = (x: number) => FL + 9 * Math.sin(x / 130) + 6 * Math.sin(x / 41);
const floorD = "M" + Array.from({ length: 82 }, (_, i) => `${-100 + i * 26} ${floorY(-100 + i * 26).toFixed(1)}`).join("L");
const Close: React.FC<{ f: number; pipe: number; ghost?: number; bite: number }> = ({ f, pipe, ghost = 0, bite }) => (
  <>
    <defs>
      <linearGradient id="mcS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FA9E8" /><stop offset="1" stopColor="#D8F3FB" /></linearGradient>
      <linearGradient id="mcW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35B4DC" /><stop offset="0.45" stopColor="#14719F" /><stop offset="1" stopColor="#0A3760" /></linearGradient>
      <linearGradient id="mcF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9AE80" /><stop offset="1" stopColor="#8A6A46" /></linearGradient>
      <linearGradient id="mcR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF" stopOpacity="0.32" /><stop offset="1" stopColor="#FFF" stopOpacity="0" /></linearGradient>
    </defs>
    <rect y={-600} width={1920} height={1000} fill="url(#mcS)" />
    <Cloud x={330 + f * 0.3} y={120} s={1} /><Cloud x={1420 + f * 0.25} y={90} s={1.25} /><Cloud x={1770 + f * 0.25} y={210} s={0.6} />
    <path d={sea(-20, 1960, 318, f, 7, 2) + "V420H-20Z"} fill="#5CC4E2" />
    <Ship x={SX} y={326} s={0.84} f={f} ghost={ghost} />
    <path d={sea(-20, 1960, 334, f, 9) + "V900H-20Z"} fill="url(#mcW)" opacity={0.97} />
    <path d={sea(-20, 1960, 334, f, 9)} fill="none" stroke="#FFF" strokeWidth={6} opacity={0.85} />
    {[180, 520, 1040, 1400, 1700].map((x, i) => <path key={i} d={`M${x} 345L${x + 90} 345L${x + 10 + 26 * Math.sin(f / 50 + i)} 760L${x - 170 + 26 * Math.sin(f / 50 + i)} 760Z`} fill="url(#mcR)" />)}
    {Array.from({ length: 16 }, (_, i) => { const g = i < 9 ? 0 : 1, x = ((g ? 1750 : 120) + (g ? -1 : 1) * (f * 1.5 + 34 * (i % 5)) + 2200) % 2200 - 100, y = (g ? 560 : 460) + (i % 4) * 24 + 7 * Math.sin(f / 8 + i); return <path key={i} transform={`translate(${x} ${y}) scale(${g ? -1 : 1} 1)`} d="M16 0Q0 -11 -14 0L-24 -8V8L-14 0Q0 11 16 0Z" fill={g ? "#8FD5E8" : "#FFC24A"} opacity={0.85} />; })}
    <path d={floorD + "V1500H-100Z"} fill="url(#mcF)" /><path d={floorD} fill="none" stroke="#EAD6AC" strokeWidth={8} />
    {Array.from({ length: 26 }, (_, i) => { const x = random(`fr${i}`) * 1900; return <path key={i} transform={`translate(${x} ${floorY(x) + 3 + 40 * random(`fy${i}`)})`} d={rockPath(`fb${i}`, 8 + 20 * random(`fz${i}`), 7)} fill={i % 2 ? "#6E5436" : "#A98C60"} />; })}
    {pipe > 0 ? <g opacity={1 - ghost}><line x1={SX} x2={SX} y1={330} y2={mix(330, floorY(SX) + 18, pipe)} stroke="#0B2036" strokeWidth={17} /><line x1={SX - 2} x2={SX - 2} y1={330} y2={mix(330, floorY(SX) + 18, pipe)} stroke="#E6EDF2" strokeWidth={8} strokeDasharray="38 5" strokeDashoffset={-f * 6} />
      <path transform={`translate(${SX} ${mix(330, floorY(SX) + 18, pipe)})`} d="M-22 -26h44l-8 28l-14 14l-14 -14Z" fill="#E8A02E" stroke="#2A1C08" strokeWidth={4} /></g> : null}
    {f >= bite && f < bite + 80 ? Array.from({ length: 26 }, (_, i) => { const k = clamp01((f - bite - random(`b${i}`) * 26) / 40), a = -Math.PI * random(`ba${i}`), r = 170 * random(`bb${i}`) * Math.sqrt(k); return k > 0 && k < 1 ? <circle key={i} cx={SX + Math.cos(a) * r} cy={floorY(SX) + Math.sin(a) * r * 0.75} r={10 + 34 * k} fill="#DCC69A" opacity={0.55 * (1 - k)} /> : null; })  : null}
  </>
);

// ---- down the hole: seafloor at 190, true scale once pulled back (5.5 km of crust = 720 px)
const HY = 190, HX = 880, KM = 720 / 5500;
const Hole: React.FC<{ f: number; z: number; depth: number }> = ({ f, z, depth }) => {
  const s = KM * z, y = (m: number) => HY + m * s, w = mix(16, 62, clamp01((z - 1) / 15)), end = y(depth);
  return (
    <>
      <defs><linearGradient id="mhl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6B5A4E" /><stop offset="1" stopColor="#3E3236" /></linearGradient><linearGradient id="mhl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0702E" /><stop offset="1" stopColor="#8E2E18" /></linearGradient></defs>
      <rect width={1920} height={HY + 20} fill="#0E4A78" /><rect width={1920} height={HY * 0.6} fill="#0A3760" opacity={0.5} />
      <Motes seed="mar" n={26} f={f} color="#BFE6F5" size={4} opacity={0.6} bottom={HY} dy={0.4} />
      <rect y={HY} width={1920} height={1200} fill="url(#mhl)" />
      {/* basalt columns and layers, fixed in metres */}
      {[400, 700, 1100, 1600, 2200, 2900, 3700, 4600].map((m, i) => y(m) < 1200 ? <path key={m} d={curve(Array.from({ length: 13 }, (_, k) => [k * 170 - 60, y(m) + 14 * Math.sin(k * 1.4 + i)]))} fill="none" stroke={i % 2 ? "#8D7A6C" : "#2A2024"} strokeWidth={i % 2 ? 6 : 12} opacity={0.45} /> : null)}
      {Array.from({ length: 80 }, (_, i) => { const m = 190 + 5200 * random(`cm${i}`) ** 2, yy = y(m); return yy < 1150 ? <path key={i} transform={`translate(${random(`cx${i}`) * 1920} ${yy})`} d={rockPath(`cr${i}`, 16 + 34 * random(`cs${i}`), 7)} fill={i % 2 ? "#85705F" : "#2C2226"} opacity={0.3} /> : null; })}
      {y(5500) < 1150 ? <><rect y={y(5500)} width={1920} height={600} fill="url(#mhl2)" /><line x1={0} x2={1920} y1={y(5500)} y2={y(5500)} stroke="#FFF3D0" strokeWidth={14} /><line x1={0} x2={1920} y1={y(5500)} y2={y(5500)} stroke={RED} strokeWidth={8} strokeDasharray="34 20" /></> : null}
      {/* soft mud on top, 170 m of it */}
      <rect y={HY} width={1920} height={170 * s} fill="#C6AA7C" />
      {[0.25, 0.5, 0.75].map((q, i) => <path key={q} d={curve(Array.from({ length: 13 }, (_, k) => [k * 170 - 60, HY + 170 * s * q + 6 * Math.min(1, s) * Math.sin(k * 2 + i * 3)]))} fill="none" stroke="#97794C" strokeWidth={Math.min(7, s * 2 + 1)} opacity={0.5} />)}
      <rect y={HY - 5} width={1920} height={10} fill="#EAD6AC" />
      {/* hole, pipe, bit */}
      <rect x={HX - w / 2} y={HY - 6} width={w} height={end - HY + 6} fill="#120C0C" />
      <rect x={HX - w * 0.2} y={-10} width={w * 0.4} height={end + 6} fill="#DDE5EA" /><rect x={HX + w * 0.04} y={-10} width={w * 0.16} height={end + 6} fill="#7F8D98" />
      <path transform={`translate(${HX} ${end}) scale(${w / 62})`} d="M-29 -34h58l-8 30l-21 18l-21 -18Z" fill="#E8A02E" stroke="#2A1C08" strokeWidth={4} />
      {depth < 183 && depth > 0 ? Array.from({ length: 12 }, (_, i) => { const k = (f / 14 + i / 12) % 1, d = i % 2 ? 1 : -1; return <circle key={i} cx={HX + d * (20 + 60 * k * random(`sp${i}`))} cy={end - 60 * k + 40 * k * k} r={6 * (1 - k) + 2} fill="#FFD98A" opacity={1 - k} />; }) : null}
    </>
  );
};

const Bill: React.FC<{ id: string; side: -1 | 0 | 1 }> = ({ id, side }) => (
  <g clipPath={side ? `url(#${id}${side})` : undefined}>
    <rect x={-400} y={-180} width={800} height={360} rx={14} fill="#CFE3BE" stroke="#2F5E3A" strokeWidth={8} /><rect x={-370} y={-150} width={740} height={300} rx={8} fill="none" stroke="#4C8456" strokeWidth={5} />
    {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M-360 ${-138 + i * 20}q90 ${i % 2 ? 14 : -14} 180 0t180 0t180 0t180 0`} fill="none" stroke="#4C8456" strokeWidth={2} opacity={0.35} />)}
    <ellipse rx={120} ry={128} fill="#E6F0D8" stroke="#2F5E3A" strokeWidth={6} />
    <path d="M44 -52C30 -84 -46 -84 -46 -40C-46 6 48 -8 48 42C48 86 -40 88 -52 50M0 -106V106" fill="none" stroke="#2F5E3A" strokeWidth={17} strokeLinecap="round" />
    {[[-300, 0], [300, 0]].map(([x]) => <circle key={x} cx={x} r={42} fill="#B4D2A2" stroke="#4C8456" strokeWidth={5} />)}
  </g>
);

// ---- every hole on Earth, 17.1 px per km
const LY = 250, LM = 850, K = 600 / 35;
const HOLES = Array.from({ length: 21 }, (_, i) => ({ x: 150 + i * 81 + 24 * random(`lx${i}`), d: i === 12 ? 12.3 : 1.2 + 8.2 * random(`ld${i}`) ** 1.3 }));
const lTop = (x: number) => LY + 7 * Math.sin(x / 95) + 5 * Math.sin(x / 38);
const LTOP = "M" + Array.from({ length: 82 }, (_, i) => `${-100 + i * 26} ${lTop(-100 + i * 26).toFixed(1)}`).join("L");
const RINGS = [0, 13, 26, 39, 52, 65, 78];
const Line: React.FC<{ f: number }> = ({ f }) => {
  const lift = ramp(f, T.so, T.so + 30, Easing.in(Easing.cubic)), dark = ramp(f, T.so + 4, T.quakes - 4), cam = ramp(f, T.so + 8, T.quakes + 24), sc = mix(1, 0.62, cam);
  const src = [560, 560], q = T.quakes;
  return (
    <>
      <defs>
        <linearGradient id="mlS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FB3EA" /><stop offset="1" stopColor="#DDF4FA" /></linearGradient>
        <linearGradient id="mlC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C68F55" /><stop offset="1" stopColor="#74452A" /></linearGradient>
        <linearGradient id="mlM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0702E" /><stop offset="0.5" stopColor="#8E2E18" /><stop offset="1" stopColor="#5A1A16" /></linearGradient>
        <radialGradient id="mlQ"><stop offset="0" stopColor="#FFF4C8" /><stop offset="0.3" stopColor="#FFB347" stopOpacity="0.8" /><stop offset="1" stopColor="#FF6A2A" stopOpacity="0" /></radialGradient>
        {RINGS.map((d, i) => { const r = Math.max(0, (f - q - d) * 15 + 20); return <clipPath key={i} id={`mlr${i}`}><path clipRule="evenodd" d={`M${src[0] - r} ${src[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${src[0] - r * 0.8 + 10} ${src[1]}a${Math.max(1, r * 0.8 - 10)} ${Math.max(1, r * 0.8 - 10)} 0 1 0 ${2 * Math.max(1, r * 0.8 - 10)} 0a${Math.max(1, r * 0.8 - 10)} ${Math.max(1, r * 0.8 - 10)} 0 1 0 ${-2 * Math.max(1, r * 0.8 - 10)} 0Z`} /></clipPath>; })}
      </defs>
      <rect width={1920} height={1080} fill="url(#mlS)" />
      <Cloud x={420 + f * 0.2} y={90} s={0.8} /><Cloud x={1330 + f * 0.2} y={110} s={1} />
      <g transform={`translate(${960 * (1 - sc)} ${-LY * sc + mix(LY, 200, cam)}) scale(${sc})`}>
        <path d={LTOP.replace("M-100", "M-900") + "L2900 250V1100H-900Z"} fill="url(#mlC)" />
        <rect x={-900} y={LM} width={3800} height={1400} fill="url(#mlM)" />
        {[60, 130, 210, 300, 390, 480].map((y, i) => <path key={y} d={curve(Array.from({ length: 24 }, (_, k) => [k * 165 - 900, LY + y + 12 * Math.sin(k * 1.2 + i * 2)]))} fill="none" stroke={i % 2 ? "#4E2C16" : "#E9BE86"} strokeWidth={i % 2 ? 5 : 12} opacity={0.3} />)}
        <path d={LTOP.replace("M-100", "M-900") + "L2900 250"} fill="none" stroke="#4E9A46" strokeWidth={16} strokeLinejoin="round" />
        <line x1={-900} x2={2900} y1={LM} y2={LM} stroke="#FFF3D0" strokeWidth={16 + 10 * hit(f, T.ever + 4, 10)} /><line x1={-900} x2={2900} y1={LM} y2={LM} stroke={RED} strokeWidth={9} strokeDasharray="34 20" strokeDashoffset={-f} />
        {HOLES.map((h, i) => {
          const g = ramp(f, T.day - 3 + i * 1.1, T.nobody + i * 1.1, Easing.out(Easing.cubic)), top = lTop(h.x), k = i === 12;
          return <g key={i} opacity={1 - ramp(f, T.so + 14, T.so + 34) * 0.4}>
            <rect x={h.x - (k ? 9 : 6)} y={top} width={k ? 18 : 12} height={h.d * K * g} fill={k ? "#FFD23C" : "#1C100A"} stroke={k ? "#1C100A" : "none"} strokeWidth={4} />
            {k ? null : <rect x={h.x - 2} y={top - lift * 700} width={4} height={h.d * K * g} fill="#C9D2D8" />}
            <g transform={`translate(${h.x} ${top - lift * (520 + 160 * random(`li${i}`))}) scale(${k ? 1.25 : 1})`} stroke="#2B3340" strokeWidth={4} fill="none"><path d="M-17 0L-5 -74H5L17 0M-14 -20L10 -44M14 -20L-10 -44M-14 -20H14M-10 -44H10" /><rect x={-9} y={-82} width={18} height={9} fill={RED} stroke="none" /></g>
          </g>;
        })}
      </g>
      {dark > 0 ? <>
        <rect y={204} width={1920} height={900} fill="#120A18" opacity={dark * 0.9} /><rect width={1920} height={208} fill="#1C2C50" opacity={dark * 0.78} />
        {RINGS.map((d, i) => { const r = (f - q - d) * 15 + 20; return r > 20 && r < 1700 ? <g key={i} clipPath={`url(#mlr${i})`} opacity={1 - r / 1900}><Deep f={f} /></g> : null; })}
        {RINGS.map((d, i) => { const r = (f - q - d) * 15 + 20; return r > 20 && r < 1700 ? <circle key={i} cx={src[0]} cy={src[1]} r={r} fill="none" stroke="#FFE9B0" strokeWidth={9 * (1 - r / 1800)} opacity={1 - r / 1800} /> : null; })}
        <rect y={-10} width={1920} height={216} fill="#1C2C50" opacity={dark} />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={random(`st${i}`) * 1920} cy={random(`su${i}`) * 170} r={1.5 + 2.5 * random(`sv${i}`)} fill="#FFF" opacity={dark * (0.5 + 0.4 * Math.sin(f / 9 + i))} />)}
        <path d="M0 206H1920" stroke="#5E8A5C" strokeWidth={10} opacity={dark} />
        {f >= q - 3 ? <circle cx={src[0]} cy={src[1]} r={70 + 60 * hit(f, q, 10) + 8 * Math.sin(f / 4)} fill="url(#mlQ)" /> : null}
        {/* listening stations */}
        {[180, 560, 960, 1360, 1740].map((x, i) => { const at = q + Math.hypot(x - src[0], 206 - src[1]) / 15, on = Math.max(...RINGS.map((d) => hit(f, at + d, 5))); return <g key={x} opacity={dark} transform={`translate(${x} 204)`}><circle cy={-26} r={30 + 50 * on} fill="#FFE08A" opacity={0.6 * on} /><path d="M-30 0L0 -54L30 0Z" fill={on > 0.2 ? "#FFE08A" : "#D9E4F2"} stroke="#0E1428" strokeWidth={5} strokeLinejoin="round" /><path d={`M-14 -12L-5 ${-12 - 14 * on * Math.sin(f)}L4 ${-12 + 14 * on * Math.sin(f)}L14 -12`} stroke="#0E1428" strokeWidth={4} fill="none" /></g>; })}
      </> : null}
    </>
  );
};
/** What the waves uncover: the layers below, in bright colour. */
const Deep: React.FC<{ f: number }> = ({ f }) => (
  <>
    <rect y={200} width={1920} height={900} fill="#C68F55" />
    {[[430, "#E8772E"], [610, "#C4521F"], [760, "#A93A22"], [900, "#FFC23C"], [1010, "#FFF3CF"]].map(([y, col], i) => <g key={i}><path d={`M-200 ${Number(y) + 130}Q960 ${Number(y) - 130} 2120 ${Number(y) + 130}V1300H-200Z`} fill={col as string} /><path d={`M-200 ${Number(y) + 130}Q960 ${Number(y) - 130} 2120 ${Number(y) + 130}`} fill="none" stroke="#FFF6D8" strokeWidth={7} /></g>)}
    {Array.from({ length: 24 }, (_, i) => <path key={i} transform={`translate(${random(`dx${i}`) * 1920} ${260 + random(`dy${i}`) * 700})`} d={rockPath(`dr${i}`, 14 + 24 * random(`dz${i}`), 7)} fill="#3A1208" opacity={0.2 + 0.05 * Math.sin(f / 9)} />)}
  </>
);

export const Mohole: React.FC = () => {
  const f = useCurrentFrame();
  const toHole = ramp(f, T.got - 6, T.got + 14), back = ramp(f, T.few - 6, T.few + 12);
  const zoomOut = ramp(f, T.n1 + 8, T.n1 + 36), z = Math.exp(mix(Math.log(20), 0, zoomOut));
  const depth = 183 * ramp(f, T.n0, T.n1 - 2, Easing.out(Easing.quad));
  const inClose = ramp(f, T.drill + 8, T.drill + 16), toLine = ramp(f, T.day - 8, T.day + 10);
  const tilt = f < T.few + 12 ? mix(0, 1, f < T.few - 6 ? toHole : 1 - back) : 0;
  const pipe = f < T.got + 40 ? ramp(f, T.drill + 9, T.sea, Easing.in(Easing.quad)) : 1;
  const billIn = springAt(f, T.few + 14, 16, 90), snip = T.cut - 2, part = ramp(f, snip, snip + 26, Easing.in(Easing.quad)), sx = mix(1500, -40, ramp(f, T.money - 6, snip + 2, Easing.inOut(Easing.quad)));
  const open = 24 * Math.abs(Math.cos((f - snip) / 4.2)) * (f < snip ? 1 : 0.25);
  return (
    <>
      <Fill bg="#2F9BE0" />
      {f < T.drill + 17 ? <Wide f={f} /> : null}
      {f > T.drill + 7 && f < T.day + 11 ? (
        <Stage opacity={inClose}>
          <g transform={`translate(0 ${-tilt * (FL - HY) - toLine * 1100})`}>
            <Close f={f} pipe={pipe} bite={T.sea - 2} ghost={ramp(f, snip + 4, snip + 18)} />
          </g>
        </Stage>
      ) : null}
      {toHole > 0 && back < 1 ? <Stage style={{ clipPath: `inset(${(f < T.few - 6 ? 1 - toHole : back) * (FL - HY) + HY - 8}px 0 0 0)` }}><g transform={`translate(0 ${(f < T.few - 6 ? 1 - toHole : back) * (FL - HY)})`}><Hole f={f} z={z} depth={depth} /></g></Stage> : null}
      {zoomOut > 0.4 && f < T.few ? <Stage opacity={ramp(zoomOut, 0.5, 0.9)}><line x1={HX} x2={HX} y1={HY + 60} y2={mix(HY + 60, 878, ramp(zoomOut, 0.5, 1))} stroke="#FFF" strokeWidth={16} /><line x1={HX} x2={HX} y1={HY + 60} y2={mix(HY + 60, 878, ramp(zoomOut, 0.5, 1))} stroke={RED} strokeWidth={9} strokeDasharray="26 16" strokeDashoffset={-f * 1.5} /><path d={`M${HX - 26} 852L${HX} 884L${HX + 26} 852`} stroke="#FFF" strokeWidth={14} fill="none" strokeLinecap="round" /></Stage> : null}
      {f > T.few + 12 && f < T.day + 14 ? (
        <Stage>
          <defs><clipPath id="mb-1"><path d="M-500 -300H6L-14 -150L10 -70L-12 20L8 110L-6 300H-500Z" /></clipPath><clipPath id="mb1"><path d="M500 -300H6L-14 -150L10 -70L-12 20L8 110L-6 300H500Z" /></clipPath></defs>
          <g transform={`translate(880 ${mix(1500, 560, billIn) + toLine * 500})`}>
            {[-9, 7].map((r, i) => <g key={r} transform={`translate(${r * 9 * -1 + part * (i ? 500 : -500)} ${part * 620}) rotate(${r + part * (i ? 50 : -50)}) scale(0.94)`}><Bill id="mb" side={0} /></g>)}
            {([-1, 1] as const).map((s) => <g key={s} transform={`translate(${s * part * 380} ${part * part * 560}) rotate(${s * part * 38})`}><Bill id="mb" side={s} /></g>)}
          </g>
          {f > T.money - 8 && part < 0.9 ? <g transform={`translate(${880 + 10} ${560 + 190 + sx * 0.45}) rotate(-90) scale(0.8)`} opacity={1 - ramp(part, 0.5, 0.9)}>
            {[1, -1].map((s) => <g key={s} transform={`rotate(${s * open})`}><path d={`M0 0L330 ${-s * 4}L322 ${s * 14}L0 ${s * 26}Z`} fill={s > 0 ? "#DCE4EA" : "#B4C0CA"} stroke="#4A5662" strokeWidth={4} /><path d={`M0 ${s * 6}L-120 ${-s * 40}`} stroke={RED} strokeWidth={28} strokeLinecap="round" /><ellipse cx={-172} cy={-s * 62} rx={66} ry={44} fill="none" stroke={RED} strokeWidth={26} transform={`rotate(${s * 18} -172 ${-s * 62})`} /></g>)}
            <circle r={15} fill="#4A5662" />
          </g> : null}
        </Stage>
      ) : null}
      {f > T.day - 9 ? <Stage style={{ transform: `translateY(${(1 - toLine) * 1080}px)` }}><Line f={f} /></Stage> : null}

      <Chip x={740} y={840} at={-6} out={T.in61 + 2} size={64} bg={RED} align="left">THE MOHO</Chip>
      <Chip x={420} y={150} at={T.y61 - 2} out={T.thin - 12} size={150} serif fg="#0D3A66" bg="#FFF6DC">1961</Chip>
      <Chip x={330} y={640} at={T.thin} out={T.drill - 4} size={66} fg="#3A1E0C" bg="#FFD23C" align="right">THICK</Chip>
      <Chip x={1450} y={458} at={T.thin + 12} out={T.drill - 4} size={66} fg="#3A1E0C" bg="#FFD23C" align="left">THIN</Chip>
      {f > T.drill + 14 && f < T.got + 4 ? <Stage opacity={1 - ramp(f, T.got - 2, T.got + 4)}><path d={`M1190 346V${mix(346, 816, pipe)}M1164 346h52M1164 ${mix(346, 816, pipe)}h52`} stroke="#FFF" strokeWidth={8} fill="none" strokeLinecap="round" /></Stage> : null}
      <Chip x={1230} y={580} at={T.sea - 8} out={T.got - 2} size={84} align="left" fg="#0D3A66" bg="#FFFFFF">3.6 km</Chip>
      <Chip x={1230} y={670} at={T.sea - 3} out={T.got - 2} size={40} align="left" fg="#FFFFFF" bg="#0D3A66">OF WATER</Chip>
      <Chip x={1000} y={mix(470, 268, zoomOut)} at={T.n0 - 4} out={T.few - 6} size={mix(210, 96, zoomOut)} align="left" fg="#1E1210" bg="#FFD23C">{`${Math.round(depth)} m`}</Chip>
      <Chip x={950} y={610} at={T.n1 + 26} out={T.few - 6} size={62} align="left" bg={RED}>STILL TO GO</Chip>
      <Chip x={1720} y={842} at={T.n1 + 28} out={T.few - 6} size={44} fg="#7A1610" bg="#FFF3D0">MOHO</Chip>
      <Chip x={HOLES[12].x + 40} y={420} at={T.nobody - 2} out={T.so - 2} size={48} align="left" fg="#1E1210" bg="#FFD23C">KOLA 12.3 km</Chip>
      <Chip x={1730} y={796} at={T.day + 16} out={T.so - 2} size={48} fg="#7A1610" bg="#FFF3D0">MOHO</Chip>
      <Chip x={800} y={690} at={T.ever - 8} out={T.so + 2} size={128} stamp rot={-7} fg="#FFFFFF" border="#FFFFFF" bg={RED}>NOBODY YET</Chip>
    </>
  );
};
