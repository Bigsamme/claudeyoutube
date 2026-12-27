import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CaptionShade } from "../../../templates/remotion/Film";
import { Person } from "../../../templates/remotion/Person";
import { cue, cueEnd, timing } from "./film";
import { GLIDE0 } from "./Found";
import { DrawnCave, HELMET } from "./Tiny";
import { Bg, Chip, Clip, Flash, Motes, Pic, Pt, Shot, Spark, TAU, Thermo, clamp01, lin, mix, out3, poly, ramp, springAt } from "./kit";

const c = (p: string, n = 0) => cue("danger", p, n), e = (p: string, n = 0) => cueEnd("danger", p, n);
const T = { beau: c("beautiful"), and: c("and it can"), kill: c("kill"), air: c("the air"), d58: e("fifty-eight degrees"), hum: c("humidity's"), pct: e("ninety percent"), so: c("so your"), dry: c("dry"), body: c("body"), cool: c("cool"), without: c("without"), ten: e("ten minutes"), sci: c("scientists"), suits: c("suits"), ice: c("ice"), even: c("and even"), less: c("less"), hour: e("an hour"), end: 588 };

const KillShot: React.FC<{ f: number }> = ({ f }) => {
  const red = ramp(f, T.and + 8, T.kill, out3), t = ramp(f, T.and + 6, T.air + 4, lin), pts: Pt[] = [];
  for (let x = -20; x <= 1100; x += 8) { const u = ((x + 60) % 370) / 370, q = u > 0.4 && u < 0.62 ? [0, 40, -240, 330, -120, 0][Math.min(5, Math.floor(((u - 0.4) / 0.22) * 6))] : 0; pts.push([x, 820 + (x > 760 ? 0 : q)]); }
  return (
    <>
      <Clip name="glide" offset={timing.cuts.danger - timing.cuts.found - GLIDE0} alt={<DrawnCave f={f + 60} tone="white" people={false} />} style={{ filter: red > 0 ? `saturate(${1 - 0.6 * red}) brightness(${1 - 0.25 * red})` : undefined }} />
      <AbsoluteFill style={{ background: "#FF1E0A", mixBlendMode: "multiply", opacity: red * (0.9 + 0.1 * Math.sin(f / 2)) }} />
      <CaptionShade strength={0.5} color={red > 0.5 ? "40,0,0" : "20,40,60"} />
      <Pic>
        {[[250, 420, 0], [800, 620, 5], [420, 980, 11], [700, 300, 16], [880, 1120, 22], [180, 760, 27], [560, 560, 32]].map(([x, y, d], i) => { const p = clamp01((f - T.beau + 14 - d) / 22); return <Spark key={i} x={x} y={y} r={90 * Math.sin(p * Math.PI)} rot={p * 40} o={0.95} />; })}
        {t > 0 ? <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={poly(pts, false)} stroke="#3A0000" strokeWidth={34} opacity={0.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} /><path d={poly(pts, false)} stroke="#FFFFFF" strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} /></g> : null}
      </Pic>
      <Flash f={f} at={T.kill} k={0.45} c="#FF2A10" />
    </>
  );
};

const Dial: React.FC<{ y: number; t: number; f: number; kind: "hot" | "wet" }> = ({ y, t, f, kind }) => {
  const r = 300, A = (u: number) => (-210 + 240 * u) * (Math.PI / 180), P = (u: number, q: number): Pt => [540 + Math.cos(A(u)) * q, y + Math.sin(A(u)) * q], arc = (a: number, b: number, q: number) => { const [x0, y0] = P(a, q), [x1, y1] = P(b, q); return `M ${x0} ${y0} A ${q} ${q} 0 ${(b - a) * 240 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  const jit = t > 0.98 ? 0.006 * Math.sin(f * 1.7) : 0, [nx, ny] = P(t + jit, r - 78);
  return (
    <g>
      <circle cx={540} cy={y + 14} r={r + 34} fill="#2A0500" opacity={0.35} /><circle cx={540} cy={y} r={r + 30} fill="#5A6470" /><circle cx={540} cy={y} r={r + 30} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={8} /><circle cx={540} cy={y} r={r + 6} fill="#FFF8EC" />
      <path d={arc(0, 1, r - 40)} fill="none" stroke="#E5DACA" strokeWidth={44} strokeLinecap="round" />{t > 0.01 ? <path d={arc(0, Math.max(0.01, t), r - 40)} fill="none" stroke={kind === "hot" ? "#E8412C" : "#1E8FD0"} strokeWidth={44} strokeLinecap="round" /> : null}
      {Array.from({ length: 11 }, (_, i) => { const a = P(i / 10, r - 76), b = P(i / 10, r - (i % 5 ? 92 : 108)); return <path key={i} d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke="#3A2A22" strokeWidth={i % 5 ? 5 : 9} strokeLinecap="round" />; })}
      {kind === "hot" ? <path d={`M 540 ${y - 180} c 40 40 52 62 52 88 a 52 52 0 0 1 -104 0 c 0 -20 14 -30 24 -44 c 6 14 14 14 18 8 c 4 -18 0 -34 10 -52 z`} fill="#F2792A" /> : <path d={`M 540 ${y - 186} c 40 56 54 78 54 104 a 54 54 0 0 1 -108 0 c 0 -26 14 -48 54 -104 z`} fill="#1E8FD0" />}
      <path d={`M 540 ${y} L ${nx} ${ny}`} stroke="#2A0F08" strokeWidth={18} strokeLinecap="round" /><circle cx={540} cy={y} r={34} fill="#2A0F08" /><circle cx={532} cy={y - 8} r={9} fill="#FFFFFF" opacity={0.6} />
    </g>
  );
};
const DialShot: React.FC<{ f: number }> = ({ f }) => {
  const a = ramp(f, T.air + 6, T.d58 - 3, (t) => 1 - (1 - t) ** 2.4), b = ramp(f, T.hum - 2, T.pct - 3, (t) => 1 - (1 - t) ** 2.4), s2 = springAt(f, T.hum - 10, 14, 130);
  return (
    <>
      <Bg c="linear-gradient(#FFB04A, #F0602A 45%, #A81E12)" />
      <Pic>
        <circle cx={540} cy={420} r={700} fill="#FFE08A" opacity={0.25} />
        {[0, 1, 2, 3, 4, 5].map((i) => { const p = (f * 0.012 + i / 6) % 1; return <path key={i} d={`M ${40 + i * 200} ${1950 - p * 2000} q 60 -60 0 -120 t 0 -120 t 0 -120`} fill="none" stroke="#FFE9B0" strokeWidth={24} strokeLinecap="round" opacity={0.35 * Math.sin(p * Math.PI)} />; })}
        <Motes f={f} n={30} c="#FFF1C4" up={2.4} r={6} />
        <Dial y={mix(780, 425, ramp(f, T.hum - 16, T.hum))} t={a * 0.72} f={f} kind="hot" />
        <g transform={`translate(0 ${(1 - s2) * 1200})`}><Dial y={1165} t={b * 0.92} f={f} kind="wet" />{Array.from({ length: 9 }, (_, i) => { const p = (f * 0.02 + i * 0.37) % 1; return <path key={i} d={`M ${190 + ((i * 97) % 720)} ${880 + p * 600} c 16 24 22 32 22 44 a 22 22 0 0 1 -44 0 c 0 -12 6 -20 22 -44 z`} fill="#CDEFFF" opacity={0.7 * Math.sin(p * Math.PI)} />; })}</g>
      </Pic>
      <Chip x={540} y={mix(780, 425, ramp(f, T.hum - 16, T.hum)) + 160} text={`${Math.round(58 * a)} °C`} at={T.air + 6} size={130} bg="#7E1410" ink="#FFF1C4" />
      <Chip x={540} y={1325} text={`${Math.round(90 * b)}%+ humidity`} at={T.hum} size={92} bg="#0D4A78" />
    </>
  );
};

const SkinShot: React.FC<{ f: number }> = ({ f }) => {
  const hot = ramp(f, T.body - 6, T.cool + 30, lin), drop = (x: number, y: number, r: number, k: number) => <g key={k} transform={`translate(${x} ${y})`}><path d={`M ${-r} 0 Q ${-r * 0.98} ${-r * 0.98} 0 ${-r} Q ${r * 0.98} ${-r * 0.98} ${r} 0 Q 0 ${r * 0.28} ${-r} 0 z`} fill="#7FD4F7" stroke="#2A8CBE" strokeWidth={6} /><ellipse cx={-r * 0.4} cy={-r * 0.55} rx={r * 0.2} ry={r * 0.13} fill="#FFFFFF" /></g>;
  const y0 = 960, D: [number, number][] = [[430, 96], [650, 112], [880, 90]];
  return (
    <>
      <Bg c="linear-gradient(#C73A1C, #F28A4A 50%)" />
      <Pic>
        {/* air packed with water */}
        {Array.from({ length: 96 }, (_, i) => { const x = (i % 12) * 94 + 30 + ((Math.floor(i / 12) % 2) * 46), y = 70 + Math.floor(i / 12) * 92; return <circle key={i} cx={x + 9 * Math.sin(f / 6 + i * 1.9)} cy={y + 9 * Math.cos(f / 7 + i * 2.3)} r={25} fill="#4FB4E4" stroke="#E4F7FF" strokeWidth={5} opacity={0.92} />; })}
        {/* skin block */}
        <path d={`M -20 ${y0} Q 130 ${y0 - 24} 300 ${y0} T 620 ${y0} T 940 ${y0} T 1100 ${y0} V 1940 H -20 z`} fill={`rgb(${mix(238, 235, hot)},${mix(178, 108, hot)},${mix(142, 78, hot)})`} /><path d={`M -20 ${y0} Q 130 ${y0 - 24} 300 ${y0} T 620 ${y0} T 940 ${y0} T 1100 ${y0}`} fill="none" stroke="#FFDCC2" strokeWidth={18} />
        <path d={`M -20 1130 Q 260 1090 540 1134 T 1100 1124 V 1940 H -20 z`} fill="#D9705A" /><path d="M -20 1420 Q 260 1380 540 1424 T 1100 1410 V 1940 H -20 z" fill="#F2C063" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i % 8) * 150 + (i > 7 ? 60 : 0)} cy={1520 + (i > 7 ? 130 : 0)} r={70} fill="#F8D88E" stroke="#DDA23C" strokeWidth={6} />)}
        <path d="M -20 1290 C 200 1230 330 1360 540 1290 S 900 1240 1100 1300" fill="none" stroke="#B3201A" strokeWidth={30} /><path d="M -20 1290 C 200 1230 330 1360 540 1290 S 900 1240 1100 1300" fill="none" stroke="#FF8A76" strokeWidth={10} strokeDasharray="40 60" strokeDashoffset={-f * 6} />
        {/* sweat glands */}
        {D.map(([x], i) => <g key={i} fill="none" strokeLinecap="round"><path d={`M ${x} ${y0 + 6} C ${x + 26} 1040 ${x - 26} 1090 ${x} 1150 C ${x + 40} 1190 ${x + 44} 1230 ${x} 1230 C ${x - 44} 1230 ${x - 40} 1180 ${x} 1184`} stroke="#8E3626" strokeWidth={34} /><path d={`M ${x} ${y0 + 6} C ${x + 26} 1040 ${x - 26} 1090 ${x} 1150 C ${x + 40} 1190 ${x + 44} 1230 ${x} 1230 C ${x - 44} 1230 ${x - 40} 1180 ${x} 1184`} stroke="#8FDCF9" strokeWidth={18} strokeDasharray="30 18" strokeDashoffset={-f * 3} /></g>)}
        {D.map(([x, r], i) => drop(x, y0 + 6, r * (0.55 + 0.45 * ramp(f, T.so - 6 + i * 4, T.dry)) * (1 + 0.035 * Math.sin(f / 4 + i)), i))}
        {/* vapour tries to rise and bounces off */}
        {D.map(([x, r], i) => { const p = ((f + i * 9) % 26) / 26, h = Math.sin(p * Math.PI) * 74; return <g key={i} opacity={ramp(f, T.so + 6, T.so + 14)}><path d={`M ${x} ${y0 - r - 24} V ${y0 - r - 50 - h}`} stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" /><path d={`M ${x - 34} ${y0 - r - 34 - h} L ${x} ${y0 - r - 78 - h} L ${x + 34} ${y0 - r - 34 - h}`} fill="none" stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" /></g>; })}
        {f > T.dry - 6 ? <g transform={`translate(0 ${(1 - springAt(f, T.dry - 6, 12, 200)) * -500})`}><rect x={300} y={690} width={730} height={34} rx={17} fill="#7E1410" /><rect x={300} y={690} width={730} height={12} rx={6} fill="#FF9C7A" /></g> : null}
        <Thermo x={150} y={1390} h={900} w={100} t={0.42 + 0.5 * hot} color="#E8210C" />
        {hot > 0 ? <circle cx={150} cy={1390} r={120 + 26 * Math.sin(f / 2.5)} fill="none" stroke="#FFF1C4" strokeWidth={10} opacity={hot} /> : null}
      </Pic>
      <AbsoluteFill style={{ background: "#FF1E0A", opacity: 0.2 * hot }} />
      <Chip x={640} y={300} text="NO COOLING" at={T.cool - 2} size={92} bg="#7E1410" ink="#FFF1C4" />
    </>
  );
};

/** Clock face that drains. left: 0..1 of the ring still there. */
const Clock: React.FC<{ f: number; left: number; col: string; rim: string; y?: number; r?: number; hand: number; children?: React.ReactNode }> = ({ left, col, rim, y = 830, r = 440, hand, children }) => {
  const a = left * TAU - Math.PI / 2, big = left > 0.5 ? 1 : 0, q = r - 44;
  return (
    <g>
      <circle cx={552} cy={y + 24} r={r + 34} fill="#000" opacity={0.25} /><rect x={490} y={y - r - 100} width={100} height={80} rx={16} fill={rim} /><circle cx={540} cy={y} r={r + 30} fill={rim} /><circle cx={540} cy={y} r={r} fill="#FFF8EC" />
      {left > 0.999 ? <circle cx={540} cy={y} r={q} fill={col} /> : left > 0.001 ? <path d={`M 540 ${y} V ${y - q} A ${q} ${q} 0 ${big} 1 ${540 + Math.cos(a) * q} ${y + Math.sin(a) * q} z`} fill={col} /> : null}
      <circle cx={540} cy={y} r={r * 0.62} fill="#FFF8EC" />
      {Array.from({ length: 12 }, (_, i) => { const k = (i / 12) * TAU; return <path key={i} d={`M ${540 + Math.cos(k) * (r - 8)} ${y + Math.sin(k) * (r - 8)} L ${540 + Math.cos(k) * (r - (i % 3 ? 40 : 66))} ${y + Math.sin(k) * (r - (i % 3 ? 40 : 66))}`} stroke="#2A1A14" strokeWidth={i % 3 ? 9 : 16} strokeLinecap="round" />; })}
      {children}
      <path d={`M ${540 + Math.cos(hand) * r * 0.6} ${y + Math.sin(hand) * r * 0.6} L ${540 + Math.cos(hand) * (r - 24)} ${y + Math.sin(hand) * (r - 24)}`} stroke="#2A1A14" strokeWidth={22} strokeLinecap="round" />
    </g>
  );
};
const TenShot: React.FC<{ f: number }> = ({ f }) => {
  const inn = springAt(f, T.without - 4, 15, 120), left = 1 - ramp(f, T.without + 6, T.sci, lin) * 0.97, w = ramp(f, T.ten - 10, T.sci), n = Math.sin(f / 2) * 3 * w;
  return (
    <>
      <Bg c="linear-gradient(#8E1410, #E2471A 60%, #FF9A3A)" />
      <Pic>
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 540 830 L 440 -700 L 640 -700 z" fill="#FFB04A" opacity={0.13} transform={`rotate(${i * 25.7 + f * 0.6} 540 830)`} />)}
        <g transform={`translate(540 830) scale(${0.8 + 0.2 * inn}) translate(-540 -830)`}>
          <Clock f={f} left={left} col="#E8210C" rim="#4A0C08" hand={left * TAU - Math.PI / 2}>
            <circle cx={540} cy={830} r={268} fill="#FFC27A" />
            <Person x={540} y={1050} h={440 - 30 * w} pose={w > 0.5 ? "lookdown" : "stand"} t={f * 2} rot={n * 2 + 8 * w} outfit={{ ...HELMET, jacket: "#F2EBDD", pants: "#3A5A8A", hat: "", hair: "#3A2418", skin: "#EE8A66" }} />
            {Array.from({ length: 12 }, (_, i) => { const p = (f * 0.045 + i * 0.31) % 1, s = i % 2 ? 1 : -1; return <path key={i} d={`M ${540 + s * (52 + 80 * p + (i % 3) * 14)} ${660 + (i % 4) * 26 + 250 * p * p} c 9 15 13 20 13 28 a 13 13 0 0 1 -26 0 c 0 -8 4 -13 13 -28 z`} fill="#38A8E0" opacity={Math.sin(p * Math.PI)} />; })}
          </Clock>
        </g>
        <Motes f={f} n={26} c="#FFE28A" up={3} r={6} />
      </Pic>
      <Chip x={540} y={1410} text="10 minutes" at={c("ten") - 4} size={130} bg="#FFF6E2" ink="#A81E12" />
    </>
  );
};

/** Big front view of the ice suit. open 0..1 parts the jacket. */
const IceSuit: React.FC<{ f: number; open: number; x?: number; y?: number; s?: number }> = ({ f, open, x = 540, y = 0, s = 1 }) => {
  const flap = (d: number) => <g transform={`translate(${d * 190 * open} 0) scale(${1 - 0.45 * open} 1)`} style={{ transformOrigin: `${d * 230}px 900px` }}><path d={`M 0 610 L ${d * 170} 590 Q ${d * 250} 620 ${d * 246} 800 L ${d * 236} 1290 Q ${d * 120} 1320 0 1310 z`} fill={d < 0 ? "#FF7A2A" : "#EE6416"} stroke="#8E3206" strokeWidth={9} strokeLinejoin="round" /><path d={`M ${d * 14} 1080 L ${d * 238} 1070 v 46 L ${d * 14} 1128 z`} fill="#F4FF9A" /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <path d="M -150 1280 L -170 1700 H -14 L 0 1400 L 14 1700 H 170 L 150 1280 z" fill="#E25A10" stroke="#8E3206" strokeWidth={9} />
      {[-1, 1].map((d) => <g key={d}><path d={`M ${d * 180} 610 Q ${d * 330} 640 ${d * 350} 860 L ${d * 372} 1130 L ${d * 272} 1150 L ${d * 226} 860 z`} fill={d < 0 ? "#FF7A2A" : "#E25A10"} stroke="#8E3206" strokeWidth={9} /><path d={`M ${d * 372} 1126 q ${d * 20} 100 ${d * -40} 124 q ${d * -60} 0 ${d * -62} -104 z`} fill="#26324A" /></g>)}
      <rect x={-226} y={620} width={452} height={680} rx={50} fill="#12507E" />
      {Array.from({ length: 12 }, (_, i) => { const px = -198 + (i % 3) * 136, py = 660 + Math.floor(i / 3) * 154, p = springAt(f, T.ice - 24 + i * 1.8, 13, 200); return p > 0 ? <g key={i} transform={`translate(${px + 60} ${py + 66}) scale(${p})`}><rect x={-60} y={-66} width={120} height={132} rx={20} fill="#BFEFFF" stroke="#FFFFFF" strokeWidth={8} /><path d="M -40 -44 L 6 -50 L -10 -8 L -44 0 z" fill="#FFFFFF" opacity={0.85} /><path d="M 0 -26 V 40 M -29 -10 L 29 24 M 29 -10 L -29 24" stroke="#3FA6DC" strokeWidth={9} strokeLinecap="round" /></g> : null; })}
      {flap(-1)}{flap(1)}
      <rect x={-70} y={560} width={140} height={70} rx={22} fill="#26324A" />
      <path d="M -160 400 Q -170 240 0 236 Q 170 240 160 400 Q 160 560 0 584 Q -160 560 -160 400 z" fill="#E2A37C" /><circle cx={-60} cy={400} r={15} fill="#171B26" /><circle cx={60} cy={400} r={15} fill="#171B26" /><path d="M -92 362 q 30 -20 58 -4 M 34 358 q 30 -16 58 4" stroke="#3A2418" strokeWidth={11} strokeLinecap="round" fill="none" />
      <path d="M -176 340 A 176 170 0 0 1 176 340 z" fill="#FFFFFF" stroke="#8C98A6" strokeWidth={7} /><rect x={-196} y={326} width={392} height={34} rx={17} fill="#DCE4EC" /><circle cx={0} cy={268} r={40} fill="#FFFDE0" stroke="#4A5568" strokeWidth={9} /><circle cx={0} cy={268} r={84} fill="#FFF7C2" opacity={0.35} />
      <path d="M -86 448 Q 0 418 86 448 L 74 540 Q 0 588 -74 540 z" fill="#2F8FD0" stroke="#0D4A78" strokeWidth={8} /><circle cx={0} cy={505} r={36} fill="#BFEFFF" stroke="#0D4A78" strokeWidth={8} /><path d="M 74 520 Q 250 560 236 760" fill="none" stroke="#26324A" strokeWidth={30} strokeLinecap="round" />
    </g>
  );
};
const SuitShot: React.FC<{ f: number }> = ({ f }) => {
  const open = springAt(f, T.suits + 4, 15, 100), z = 1 + 0.07 * ramp(f, T.sci, T.even, lin);
  return (
    <>
      <Bg c="linear-gradient(#E2572A, #F6A052 60%, #C23A1A)" />
      <Pic>
        <circle cx={540} cy={860} r={600} fill="#BFEFFF" opacity={0.5 * open} /><circle cx={540} cy={860} r={430} fill="#FFFFFF" opacity={0.35 * open} />
        <g transform={`translate(540 860) scale(${z}) translate(-540 -860)`}><g transform="translate(0 -30)"><IceSuit f={f} open={open} />
          {/* cold breath from the mask, cold air from the ice */}
          {Array.from({ length: 12 }, (_, i) => { const p = (f * 0.03 + i / 12) % 1, d = i % 2 ? 1 : -1; return <circle key={i} cx={540 + d * (60 + 300 * p)} cy={510 + (i % 3) * 14 + 60 * p} r={14 + 40 * p} fill="#E6FAFF" opacity={0.75 * Math.sin(p * Math.PI)} />; })}
          {Array.from({ length: 14 }, (_, i) => { const p = (f * 0.022 + i / 14) % 1; return <circle key={i} cx={340 + ((i * 131) % 400)} cy={1330 + 160 * p} r={20 + 44 * p} fill="#E6FAFF" opacity={0.6 * open * Math.sin(p * Math.PI)} />; })}</g></g>
      </Pic>
      <Chip x={830} y={760} text="ICE" at={T.ice - 1} size={130} bg="#0D4A78" ink="#FFFFFF" border="#BFEFFF" rot={6} />
    </>
  );
};
const HourShot: React.FC<{ f: number }> = ({ f }) => {
  const left = 1 - ramp(f, T.even + 4, T.end + 6, lin) * 0.92, s = springAt(f, T.even - 4, 15, 120);
  return (
    <>
      <Bg c="linear-gradient(#0D4A78, #2E9BD0 55%, #F28A4A)" />
      <Pic>
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 540 830 L 440 -700 L 640 -700 z" fill="#BFEFFF" opacity={0.12} transform={`rotate(${i * 25.7 - f * 0.6} 540 830)`} />)}
        <g transform={`translate(540 830) scale(${0.8 + 0.2 * s}) translate(-540 -830)`}><Clock f={f} left={left} col="#2FA4DC" rim="#0A2F4E" hand={left * TAU - Math.PI / 2}><circle cx={540} cy={830} r={268} fill="#BFEFFF" /><defs><clipPath id="hr"><circle cx={540} cy={830} r={268} /></clipPath></defs><g clipPath="url(#hr)"><IceSuit f={f} open={1} y={438 + 4 * Math.sin(f / 5)} s={0.46} /></g></Clock></g>
        {Array.from({ length: 10 }, (_, i) => { const p = (f * 0.03 + i * 0.27) % 1; return <path key={i} d={`M ${200 + ((i * 113) % 700)} ${1080 + 420 * p} c 12 20 17 26 17 36 a 17 17 0 0 1 -34 0 c 0 -10 5 -16 17 -36 z`} fill="#FFFFFF" opacity={0.7 * Math.sin(p * Math.PI)} />; })}
      </Pic>
      <Chip x={540} y={1410} text="< 60 minutes" at={T.less - 3} size={124} bg="#FFF6E2" ink="#0D4A78" />
    </>
  );
};

export const Danger: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#8E1410" }}>
      <Shot a={0} b={T.air + 8}>{() => <KillShot f={f} />}</Shot>
      <Shot a={T.air - 3} b={T.so + 8} enter="up">{() => <DialShot f={f} />}</Shot>
      <Shot a={T.so - 4} b={T.without + 8} enter="iris" oy={1165}>{() => <SkinShot f={f} />}</Shot>
      <Shot a={T.without - 5} b={T.sci + 8} enter="left">{() => <TenShot f={f} />}</Shot>
      <Shot a={T.sci - 4} b={T.even + 12} enter="iris" oy={860}>{() => <SuitShot f={f} />}</Shot>
      <Shot a={T.even} b={T.end} enter="zoom" oy={830}>{() => <HourShot f={f} />}</Shot>
    </AbsoluteFill>
  );
};
