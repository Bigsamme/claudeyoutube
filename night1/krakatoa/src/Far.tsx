import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Ash, Mount, Palm, SeaLines } from "./bits";
import { cue, cueEnd, len } from "./film";
import { GaugeInner } from "./Gauge";
import { aeqd, clamp01, coast, d, H, hit, KRAK, LAX, Limbs, Man, mix, num, NYC, out3, POSE, Pt, ramp, RingWipe, RODR, Rose, rough, S, serif, shake, springAt, T, USA, W } from "./kit";

const c = (p: string) => cue("far", p), e = (p: string) => cueEnd("far", p);
const LOOK = c("Now look"), ROD = c("On the island"), K0 = c("four thousand eight hundred"), K1 = e("four thousand eight hundred"), HEARD = c("people heard"), THEY = c("They thought"), GUNS = c("guns"), THAT = c("That's farther"), NY = c("New York"), LA = c("Los Angeles"), SPD = c("And at the speed"), H4 = c("four hours"), END = len("far");
const ROT = -72; // map turned so that Krakatoa -> Rodrigues runs down the frame
const FULL = { x: 545, y: 390, k: 0.182 }; // px per km when pulled back
const inUsa = (f: number) => ramp(f, THAT - 6, THAT + 5), outUsa = (f: number) => ramp(f, SPD - 1, SPD + 10);

/** Bright chart of the Indian Ocean. ring: km the sound has gone. */
const Chart: React.FC<{ f: number; v: { x: number; y: number; k: number }; ring: number; line?: number; pulse?: number }> = ({ f, v, ring, line = 0, pulse = 0 }) => {
  const pr = aeqd({ c: KRAK, ...v, rot: ROT }), far = Math.min(16000, 2300 / v.k), land = coast(pr, KRAK, far), K = pr(KRAK), R = pr(RODR), r = ring * v.k;
  const graticule = [-60, -45, -30, -15, 0, 15, 30, 45].map((la) => d(Array.from({ length: 28 }, (_, i): Pt => pr([30 + i * 5, la])), false)).join("") + Array.from({ length: 10 }, (_, i) => d(Array.from({ length: 24 }, (_, j): Pt => pr([30 + i * 15, -60 + j * 5])), false)).join("");
  const isle = rough([[63.33, -19.68], [63.37, -19.665], [63.44, -19.668], [63.5, -19.69], [63.49, -19.73], [63.42, -19.76], [63.35, -19.74]], 0.03, 0.012, "rod").map(([lo, la]): Pt => [lo, la]);
  const big = 1 + 0.12 * pulse, s = Math.max(1, v.k / 0.9);
  return (
    <S>
      <defs><radialGradient id="chsea" cx="50%" cy="38%" r="80%"><stop offset="0" stopColor="#7FE6DC" /><stop offset="0.5" stopColor="#38C0CC" /><stop offset="1" stopColor="#1592B4" /></radialGradient><linearGradient id="chland" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF3CF" /><stop offset="1" stopColor="#E7C98C" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#chsea)" />
      <path d={graticule} fill="none" stroke="#E9FFFB" strokeOpacity={0.35} strokeWidth={2.5} />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${random(`cx${i}`) * W + Math.sin(f / 18 + i) * 9} ${random(`cy${i}`) * H} q 14 -11 28 0 q 14 11 28 0`} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={3.5} strokeLinecap="round" />)}
      <path d={land} fill="none" stroke="#D9FFF6" strokeOpacity={0.45} strokeWidth={26} strokeLinejoin="round" />
      <path d={land} transform="translate(6 11)" fill="#0B6E86" opacity={0.45} /><path d={land} fill="url(#chland)" stroke="#B98A45" strokeWidth={4} strokeLinejoin="round" />
      {ring > 0 ? <><circle cx={K[0]} cy={K[1]} r={r} fill="#FFE27A" opacity={0.17} />{Array.from({ length: 12 }, (_, i) => { const q = r - i * 74 - ((f * 5) % 74) + 74 * (i ? 1 : 0); return i && q > 10 && q < r ? <circle key={i} cx={K[0]} cy={K[1]} r={q} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.6 * (1 - i / 12)} /> : null; })}<circle cx={K[0]} cy={K[1]} r={Math.max(0, r - 14)} fill="none" stroke="#FFC22E" strokeOpacity={0.5} strokeWidth={34} /><circle cx={K[0]} cy={K[1]} r={r} fill="none" stroke="#E8341C" strokeWidth={11} /></> : null}
      {line > 0 ? <><path d={`M ${K[0]} ${K[1]} L ${mix(K[0], R[0], line)} ${mix(K[1], R[1], line)}`} stroke="#8E1B10" strokeWidth={15} strokeLinecap="round" /><path d={`M ${K[0]} ${K[1]} L ${mix(K[0], R[0], line)} ${mix(K[1], R[1], line)}`} stroke="#FFF3CF" strokeWidth={5} strokeDasharray="22 20" strokeLinecap="round" /></> : null}
      <Mount x={K[0]} y={K[1] + 24} w={130 * Math.min(2.4, s ** 0.5)} h={78 * Math.min(2.4, s ** 0.5)} f={f} id="chm" />
      <g transform={`translate(${R[0]} ${R[1]}) scale(${big})`}><circle r={46 + 30 * pulse} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.4 + pulse * 0.6} /></g>
      <path d={d(v.k < 3 ? isle.map(([lo, la]): Pt => { const p = pr([lo, la]); const g = Math.max(1, 2.6 / v.k); return [R[0] + (p[0] - R[0]) * g, R[1] + (p[1] - R[1]) * g]; }) : isle.map(pr))} fill="#4FA052" stroke="#FFF3CF" strokeWidth={6} strokeLinejoin="round" />
    </S>
  );
};

/** Land and sea of the map seen first: pull back, rings, Rodrigues, then dive into it. */
const MapA: React.FC<{ f: number }> = ({ f }) => {
  const b = ramp(f, LOOK - 2, e("how far"), (t) => 1 - (1 - t) ** 2.4), dive = ramp(f, HEARD - 13, HEARD + 2, (t) => t * t * t), pr0 = aeqd({ c: KRAK, ...FULL, rot: ROT }), R0 = pr0(RODR);
  const k = Math.exp(mix(Math.log(2.6), Math.log(FULL.k), b)) * Math.exp(dive * 3.4), ry = R0[1], a = dive > 0 ? FULL.k ? k / FULL.k : 1 : 1;
  const v = { x: dive > 0 ? R0[0] - (R0[0] - FULL.x) * a : mix(540, FULL.x, b), y: dive > 0 ? ry - (ry - FULL.y) * a : mix(760, FULL.y, b), k };
  const ring = f < ROD ? mix(120, 1150, ramp(f, LOOK, ROD, (t) => t)) : mix(1150, 4800, ramp(f, ROD, K1, (t) => t)), hitR = hit(f, K1, 10);
  return (
    <AbsoluteFill>
      <Chart f={f} v={v} ring={ring} line={ramp(f, K0 - 26, K1, (t) => t)} pulse={hitR} />
      {b > 0.9 && dive < 0.05 ? <>
        <S><Rose x={905} y={1470} r={96} rot={ROT} ink="#0B4C5E" paper="#EFFFF8" /></S>
        <T x={540} y={235} size={76} at={ROD - 16} color="#FFFFFF" edge="#8E1B10" w={14}>KRAKATOA</T>
        <T x={540} y={ry + 118} size={92} at={c("Rodrigues")} color="#FFFFFF" edge="#0B4C5E" w={15}>RODRIGUES</T>
        {f > K0 - 24 ? <T x={FULL.x} y={790} size={190} at={K0 - 22} color="#8E1B10" edge="#FFF6DC" w={20} font={serif}>{num(4800 * ramp(f, K0 - 20, K1 - 2, (t) => t))} km</T> : null}
      </> : null}
    </AbsoluteFill>
  );
};

const SCOPE: Limbs = { al: [-108, -128], ar: [-104, -134], ll: [8, 0], lr: [-10, 0], lean: 2, head: -8 };
/** Beach on Rodrigues: everybody lifts their head, then the man with the telescope imagines warships. */
const Beach: React.FC<{ f: number }> = ({ f }) => {
  const cam = ramp(f, THEY - 8, THEY + 10), hear = f > HEARD + 7, arc = (i: number) => ((f - HEARD + i * 11) % 44) / 44, th = springAt(f, THEY + 4, 14, 120), shots = [c("firing"), c("their") + 2, GUNS], flash = shots.reduce((m, q) => Math.max(m, hit(f, q, 5)), 0), [sx, sy] = shake(f, GUNS, 9, 6);
  const P = (x: number, y: number, h: number, i: number, jk: string, flip?: boolean, hat = true) => { const up = springAt(f, HEARD + 5 + i * 5, 9, 210); return <Man x={x} y={y - 26 * up * (1 - ramp(f, HEARD + 12 + i * 5, HEARD + 22 + i * 5))} h={h} p={up > 0.4 ? POSE.hear : { ...POSE.stand, head: 14, lean: 5 }} flip={flip} t={f + i * 9} jacket={jk} hat={hat} />; };
  return (
    <AbsoluteFill style={{ translate: `${sx}px ${sy}px` }}>
      <AbsoluteFill style={{ transformOrigin: "300px 1420px", scale: `${1 + 0.28 * cam}`, translate: `0px ${-50 * cam}px` }}>
        <S>
          <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1FA3D6" /><stop offset="0.7" stopColor="#8FE0E8" /><stop offset="1" stopColor="#FFF1CC" /></linearGradient><linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C8FB4" /><stop offset="0.6" stopColor="#35C6CF" /><stop offset="1" stopColor="#A8F2E2" /></linearGradient><linearGradient id="bsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0C2" /><stop offset="1" stopColor="#DDB06A" /></linearGradient><clipPath id="bsc"><rect x={-300} y={-300} width={1700} height={1160} /></clipPath></defs>
          <rect x={-300} y={-400} width={1700} height={1270} fill="url(#bsky)" /><circle cx={880} cy={230} r={86} fill="#FFFBE0" /><circle cx={880} cy={230} r={150} fill="#FFFBE0" opacity={0.3} />
          {[[190, 300, 1], [620, 480, 0.7], [980, 610, 0.8]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + f * 0.5} ${y}) scale(${s})`} fill="#fff" opacity={0.9}><ellipse rx={150} ry={34} /><circle cx={-50} cy={-28} r={48} /><circle cx={26} cy={-44} r={62} /><circle cx={84} cy={-14} r={38} /></g>)}
          <g clipPath="url(#bsc)">{[0, 1, 2, 3].map((i) => <circle key={i} cx={700} cy={860} r={60 + arc(i) * 1050} fill="none" stroke="#FFFFFF" strokeWidth={9 + arc(i) * 16} opacity={0.75 * (1 - arc(i)) * (1 - cam * 0.7)} />)}</g>
          <rect x={-300} y={858} width={1700} height={500} fill="url(#bsea)" /><SeaLines y0={862} y1={1240} f={f} n={60} op={0.55} />
          <path d={`M -300 1230 Q 100 ${1150 + 8 * Math.sin(f / 12)} 480 ${1218 + 10 * Math.sin(f / 12)} T 1400 1190 V 2300 H -300 Z`} fill="#fff" opacity={0.85} /><path d={`M -300 1254 Q 100 ${1176 + 6 * Math.sin(f / 12)} 480 1246 T 1400 1216 V 2300 H -300 Z`} fill="url(#bsand)" />
          {Array.from({ length: 46 }, (_, i) => <ellipse key={i} cx={random(`gx${i}`) * 1100} cy={1300 + random(`gy${i}`) * 600} rx={7 + random(`gr${i}`) * 12} ry={4} fill="#B98A45" opacity={0.35} />)}
          <Palm x={60} y={1330} h={720} f={f} /><Palm x={1010} y={1330} h={560} f={f + 30} flip />
          <path d="M 560 1330 Q 700 1376 880 1322 L 850 1390 Q 710 1412 594 1388 Z" fill="#8A4B25" /><path d="M 552 1326 Q 700 1372 888 1318" fill="none" stroke="#F2C27A" strokeWidth={9} strokeLinecap="round" />
          {[[320, 1520, 360], [600, 1470, 300], [800, 1530, 340]].map(([x, y, h]) => <ellipse key={x} cx={x + 40} cy={y + 2} rx={h * 0.32} ry={14} fill="#7A5320" opacity={0.3} />)}
          {P(600, 1470, 300, 1, "#8A5AA8", false)}{P(800, 1530, 340, 2, "#2F7D8C", true, false)}
          {cam < 0.5 ? P(320, 1520, 360, 0, "#F26B2A") : <Man x={320} y={1520} h={360} p={SCOPE} t={f} hold={<g transform="translate(14 -173) rotate(-9)"><rect x={0} y={-6} width={42} height={12} fill="#7A4E14" /><rect x={40} y={-8} width={38} height={16} fill="#D9A842" /><rect x={76} y={-10} width={32} height={20} fill="#8A5E1C" /><rect x={104} y={-12} width={8} height={24} fill="#FFE39A" /></g>} />}
          {hear ? [320, 600, 800].map((x, i) => { const y = [1165, 1175, 1198][i], q = f - HEARD - 7 - i * 5; return q > 0 && q < 24 ? <g key={x} opacity={1 - q / 24} stroke="#E8341C" strokeWidth={9} strokeLinecap="round">{[-35, 0, 35].map((a) => <line key={a} x1={x} y1={y - 26} x2={x} y2={y - 58} transform={`rotate(${a} ${x} ${y + 20})`} />)}</g> : null; }) : null}
        </S>
      </AbsoluteFill>
      {th > 0 ? <S>
        <g transform={`translate(560 480) scale(${0.3 + 0.7 * th})`} opacity={Math.min(1, th * 2)}>
          <g fill="#0B4C5E" opacity={0.25} transform="translate(8 18)"><ellipse rx={450} ry={300} /></g>
          <g fill="#FFFFFF">{[[-300, -120, 170], [-130, -210, 180], [80, -230, 190], [290, -130, 180], [340, 60, 160], [200, 190, 170], [-20, 220, 170], [-230, 180, 170], [-360, 50, 150]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y + Math.sin(f / 14 + i) * 5} r={r} />)}<ellipse rx={400} ry={260} /></g>
          <clipPath id="thc"><ellipse rx={425} ry={305} /></clipPath>
          <g clipPath="url(#thc)"><rect x={-460} y={-330} width={920} height={700} fill="#CFE6EE" /><rect x={-460} y={130} width={920} height={300} fill="#2C7C9C" /><g transform="translate(-300 -20) scale(0.45)" opacity={0.6}><Ship f={f + 20} shots={[]} /></g>
            <g transform={`translate(${-40 + 8 * Math.sin(f / 13)} ${40 + 6 * Math.sin(f / 10)}) rotate(${1.6 * Math.sin(f / 14) - flash * 3})`}><Ship f={f} shots={shots} /></g>
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-440 + i * 104 - ((f * 1.5) % 104)} 172 q 26 -22 52 0 t 52 0 V 400 h -104 z`} fill="#3E9CBC" opacity={0.75} />)}<rect x={-460} y={-330} width={920} height={700} fill="#FFB03A" opacity={flash * 0.25} /></g>
        </g>
        {[[470, 905, 48], [430, 1010, 32], [410, 1085, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * springAt(f, THEY + 1 + (2 - i) * 2, 12, 200)} fill="#fff" />)}
      </S> : null}
    </AbsoluteFill>
  );
};
/** Old warship, bow to the right, firing over its side (guns point right). */
const Ship: React.FC<{ f: number; shots: number[] }> = ({ f, shots }) => (
  <g>
    {[[-150, 250], [0, 300], [130, 240]].map(([x, h], i) => <g key={x}><rect x={x - 6} y={-h} width={12} height={h + 40} fill="#5A3A20" />{[0, 1, 2].map((r) => { const w = 122 - r * 24, y = -h + 20 + (2 - r) * h * 0.27, sh = h * 0.24; return <path key={r} d={`M ${x - w / 2} ${y} H ${x + w / 2} Q ${x + w / 2 + 20} ${y + sh / 2} ${x + w / 2} ${y + sh} H ${x - w / 2} Q ${x - w / 2 + 20} ${y + sh / 2} ${x - w / 2} ${y} Z`} fill={r % 2 ? "#FFF6E0" : "#F1DFB8"} stroke="#B99A62" strokeWidth={2.5} />; })}<path d={`M ${x} ${-h} q 24 ${-10 + 5 * Math.sin(f / 4 + i)} 46 0 v 18 q -24 -8 -46 4 z`} fill="#C8321F" /></g>)}
    <path d="M 200 22 L 300 -30" stroke="#5A3A20" strokeWidth={9} /><path d="M -246 -6 L -236 44 Q -210 132 -170 144 H 170 Q 226 110 252 14 L 206 26 H -196 L -206 -6 Z" fill="#4A2D1A" /><path d="M -238 38 Q 0 62 244 40 L 236 66 Q 0 88 -230 62 Z" fill="#F4E3B8" />
    {[-150, -90, -30, 30, 90, 150].map((x) => <g key={x}><rect x={x - 12} y={54} width={24} height={20} fill="#1D120A" /><rect x={x - 6} y={60} width={30} height={10} rx={4} fill="#2F2A33" /></g>)}
    {shots.flatMap((s, j) => [0, 1].map((q) => { const x = [-90, 90, -30, 150, 30, -150][j * 2 + q] + 26, a = f - s - q * 2; if (a < 0 || a > 34) return null; const g = out3(a / 34); return <g key={`${j}${q}`}>{a < 5 ? <path d={`M ${x} 65 l 60 -26 l -14 20 l 46 6 l -46 8 l 12 20 z`} fill="#FFD23A" stroke="#FF6A1E" strokeWidth={5} /> : null}{[0, 1, 2, 3].map((i) => <circle key={i} cx={x + 24 + g * (50 + i * 34)} cy={66 - g * (24 + i * 16) + (i % 2) * 14} r={12 + g * (32 - i * 3)} fill={i % 2 ? "#F4F0EA" : "#D9D4CE"} opacity={0.92 * (1 - g)} />)}</g>; }))}
  </g>
);

/** The same 4,800 km line laid over the United States. */
const Usa: React.FC<{ f: number }> = ({ f }) => {
  const k = 0.247, N: Pt = [865, 330], v = { c: NYC, x: N[0], y: N[1], k, rot: -58 }, pr = aeqd(v), L = pr(LAX), ang = Math.atan2(L[1] - N[1], L[0] - N[0]), len2 = 4800 * k, swing = springAt(f, THAT + 2, 15, 90), a = mix(Math.PI / 2 - 0.5, ang, swing), off = 62;
  const nx = -Math.sin(ang), ny = Math.cos(ang), g = ramp(f, NY + 4, e("Los Angeles") - 6, (t) => t), E: Pt = [N[0] + Math.cos(a) * len2, N[1] + Math.sin(a) * len2], land = d(rough(USA, 1.6, 0.35, "usa").map(pr)), deg = (ang * 180) / Math.PI + 180;
  const lakes = [[[-88, 42], [-87, 43.5], [-87.5, 45.5], [-86, 46], [-85, 45.5], [-86.4, 43.5], [-86.6, 42]], [[-83, 42], [-81, 42.6], [-79, 42.9], [-81, 41.8]]] as Pt[][];
  const pin = (p: Pt, at: number, col: string) => { const s = springAt(f, at - 3, 11, 180); return s > 0 ? <g transform={`translate(${p[0]} ${p[1] - (1 - s) * 500}) scale(1.05)`}><path d="M 0 0 C -10 -40 -44 -52 -44 -90 A 44 44 0 0 1 44 -90 C 44 -52 10 -40 0 0 Z" fill={col} stroke="#0B2A4A" strokeWidth={4} /><circle cy={-90} r={18} fill="#fff" /></g> : null; };
  const sh = (p: Pt, m: number): Pt => [p[0] + nx * m, p[1] + ny * m];
  const A0: Pt = N, G: Pt = [mix(A0[0], L[0], g), mix(A0[1], L[1], g)];
  return (
    <AbsoluteFill>
      <S>
        <defs><linearGradient id="ussea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8FE3E0" /><stop offset="1" stopColor="#2AA6C2" /></linearGradient><linearGradient id="usland" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CCB6A" /><stop offset="0.5" stopColor="#E9DDA0" /><stop offset="1" stopColor="#E0A866" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#ussea)" />
        {Array.from({ length: 44 }, (_, i) => <path key={i} d={`M ${random(`ux${i}`) * W + Math.sin(f / 18 + i) * 9} ${random(`uy${i}`) * H} q 14 -11 28 0 q 14 11 28 0`} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={3.5} strokeLinecap="round" />)}
        <path d={land} fill="none" stroke="#E9FFFB" strokeOpacity={0.5} strokeWidth={34} strokeLinejoin="round" /><path d={land} transform="translate(8 14)" fill="#0B6E86" opacity={0.5} /><path d={land} fill="url(#usland)" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
        {lakes.map((l, i) => <path key={i} d={d(l.map(pr))} fill="#5CCBD2" />)}
        {Array.from({ length: 26 }, (_, i) => { const p = pr([-121 + random(`rx${i}`) * 15 + (i % 3) * 1.2, 35.5 + random(`ry${i}`) * 12]); return <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${0.7 + random(`rs${i}`) * 0.6})`}><path d="M -26 14 L 0 -24 L 26 14 Z" fill="#A8794A" /><path d="M 0 -24 L 26 14 H 4 Z" fill="#7A5230" /><path d="M 0 -24 L 8 -12 L 0 -8 L -8 -12 Z" fill="#fff" /></g>; })}
        {g > 0 ? <path d={`M ${A0[0]} ${A0[1]} L ${G[0]} ${G[1]}`} stroke="#0B2A4A" strokeWidth={20} strokeLinecap="round" /> : null}
        <g><path d={`M ${sh(N, off).join(" ")} L ${sh(E, off).join(" ")}`} stroke="#8E1B10" strokeWidth={26} strokeLinecap="round" /><path d={`M ${sh(N, off).join(" ")} L ${sh(E, off).join(" ")}`} stroke="#FFF3CF" strokeWidth={8} strokeDasharray="26 24" />
          <Mount x={sh(N, off)[0] + 20} y={sh(N, off)[1] + 34} w={120} h={70} f={f} id="usm" /><circle cx={sh(E, off)[0]} cy={sh(E, off)[1]} r={30} fill="#4FA052" stroke="#FFF3CF" strokeWidth={8} /></g>
        {pin(N, NY, "#2F6FD0")}{pin(L, LA, "#2F6FD0")}
      </S>
      <T x={650} y={160} size={78} at={NY} color="#FFFFFF" edge="#0B2A4A" w={14}>NEW YORK</T>
      <T x={L[0] + 55} y={L[1] + 62} size={72} at={LA} align="l" color="#FFFFFF" edge="#0B2A4A" w={13}>LOS ANGELES</T>
      <T x={745} y={885} size={104} at={LA - 6} color="#FFFFFF" edge="#0B2A4A" w={15}>{num(3940 * g)} km</T>
      <T x={358} y={672} size={114} at={THAT + 8} rot={deg} color="#FFFFFF" edge="#8E1B10" w={18}>4,800 km</T>
    </AbsoluteFill>
  );
};

/** Sound front crawling over the ocean while the clock runs four hours. */
const MapB: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, SPD + 4, H4 + 3, (x) => x), h = 4 * t, cx = 540, cy = 705, r = 272, inn = springAt(f, SPD, 14, 110), a0 = 301, sw = h * 30, pt = (a: number, q: number) => `${cx + Math.sin((a * Math.PI) / 180) * q} ${cy - Math.cos((a * Math.PI) / 180) * q}`, done = hit(f, H4 + 3, 8);
  return (
    <AbsoluteFill>
      <Chart f={f} v={FULL} ring={4800 * t} line={t} pulse={done} />
      <AbsoluteFill style={{ scale: `${(0.5 + 0.5 * inn) * (1 + 0.05 * done)}`, transformOrigin: `${cx}px ${cy}px`, opacity: Math.min(1, inn * 2) }}><S>
        <defs><radialGradient id="clf" cx="38%" cy="30%" r="80%"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F3E3BC" /></radialGradient><linearGradient id="clb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0B0" /><stop offset="0.35" stopColor="#C89234" /><stop offset="0.6" stopColor="#7A4E14" /><stop offset="1" stopColor="#E0B050" /></linearGradient></defs>
        <circle cx={cx + 8} cy={cy + 18} r={r + 34} fill="#0B4C5E" opacity={0.35} /><circle cx={cx} cy={cy} r={r + 34} fill="url(#clb)" /><circle cx={cx} cy={cy} r={r} fill="url(#clf)" stroke="#5A380C" strokeWidth={5} />
        {sw > 0.5 ? <path d={`M ${cx} ${cy} L ${pt(a0, r - 8)} A ${r - 8} ${r - 8} 0 0 1 ${pt(a0 + sw, r - 8)} Z`} fill="#F2742E" opacity={0.6} /> : null}
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M ${pt(i * 6, r - 14)} L ${pt(i * 6, r - (i % 5 ? 26 : 48))}`} stroke="#2A1D10" strokeWidth={i % 5 ? 4 : 11} strokeLinecap="round" />)}
        {[0.2, 0.12, 0.05].map((q) => <path key={q} d={`M ${cx} ${cy} L ${pt(h * 360 - 48 * q * (t < 1 ? 5 : 0), r - 50)}`} stroke="#2A1D10" strokeWidth={12} strokeLinecap="round" opacity={q} />)}
        <path d={`M ${cx} ${cy} L ${pt(a0 + sw, r * 0.56)}`} stroke="#8E1B10" strokeWidth={22} strokeLinecap="round" /><path d={`M ${cx} ${cy} L ${pt(h * 360 + 12, r - 50)}`} stroke="#2A1D10" strokeWidth={13} strokeLinecap="round" /><circle cx={cx} cy={cy} r={22} fill="#D9A842" stroke="#5A380C" strokeWidth={5} />
      </S></AbsoluteFill>
      <T x={540} y={1105} size={165} at={SPD + 8} color="#8E1B10" edge="#FFF6DC" w={20} font={serif}>{Math.max(1, Math.ceil(h - 0.02))} {h > 1 ? "hours" : "hour"}</T>
      <T x={540} y={235} size={76} color="#FFFFFF" edge="#8E1B10" w={14}>KRAKATOA</T><T x={540} y={aeqd({ c: KRAK, ...FULL, rot: ROT })(RODR)[1] + 118} size={82} color="#FFFFFF" edge="#0B4C5E" w={15}>RODRIGUES</T>
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const f = useCurrentFrame(), R0 = aeqd({ c: KRAK, ...FULL, rot: ROT })(RODR), open = ramp(f, HEARD - 5, HEARD + 5, (t) => t * t), u = inUsa(f), o = outUsa(f);
  return (
    <AbsoluteFill style={{ background: "#38C0CC", overflow: "hidden" }}>
      {f < HEARD + 6 ? <MapA f={f} /> : null}
      {f >= HEARD - 5 && u < 1 ? <AbsoluteFill style={{ clipPath: open < 1 ? `circle(${open * 1700}px at ${R0[0]}px ${R0[1]}px)` : undefined }}><Beach f={f} /></AbsoluteFill> : null}
      {o > 0 ? <MapB f={f} /> : null}
      {u > 0 && o < 1 ? <AbsoluteFill style={{ translate: `${-o * 1240}px ${(1 - u) * 2050}px`, rotate: `${(1 - u) * 9 - o * 7}deg`, boxShadow: "0 0 90px rgba(0,40,60,.6)" }}><Usa f={f} /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
export const Far: React.FC = () => <RingWipe from={GaugeInner} last={len("gauge") - 1} x={905} y={480}><Inner /></RingWipe>;
export const FarInner = Inner;
void END; void Ash; void clamp01;
