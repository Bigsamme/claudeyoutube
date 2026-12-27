import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Ash, Dial, Mount, Palm, SeaLines, Sparks } from "./bits";
import { Blast } from "./Blast";
import { cue, cueEnd, len } from "./film";
import { clamp01, H, hit, Man, mix, num, out3, POSE, ramp, RingWipe, S, serif, shake, springAt, T, TAU, W } from "./kit";

const c = (p: string) => cue("gauge", p), e = (p: string) => cueEnd("gauge", p);
const AWAY = e("kilometers away"), PG = c("a pressure gauge"), JUMP = c("jumps"), WORKS = c("That works"), N0 = c("a hundred and seventy-two"), N1 = e("a hundred and seventy-two"), JET = c("Stand next"), J140 = e("a hundred and forty");
const GX = 742, GY = 1290; // the small gauge on the gasworks wall

/** Sea chart picture: volcano far away at the top, gasworks in front, the 160 km line between them. */
const Across: React.FC<{ f: number }> = ({ f }) => {
  const k = ramp(f, 8, c("kilometers") + 6, (t) => t), z = Math.exp(mix(0, Math.log(7.6), ramp(f, AWAY - 7, PG + 5, (t) => t * t * (3 - 2 * t))));
  const mx = ramp(f, AWAY - 7, PG + 5), P = (t: number): [number, number] => [540 + 120 * Math.sin(t * 2.6) * t + 200 * t * t * t, mix(560, 1240, t ** 1.5)];
  const pts = Array.from({ length: 34 }, (_, i) => i / 33).filter((t) => t <= k), [hx, hy] = P(k);
  const brick = "#A5552F";
  return (
    <AbsoluteFill style={{ transformOrigin: `${GX}px ${GY}px`, transform: `translate(${(540 - GX) * mx}px, ${(790 - GY) * mx}px) scale(${z})` }}>
      <S>
        <defs>
          <linearGradient id="acs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9B66A" /><stop offset="0.7" stopColor="#FBE3AE" /><stop offset="1" stopColor="#FFF3D2" /></linearGradient>
          <linearGradient id="acw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8CC7B4" /><stop offset="0.4" stopColor="#3F9A97" /><stop offset="1" stopColor="#1E6573" /></linearGradient>
          <linearGradient id="acg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E9D8B2" /><stop offset="0.35" stopColor="#B69B6E" /><stop offset="1" stopColor="#5E4A34" /></linearGradient>
          <linearGradient id="acl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7E9A4C" /><stop offset="1" stopColor="#3F5A2C" /></linearGradient>
        </defs>
        <rect width={W} height={600} fill="url(#acs)" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={[160, 930, 90, 1000][i] + f * 0.4} cy={[210, 330, 430, 150][i]} rx={170} ry={22} fill="#FFF8E2" opacity={0.6} />)}
        <Ash x={540} y={405} w={360} h={470} f={f + 30} n={50} />
        <Mount x={540} y={562} w={430} h={170} f={f} id="acm" />
        <rect y={556} width={W} height={H - 556} fill="url(#acw)" />
        <SeaLines y0={562} y1={1330} f={f} n={80} color="#EFFFF2" />
        {[0, 1, 2, 3].map((i) => { const a = ((f + i * 13 + 6) % 52) / 52; return <ellipse key={i} cx={540} cy={566 + a * 240} rx={60 + a * 900} ry={12 + a * 420} fill="none" stroke="#FFF6DC" strokeWidth={4 + a * 22} opacity={0.75 * (1 - a)} clipPath="url(#acclip)" />; })}
        <clipPath id="acclip"><rect y={560} width={W} height={1400} /></clipPath>
        <path d="M 0 1290 Q 260 1235 560 1262 T 1080 1236 V 1920 H 0 Z" fill="#E8CF97" /><path d="M 0 1330 Q 260 1270 560 1296 T 1080 1262 V 1920 H 0 Z" fill="url(#acl)" />
        <Palm x={60} y={1400} h={420} f={f} /><Palm x={1030} y={1360} h={330} f={f} flip />
        <g>
          <ellipse cx={270} cy={1560} rx={220} ry={34} fill="#000" opacity={0.25} />
          <rect x={92} y={1190} width={356} height={366} fill="url(#acg)" /><ellipse cx={270} cy={1556} rx={178} ry={26} fill="#5E4A34" /><ellipse cx={270} cy={1190} rx={178} ry={30} fill="#F2E3BE" stroke="#7D6540" strokeWidth={4} />
          {[1260, 1340, 1420, 1500].map((y) => <path key={y} d={`M 92 ${y} A 178 28 0 0 0 448 ${y}`} fill="none" stroke="#4E3C26" strokeWidth={4} opacity={0.6} />)}
          {[70, 180, 360, 470].map((x) => <g key={x}><rect x={x - 6} y={1090} width={12} height={480} fill="#3A322E" /><circle cx={x} cy={1088} r={10} fill="#3A322E" /></g>)}
          <path d="M 70 1100 H 470 M 70 1240 H 470 M 70 1240 L 180 1100 L 360 1240 L 470 1100" stroke="#3A322E" strokeWidth={5} fill="none" opacity={0.85} />
        </g>
        <g>
          <rect x={880} y={930} width={62} height={360} fill="#8A4527" /><rect x={872} y={924} width={78} height={20} fill="#6B331B" />
          {[0, 1, 2].map((i) => { const a = ((f + i * 16) % 48) / 48; return <circle key={i} cx={911 + a * 60} cy={920 - a * 130} r={14 + a * 34} fill="#D8C9B4" opacity={0.7 * (1 - a)} />; })}
          <path d="M 520 1190 L 745 1090 L 970 1190 Z" fill="#6E3A24" /><rect x={540} y={1186} width={410} height={384} fill={brick} />
          {Array.from({ length: 18 }, (_, r) => <path key={r} d={`M 540 ${1186 + r * 21} H 950`} stroke="#7E3D20" strokeWidth={2.5} opacity={0.7} />)}
          <rect x={584} y={1400} width={90} height={170} rx={45} fill="#4A2A1C" /><path d="M 812 1470 v -50 a 38 38 0 0 1 76 0 v 50 z" fill="#FFE6A0" stroke="#5E2F1A" strokeWidth={7} />
          <path d={`M ${GX} ${GY + 50} V 1470 H 742`} stroke="#8A5E1C" strokeWidth={14} fill="none" />
        </g>
        <Dial x={GX} y={GY} r={62} ang={-112} id="acd" />
        {z > 1.6 ? null : pts.map((t, i) => { const [x, y] = P(t); return <circle key={i} cx={x} cy={y} r={mix(4, 13, t)} fill="#B3261A" stroke="#FFF6DC" strokeWidth={mix(1.5, 4, t)} />; })}
        <circle opacity={z > 1.6 ? 0 : 1} cx={hx} cy={hy} r={18 + 5 * Math.sin(f / 2)} fill="#FFF6DC" stroke="#B3261A" strokeWidth={9} />
      </S>
      {z < 1.15 ? <T x={400} y={850} size={168} color="#8E1B10" edge="#FFF4D4" w={16} font={serif}>{num(160 * k)} km</T> : null}
      {z < 1.15 ? <T x={310} y={1050} size={50} at={26} color="#2E2118" edge="#FFF1CC" w={10}>BATAVIA GASWORKS</T> : null}
    </AbsoluteFill>
  );
};

/** The gasworks' brass pressure gauge filling the frame. */
const Brass: React.FC<{ f: number }> = ({ f }) => {
  const j = springAt(f, JUMP - 2, 6, 330), ang = mix(-112 + 2.5 * Math.sin(f / 3), 82, j) + (f > JUMP + 16 ? Math.sin(f * 1.7) * 1.6 : 0), [sx, sy] = shake(f, JUMP, 26, 8), z = 1 + 0.07 * ramp(f, PG, JUMP) + 0.05 * hit(f, JUMP, 8);
  return (
    <AbsoluteFill style={{ translate: `${sx}px ${sy}px`, scale: `${z}`, transformOrigin: "540px 790px" }}>
      <S>
        <defs><radialGradient id="brw" cx="40%" cy="28%" r="85%"><stop offset="0" stopColor="#FFD98A" stopOpacity={0.55} /><stop offset="0.6" stopColor="#FFB04A" stopOpacity={0.1} /><stop offset="1" stopColor="#2A0E04" stopOpacity={0.62} /></radialGradient><linearGradient id="brp" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#6B430F" /><stop offset="0.3" stopColor="#F4D07A" /><stop offset="0.6" stopColor="#B07A28" /><stop offset="1" stopColor="#5A380C" /></linearGradient></defs>
        <rect x={-60} y={-60} width={1200} height={2040} fill="#6E3219" />
        {Array.from({ length: 27 }, (_, r) => Array.from({ length: 7 }, (_, q) => <rect key={`${r}-${q}`} x={q * 190 - 120 + (r % 2) * 95} y={r * 76 - 60} width={182} height={68} rx={5} fill={["#A5552F", "#B4623A", "#98492A", "#AD5A34"][Math.floor(random(`b${r}-${q}`) * 4)]} />))}
        <rect x={-60} y={-60} width={1200} height={2040} fill="url(#brw)" />
        <rect x={500} y={1220} width={80} height={760} fill="url(#brp)" />{[1290, 1500].map((y) => <rect key={y} x={476} y={y} width={128} height={52} rx={9} fill="url(#brp)" stroke="#4A2D0A" strokeWidth={3} />)}
        <g transform={`translate(540 1420) rotate(${f * 1.4 + 40 * j})`}>{[0, 60, 120].map((a) => <rect key={a} x={-94} y={-9} width={188} height={18} rx={9} fill="#8E1B10" transform={`rotate(${a})`} />)}<circle r={98} fill="none" stroke="#B3261A" strokeWidth={24} /><circle r={98} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={6} /><circle r={24} fill="#D9A842" /></g>
        <Dial x={540} y={790} r={474} ang={ang} id="brd" crack={out3(clamp01((f - JUMP - 3) / 6))} glint={hit(f, JUMP + 2, 6)} />
        <Sparks x={760} y={640} f={f} at={JUMP + 2} r={330} color="#FFFDF0" n={18} />
      </S>
      {[0, 1, 2, 3].map((v) => { const a = ((-120 + v * 80) * Math.PI) / 180; return <T key={v} x={540 + Math.sin(a) * 246} y={790 - Math.cos(a) * 246} size={78} color="#2A1D10" font={serif}>{v}</T>; })}
      <T x={540} y={915} size={42} color="#4A3418" font={serif} track="0.02em">inches of mercury</T>
      <T x={540} y={975} size={36} color="#4A3418" font={serif} track="0.08em">BATAVIA 1883</T>
    </AbsoluteFill>
  );
};

/* ---- loudness ladder ---- */
const Speaker: React.FC<{ x: number; y: number; h: number; k: number }> = ({ x, y, h, k }) => <g transform={`translate(${x} ${y})`}><rect x={-h * 0.27} y={-h} width={h * 0.54} height={h} rx={8} fill="#2F2A33" /><circle cy={-h * 0.72} r={h * 0.14 * (1 + k * 0.1)} fill="#6A6070" /><circle cy={-h * 0.3} r={h * 0.21 * (1 + k * 0.12)} fill="#6A6070" /><circle cy={-h * 0.3} r={h * 0.09} fill="#2F2A33" /></g>;
/** Side view of an airliner climbing, engines on. Nose to the right; about 620 x 240 round (0, 0). */
export const Jet: React.FC<{ f: number; roar: number }> = ({ f, roar }) => (
  <g>
    {roar > 0 ? Array.from({ length: 5 }, (_, i) => { const L = (240 + 90 * Math.sin(f * 1.9 + i * 2)) * roar * (1 - i * 0.12); return <path key={i} d={`M -40 ${62 - i * 1.5} C ${-40 - L * 0.5} ${30 + i * 8} ${-40 - L * 0.8} ${62 + 10 * Math.sin(f + i)} ${-40 - L} ${64 + 8 * Math.sin(f * 1.3 + i)} C ${-40 - L * 0.7} ${84 - i * 4} ${-40 - L * 0.4} ${100 - i * 9} -40 ${86 + i}`} fill={["#FFCB6B", "#FF9A2E", "#FF7A1E", "#FFE9A8", "#FFFFFF"][i]} opacity={0.55} />; }) : null}
    <path d="M -300 -10 L -352 -150 H -296 L -214 -34 Z" fill="#C8321F" /><path d="M -300 -10 L -360 -34 H -320 L -250 -8 Z" fill="#9FB2C2" />
    <path d="M -316 -14 C -280 -46 -200 -52 -120 -52 H 190 C 250 -52 296 -22 310 6 C 296 34 240 42 190 42 H -120 C -220 42 -290 20 -316 -14 Z" fill="#F6F8FA" /><path d="M -300 4 C -220 40 -170 42 -120 42 H 190 C 240 42 296 34 310 6 C 240 24 -160 24 -300 4 Z" fill="#B9C6D2" /><path d="M -306 -6 C -200 10 200 8 306 -4 L 309 4 C 200 18 -200 18 -300 2 Z" fill="#C8321F" />
    <path d="M 236 -40 L 276 -22 L 262 -14 H 226 Z" fill="#33445A" />{Array.from({ length: 15 }, (_, i) => <rect key={i} x={-190 + i * 26} y={-30} width={13} height={17} rx={5} fill="#33445A" />)}
    <path d="M 60 18 L -120 118 H -66 L 130 24 Z" fill="#8FA3B5" /><path d="M 60 18 L -120 118 L -104 118 L 78 20 Z" fill="#DCE5EC" />
    <rect x={-46} y={46} width={116} height={54} rx={24} fill="#5D7084" /><rect x={42} y={44} width={30} height={58} rx={12} fill="#C8321F" /><path d="M -46 56 L -66 62 V 84 L -46 92 Z" fill="#33445A" />
  </g>
);

const Ladder: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, JET - 3, JET + 15), pp = mix(9.36, 21.5, z), y = (db: number) => mix(245, 480, z) + (172 - db) * pp, BX = 160;
  const lvl = f < N0 ? mix(42, 118, ramp(f, WORKS + 3, N0, (t) => t)) : mix(118, 172, ramp(f, N0, N1 - 1, (t) => t * t * (3 - 2 * t)));
  const [sx, sy] = shake(f, N1 - 1, 18, 8), red = lvl > 140, beat = Math.max(0, Math.sin(f / 2.3)), pj = springAt(f, c("a jet") - 4, 13, 60), roar = ramp(f, c("jet") - 4, c("jet") + 8), land = hit(f, c("off"), 9), jy = y(140);
  const rung = (db: number, a: number) => <g opacity={clamp01((f - a) / 5)}><rect x={BX + 40} y={y(db) - 5} width={W - BX - 90} height={12} rx={6} fill="#8A5E1C" /><rect x={BX + 40} y={y(db) - 5} width={W - BX - 90} height={4} rx={2} fill="#F4D07A" /></g>;
  const at60 = WORKS, at110 = N0 - 6;
  return (
    <AbsoluteFill style={{ translate: `${sx}px ${sy}px` }}>
      <S>
        <defs><linearGradient id="ldb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6CF92" /><stop offset="0.45" stopColor="#FBE9C4" /><stop offset="1" stopColor="#E3C48A" /></linearGradient><linearGradient id="ldt" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#6B430F" /><stop offset="0.3" stopColor="#FFE39A" /><stop offset="0.65" stopColor="#B07A28" /><stop offset="1" stopColor="#5A380C" /></linearGradient><linearGradient id="ldr" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#8E1B10" /><stop offset="0.35" stopColor="#FF6A4A" /><stop offset="1" stopColor="#A81F12" /></linearGradient><radialGradient id="ldg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FF6A2A" stopOpacity={0.55} /><stop offset="1" stopColor="#FF6A2A" stopOpacity={0} /></radialGradient></defs>
        <rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#ldb)" />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={0} x2={W} y1={y(40 + i * 5)} y2={y(40 + i * 5)} stroke="#B8935A" strokeWidth={2} opacity={0.3} />)}
        {red ? <circle cx={600} cy={y(172)} r={640} fill="url(#ldg)" opacity={0.8 * clamp01((lvl - 140) / 32)} /> : null}
        <g opacity={clamp01((f - N1 + 8) / 6)}><Ash x={905} y={y(172) - 22} w={150} h={mix(130, 250, z)} f={f} n={20} seed="lv" /><Mount x={905} y={y(172) - 3} w={210} h={96} f={f} id="ldm" /></g>
        {rung(172, N1 - 10)}<g opacity={1 - z}>{rung(110, at110)}{rung(60, at60)}</g>{z > 0 ? rung(140, JET) : null}
        {/* 60 dB: two people talking */}
        <g opacity={clamp01((f - at60) / 4) * (1 - z)}><Man x={535} y={y(60) - 6} h={310} p={POSE.talk} t={f} jacket="#2F7D8C" flip /><Man x={335} y={y(60) - 6} h={310} p={POSE.talk} t={f + 9} hat={false} jacket="#8A5AA8" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${418 + i * 14} ${y(60) - 275 - i * 3} q ${9 + i * 3} 14 0 ${28 + i * 6}`} fill="none" stroke="#8A5E1C" strokeWidth={6} strokeLinecap="round" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 3 - i))} />)}</g>
        {/* 110 dB: concert */}
        <g opacity={clamp01((f - at110) / 4) * (1 - ramp(f, JET, JET + 9))} transform={`translate(0 ${(1 - springAt(f, at110, 12, 200)) * 60})`}>
          {[-24, 0, 24].map((a, i) => <path key={a} d={`M ${445} ${y(110) - 320} L ${445 + a * 6 - 46} ${y(110)} h 92 Z`} fill={["#F2A03A", "#E2577A", "#5A9BD8"][i]} opacity={0.3 + 0.18 * Math.sin(f / 2 + i)} />)}
          <Speaker x={290} y={y(110) - 5} h={250} k={beat} /><Speaker x={600} y={y(110) - 5} h={250} k={beat} /><Man x={445} y={y(110) - 5} h={255} p={beat > 0.5 ? POSE.up : { ...POSE.up, al: [130, 150], ar: [-130, -150] }} t={f} hat={false} jacket="#C8321F" />
        </g>
        {/* 140 dB: jet */}
        {z > 0 ? <g opacity={z}>
          <g transform={`translate(${mix(-420, 630, pj)} ${jy - 215 - 60 * ramp(f, JET + 40, len("gauge"), (t) => t) + Math.sin(f * 2.3) * 3 * roar}) rotate(${-9 * pj}) scale(0.98)`}><Jet f={f} roar={roar} /></g>
          <g transform={`translate(${(f % 2 ? 2 : -2) * roar} 0)`}><Man x={262} y={jy - 6} h={290} p={f > c("jet") ? POSE.cover : POSE.stand} t={f} /></g>
        </g> : null}
        <Sparks x={640} y={jy} f={f} at={c("off")} r={150 + land * 40} />
        <rect x={BX - 40} y={120} width={80} height={H} rx={40} fill="url(#ldt)" /><rect x={BX - 24} y={138} width={48} height={H} rx={24} fill="#FFF6DC" stroke="#5A380C" strokeWidth={3} />
        <rect x={BX - 24} y={y(lvl)} width={48} height={H} rx={10} fill={red ? "url(#ldr)" : "url(#ldr)"} /><ellipse cx={BX} cy={y(lvl)} rx={24} ry={8} fill="#FF9A7A" />
        {Array.from({ length: 29 }, (_, i) => 40 + i * 5).map((db) => <line key={db} x1={BX + 26} x2={BX + (db % 20 === 0 ? 66 : 48)} y1={y(db)} y2={y(db)} stroke="#5A380C" strokeWidth={db % 20 === 0 ? 6 : 3} />)}
        <Sparks x={BX} y={y(172)} f={f} at={N1 - 1} r={260} color="#FF5A1E" n={18} />
        {f > c("you'd hear") - 6 ? (() => { const b = springAt(f, c("you'd hear") - 6, 16, 150), top = y(172) + 12, m = mix(jy - 12, top, b); return <path d={`M 940 ${jy - 12} H 985 V ${m} H 940`} fill="none" stroke="#B3261A" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />; })() : null}
      </S>
      {f < JET - 2 ? <><T x={680} y={y(60) - 95} size={100} at={at60} color="#2E2118" align="l">60</T><T x={680} y={y(60) - 28} size={46} at={at60} color="#2E2118" align="l">talking</T><T x={730} y={y(110) - 95} size={100} at={at110} color="#2E2118" align="l">110</T><T x={730} y={y(110) - 28} size={46} at={at110} color="#2E2118" align="l">concert</T></> : null}
      {f >= WORKS + 6 ? <T x={mix(250, 270, z)} y={y(172) - mix(-88, 96, z)} size={mix(170, 185, 1 - z)} align="l" color={red ? "#B3261A" : "#2E2118"} font={serif}>{num(lvl)} dB</T> : null}
      <T x={650} y={jy + 112} size={190} at={c("hear about")} color="#2E2118" font={serif}>{num(mix(100, 140, ramp(f, c("hear about"), J140 - 14, out3)))} dB</T>
      <T x={650} y={jy + 238} size={60} at={c("jet")} color="#2E2118">jet at takeoff</T>
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const f = useCurrentFrame(), tilt = ramp(f, WORKS - 8, WORKS + 5);
  return (
    <AbsoluteFill style={{ background: "#6E3219", overflow: "hidden" }}>
      {f < PG + 6 ? <Across f={f} /> : null}
      {f >= PG && tilt < 1 ? <AbsoluteFill style={{ opacity: ramp(f, PG, PG + 5), translate: `0px ${tilt * H}px` }}><Brass f={f} /></AbsoluteFill> : null}
      {tilt > 0 ? <AbsoluteFill style={{ translate: `0px ${(tilt - 1) * H}px` }}><Ladder f={f} /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
export const Gauge: React.FC = () => <RingWipe from={Blast} last={len("blast") - 1} x={540} y={640}><Inner /></RingWipe>;
export const GaugeInner = Inner;
void TAU;
