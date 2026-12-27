import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Person } from "../../../templates/remotion/Person";
import { cue, cueEnd } from "./film";
import { HELMET } from "./Tiny";
import { Beam, Bg, Bubbles, Cam, Cavern, Chip, Cluster, Facets, Flash, Motes, Pic, Pt, Shot, Spark, TAU, Thermo, Tones, fmt, hit, lin, mix, out3, poly, ramp, random, springAt } from "./kit";

const c = (p: string, n = 0) => cue("growth", p, n), e = (p: string, n = 0) => cueEnd("growth", p, n);
const T = {
  big: c("so big"), heat: c("heat"), time: c("time"), deep: c("deep"), magma: c("magma"), kept: c("it kept"), c58: e("fifty-eight degrees celsius"), and: c("and right"), diss: c("dissolves"), grows: c("grows"), stayed: c("it stayed"), hund: c("hundreds"), yrs: e("thousands of years"),
  only: c("so only"), few: c("a few"), those: c("and those"), kept2: c("kept growing"), sci: c("scientists"), half: c("half"), hy: e("half a million years"), when: c("when they"), own: c("our own"), exist: c("exist"), yet: c("yet"), end: 952,
};

const SmallBig: React.FC<{ f: number }> = ({ f }) => {
  const j = f < T.big - 8 ? 0 : (f - T.big + 8), hop = ramp(f, 14, T.big + 2), g = springAt(f, 6, 15, 80);
  return (
    <>
      <Bg c="linear-gradient(#0E5A72, #1C8C9C 45%, #0B4358)" />
      <Pic><Tones />
        <ellipse cx={740} cy={760} rx={620} ry={900} fill="#7FE8E0" opacity={0.22} />
        <Cluster x={300} y={-20} r={420} n={7} h={420} rot={180} tone="teal" seed="q1" o={0.6} />
        <path d="M -20 1400 Q 300 1350 560 1392 T 1100 1370 V 1940 H -20 z" fill="#0A3344" /><path d="M -20 1400 Q 300 1350 560 1392 T 1100 1370" fill="none" stroke="#4FC3C4" strokeWidth={8} />
        <Beam x={790} y={1460} w={330} len={300 + 1330 * g} rot={5} tone="white" seed="giant" shine={ramp(f, T.big, T.big + 20, lin)} />
        <Cluster x={800} y={1450} r={250} n={7} h={230} tone="teal" seed="q2" />
        <Person x={520} y={1420} h={185} pose="lookup" t={f} outfit={HELMET} />
        <Beam x={230} y={1405} w={36} len={92} rot={-3} tone="white" seed="tiny" /><Spark x={222} y={1300} r={26 + 12 * Math.sin(f / 4)} />
        <circle cx={230} cy={1360} r={92 + 8 * Math.sin(f / 5)} fill="none" stroke="#FFC53A" strokeWidth={9} strokeDasharray="30 18" transform={`rotate(${f * 2} 230 1360)`} />
        {/* jumping arrow */}
        <path d={`M 230 1230 Q 250 520 ${mix(250, 660, hop)} ${mix(1100, 470, hop)}`} fill="none" stroke="#FFC53A" strokeWidth={36} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hop} />
        {hop > 0.9 ? <g transform={`translate(${672 + 16 * Math.sin(j / 2) * Math.exp(-j / 20)} 462) rotate(-6)`}><path d="M 70 0 L -34 -74 L -18 0 L -34 74 z" fill="#FFC53A" /></g> : null}
        <Bubbles f={f} n={16} o={0.5} />
      </Pic>
    </>
  );
};

const IconShot: React.FC<{ f: number }> = ({ f }) => {
  const a = springAt(f, T.heat - 4, 11, 190), b = springAt(f, T.time - 5, 11, 190), sh = 10 * (hit(f, T.heat, 4) + hit(f, T.time, 4)) * Math.sin(f * 2.7), fl = (k: number) => 14 * Math.sin(f / 3 + k), sand = ramp(f, T.time, T.deep + 30, lin);
  return (
    <>
      <Bg c="linear-gradient(#C93A12, #F28A22 49.9%, #123A66 50%, #0A2242)" />
      <Pic>
        <g transform={`translate(${sh} ${-sh * 0.6})`}>
          {Array.from({ length: 18 }, (_, i) => <path key={i} d="M 540 500 L 500 -900 L 580 -900 z" fill="#FFD36B" opacity={0.16} transform={`rotate(${i * 20 + f * 0.5} 540 500)`} />)}
          <rect x={-20} y={960} width={1120} height={980} fill="#123A66" /><circle cx={480} cy={1260} r={286} fill="#2C6BA8" opacity={0.55} />
          <path d={`M -10 960 ${Array.from({ length: 13 }, (_, i) => `Q ${i * 90 + 45} ${930 + fl(i) * 1.5} ${(i + 1) * 90} 960`).join(" ")}`} fill="#F28A22" />
          <g transform={`translate(420 860) scale(${a * 1.42})`}>
            <path d={`M 0 0 C -170 -10 -210 -150 -140 -260 C -120 -200 -90 -190 -80 -200 C -110 -330 -20 -400 ${10 + fl(0)} -510 C 30 -400 130 -350 120 -230 C 140 -240 150 -270 150 -300 C 220 -180 190 -10 0 0 z`} fill="#E5262B" stroke="#7E1410" strokeWidth={8} />
            <path d={`M 0 -4 C -120 -10 -140 -110 -90 -180 C -70 -150 -50 -150 -44 -160 C -60 -250 0 -290 ${8 + fl(1)} -360 C 30 -280 90 -240 84 -160 C 96 -166 104 -180 106 -200 C 150 -110 120 -10 0 -4 z`} fill="#FF9A1F" />
            <path d={`M 0 -6 C -70 -10 -80 -70 -50 -120 C -30 -100 -20 -160 ${4 + fl(2) * 0.6} -220 C 24 -160 60 -140 56 -84 C 60 -40 40 -8 0 -6 z`} fill="#FFF0A0" />
          </g>
          <g transform={`translate(420 1262) scale(${b * 1.08}) rotate(${(1 - b) * 40 + 3 * Math.sin(f / 6)})`}>
            <path d="M -130 -220 Q -130 -60 -22 0 Q -130 60 -130 220 H 130 Q 130 60 22 0 Q 130 -60 130 -220 z" fill="#D9F2FF" fillOpacity={0.35} stroke="#FFFFFF" strokeWidth={10} />
            <path d={`M ${-118 + 80 * sand} ${-150 + 110 * sand} Q -90 -50 0 -4 Q 90 -50 ${118 - 80 * sand} ${-150 + 110 * sand} z`} fill="#FFC53A" /><path d={`M -122 214 Q ${-60} ${200 - 120 * sand} 0 ${190 - 130 * sand} Q 60 ${200 - 120 * sand} 122 214 z`} fill="#FFC53A" /><path d="M 0 -6 V 200" stroke="#FFC53A" strokeWidth={9} strokeDasharray="16 9" strokeDashoffset={-f * 7} />
            <rect x={-170} y={-262} width={340} height={50} rx={16} fill="#B56A2C" /><rect x={-170} y={212} width={340} height={50} rx={16} fill="#B56A2C" /><path d="M -150 -212 V 212 M 150 -212 V 212" stroke="#8A4A1C" strokeWidth={18} /><rect x={-150} y={-254} width={300} height={12} rx={6} fill="#E6A35C" />
          </g>
          <Motes f={f} n={30} c="#FFE28A" up={7} r={9} o={0.9} />
        </g>
      </Pic>
      <Chip x={800} y={560} text="HEAT" at={T.heat} size={118} bg="#7E1410" ink="#FFE9B0" rot={-5} />
      <Chip x={800} y={1130} text="TIME" at={T.time} size={118} bg="#FFC53A" ink="#3A2300" rot={4} />
    </>
  );
};

/** Magma under the flooded cave. */
const SectionShot: React.FC<{ f: number }> = ({ f }) => {
  const down = ramp(f, T.deep + 2, T.magma - 4), up = ramp(f, T.kept - 6, T.kept + 16), cy = 700 + 560 * down - 640 * up, s = 1 + 0.24 * up, gl = ramp(f, T.magma - 12, T.magma + 2), t = ramp(f, T.kept + 8, T.c58 - 4, (u) => 1 - (1 - u) ** 3), deg = 20 + 38 * t, wav = f > T.c58 ? 0 : 0;
  return (
    <>
      <Bg c="#4A2C20" />
      <Pic><Tones />
        <defs><radialGradient id="mg" cx="0.5" cy="0.35" r="0.65"><stop offset="0" stopColor="#FFF3A8" /><stop offset="0.4" stopColor="#FFA22B" /><stop offset="0.8" stopColor="#E2471A" /><stop offset="1" stopColor="#8E1F10" /></radialGradient></defs>
        <Cam x={540} y={cy} s={s} ty={820}>
          <Facets seed="rk" y={-200} h={2500} ny={18} cols={["#6A4530", "#7B5238", "#5A3A29", "#8A6042"]} />
          <path d="M -20 1180 Q 540 1080 1100 1180 V 2400 H -20 z" fill="#8E2A12" opacity={0.35 + 0.35 * gl} />
          <Cavern id="wcv" x={540} y={660} w={1020} h={760} tone="teal" lit={0.9} water={1} f={f} />
          <Bubbles f={f} n={18} y0={330} y1={980} x0={140} x1={940} o={0.8} />
          {/* magma chamber */}
          <g opacity={0.35 + 0.65 * gl}><path d={`M -60 1700 Q 60 ${1460 + 10 * Math.sin(f / 8)} 300 1440 Q 540 ${1390 + 12 * Math.sin(f / 10)} 800 1444 Q 1040 1470 1140 1720 V 2500 H -60 z`} fill="url(#mg)" stroke="#5A1408" strokeWidth={22} />
            {Array.from({ length: 12 }, (_, i) => { const q = (n: number) => random(`mb${i}${n}`), p = (f * 0.02 * (0.6 + q(3)) + q(2)) % 1; return <ellipse key={i} cx={80 + q(0) * 920} cy={1560 + q(1) * 520 - p * 40} rx={(30 + 60 * q(3)) * (1 + 0.3 * p)} ry={(14 + 22 * q(3)) * (1 + 0.3 * p)} fill={i % 2 ? "#FFF0A0" : "#C2350F"} opacity={0.5 * (1 - Math.abs(p - 0.5))} />; })}
            {[[250, 1445], [700, 1425], [900, 1470]].map(([x, y], i) => <path key={i} d={`M ${x - 26} ${y + 20} L ${x + jx(i, 0)} ${y - 110} L ${x + jx(i, 1)} ${y - 200} L ${x + 14} ${y - 104} L ${x + 26} ${y + 20} z`} fill="#FFB23A" />)}
          </g>
          {/* heat waves */}
          {[0, 1, 2, 3, 4].map((i) => [0, 1].map((k) => { const p = ((f * 0.022 + k * 0.5 + i * 0.13) % 1), y = 1400 - p * 420, x = 180 + i * 180; return <path key={`${i}${k}`} d={`M ${x} ${y} q 34 -30 0 -60 t 0 -60 t 0 -60`} fill="none" stroke={p > 0.7 ? "#FFE9B0" : "#FFB23A"} strokeWidth={17} strokeLinecap="round" opacity={gl * Math.sin(p * Math.PI)} />; }))}
        </Cam>
        {up > 0 ? <g transform={`translate(${mix(-400, 0, up)} 0)`}><Thermo x={250} y={1330} h={780} w={110} t={0.12 + 0.62 * t + 0.006 * Math.sin(f / 3) * (t > 0.99 ? 1 : 0) + wav} color="#E8412C" /></g> : null}
      </Pic>
      <Chip x={540} y={1250} text="MAGMA" at={T.magma} out={T.kept - 6} size={120} bg="#7E1410" ink="#FFE9B0" />
      <Chip x={690} y={610} text={`${Math.round(deg)} °C`} at={T.kept + 6} size={150} bg="#FFF6E2" ink="#B32616" />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 74%, rgba(40,8,2,0.45) 92%)" }} />
    </>
  );
};
const jx = (i: number, k: number) => [[-20, 14], [18, -22], [-8, 26]][i][k];

/** Anhydrite sheds units (calcium + sulfate); they drift down and click onto gypsum. */
const UNIT = 86;
const Pair: React.FC<{ x: number; y: number; s?: number; wet?: number; r?: number }> = ({ x, y, s = 1, wet = 0, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><circle cx={-17} cy={8} r={22} fill="url(#ca)" /><circle cx={16} cy={-6} r={28} fill="url(#so)" />{wet > 0 ? <g opacity={wet}><circle cx={2} cy={31} r={11} fill="#BFF4FF" /><circle cx={34} cy={27} r={9} fill="#BFF4FF" /></g> : null}</g>
);
const MolShot: React.FC<{ f: number }> = ({ f }) => {
  const m = useMemo(() => {
    const src: Pt[] = [], dst: Pt[] = [];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 11; k++) src.push([110 + k * UNIT, 210 + r * UNIT]);
    // gypsum lattice: a pointed crystal, 5 wide
    for (let r = 0; r < 9; r++) { const w = r < 7 ? 5 : r === 7 ? 3 : 1; for (let k = 0; k < w; k++) dst.push([540 + (k - (w - 1) / 2) * UNIT + (r % 2 ? 0 : 0), 1500 - r * 76]); }
    // removed from the bottom edge up, seeded
    const order = src.map((p, i) => ({ i, k: -p[1] / UNIT + random(`o${i}`) * 1.7 })).sort((a, b) => a.k - b.k).slice(0, 27).map((q) => q.i);
    return { src, dst, order };
  }, []);
  const start = (n: number) => mix(T.diss - 32, T.stayed - 38, n / 26);
  const base = 12;
  const gone = new Map(m.order.map((s, n) => [s, n]));
  const land = m.order.map((_, n) => start(n) + 34);
  return (
    <>
      <Bg c="linear-gradient(#0C6C84, #17A0AE 45%, #0B5870)" />
      <Pic><Tones />
        <defs><radialGradient id="ca" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#D8FFD9" /><stop offset="0.5" stopColor="#58C46A" /><stop offset="1" stopColor="#1F7A3C" /></radialGradient><radialGradient id="so" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFF8CF" /><stop offset="0.5" stopColor="#FFC93C" /><stop offset="1" stopColor="#C77A12" /></radialGradient></defs>
        {[0, 1, 2].map((i) => <path key={i} d={`M ${200 + i * 300} -10 l 160 0 l ${-240} 1950 l -220 0 z`} fill="#FFFFFF" opacity={0.06} />)}
        <Bubbles f={f} n={14} o={0.35} v={2.4} />
        {/* host slabs behind the lattices */}
        <path d={`M 40 120 H 1040 V ${620} Q 900 ${660} 760 ${618} T 460 ${640} T 200 ${610} T 40 ${626} z`} fill="#2C4C78" opacity={0.55} />
        <g opacity={0.95}><Beam x={540} y={1545} w={UNIT * 5 + 60} len={ramp(f, T.and, T.stayed, lin) * 400 + 440} tone="teal" seed="gyp" /></g>
        {m.src.map((p, i) => { const n = gone.get(i); return n !== undefined && f >= start(n) ? null : <Pair key={i} x={p[0]} y={p[1] + 2 * Math.sin(f / 7 + i)} r={n !== undefined && f > start(n) - 8 ? 12 * Math.sin(f * 1.6) : 0} />; })}
        {m.dst.slice(0, base).map((p, i) => <Pair key={i} x={p[0]} y={p[1]} wet={1} />)}
        {m.order.map((s, n) => { const t0 = start(n), p = ramp(f, t0, t0 + 34, (u) => u * u * (3 - 2 * u)); if (f < t0) return null; const a = m.src[s], b = m.dst[base + n]; if (!b) return null; const sw = Math.sin(p * Math.PI) * (60 * Math.sin(n * 2.1) + 14 * Math.sin(f / 5 + n)); return <g key={n}><Pair x={mix(a[0], b[0], p) + sw} y={mix(a[1], b[1], p)} r={(1 - p) * 200 * (n % 2 ? 1 : -1)} wet={ramp(p, 0.5, 1)} s={1 + 0.35 * hit(f, land[n], 3)} />{f > land[n] - 1 && f < land[n] + 9 ? <circle cx={b[0]} cy={b[1]} r={34 + (f - land[n]) * 7} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={1 - (f - land[n]) / 9} /> : null}</g>; })}
      </Pic>
      <Chip x={540} y={128} text="ANHYDRITE" at={c("mineral") - 4} size={66} bg="#16305A" />
      <Chip x={215} y={1130} text="GYPSUM" at={T.grows - 16} size={74} bg="#FFF6E2" ink="#0B4A5A" />
      <Chip x={860} y={760} text="58 °C" at={T.and + 4} size={66} bg="#B32616" />
    </>
  );
};

/** Chart recorder: paper runs down, the pen never moves sideways. */
const SteadyShot: React.FC<{ f: number }> = ({ f }) => {
  const u = ramp(f, T.stayed - 4, T.yrs + 6, (t) => t ** 1.5), run = u * 4700, top = 470, px = 560, per = 900;
  return (
    <>
      <Bg c="linear-gradient(#0F4C63, #1D7C8E)" />
      <Pic>
        <Bubbles f={f} n={10} o={0.25} />
        <rect x={86} y={380} width={910} height={1170} fill="#062A38" opacity={0.4} /><rect x={70} y={360} width={910} height={1180} fill="#FFF9EA" />
        <defs><clipPath id="paper"><rect x={70} y={top - 60} width={910} height={1130} /></clipPath></defs>
        <g clipPath="url(#paper)">
          {Array.from({ length: 26 }, (_, i) => { const y = top + ((i * 60 + run) % 1560) - 60; return <path key={i} d={`M 70 ${y} H 980`} stroke="#BFD9D8" strokeWidth={3} />; })}
          {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M ${70 + i * 65} 380 V 1660`} stroke="#D8E6DF" strokeWidth={3} />)}
          <rect x={px - 60} y={380} width={120} height={1300} fill="#FFB59E" opacity={0.35} />
          {Array.from({ length: 6 }, (_, k) => { const y = top + run - k * per; return y > top - 40 && y < 1700 ? <path key={k} d={`M 70 ${y} H 980`} stroke="#0F4C63" strokeWidth={7} /> : null; })}
          <path d={`M ${px} ${top} ${Array.from({ length: 60 }, (_, i) => { const y = top + i * 21; return y - top > run + 400 ? "" : `L ${(px + 2.6 * Math.sin((y - run) / 31) + 1.8 * Math.sin((y - run) / 13)).toFixed(1)} ${y}`; }).join(" ")}`} fill="none" stroke="#E0341F" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        {/* roller and pen */}
        <rect x={30} y={336} width={990} height={86} rx={43} fill="#8FA3AE" /><rect x={30} y={346} width={990} height={22} rx={11} fill="#E6EEF2" />{Array.from({ length: 12 }, (_, i) => { const p = ((i / 12 + f * 0.03) % 1); return <rect key={i} x={60 + i * 80} y={340 + p * 74} width={44} height={6} rx={3} fill="#5C717D" opacity={Math.sin(p * Math.PI)} />; })}
        <path d={`M ${px + 4 * Math.sin(f / 3)} ${top} L ${px - 40} ${top - 96} L ${px + 40} ${top - 96} z`} fill="#22303A" /><rect x={px - 58} y={top - 200} width={116} height={112} rx={18} fill="#E0341F" /><rect x={px - 58} y={top - 200} width={116} height={30} rx={14} fill="#FF7A62" />
      </Pic>
      <Chip x={px} y={196} text="58 °C" at={T.stayed - 4} out={T.yrs + 1} size={110} bg="#FFF6E2" ink="#B32616" />
      {[1, 2, 3, 4, 5].map((k) => { const y = top + run - k * per + 0; return y > 510 && y < 1490 ? <div key={k} style={{ position: "absolute", left: 100, top: y - 74, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 56, lineHeight: 1.1, color: "#0F4C63", background: "#FFF9EA", padding: "0 10px", whiteSpace: "nowrap", opacity: Math.min(1, (y - 510) / 40, (1490 - y) / 40) * (1 - ramp(f, T.yrs, T.yrs + 5)) }}>{`${k}00,000 years`}</div> : null; })}
    </>
  );
};

const Tank: React.FC<{ y: number; many: boolean; f: number; at: number }> = ({ y, many, f, at }) => {
  const h = 640, n = many ? 34 : 3, g = ramp(f, at + 6, at + 40, out3), s = springAt(f, at - 6, 16, 130);
  return (
    <g transform={`translate(${(1 - s) * (many ? -1100 : 1100)} 0)`}>
      <rect x={96} y={y + 18} width={900} height={h} rx={30} fill="#04222E" opacity={0.35} /><rect x={80} y={y} width={900} height={h} rx={30} fill="#CFF3F5" fillOpacity={0.3} stroke="#FFFFFF" strokeWidth={12} />
      <path d={`M 92 ${y + 80} ${Array.from({ length: 19 }, (_, i) => `L ${92 + i * 48.6} ${y + 80 + 7 * Math.sin(i + f / 5)}`).join(" ")} V ${y + h - 30} q 0 22 -22 22 H 114 q -22 0 -22 -22 z`} fill="#19A3B4" opacity={0.75} />
      <Bubbles f={f} n={9} x0={130} x1={930} y0={y + 90} y1={y + h - 20} o={0.6} seed={`t${y}`} />
      <path d={`M 92 ${y + h - 60} H 968 V ${y + h - 30} q 0 22 -22 22 H 114 q -22 0 -22 -22 z`} fill="#C99A5B" />
      {many ? Array.from({ length: n }, (_, i) => <Beam key={i} x={126 + i * 25} y={y + h - 54} w={18} len={24 + (26 + 40 * random(`tk${i}`)) * g} rot={(random(`tr${i}`) - 0.5) * 50} tone="white" seed={`k${i}`} plain />) : [[260, 420, -9, 116], [540, 545, 3, 150], [800, 450, 10, 124]].map(([x, L, r, w], i) => <Beam key={i} x={x} y={y + h - 50} w={24 + (w - 24) * g} len={30 + (L - 30) * g} rot={r} tone="white" seed={`g${i}`} />)}
      <path d={`M 120 ${y + 40} V ${y + h - 90}`} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};
const TankShot: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Bg c="linear-gradient(#0E4A66, #1C7D92)" />
    <Pic><Tones /><rect x={-10} y={830} width={1100} height={36} fill="#0A3344" opacity={0.6} /><rect x={-10} y={1540} width={1100} height={400} fill="#0A3344" opacity={0.7} /><Motes f={f} n={18} o={0.4} /><Tank y={170} many f={f} at={T.only} /><Tank y={890} many={false} f={f} at={T.few - 4} /></Pic>
    <Chip x={790} y={170} text="MANY = SMALL" at={T.only + 4} size={54} bg="#0A2F42" />
    <Chip x={300} y={890} text="FEW = GIANT" at={T.few + 4} size={62} bg="#FFC53A" ink="#3A2300" />
  </>
);

const ShootShot: React.FC<{ f: number }> = ({ f }) => {
  const g = ramp(f, T.those - 4, T.sci + 4, (t) => t ** 1.25), L = 520 + 2500 * g, cam = Math.max(0, L - 1080);
  return (
    <>
      <Bg c="linear-gradient(#0B5870, #18A0AC 55%, #0C566C)" />
      <Pic><Tones />
        {Array.from({ length: 9 }, (_, i) => { const y = ((i * 300 + cam * 0.5) % 2700) - 300; return <g key={i}><Cluster x={i % 2 ? -30 : 1110} y={y} r={120} n={5} h={330} rot={i % 2 ? 90 : -90} tone="teal" seed={`sd${i}`} o={0.75} /></g>; })}
        <g transform={`translate(0 ${cam})`}>
          <path d="M -20 1640 Q 540 1590 1100 1640 V 2400 H -20 z" fill="#0A3344" />
          <Beam x={250} y={1680} w={210} len={L * 0.86} rot={-1.5} tone="white" seed="u1" /><Beam x={830} y={1680} w={220} len={L * 0.93} rot={1.5} tone="white" seed="u3" /><Beam x={540} y={1690} w={270} len={L * 1.02} tone="white" seed="u2" />
        </g>
        {Array.from({ length: 16 }, (_, i) => { const q = (n: number) => random(`sp${i}${n}`), y = (q(1) * 2000 + cam * 1.6 + f * 6) % 2000; return <path key={i} d={`M ${q(0) * W2} ${y} v ${-60 - 120 * q(2)}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.45} />; })}
        <Spark x={540} y={1690 + cam - L * 1.02} r={60 + 26 * Math.sin(f / 2.5)} /><Spark x={250} y={1680 + cam - L * 0.86} r={40 + 20 * Math.sin(f / 2.5 + 1)} /><Spark x={830} y={1680 + cam - L * 0.93} r={40 + 20 * Math.sin(f / 2.5 + 2)} />
        <Bubbles f={f} n={14} o={0.5} />
      </Pic>
    </>
  );
};
const W2 = 1080;

const RingShot: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, T.sci + 4, T.hy - 4, (u) => 1 - (1 - u) ** 1.7), R = 60 + 370 * t, hex = (r: number, k = 0) => poly(Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU + 0.35, q = r * [1, 0.86, 0.95, 1.02, 0.88, 0.94][i] + k; return [540 + Math.cos(a) * q, 1000 + Math.sin(a) * q] as Pt; }));
  return (
    <>
      <Bg c="radial-gradient(circle at 50% 52%, #7FE3DE, #1B8C9C 45%, #08394C)" />
      <Pic><Tones />
        {[[-40, 700, 70], [1120, 820, -66], [-40, 1500, 58], [1120, 1600, -60]].map(([x, y, r], i) => <Beam key={i} x={x} y={y} w={130} len={520} rot={r} tone="teal" seed={`rs${i}`} o={0.55} />)}
        <path d={hex(R + 34)} fill="#FFFFFF" opacity={0.25 + 0.1 * Math.sin(f / 4)} /><path d={hex(R)} transform="translate(18 34)" fill="#04222E" opacity={0.35} /><path d={hex(R)} fill="#F4FBFE" stroke="#FFFFFF" strokeWidth={12} strokeLinejoin="round" />
        {Array.from({ length: 14 }, (_, i) => { const r = 46 + i * 28; return r < R - 6 ? <path key={i} d={hex(r)} fill={i % 2 ? "#CFE8F0" : "none"} fillOpacity={0.35} stroke={i % 3 === 0 ? "#4C93AE" : "#93C3D4"} strokeWidth={i % 3 === 0 ? 7 : 4} strokeLinejoin="round" /> : null; }).reverse()}
        <path d={hex(26)} fill="#FFC53A" />
        {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU + 0.35; return <path key={i} d={`M 540 1000 L ${540 + Math.cos(a) * R * 0.92} ${1000 + Math.sin(a) * R * 0.92}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.8} />; })}
        {Array.from({ length: 22 }, (_, i) => { const p = (f * 0.035 + random(`in${i}`)) % 1, a = random(`an${i}`) * TAU, r = mix(R + 330, R, p); return <circle key={i} cx={540 + Math.cos(a) * r} cy={1000 + Math.sin(a) * r} r={9} fill={i % 2 ? "#FFC93C" : "#7CF09A"} opacity={Math.sin(p * Math.PI)} />; })}
        <Person x={150} y={1560} h={150} pose="lookup" t={f} outfit={HELMET} />
      </Pic>
      <Chip x={540} y={300} text={`${fmt(t > 0.995 ? 500000 : Math.round(500000 * t / 1000) * 1000)} years`} at={T.sci + 4} size={112} bg="#FFF6E2" ink="#0B4A5A" />
    </>
  );
};

const CAVE_MAN = { jacket: "#8A5A34", pants: "#6B4326", hat: "", skin: "#A56A45", hair: "#1E120C" };
const HumanShot: React.FC<{ f: number }> = ({ f }) => {
  // world: 6 px per 1000 years, 500,000 at y 640, today at 3640
  const Y = (k: number) => 640 + (500 - k) * 6, travel = ramp(f, T.own - 4, T.yet - 6), cy = mix(Y(500) + 260, Y(300) + 290, travel), sy = (y: number) => y - cy + 820, in1 = springAt(f, T.yet - 12, 14, 130), ghost = ramp(f, T.own - 2, T.own + 6) * (1 - ramp(f, T.yet - 14, T.yet - 7));
  return (
    <>
      <Bg c="linear-gradient(#F6D9A0, #E9A860 60%, #B9662F)" />
      <Pic><Tones />
        <Cam x={540} y={cy} ty={820}>
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -20 ${300 + i * 420} q 280 ${i % 2 ? -90 : 70} 560 0 t 560 10 v 460 h -1140 z`} fill={["#EDBE7C", "#E0A263", "#D58F50", "#E6B070"][i % 4]} opacity={0.75} />)}
          <rect x={150} y={-400} width={26} height={4600} fill="#5A2F16" />
          {Array.from({ length: 52 }, (_, i) => <rect key={i} x={i % 5 ? 176 : 130} y={Y(510 - i * 10) - 4} width={i % 5 ? 34 : 66} height={8} fill="#5A2F16" />)}
          <g><circle cx={163} cy={Y(500)} r={34} fill="#FFFFFF" stroke="#0B4A5A" strokeWidth={12} /><circle cx={163} cy={Y(300)} r={34} fill="#FFFFFF" stroke="#A3271C" strokeWidth={12} /></g>
          <Beam x={600} y={Y(500) + 420} w={90} len={250 * springAt(f, T.when, 15, 110)} rot={4} tone="white" seed="st1" /><Cluster x={600} y={Y(500) + 424} r={90} n={5} h={110} g={springAt(f, T.when + 4, 15, 110)} tone="white" seed="st2" /><path d={`M 176 ${Y(500) + 424} q 420 -30 940 0 v 60 q -480 40 -940 0 z`} fill="#8A4A22" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${230 + i * 230} ${Y(500) + 600 + (i % 2) * 260} q 60 -70 130 0 q -60 60 -130 0 z`} fill="#A9622E" opacity={0.45} />)}
          {/* nobody yet: an empty outline */}
          <circle cx={880} cy={Y(300) + 200} r={90} fill="#FFF3C8" /><circle cx={880} cy={Y(300) + 200} r={150} fill="#FFF3C8" opacity={0.3} />
          <path d={`M 176 ${Y(300) + 560} L 330 ${Y(300) + 380} L 470 ${Y(300) + 500} L 700 ${Y(300) + 340} L 900 ${Y(300) + 500} L 1100 ${Y(300) + 420} V ${Y(300) + 700} H 176 z`} fill="#C98548" opacity={0.7} />
          <path d={`M 176 ${Y(300) + 630} q 420 -34 940 0 V ${Y(300) + 1700} H 176 z`} fill="#A8652E" /><path d={`M 176 ${Y(300) + 630} q 420 -34 940 0`} fill="none" stroke="#F1C880" strokeWidth={9} />
          {[[300, 330], [960, 380]].map(([x, h], i) => <g key={i} transform={`translate(${x} ${Y(300) + 630}) scale(${h / 330})`}><path d="M -10 0 Q 0 -120 -6 -210 L -70 -280 M -4 -200 L 60 -284 M -2 -170 L 4 -290" fill="none" stroke="#5A2F16" strokeWidth={16} strokeLinecap="round" /><path d="M -150 -276 Q -80 -350 0 -340 Q 100 -350 150 -270 Q 0 -300 -150 -276 z" fill="#5E7F36" /></g>)}
        </Cam>
        {ghost > 0 ? <g opacity={ghost} transform="translate(620 1045) scale(0.85)"><path d="M 0 -330 a 62 62 0 1 1 0.1 0 M -80 -300 q 80 -50 160 0 l 26 180 l -44 6 l -14 -90 l 6 330 h -52 l -2 -190 l -2 190 h -52 l 6 -330 l -14 90 l -44 -6 z" fill="#FFFFFF" fillOpacity={0.25} stroke="#5A2F16" strokeWidth={10} strokeDasharray="26 18" strokeLinejoin="round" strokeDashoffset={-f} /></g> : null}
        {f > T.yet - 14 ? <g transform={`translate(${(1 - in1) * 700} 0)`}>
          <Person x={640} y={sy(Y(300) + 632)} h={440} pose="walk" t={f * 0.9} flip outfit={CAVE_MAN} />
          <path d={`M 480 ${sy(Y(300) + 636)} L 520 ${sy(Y(300) + 150)}`} stroke="#5A2F16" strokeWidth={14} strokeLinecap="round" /><path d={`M 506 ${sy(Y(300) + 160)} l 20 -74 l 14 78 z`} fill="#8C98A6" />
        </g> : null}
      </Pic>
      {sy(Y(500)) > 80 ? <Chip x={610} y={sy(Y(500))} text="500,000 years ago" at={T.when - 6} size={70} bg="#0B4A5A" /> : null}
      {sy(Y(300)) < 1500 ? <Chip x={610} y={sy(Y(300))} text="300,000 years ago" at={T.exist - 6} size={70} bg="#A3271C" /> : null}
      <Chip x={640} y={sy(Y(300) + 740)} text="HOMO SAPIENS" at={T.yet - 8} size={72} bg="#FFF6E2" ink="#5A2410" />
    </>
  );
};

export const Growth: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E5A72" }}>
      <Shot a={0} b={T.heat + 4}>{() => <SmallBig f={f} />}</Shot>
      <Shot a={T.heat - 4} b={T.deep + 13} enter="down" n={6}>{() => <IconShot f={f} />}</Shot>
      <Shot a={T.deep + 1} b={T.and + 12} enter="up">{() => <SectionShot f={f} />}</Shot>
      <Shot a={T.and} b={T.stayed + 8} enter="iris" oy={760}>{() => <MolShot f={f} />}</Shot>
      <Shot a={T.stayed - 4} b={T.only + 12} enter="up">{() => <SteadyShot f={f} />}</Shot>
      <Shot a={T.only} b={T.those + 6} enter="left">{() => <TankShot f={f} />}</Shot>
      <Shot a={T.those - 4} b={T.sci + 8} enter="zoom" oy={1200}>{() => <ShootShot f={f} />}</Shot>
      <Shot a={T.sci - 3} b={T.when + 6} enter="iris" oy={900}>{() => <RingShot f={f} />}</Shot>
      <Shot a={T.when - 5} b={T.end} enter="up">{() => <HumanShot f={f} />}</Shot>
      <Flash f={f} at={T.sci - 3} k={0.4} />
    </AbsoluteFill>
  );
};
