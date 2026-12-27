import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Person } from "../../../templates/remotion/Person";
import { cue, cueEnd } from "./film";
import { DrawnCave } from "./Tiny";
import { Beam, Bg, Bubbles, Chip, Clip, Cluster, Facets, Flash, Motes, Pic, Pt, Shot, Spark, TAU, Tones, clamp01, in2, jag, lin, mix, poly, ramp, random } from "./kit";

const c = (p: string, n = 0) => cue("found", p, n), e = (p: string, n = 0) => cueEnd("found", p, n);
const T = { knew: c("knew"), then: c("then"), pumped: c("pumped"), water: e("the water"), silver: c("silver"), lead: c("lead"), and: c("and in"), y0: c("two thousand"), y1: e("two thousand"), two: c("two brothers"), dig: c("digging"), when: c("when they"), broke: c("broke"), thr: c("through"), into: c("into") };
export const GLIDE0 = c("broke"); // scene frame at which plate `glide` starts

const MINER = { jacket: "#2F6FB5", pants: "#263250", hat: "#FFC53A", skin: "#B87B55" };
const Vein: React.FC<{ d: string; c: string[]; g: number; f: number }> = ({ d, c: k, g, f }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#120A08" strokeWidth={46} opacity={0.5} /><path d={d} stroke={k[0]} strokeWidth={34} /><path d={d} stroke={k[1]} strokeWidth={14} strokeDasharray="60 34" opacity={0.35 + 0.65 * g} />{g > 0 ? <path d={d} stroke="#FFFFFF" strokeWidth={12} strokeDasharray="40 900" strokeDashoffset={-f * 22} opacity={g} /> : null}</g>
);
const PumpShot: React.FC<{ f: number }> = ({ f }) => {
  const down = ramp(f, T.then + 2, T.then + 26), fall = ramp(f, T.pumped - 2, T.water + 8, (t) => t), lv = mix(905, 1545, fall), sv = ramp(f, T.silver - 5, T.silver + 3), ld = ramp(f, T.lead - 5, T.lead + 3), on = ramp(f, T.pumped - 14, T.pumped - 4) * (1 - ramp(f, T.water + 14, T.water + 40)), lantern = 0.5 + 0.5 * Math.sin(f / 5);
  const mx = -80 + f * 7.5;
  return (
    <>
      <Bg c="#1C1512" />
      <Pic><Tones />
        <Facets seed="fr" cols={["#33241D", "#3E2C23", "#2A1D18", "#4A352A"]} ny={13} />
        {/* working tunnel above */}
        <path d={poly([...jag(-20, 250, 1100, 240, 12, 16, "t1"), ...jag(1100, 610, -20, 616, 12, 10, "t2")])} fill="#7A4E2C" /><path d="M -20 590 H 1100 V 640 H -20 z" fill="#4A2E1C" />
        {[60, 360, 700, 1010].map((x) => <g key={x}><rect x={x - 16} y={262} width={32} height={344} fill="#A9703C" /><rect x={x - 70} y={250} width={140} height={34} fill="#C48A4E" /><circle cx={x + 90} cy={330} r={16} fill="#FFF3B8" /><circle cx={x + 90} cy={330} r={110} fill="#FFD36B" opacity={0.2} /></g>)}
        <path d="M -20 604 H 1100" stroke="#8C98A6" strokeWidth={9} />
        {f < T.pumped + 10 ? <g><path d={`M ${mx + 26} 418 L ${mx + 420} 330 L ${mx + 420} 600 z`} fill="#FFF3B8" opacity={0.28} /><Person x={mx} y={602} h={230} pose="walk" t={f} outfit={MINER} /></g> : null}
        {/* pump, pipe */}
        <g transform={`translate(0 ${(1 - down) * -700})`}>
          <path d={`M 820 560 V ${mix(560, 1500, down)}`} stroke="#0F1A22" strokeWidth={76} /><path d={`M 820 560 V ${mix(560, 1500, down)}`} stroke="#8FA3AE" strokeWidth={58} /><path d={`M 806 560 V ${mix(560, 1500, down)}`} stroke="#DCE8EE" strokeWidth={12} />
          {on > 0 ? Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 820 ${1500 - ((i * 110 + f * 26) % 960)} v -46`} stroke="#35C4F0" strokeWidth={30} strokeLinecap="round" opacity={on} />) : null}
          <g transform={`translate(${on * 3 * Math.sin(f * 2.9)} 0)`}><rect x={690} y={430} width={260} height={170} rx={24} fill="#E0A21C" stroke="#6B4A08" strokeWidth={8} /><circle cx={820} cy={512} r={62} fill="#FFFFFF" stroke="#6B4A08" strokeWidth={8} />{[0, 1, 2, 3].map((i) => <path key={i} d="M 820 512 Q 850 480 820 460" fill="#2F6FB5" stroke="#2F6FB5" strokeWidth={12} transform={`rotate(${i * 90 + f * 24 * on} 820 512)`} />)}</g>
        </g>
        {/* hidden cave */}
        <defs><clipPath id="hc"><path d={poly([...jag(90, 900, 980, 880, 12, 26, "h1"), ...jag(1000, 1560, 70, 1580, 12, 26, "h2")])} /></clipPath></defs>
        <path d={poly([...jag(90, 900, 980, 880, 12, 26, "h1"), ...jag(1000, 1560, 70, 1580, 12, 26, "h2")])} fill="#03141C" stroke="#120A08" strokeWidth={24} strokeLinejoin="round" />
        <g clipPath="url(#hc)">
          <rect x={0} y={840} width={1080} height={800} fill="#062B38" />
          <g opacity={0.55 + 0.25 * Math.sin(f / 11) + 0.35 * fall}><Beam x={190} y={1620} w={96} len={760} rot={32} tone="dark" seed="v1" /><Beam x={900} y={1620} w={100} len={690} rot={-38} tone="dark" seed="v2" /><Beam x={560} y={1620} w={80} len={520} rot={6} tone="dark" seed="v3" /><Cluster x={540} y={870} r={360} n={9} h={260} rot={180} tone="dark" seed="v4" /><Cluster x={540} y={1590} r={420} n={10} h={250} tone="dark" seed="v5" /></g>
          <path d={`M 0 ${lv} ${Array.from({ length: 28 }, (_, i) => `L ${i * 40} ${lv + 7 * Math.sin(i * 0.8 + f / 4) * (0.4 + on)}`).join(" ")} V 1700 H 0 z`} fill="#0E7C96" opacity={0.42} /><path d={`M 0 ${lv} ${Array.from({ length: 28 }, (_, i) => `L ${i * 40} ${lv + 7 * Math.sin(i * 0.8 + f / 4) * (0.4 + on)}`).join(" ")}`} fill="none" stroke="#7FE3F0" strokeWidth={8} opacity={down * (1 - ramp(f, T.water + 8, T.water + 16))} />
          <Bubbles f={f} n={14} x0={120} x1={960} y0={Math.min(lv + 10, 1500)} y1={1600} o={0.5 * (1 - fall)} />
        </g>
        <Vein d="M -20 1000 L 40 880 L 120 790 L 260 760 L 390 690 L 560 724 L 660 680" c={["#8E9BA8", "#F4FAFF"]} g={sv} f={f} />
        <Vein d="M 1100 1180 L 1020 1080 L 1040 960 L 960 830 L 900 720 L 1100 680" c={["#46506A", "#A9B7D9"]} g={ld} f={f} />
        {[[120, 790], [390, 690], [560, 724]].map(([x, y], i) => <Spark key={i} x={x} y={y} r={sv * (40 + 22 * Math.sin(f / 3 + i * 2))} />)}{[[1040, 960], [960, 830]].map(([x, y], i) => <Spark key={i} x={x} y={y} r={ld * (34 + 20 * Math.sin(f / 3 + i * 2))} c="#C9D8FF" />)}
        {/* question outlines before the pump */}
        <circle cx={540} cy={1240} r={120 + 500 * ((f % 40) / 40)} fill="none" stroke="#3F8296" strokeWidth={5} opacity={(1 - (f % 40) / 40) * 0.5 * (1 - down)} />
        <Motes f={f} n={16} c="#FFE2A8" o={0.3 + 0.1 * lantern} />
      </Pic>
      <Chip x={300} y={840} text="SILVER" at={T.silver - 2} size={80} bg="#EEF4F8" ink="#26323E" />
      <Chip x={800} y={1180} text="LEAD" at={T.lead - 2} size={80} bg="#3B4766" />
    </>
  );
};

const DrillShot: React.FC<{ f: number }> = ({ f }) => {
  const on = ramp(f, T.two - 8, T.two), sh = on * 5 * Math.sin(f * 3.1), cr = ramp(f, T.y1, T.when + 6, lin), glow = ramp(f, T.dig, T.when + 8);
  const cracks = useMemo(() => [[0, -330], [170, -250], [-20, 330], [180, 210], [130, 60], [-90, -190], [-70, 190]].map(([x, y], i) => poly(jag(0, 0, x, y, 7, 26, `ck${i}`), false)), []);
  return (
    <>
      <Bg c="#2A1C16" />
      <Pic><Tones />
        <defs><radialGradient id="dg"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#EAF8FF" stopOpacity={0} /></radialGradient></defs><Facets seed="dr" cols={["#57392A", "#6A4735", "#483023", "#7A543D"]} />
        <path d="M -20 230 Q 420 130 720 300 L 780 1420 L -20 1440 z" fill="#8A5A38" opacity={0.55} /><path d="M -20 1380 Q 400 1350 1100 1400 V 1940 H -20 z" fill="#3A251B" /><path d="M -20 1380 Q 400 1350 1100 1400" fill="none" stroke="#A9764E" strokeWidth={10} />
        {[70, 470].map((x, i) => <g key={x}><rect x={x - 24} y={250 - i * 10} width={48} height={1140} fill="#8E5C32" /><rect x={x - 24} y={250 - i * 10} width={16} height={1140} fill="#C48A4E" /></g>)}<path d="M -20 220 L 600 200 V 260 L -20 284 z" fill="#C48A4E" />
        <path d="M 700 230 L 820 400 L 760 640 L 830 900 L 770 1150 L 840 1400 H 1100 V 150 z" fill="#4A3025" /><path d="M 700 230 L 820 400 L 760 640 L 830 900 L 770 1150 L 840 1400" fill="none" stroke="#B98560" strokeWidth={12} strokeLinejoin="round" />
        {/* lamp beams */}
        <path d="M 400 700 L 860 380 L 860 1120 z" fill="#FFF3B8" opacity={0.26} /><path d="M 250 660 L 820 260 L 820 900 z" fill="#FFF3B8" opacity={0.16} />
        <g transform="translate(822 966)" fill="none" strokeLinecap="round" strokeLinejoin="round">{cracks.map((d, i) => { const p = clamp01(cr * 1.7 - i * 0.1); return p > 0 ? <g key={i}><path d={d} stroke="#1A0E09" strokeWidth={26} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /><path d={d} stroke="#FFFFFF" strokeWidth={14} opacity={0.15 + 0.85 * glow} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /></g> : null; })}</g>
        <circle cx={822} cy={966} r={330} fill="url(#dg)" opacity={0.7 * glow} />
        <Person x={200} y={1400} h={650} pose="stand" t={f} outfit={{ ...MINER, jacket: "#E0762E" }} />
        <g transform={`translate(${sh} ${sh * 0.4})`}>
          <Person x={420} y={1440} h={680} pose="point" t={f} outfit={MINER} />
          <g transform="translate(14 150)"><path d="M 470 800 h 170 l 34 -26 h 40 v 84 h -40 l -34 -20 h -170 z" fill="#E0A21C" stroke="#5E3F05" strokeWidth={8} strokeLinejoin="round" /><rect x={500} y={830} width={40} height={110} rx={12} fill="#2A3350" /><rect x={450} y={780} width={36} height={80} rx={10} fill="#2A3350" /><path d="M 712 816 H 812" stroke="#C9D2DE" strokeWidth={26} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${722 + ((i * 24 + f * 9) % 92)} 803 l 14 26`} stroke="#5C6A78" strokeWidth={8} />)}<path d="M 460 840 Q 330 1000 380 1250 T 200 1400" fill="none" stroke="#1C2230" strokeWidth={22} /></g>
        </g>
        {on > 0 ? Array.from({ length: 26 }, (_, i) => { const q = (n: number) => random(`ds${i}${n}`), p = (f * 0.045 + q(0)) % 1; return <g key={i} opacity={on * (1 - p)}><circle cx={822 - p * (120 + 260 * q(1))} cy={975 + (q(2) - 0.6) * 260 * p + 380 * p * p} r={7 + 12 * q(3)} fill={i % 3 ? "#C9A07A" : "#8A6248"} /></g>; }) : null}
        <Motes f={f} n={24} c="#FFE8C4" dx={-2} />
      </Pic>
      <Chip x={440} y={175} text="2000" at={T.y0 - 2} size={170} bg="#FFF6E2" ink="#5A2A10" />
    </>
  );
};

const BreakShot: React.FC<{ f: number }> = ({ f }) => {
  const pre = ramp(f, T.when, T.broke, lin), op = ramp(f, T.broke, T.thr + 14, in2), R = f < T.broke ? 0 : 90 + 1500 * op;
  const hole = useMemo(() => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU, k = 0.8 + 0.4 * random(`hl${i}`); return [Math.cos(a) * k, Math.sin(a) * k * 1.15] as Pt; }), []);
  const cracks = useMemo(() => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU + 0.2, r = 420 + 420 * random(`br${i}`); return poly(jag(540, 830, 540 + Math.cos(a) * r, 830 + Math.sin(a) * r * 1.2, 8, 34, `bk${i}`), false); }), []);
  const clip = `polygon(${hole.map(([x, y]) => `${(540 + x * R).toFixed(0)}px ${(830 + y * R).toFixed(0)}px`).join(",")})`, sh = 12 * pre * Math.sin(f * 3.3) * (1 - op);
  return (
    <>
      <AbsoluteFill style={{ transform: `translate(${sh}px,${sh * 0.6}px) scale(${1 + 0.12 * pre + 0.5 * op})`, transformOrigin: "540px 830px" }}>
        <Bg c="#3A271E" />
        <Pic><Facets seed="bw" cols={["#5A3B2B", "#6E4A37", "#4A3023", "#805840"]} nx={7} ny={11} />
          <defs><radialGradient id="bg2"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor="#EAF8FF" stopOpacity={0.6} /><stop offset="1" stopColor="#EAF8FF" stopOpacity={0} /></radialGradient></defs><circle cx={540} cy={830} r={900} fill="url(#bg2)" opacity={0.3 + 0.6 * pre} />
          {Array.from({ length: 13 }, (_, i) => { const a = i * 28 + f * 0.7; return <path key={i} d="M 540 830 L 470 -500 L 610 -500 z" fill="#FFFFFF" opacity={0.12 * pre} transform={`rotate(${a} 540 830)`} />; })}
          <g fill="none" strokeLinejoin="round" strokeLinecap="round">{cracks.map((d, i) => { const p = clamp01(0.45 + pre * 0.9 - (i % 4) * 0.1); return <g key={i}><path d={d} stroke="#1A0E09" strokeWidth={30} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /><path d={d} stroke="#F4FCFF" strokeWidth={10 + 12 * pre} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /></g>; })}</g>
        </Pic>
      </AbsoluteFill>
      {f >= T.broke ? <AbsoluteFill style={{ clipPath: R < 1500 ? clip : undefined }}><Sequence from={T.broke} layout="none"><Clip name="glide" offset={0} alt={<DrawnCave f={f} tone="white" people={false} />} /></Sequence></AbsoluteFill> : null}
      <Pic>
        {f >= T.broke ? Array.from({ length: 34 }, (_, i) => { const q = (n: number) => random(`ch${i}${n}`), d = f - T.broke - q(4) * 5; if (d < 0 || d > 46) return null; const a = q(0) * TAU, v = 14 + 26 * q(1), z = 1 + d * 0.05, r = (22 + 58 * q(2)) * z; return <path key={i} d={poly(Array.from({ length: 6 }, (_, k) => [Math.cos((k / 6) * TAU) * r * (0.7 + 0.4 * random(`cs${i}${k}`)), Math.sin((k / 6) * TAU) * r * (0.7 + 0.4 * random(`ct${i}${k}`))] as Pt))} transform={`translate(${540 + Math.cos(a) * (60 + v * d)} ${830 + Math.sin(a) * (60 + v * d) + 0.9 * d * d}) rotate(${d * 14 * (q(3) - 0.5)})`} fill={["#5A3B2B", "#6E4A37", "#805840"][i % 3]} stroke="#2A1812" strokeWidth={5} />; }) : null}
      </Pic>
      <Flash f={f} at={T.broke + 1} k={0.85} d={7} />
    </>
  );
};

export const Found: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1C1512" }}>
      <Shot a={0} b={T.and + 12}>{() => <PumpShot f={f} />}</Shot>
      <Shot a={T.and + 1} b={T.when + 2} enter="left">{() => <DrillShot f={f} />}</Shot>
      <Shot a={T.when - 2} b={339} enter="zoom" oy={830} n={7}>{() => <BreakShot f={f} />}</Shot>
    </AbsoluteFill>
  );
};
