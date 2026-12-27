import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { cue, cueEnd } from "./film";
import { aeqd, BANGKA, coast, H, hit, JAVA, KRAK, mix, out3, ramp, Rose, S, sans, serif, shake, springAt, SUMATRA, T, W, clamp01 } from "./kit";

const c = (p: string) => cue("blast", p), e = (p: string) => cueEnd("blast", p);
const LOUD = c("loudest sound"), DATE = c("August twenty-seventh"), MAP = c("A volcano called"), PIN = c("Krakatoa"), TEAR = c("tears itself");
const SKY = "linear-gradient(#3FB4CE,#FFD9A6 58%,#0A7F95 60%)";

/** Loudness dial: the needle shoots past the last number, hits the stop and bends. */
const Dial: React.FC<{ f: number }> = ({ f }) => {
  const inn = springAt(f, 26, 15, 150), hitAt = e("loudest") - 1, off = ramp(f, DATE - 9, DATE + 5, (t) => t * t);
  const jit = 3 * Math.sin(f * 1.9) + 2 * Math.sin(f * 0.8), pre = mix(-88, -10, ramp(f, 28, LOUD, out3)) + jit * (f < LOUD ? 1 : 0);
  const a = f < LOUD ? pre : mix(pre, 104, ramp(f, LOUD, hitAt, (t) => t * t)), bend = f < hitAt ? 0 : springAt(f, hitAt, 7, 260) * 78;
  const [sx, sy] = shake(f, hitAt, 20, 9), R = 385, cx = 540, cy = 640;
  const pt = (deg: number, r: number) => [cx + Math.sin((deg * Math.PI) / 180) * r, cy - Math.cos((deg * Math.PI) / 180) * r];
  const deg = (db: number) => -90 + (db / 120) * 160; // scale ends at 120, stop pin just past it
  const arc = (a0: number, a1: number, r: number) => `M ${pt(a0, r).join(" ")} A ${r} ${r} 0 0 1 ${pt(a1, r).join(" ")}`;
  if (f < 26 || off >= 1) return null;
  const flash = hit(f, hitAt, 5), rad = (a * Math.PI) / 180, L = 330, bx = cx + Math.sin(rad) * L * 0.55, by = cy - Math.cos(rad) * L * 0.55, br = rad - (bend * Math.PI) / 180;
  return (
    <AbsoluteFill style={{ translate: `${sx + off * 500}px ${sy + (1 - inn) * -900 + off * 1500}px`, rotate: `${off * 60}deg`, transformOrigin: "540px 640px" }}>
      <S>
        <defs><linearGradient id="dialb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF9EA" /><stop offset="1" stopColor="#F0DDB4" /></linearGradient><linearGradient id="dialr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4F0EA" /><stop offset="0.5" stopColor="#7E7A80" /><stop offset="1" stopColor="#D8D2CC" /></linearGradient></defs>
        <ellipse cx={cx + 14} cy={cy + 134} rx={440} ry={40} fill="#000" opacity={0.22} />
        <path d={`M ${cx - 478} ${cy + 110} V ${cy} A 478 478 0 0 1 ${cx + 478} ${cy} V ${cy + 110} Q ${cx + 478} ${cy + 140} ${cx + 448} ${cy + 140} H ${cx - 448} Q ${cx - 478} ${cy + 140} ${cx - 478} ${cy + 110} Z`} fill="url(#dialr)" stroke="#3A363C" strokeWidth={5} />
        <path d={`M ${cx - 444} ${cy + 96} V ${cy} A 444 444 0 0 1 ${cx + 444} ${cy} V ${cy + 96} Q ${cx + 444} ${cy + 110} ${cx + 430} ${cy + 110} H ${cx - 430} Q ${cx - 444} ${cy + 110} ${cx - 444} ${cy + 96} Z`} fill="url(#dialb)" stroke="#5B5248" strokeWidth={4} />
        <path d={arc(-90, deg(70), R)} stroke="#35A66B" strokeWidth={46} fill="none" /><path d={arc(deg(70), deg(100), R)} stroke="#F5B52E" strokeWidth={46} fill="none" /><path d={arc(deg(100), deg(120), R)} stroke="#E23B2A" strokeWidth={46} fill="none" />
        {Array.from({ length: 25 }, (_, i) => { const g = deg(i * 5), b = i % 4 === 0, p = pt(g, R - 30), q = pt(g, R - (b ? 66 : 48)); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#2A2422" strokeWidth={b ? 7 : 3.5} />; })}
        <circle cx={pt(82, R)[0]} cy={pt(82, R)[1]} r={13} fill="#2A2422" />
        {f >= hitAt ? Array.from({ length: 13 }, (_, i) => { const p = pt(86, R - 20), g = (i / 13) * 6.28 + random(`k${i}`), l = 60 + 150 * random(`l${i}`), k = clamp01((f - hitAt) / 9); return <line key={i} x1={p[0] + Math.cos(g) * l * k * 0.6} y1={p[1] + Math.sin(g) * l * k * 0.6} x2={p[0] + Math.cos(g) * l * k} y2={p[1] + Math.sin(g) * l * k} stroke="#FF8A1E" strokeWidth={9} strokeLinecap="round" opacity={1 - k} />; }) : null}
        <path d={`M ${cx} ${cy} L ${bx} ${by} Q ${bx + Math.sin(rad) * 80} ${by - Math.cos(rad) * 80} ${bx + Math.sin(rad) * 60 + Math.sin(br) * 95} ${by - Math.cos(rad) * 60 - Math.cos(br) * 95}`} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={18} strokeLinecap="round" transform="translate(8 12)" />
        <path d={`M ${cx} ${cy} L ${bx} ${by} Q ${bx + Math.sin(rad) * 80} ${by - Math.cos(rad) * 80} ${bx + Math.sin(rad) * 60 + Math.sin(br) * 95} ${by - Math.cos(rad) * 60 - Math.cos(br) * 95}`} fill="none" stroke="#D32414" strokeWidth={16} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={44} fill="#3A3336" stroke="#C9A55A" strokeWidth={9} /><circle cx={cx - 10} cy={cy - 12} r={10} fill="#fff" opacity={0.4} />
        <rect width={W} height={H} fill="#FF5A1E" opacity={flash * 0.14} />
      </S>
      {[0, 40, 80, 120].map((v) => { const p = pt(deg(v), R - 108); return <T key={v} x={p[0] + (v === 0 ? 12 : 0)} y={p[1] - (v === 0 ? 14 : 0)} size={54} color="#2A2422">{v}</T>; })}
      <T x={540} y={cy - 130} size={64} color="#2A2422" font={serif}>decibels</T>
    </AbsoluteFill>
  );
};

/** Tear-off calendar: 26 AUGUST rips away, 27 AUGUST is under it, the year is stamped on. */
const Calendar: React.FC<{ f: number }> = ({ f }) => {
  const rip = c("twenty-seventh") + 2, yr = c("eighteen eighty-three"), t = f - rip, inn = springAt(f, DATE - 7, 14, 150), off = ramp(f, MAP - 1, MAP + 4);
  if (f < DATE - 7 || off >= 1) return null;
  const torn_ = `M 210 ${340} ${Array.from({ length: 25 }, (_, q) => `L ${210 + (q + 1) * 24} ${340 + (q % 2 ? 10 : -8) + random(`j${q}`) * 8}`).join(" ")} L 810 1010 Q 700 985 560 1016 T 210 1000 Z`;
  const leaf = (day: string, torn: boolean) => (
    <>
      <S><path d={torn ? torn_ : "M 210 280 H 810 V 1010 Q 810 1030 790 1030 H 230 Q 210 1030 210 1010 Z"} fill="url(#leaf)" stroke="#C9B48A" strokeWidth={2} />
        {torn ? null : <><rect x={210} y={250} width={600} height={150} rx={14} fill="#C8321F" /><rect x={210} y={250} width={600} height={42} rx={14} fill="#9E2415" /></>}</S>
      <T x={510} y={torn ? 640 : 645} size={390} color="#1E1A1A" font={serif}>{day}</T>
    </>
  );
  const sy = springAt(f, yr + 6, 12, 260);
  return (
    <AbsoluteFill style={{ opacity: 1 - off, translate: `30px ${(1 - inn) * 1500 + off * -500 - 20}px`, rotate: `${(1 - inn) * 18 - 3 + 1.2 * Math.sin(f / 9)}deg`, transformOrigin: "510px 260px" }}>
      <S><defs><linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFDF4" /><stop offset="1" stopColor="#F1E2BE" /></linearGradient></defs>
        <rect x={232} y={290} width={600} height={762} rx={18} fill="#000" opacity={0.28} />{[18, 12, 6].map((k) => <rect key={k} x={210 + k * 0.6} y={280} width={600} height={750 + k} rx={14} fill="#E7D6AE" stroke="#BFA878" strokeWidth={1.5} />)}</S>
      {leaf("27", false)}
      <T x={510} y={346} size={92} color="#FFFFFF" track="0.08em">AUGUST</T>
      {f >= yr + 5 ? <div style={{ scale: `${1 + (1 - sy) * 1.3}`, transformOrigin: "510px 925px", position: "absolute", inset: 0 }}><T x={510} y={925} size={150} color="#B3261A" track="0.04em">1883</T></div> : null}
      {t < 16 ? <AbsoluteFill style={{ translate: `${t < 0 ? 0 : t * t * 3.4}px ${t < 0 ? 0 : -t * 16 + t * t * 4.4}px`, rotate: `${t < 0 ? 0 : t * 4.2}deg`, transformOrigin: "810px 330px", opacity: t > 10 ? 1 - (t - 10) / 6 : 1 }}>{f >= DATE - 7 ? leaf("26", true) : null}</AbsoluteFill> : null}
      <S>{[300, 510, 720].map((x) => <g key={x}><circle cx={x} cy={272} r={15} fill="#5B1810" /><path d={`M ${x} 274 V 214 a 14 14 0 0 1 28 0 V 250`} fill="none" stroke="#D9D4CE" strokeWidth={10} strokeLinecap="round" /></g>)}</S>
    </AbsoluteFill>
  );
};

/** Bright chart of the strait between Sumatra and Java, with the pin. */
const StraitMap: React.FC<{ f: number }> = ({ f }) => {
  if (f < MAP - 1) return null;
  const drop = springAt(f, MAP - 1, 15, 150), z = ramp(f, MAP + 6, PIN + 4), dive = ramp(f, TEAR - 5, TEAR + 1, (t) => t * t * t);
  const k = Math.exp(mix(Math.log(0.42), Math.log(3.1), z)) * Math.exp(dive * 2.2), v = { c: KRAK, x: 540, y: mix(900, 860, z), k, rot: 0 }, pr = aeqd(v);
  const far = coast(pr, KRAK, 3600), pin = springAt(f, PIN - 4, 11, 170), [px, py] = pr(KRAK), hitP = hit(f, PIN + 3, 9);
  const near = d3([SUMATRA, JAVA, BANGKA], pr);
  return (
    <AbsoluteFill style={{ translate: `0px ${(1 - drop) * -1990}px`, rotate: `${(1 - drop) * -7}deg`, overflow: "hidden", boxShadow: "0 0 90px rgba(0,0,0,.6)" }}>
      <S>
        <defs><radialGradient id="smsea" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#5FE0DA" /><stop offset="0.55" stopColor="#22B2C4" /><stop offset="1" stopColor="#0D7C9E" /></radialGradient><linearGradient id="smland" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A6D06A" /><stop offset="1" stopColor="#4E9A4A" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#smsea)" />
        {Array.from({ length: 46 }, (_, i) => { const x = random(`wx${i}`) * 1180 - 50 + Math.sin(f / 20 + i) * 12, y = random(`wy${i}`) * H; return <path key={i} d={`M ${x} ${y} q 18 -14 36 0 q 18 14 36 0`} fill="none" stroke="#D8FFFA" strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" />; })}
        <path d={far} fill="none" stroke="#C9FFF2" strokeOpacity={0.35} strokeWidth={46} strokeLinejoin="round" /><path d={far} fill="none" stroke="#E8FFF6" strokeOpacity={0.5} strokeWidth={20} strokeLinejoin="round" />
        <path d={far} transform="translate(8 14)" fill="#0A5F73" opacity={0.45} /><path d={far} fill="url(#smland)" stroke="#F6E7B0" strokeWidth={6} strokeLinejoin="round" />
        <path d={near} fill="none" stroke="#2F7A38" strokeOpacity={0.35} strokeWidth={3} />
        {z > 0.5 ? PEAKS.map(([lo, la, s], i) => { const [x, y] = pr([lo, la]); const q = s * (z - 0.5) * 2 * (1 + dive * 3); return <g key={i} transform={`translate(${x} ${y}) scale(${q})`}><path d="M -46 20 Q -16 -12 -6 -44 H 8 Q 18 -12 48 20 Z" fill="#6D8F4C" /><path d="M 8 -44 Q 18 -12 48 20 H 8 Z" fill="#3F6B38" /><path d="M -6 -44 H 8 L 14 -26 L 4 -32 L -4 -22 L -11 -30 Z" fill="#C9B79A" /></g>; }) : null}
        <g transform={`translate(${px} ${py})`} opacity={Math.min(1, z * 1.5)}><path d="M -44 16 Q -14 -10 -6 -34 H 10 Q 16 -10 46 16 Q 0 34 -44 16 Z" fill="#5A4038" stroke="#F6E7B0" strokeWidth={5} /><path d="M -6 -34 H 10 L 16 -14 L 4 -22 L -2 -6 L -10 -18 Z" fill="#FF6A1E" /></g>
        {[0, 1].map((i) => { const a = ((f - PIN + i * 14) % 28) / 28; return f > PIN + 2 ? <circle key={i} cx={px} cy={py} r={40 + a * 330} fill="none" stroke="#FFFFFF" strokeWidth={10 * (1 - a)} opacity={(1 - a) * 0.8} /> : null; })}
        {pin > 0 ? <g transform={`translate(${px} ${py - 30 - (1 - pin) * 900}) scale(${1.9 + 0.2 * hitP} ${1.9 - 0.3 * hitP})`}><path d="M 0 0 C -10 -40 -52 -58 -52 -102 A 52 52 0 0 1 52 -102 C 52 -58 10 -40 0 0 Z" fill="#E8341C" stroke="#7E1408" strokeWidth={4} /><circle cx={0} cy={-102} r={22} fill="#FFF6E2" /><path d="M -34 -122 A 40 40 0 0 1 -6 -143" stroke="#fff" strokeOpacity={0.7} strokeWidth={8} fill="none" strokeLinecap="round" /></g> : null}
        <Rose x={905} y={1420 - 0} r={92} rot={0} ink="#0B4C5E" paper="#EFFFF8" />
      </S>
      {dive < 0.5 ? <>
        <T x={540} y={1010} size={132} at={PIN} edge="#7E1408" w={16}>KRAKATOA</T>
        <T x={250} y={330} size={62} at={PIN - 8} color="#17401F" edge="#E9F6C8" w={9}>SUMATRA</T>
        <T x={800} y={1230} size={62} at={PIN - 8} color="#17401F" edge="#E9F6C8" w={9}>JAVA</T>
        <T x={715} y={190} size={84} at={c("Indonesia")} color="#FFFFFF" edge="#0B4C5E" w={14}>INDONESIA</T>
      </> : null}
    </AbsoluteFill>
  );
};
const d3 = (l: [number, number][][], pr: (p: [number, number]) => [number, number]) => l.map((p) => { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; return `M${p.map((q) => pr([mix(q[0], cx, 0.04), mix(q[1], cy, 0.04)]).map((n) => n.toFixed(1)).join(" ")).join("L")}Z`; }).join("");
const PEAKS: [number, number, number][] = [[104.75, -5.2, 1.5], [105.62, -5.72, 1], [104.35, -5.45, 1.2], [105.15, -4.9, 1.3], [105.98, -6.27, 1.2], [106.2, -6.55, 1.5], [106.65, -6.75, 1.6], [105.3, -6.77, 0.7], [104.9, -4.55, 1.2]];

/** The mountain, cut open, blows its top off and falls into the sea (plate `breakup`). */
export const Breakup: React.FC<{ at?: number }> = ({ at = 0 }) => <Plate name="breakup" offset={at} style={{ filter: "saturate(1.5) contrast(1.07)" }} fallback="linear-gradient(#3FB4CE,#FFD9A6 45%,#7A4030 60%,#2A1414)" />;

export const Blast: React.FC = () => {
  const f = useCurrentFrame();
  const [sx, sy] = [[0, 26, 11], [50, 16, 9], [134, 8, 7]].reduce((a, [t, m, k]) => { const s = shake(f, t, m, k); return [a[0] + s[0], a[1] + s[1]]; }, [0, 0]);
  const [bx, by] = shake(f, c("apart"), 24, 10);
  return (
    <AbsoluteFill style={{ background: "#0A7F95" }}>
      {f < MAP + 14 ? <AbsoluteFill style={{ translate: `${sx}px ${sy}px`, scale: `${1.05 + 0.03 * hit(f, 0, 9)}` }}><Plate name="eruption" fallback={SKY} style={{ filter: "saturate(1.5) contrast(1.07)" }} /></AbsoluteFill> : null}
      <Dial f={f} />
      <Calendar f={f} />
      {f < TEAR ? <StraitMap f={f} /> : null}
      {f >= TEAR ? <AbsoluteFill style={{ translate: `${bx}px ${by}px`, scale: `${1.05 + 0.5 * (1 - ramp(f, TEAR, TEAR + 9, out3))}` }}><SequenceAt from={TEAR}><Breakup /></SequenceAt></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
import { Sequence } from "remotion";
const SequenceAt: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => <Sequence from={from} layout="none">{children}</Sequence>;
void sans;
