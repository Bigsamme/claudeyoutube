import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans } from "../../../templates/remotion/fonts";
import { cue, cueEnd } from "./film";
import { Ball, Bg, Boulder, Burglar, Burst, Chip, Core, CREAM, Defs, Glow, INK, Jar, LG, Man, Pic, POSE, Shadow, Shot, T, TAU, U5, clamp01, hit, in2, jag, lin, mix, out3, poly, pop, ramp, random, springAt, type Pt } from "./kit";

const c = (p: string, n = 0) => cue("clue", p, n), e = (p: string, n = 0) => cueEnd("clue", p, n);
const K = {
  slight: c("slightly"), at: c("at a nuclear"), france: e("france"), work: c("workers"), ur: c("some uranium"), and: c("and uranium"), diff: c("different"), typ: e("different types"), the: c("the type"), reac: c("reactors run"), n235: e("two thirty-five"),
  now: c("now"), rocks: c("rocks on"), even: c("even in"), moon: c("moon"), same: c("same share"), zero: c("zero point seven two"), pct: e("percent"), but: c("but this"), z2: c("zero point seven one"), sev: c("one seven") + 9, sevE: e("one seven"), that: c("that number"), never: c("never"), so: c("so where"), miss: c("missing"), go: e("go"), did: c("did somebody"), end: 948,
};
const MINT = "#BFE6D4", ORANGE = "#E8743B";

/** Tiled 1970s lab wall. */
const LabWall: React.FC<{ base?: string; line?: string; y1?: number }> = ({ base = MINT, line = "#A3D4BF", y1 = 1340 }) => (
  <g><rect x={-20} y={-20} width={1120} height={1960} fill={base} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 154} 0V${y1}`} stroke={line} strokeWidth={6} />)}{Array.from({ length: 10 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 150 + 20}H1080`} stroke={line} strokeWidth={6} />)}<path d="M0 0H700L200 1340H0Z" fill="#FFFFFF" opacity={0.16} /></g>
);
const Bench: React.FC<{ y: number }> = ({ y }) => <g><rect x={-20} y={y} width={1120} height={700} fill={CREAM} /><rect x={-20} y={y} width={1120} height={34} fill={ORANGE} /><rect x={-20} y={y + 34} width={1120} height={16} fill="#B9521F" />{[60, 400, 740].map((x) => <g key={x}><rect x={x} y={y + 110} width={290} height={400} rx={20} fill="#FFFDF6" stroke="#E2CFA6" strokeWidth={8} /><rect x={x + 100} y={y + 150} width={90} height={22} rx={11} fill={ORANGE} /></g>)}</g>;

// 1 ---- printout
const ROWS = 9, BAD = 5;
const Print: React.FC<{ f: number }> = ({ f }) => {
  const out = ramp(f, -30, 44, lin), y0 = mix(-760, 250, out) , bl = f >= K.slight ? 0.55 + 0.45 * Math.sin((f - K.slight) / 2.6 + 1.57) : 0, z = ramp(f, K.slight - 4, K.slight + 16);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.2 * z})`, transformOrigin: `540px ${mix(800, 960, z)}px` }}>
      <Pic><Defs /><LabWall /><Bench y={1500} />
        <circle cx={905} cy={170} r={98} fill="#FFFDF6" stroke={ORANGE} strokeWidth={18} /><path d={`M905 170L${905 + 60 * Math.sin(f / 40)} ${170 - 60 * Math.cos(f / 40)}M905 170L935 150`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <g transform={`translate(0 ${y0})`}>
          <path d="M130 -900H950V1210L930 1196L900 1214L860 1196L820 1214L780 1196L740 1214L700 1196L660 1214L620 1196L580 1214L540 1196L500 1214L460 1196L420 1214L380 1196L340 1214L300 1196L260 1214L220 1196L180 1214L150 1196L130 1210Z" fill="#6E8F80" opacity={0.35} transform="translate(18 24)" />
          <path d="M130 -900H950V1210L930 1196L900 1214L860 1196L820 1214L780 1196L740 1214L700 1196L660 1214L620 1196L580 1214L540 1196L500 1214L460 1196L420 1214L380 1196L340 1214L300 1196L260 1214L220 1196L180 1214L150 1196L130 1210Z" fill="#FFFEF8" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={130} y={-900 + i * 260} width={820} height={130} fill="#DDF1E4" />)}
          {Array.from({ length: 34 }, (_, i) => <React.Fragment key={i}><circle cx={158} cy={-880 + i * 62} r={11} fill="#9CC9B4" /><circle cx={922} cy={-880 + i * 62} r={11} fill="#9CC9B4" /></React.Fragment>)}
          <rect x={190} y={10 + BAD * 130} width={700} height={130} rx={20} fill="#FF4A34" opacity={bl * 0.9} />
        </g>
        {/* printer */}
        <path d="M60 1290H1020L1060 1480V1540H20V1480Z" fill="#6E8F80" opacity={0.3} />
        <rect x={50} y={1410} width={980} height={150} rx={34} fill={ORANGE} /><rect x={50} y={1410} width={980} height={44} rx={22} fill="#FF9C63" /><circle cx={930} cy={1500} r={20} fill={Math.floor(f / 5) % 2 ? "#FFF3B0" : "#8A3B12"} /><rect x={120} y={1484} width={300} height={30} rx={15} fill="#8A3B12" />
      </Pic>
      {Array.from({ length: ROWS }, (_, i) => { const y = y0 + 75 + i * 130, bad = i === BAD; return y < 60 || y > 1390 ? null : <div key={i} style={{ position: "absolute", left: 230, top: y, width: 620, transform: "translateY(-50%)", display: "flex", justifyContent: "space-between", fontFamily: sans, fontWeight: 600, fontSize: 84, lineHeight: 1, color: bad && bl > 0.4 ? "#FFFFFF" : bad && f >= K.slight ? "#B3180C" : INK, fontVariantNumeric: "tabular-nums", WebkitTextStroke: bad && bl > 0.4 ? "8px #B3180C" : undefined, paintOrder: "stroke fill" }}><span style={{ fontSize: 56, alignSelf: "center" }}>{`No. ${41 + i}`}</span><span>{bad ? "0.717" : "0.720"}</span></div>; })}
    </AbsoluteFill>
  );
};

// 2 ---- plant, then the worker
const Plant: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.at;
  return (
    <>
      <Pic><Defs /><defs><LG id="cl-sky" c={["#5FB9E6", "#BFE6F2", "#FFF3D6"]} /></defs><rect width={1080} height={1920} fill="url(#cl-sky)" />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${((i * 480 + f * 1.1) % 1500) - 200} ${430 + i * 130})`} fill="#FFFFFF" opacity={0.9}><ellipse rx={130} ry={26} /><circle cx={-36} cy={-18} r={38} /><circle cx={26} cy={-28} r={50} /></g>)}
        <path d="M-20 1030Q200 930 420 1000T820 960T1100 1010V1300H-20Z" fill="#9CCB8A" /><path d="M-20 1110Q300 1040 600 1090T1100 1070V1950H-20Z" fill="#7DB56A" />
        <g transform={`translate(${-g * 0.5} 0)`}>
          {[[150, 1], [390, 0.86]].map(([x, s], i) => <g key={i} transform={`translate(${x} 1180) scale(${s})`}>{Array.from({ length: 6 }, (_, k) => { const p = ((f * 0.012 + k / 6 + i * 0.1) % 1); return <circle key={k} cx={10 + 90 * p + 14 * Math.sin(k * 3 + f / 14)} cy={-560 - 300 * p} r={54 + 90 * p} fill="#FFFFFF" opacity={0.8 * (1 - p)} />; })}<path d="M-150 0Q-96 -260 -104 -540H104Q96 -260 150 0Z" fill="#F4EBD8" /><path d="M20 0Q60 -260 50 -540H104Q96 -260 150 0Z" fill="#D3BF9B" /><ellipse cx={0} cy={-540} rx={104} ry={18} fill="#B9A47E" /><path d="M-118 -340Q0 -322 118 -340L113 -396Q0 -378 -113 -396Z" fill={ORANGE} /></g>)}
          <rect x={560} y={760} width={440} height={420} fill="#FFFDF4" /><path d="M900 760H1000V1180H900Z" fill="#DCCDAE" /><rect x={540} y={738} width={480} height={34} rx={8} fill={ORANGE} />
          {[0, 1, 2].map((r) => <g key={r}>{[0, 1, 2, 3].map((q) => <rect key={q} x={590 + q * 80} y={810 + r * 110} width={54} height={66} rx={8} fill="#6FC3C9" stroke="#3E8E95" strokeWidth={6} />)}</g>)}
          <rect x={930} y={430} width={36} height={330} fill="#F4EBD8" /><rect x={930} y={470} width={36} height={40} fill={ORANGE} /><rect x={930} y={560} width={36} height={40} fill={ORANGE} />
          <path d="M500 1180V640" stroke="#8FA3B4" strokeWidth={14} strokeLinecap="round" />
          {["#2347A8", "#FFFFFF", "#DD2F3A"].map((q, i) => <path key={q} transform={`translate(${506 + i * 62} ${654 + 5 * Math.sin(f / 4 + i)})`} d={`M0 0Q31 ${10 * Math.sin(f / 4 + i)} 63 ${4 * Math.sin(f / 4 + i + 1)}V130Q31 ${130 + 10 * Math.sin(f / 4 + i)} 0 126Z`} fill={q} />)}
        </g>
        <path d="M-20 1180H1100V1960H-20Z" fill="#5E9A52" /><path d="M470 1180H600L820 1960H200Z" fill="#E6D7B4" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${532 - i * 2} ${1215 + i * 105 + ((f * 3) % 105)}l${-6 - i} ${50}`} stroke="#FFFFFF" strokeWidth={12 + i * 4} />)}
        {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${i < 5 ? 40 + i * 78 : 640 + (i - 5) * 100} ${1250 + (i % 3) * 60})`}><Shadow x={0} y={4} rx={70} /><circle cy={-40} r={48} fill="#3E7F3B" /><circle cx={-12} cy={-56} r={26} fill="#66A653" /></g>)}
      </Pic>
      <T x={540} y={190} size={150} at={c("france") - 8} color="#FFFFFF" edge="#2347A8">FRANCE</T><T x={540} y={330} size={110} at={c("france") + 2} color="#FFE3A8" edge="#2347A8">1972</T>
    </>
  );
};
const Worker: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.work, gl = 0.5 + 0.2 * Math.sin(f / 5);
  return (
    <>
      <Pic><Defs /><LabWall />
        {[260, 560].map((y, k) => <g key={y}><rect x={0} y={y + 176} width={520} height={26} fill={ORANGE} />{[50, 170, 290, 410].map((x, i) => <g key={x}><rect x={x} y={y + 60 - (i % 2) * 34} width={76} height={116 + (i % 2) * 34} rx={16} fill={["#FFFDF6", "#6FC3C9", "#F2BF27", "#EAF7FF"][(i + k) % 4]} stroke="#7FA99A" strokeWidth={6} /><rect x={x + 14} y={y + 36 - (i % 2) * 34} width={48} height={28} rx={6} fill="#E8743B" /></g>)}</g>)}
        <g transform={`translate(${mix(260, 0, ramp(g, 0, 14, out3))} 0)`}><Man x={760} y={1880} h={1330} flip t={f} coat glasses jacket="#FFFFFF" pants="#4C6A8A" hair="#4A2C1A" p={{ ...POSE.stand, al: [18, 10], ar: [-58, -112], head: 12 + 3 * Math.sin(f / 14) }} /></g>
        <Bench y={1430} />
        <Shadow x={330} y={1446} rx={230} /><Glow x={330} y={1240} r={330} o={gl * 0.55} />
        <Jar x={330} y={1440} w={330} h={420}><path d="M-150 -250Q-80 -286 0 -262T150 -256V-34Q148 -14 124 -10H-124Q-148 -14 -150 -34Z" fill="#F2BF27" />{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={-130 + 260 * random(`po${i}`)} cy={-30 - 205 * random(`pp${i}`)} r={6 + 9 * random(`pq${i}`)} fill={i % 3 ? "#D79A10" : "#FFE48A"} />)}</Jar>
      </Pic>
      <Chip x={330} y={868} text="URANIUM" at={K.ur} size={84} bg={INK} />
    </>
  );
};

// 3 ---- balls out of the jar
const Pour: React.FC<{ f: number }> = ({ f }) => {
  const balls = useMemo(() => {
    const R = 46, out: { x: number; y: number; t: number; b: boolean }[] = []; let k = 0;
    for (let r = 0; r < 8; r++) { const n = 12 - (r % 2); for (let i = 0; i < n; i++) { const x = 34 + (r % 2 ? 46 : 0) + i * 92, y = 1490 - r * 80; if (r > 3 && Math.abs(x - 540) > 640 - r * 72) continue; out.push({ x, y, t: 0, b: false }); k++; } }
    out.forEach((q, i) => { q.t = 2 + (i / k) * 38 + 3 * random(`pt${i}`); });
    [[2, 7], [5, 5]].forEach(([r, i]) => { const y = 1490 - r * 80, x = 34 + (r % 2 ? 46 : 0) + i * 92, q = out.find((p) => p.x === x && p.y === y); if (q) q.b = true; });
    return { out, R };
  }, []);
  const g = f - K.and, ring = springAt(f, K.diff, 13, 170), tilt = mix(0, 118, ramp(g, -8, 8));
  return (
    <>
      <Pic><Defs /><LabWall base="#FFE9C9" line="#F6D8A8" /><Bench y={1536} />
        <g transform={`translate(860 330) rotate(${-tilt})`}><Jar x={0} y={150} w={300} h={390} lid={false}><g opacity={1 - ramp(g, 26, 44)}>{Array.from({ length: 16 }, (_, i) => <Ball key={i} x={-90 + (i % 4) * 60} y={-50 - Math.floor(i / 4) * 64} r={33} k="u8" />)}</g></Jar></g>
        {balls.out.map((q, i) => { const p = clamp01((g - q.t) / 13); if (p <= 0) return null; const x = mix(560 - 40 * random(`sx${i}`), q.x, p), y = mix(270, q.y, p * p) - 30 * Math.sin(p * Math.PI) - (p >= 1 ? 26 * hit(g, q.t + 13, 3) : 0); return <g key={i}><Ball x={x} y={y} r={balls.R} k={q.b ? "u5" : "u8"} />{q.b && ring > 0 ? <><circle cx={x} cy={y} r={62 + 6 * Math.sin(f / 4)} fill="none" stroke="#FFFFFF" strokeWidth={18} opacity={ring} /><circle cx={x} cy={y} r={62 + 6 * Math.sin(f / 4)} fill="none" stroke={U5} strokeWidth={9} opacity={ring} /></> : null}</g>; })}
      </Pic>
      <Chip x={300} y={640} text="238" at={K.diff} size={110} bg="#56636F" /><Chip x={780} y={640} text="235" at={K.diff + 9} size={110} bg="#0B5BD6" />
    </>
  );
};
// 4 ---- the blue one grows
const Hero: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.the, s = springAt(f, K.the, 14, 70), R = mix(60, 330, s) + 26 * hit(f, K.n235 - 30, 7), on = ramp(f, K.reac - 2, K.reac + 8);
  return (
    <>
      <Pic><Defs /><defs><radialGradient id="cl-h" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#E6F8FF" /><stop offset="0.55" stopColor="#9ED9F4" /><stop offset="1" stopColor="#4FA6DC" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#cl-h)" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d="M540 780L420 -900H660Z" fill="#FFFFFF" opacity={0.16 + 0.16 * on} transform={`rotate(${i * 22.5 + g * 0.35} 540 780)`} />)}
        {Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, q = 480 + 330 * random(`hb${i}`) + g * 1.2; return <Ball key={i} x={540 + Math.cos(a) * q * 0.75} y={800 + Math.sin(a) * q * 1.15} r={50 + 26 * random(`hr${i}`)} k="u8" o={0.8} />; })}
        <Glow x={540} y={780} r={R * 1.9} o={0.8} />
        <Core x={540} y={780} r={R} k="u5" k2="wh" n={64} f={f} seed="hero" />
        {on > 0 ? [0, 1, 2].map((i) => { const p = ((f - K.reac) / 36 + i / 3) % 1; return <circle key={i} cx={540} cy={780} r={R + 260 * p} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - p)} opacity={on * (1 - p)} />; }) : null}
      </Pic>
      <T x={540} y={1340} size={128} at={c("uranium two") - 1} color="#FFFFFF" edge="#0B3FA8">URANIUM-235</T>
    </>
  );
};

// 5 ---- same share everywhere
const Scale: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => <g transform={`translate(${x} ${y})`}><Shadow x={0} y={128} rx={300} /><rect x={-210} y={press * 10} width={420} height={26} rx={13} fill="#DCE5EA" stroke="#5E7C93" strokeWidth={6} /><rect x={-30} y={24} width={60} height={30} fill="#8FA3B4" /><path d="M-240 126L-210 48H210L240 126Z" fill={ORANGE} stroke="#9E431A" strokeWidth={8} strokeLinejoin="round" /></g>;
const Same: React.FC<{ f: number }> = ({ f }) => {
  const rows = [{ t: K.now, d: K.rocks, y: 60 }, { t: K.now + 10, d: K.even, y: 570 }, { t: K.now + 20, d: K.moon - 8, y: 1080 }], eq = springAt(f, K.same, 12, 200);
  return (
    <>
      <Bg c={ORANGE} />
      <Pic><Defs />
        {rows.map((r, i) => { const s = i === 2 ? 1 : 1, sl = (1 - ramp(f, r.t - 12, r.t + 6, out3)) * (i % 2 ? -1100 : 1100), d = f - r.d, fall = Math.max(0, 1 - (d + 8) / 9), land = d >= 1 ? hit(d, 1, 5) : 0, h = i === 2 ? 486 : 490; return (
          <g key={i} transform={`translate(${sl} ${r.y})`}>
            <clipPath id={`cl-r${i}`}><rect x={30} y={0} width={1020} height={h} rx={44} /></clipPath>
            <g clipPath={`url(#cl-r${i})`}>
              {i === 0 ? <><rect x={0} y={0} width={1080} height={500} fill="#8FD3F2" /><path d="M-20 400L190 90L300 230L460 40L660 330L800 200L1100 420V500H-20Z" fill="#8A7A9C" /><path d="M190 90L250 166L200 180L150 156ZM460 40L540 156L470 150L420 176L384 134Z" fill="#FFFFFF" /><path d="M-20 390Q300 330 600 380T1100 370V500H-20Z" fill="#79B85F" /></> : null}
              {i === 1 ? <><rect x={0} y={0} width={1080} height={500} fill="#2B3F8C" />{Array.from({ length: 40 }, (_, k) => <circle key={k} cx={40 + 1000 * random(`st${k}`)} cy={380 * random(`su${k}`)} r={2 + 3 * random(`sv${k}`)} fill="#FFFFFF" />)}<path d="M-20 400Q540 330 1100 400V500H-20Z" fill="#D9A65C" /><path d="M-20 440Q540 390 1100 440V500H-20Z" fill="#C48A3E" /></> : null}
              {i === 2 ? <><rect x={0} y={0} width={1080} height={500} fill="#10182E" />{Array.from({ length: 36 }, (_, k) => <circle key={k} cx={40 + 1000 * random(`mt${k}`)} cy={330 * random(`mu${k}`)} r={2 + 2.4 * random(`mv${k}`)} fill="#FFFFFF" />)}<circle cx={170} cy={130} r={66} fill="#4FA3E0" /><path d="M126 110q30 -40 60 -12t-20 40t-46 -4zM180 160q30 -20 46 -4l-20 26z" fill="#6CBF6A" /><path d="M-20 380Q300 340 600 372T1100 360V500H-20Z" fill="#B9BEC6" />{[[130, 430, 60], [930, 440, 50]].map(([x, y, q], k) => <ellipse key={k} cx={x} cy={y} rx={q} ry={q * 0.3} fill="#8F959E" />)}</> : null}
              <Scale x={290} y={300} press={d >= 0 ? 1 : 0} />
              {d > -9 ? <g transform={`translate(0 ${-460 * fall * fall})`}>{i === 1 && fall > 0 ? <path d="M200 160L330 -260L390 170Z" fill="#FFB347" opacity={0.8} /> : null}<Boulder x={290} y={206 + 8 * land} s={122} seed={`rk${i}`} tone={(["red", "brown", "moon"] as const)[i]} /></g> : null}
              <rect x={540} y={170} width={450} height={190} rx={30} fill="#0E2A22" stroke="#FFFFFF" strokeWidth={10} />
              {eq > 0 ? <rect x={540} y={170} width={450} height={190} rx={30} fill="none" stroke="#FFD84A" strokeWidth={18} opacity={0.5 + 0.5 * Math.sin((f - K.same) / 3)} /> : null}
            </g>
            <rect x={30} y={0} width={1020} height={h * s} rx={44} fill="none" stroke="#FFF6E3" strokeWidth={12} />
          </g>); })}
      </Pic>
      {rows.map((r, i) => f >= r.d ? <T key={i} x={765} y={r.y + 268} size={112} at={r.d} color="#7DFFB8" edge="#0E2A22" w={6}>0.720%</T> : null)}
    </>
  );
};

// 6-7 ---- the number, and the wrong one
const Numbers: React.FC<{ f: number }> = ({ f }) => {
  const dig = "0720".split(""), w = [K.zero + 4, c("seven two") + 3, c("two zero") + 2, c("two zero") + 9], lock = K.pct - 5, up = ramp(f, K.but - 4, K.but + 12), red = f >= K.sev, y1 = mix(640, 330, up);
  const spin = (i: number) => (f >= w[i] ? dig[i] : String(Math.floor(random(`sp${i}${Math.floor(f / 2)}`) * 10)));
  const cell = (y: number, col: string, sh: string) => <><rect x={64} y={y - 186} width={952} height={372} rx={54} fill="#9A7B45" opacity={0.3} transform="translate(0 18)" /><rect x={64} y={y - 186} width={952} height={372} rx={54} fill={col} stroke={sh} strokeWidth={16} /></>;
  const drop = Math.min(1, springAt(f, K.z2 - 6, 14, 150));
  return (
    <>
      <Pic><Defs /><LabWall base="#FFE7BF" line="#F7D597" y1={1920} />
        <g transform={`translate(540 ${y1}) scale(${1 + 0.05 * hit(f, lock, 6)}) translate(-540 ${-y1})`}>{cell(y1, "#FFFFFF", "#23A08F")}</g>
        <g opacity={1 - up}>{Array.from({ length: 140 }, (_, i) => { const s = pop(f, K.zero - 8 + (i % 14) * 1.2 + Math.floor(i / 14) * 1.5, 14, 220); return <Ball key={i} x={112 + (i % 14) * 66} y={960 + Math.floor(i / 14) * 60} r={26 * s * (i === 73 ? 1.12 + 0.12 * Math.sin(f / 4) : 1)} k={i === 73 ? "u5" : "u8"} />; })}<circle cx={112 + 3 * 66} cy={960 + 5 * 60} r={52} fill="none" stroke={U5} strokeWidth={10} opacity={ramp(f, lock - 6, lock + 2)} /></g>
        {up > 0.05 ? <><g transform={`translate(${mix(1100, 0, drop)} 0)`}>{cell(850, red ? "#FFE3DE" : "#FFFFFF", red ? "#E3281E" : ORANGE)}</g>
          <g transform={`translate(${mix(700, 0, ramp(f, K.but + 2, K.but + 16, out3))} 0)`}><Shadow x={540} y={1500} rx={260} /><Jar x={540} y={1500} w={270} h={310}><path d="M-122 -190Q-60 -214 0 -196T122 -190V-28Q120 -12 100 -8H-100Q-120 -12 -122 -28Z" fill="#F2BF27" /></Jar></g></> : null}
        {red ? <Burst x={800} y={850} f={f} at={K.sev} r={230} c="#E3281E" /> : null}
      </Pic>
      <T x={540} y={y1} size={222} color="#0E6B5E" edge="#FFFFFF" w={2}>{f >= lock - 14 ? "0.720%" : `${spin(0)}.${spin(1)}${spin(2)}${spin(3)}%`}</T>
      {f >= K.z2 - 6 ? <T x={mix(1640, 540, drop)} y={850} size={222} color={INK} edge="#FFFFFF" w={2}>0.71<span style={{ color: red && Math.floor((f - K.sev) / 5) % 3 !== 2 ? "#E3281E" : INK }}>7</span>%</T> : null}
    </>
  );
};

// 8 ---- carved in stone, cracks
const Stone: React.FC<{ f: number }> = ({ f }) => {
  const cr = ramp(f, K.never + 1, K.never + 28, in2), pts = useMemo(() => [...jag(700, 330, 560, 760, 8, 46, "ca"), ...jag(560, 760, 470, 1460, 10, 54, "cb").slice(1)], []), n = Math.max(1, Math.round(cr * (pts.length - 1)) + 1), p = pts.slice(0, n), sh = 6 * cr * Math.sin(f * 2.4) * (cr < 1 ? 1 : 0), gap = 10 * ramp(f, K.so - 14, K.so - 4);
  return (
    <>
      <Pic><Defs /><defs><LG id="cl-st" c={["#D9DEE2", "#AEB7BE", "#8B959E"]} /><LG id="cl-sk" c={["#7CC8F0", "#DDF3FB"]} /></defs><rect width={1080} height={1920} fill="url(#cl-sk)" /><path d="M-20 1380Q300 1300 620 1370T1100 1340V1960H-20Z" fill="#6FB35C" /><path d="M-20 1500Q400 1440 1100 1510V1960H-20Z" fill="#4F9446" />
        <g transform={`translate(${sh} 0)`}>
          <Shadow x={540} y={1470} rx={540} ry={70} />
          <path d="M96 1470L120 420Q150 250 330 262L560 236L800 260Q950 262 962 430L984 1470Z" fill="#5E6871" transform="translate(16 12)" /><path d="M96 1470L120 420Q150 250 330 262L560 236L800 260Q950 262 962 430L984 1470Z" fill="url(#cl-st)" stroke="#6C7780" strokeWidth={10} strokeLinejoin="round" />
          {Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${160 + 740 * random(`sx${i}`)} ${330 + 1090 * random(`sy${i}`)}q14 -8 ${20 + 26 * random(`sz${i}`)} 0`} stroke={i % 2 ? "#FFFFFF" : "#5E6871"} strokeOpacity={0.4} strokeWidth={6} fill="none" strokeLinecap="round" />)}
          <path d="M180 1240H900M180 480H900" stroke="#77828B" strokeWidth={12} strokeLinecap="round" />
        </g>
      </Pic>
      <div style={{ position: "absolute", left: 540 + sh, top: 852, transform: "translate(-50%,-50%)", fontFamily: sans, fontWeight: 600, fontSize: 200, lineHeight: 1, whiteSpace: "nowrap", color: "#3A444C", textShadow: "0 5px 0 #FFFFFF, 0 -4px 0 #20282E" }}>0.720%</div>
      <Pic>{cr > 0.02 ? <><path d={poly(p, false)} stroke="#2A3238" strokeWidth={20 + gap * 2} fill="none" strokeLinejoin="bevel" transform={`translate(${sh} 0)`} /><path d={poly(p.map(([x, y]): Pt => [x + 14 + gap, y + 3]), false)} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={6} fill="none" transform={`translate(${sh} 0)`} />{Array.from({ length: 9 }, (_, i) => { const at = K.never + 12 + i * 3, q = f - at; if (q < 0 || q > 24) return null; return <path key={i} d="M-14 -10L12 -14L16 8L-8 14Z" fill="#7C8790" transform={`translate(${pts[Math.min(pts.length - 1, i * 2)][0] + (i % 2 ? 1 : -1) * q * 5} ${pts[Math.min(pts.length - 1, i * 2)][1] + q * q * 0.9 - q * 6}) rotate(${q * 20})`} />; })}</> : null}</Pic>
    </>
  );
};

// 9 ---- missing balls
const GONE = [16, 34, 51];
const Missing: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Pic><Defs /><LabWall base="#CDEBDD" line="#B3DBC8" y1={1920} />
      <rect x={64} y={330} width={952} height={1160} rx={56} fill="#7FB59E" opacity={0.4} transform="translate(0 18)" /><rect x={64} y={330} width={952} height={1160} rx={56} fill="#FFFDF6" stroke={ORANGE} strokeWidth={16} />
      {Array.from({ length: 63 }, (_, i) => { const x = 162 + (i % 7) * 126, y = 436 + Math.floor(i / 7) * 118, k = GONE.indexOf(i), a = k < 0 ? 0 : ramp(f, K.so + 4 + k * 6, K.so + 18 + k * 6, in2); return k < 0 ? <Ball key={i} x={x} y={y} r={48} k="u5" /> : <g key={i}>{a < 1 ? <Ball x={x + 300 * a * (k - 1)} y={y - 900 * a * a} r={48 * (1 - 0.4 * a)} k="u5" /> : null}<circle cx={x} cy={y} r={46} fill="none" stroke="#E3281E" strokeWidth={9} strokeDasharray="18 14" opacity={ramp(f, K.so + 6 + k * 6, K.so + 12 + k * 6)} transform={`rotate(${f * 2} ${x} ${y})`} /></g>; })}
    </Pic>
    {GONE.map((i, k) => <T key={i} x={162 + (i % 7) * 126} y={436 + Math.floor(i / 7) * 118} size={76} at={K.miss + k * 3} color="#E3281E" edge="#FFFDF6" w={2}>?</T>)}
    <T x={540} y={200} size={140} at={K.miss} color="#FFFFFF" edge="#B3180C">MISSING</T>
  </>
);

// 10 --- burglar in the siren light
const Thief: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.did, x = mix(1180, 470, ramp(g, -14, 40, lin)), a = (f * 7) % 360, blue = Math.sin((a * TAU) / 360) > 0;
  return (
    <Pic><Defs /><LabWall base={blue ? "#8FB4F2" : "#FF9C8C"} line={blue ? "#7CA0E4" : "#F2806E"} />
      {[0, 180].map((q) => <path key={q} d="M540 250L-900 1500L-900 -900Z" fill={q ? "#FF2E1F" : "#1F5BFF"} opacity={0.35} transform={`rotate(${a + q} 540 250)`} />)}
      <g transform="translate(540 250)"><rect x={-96} y={34} width={192} height={36} rx={12} fill={INK} /><path d="M-76 36V-20Q-70 -84 0 -84T76 -20V36Z" fill={blue ? "#2F7BFF" : "#FF3A28"} stroke="#FFFFFF" strokeWidth={8} /><path d="M-44 20V-20Q-40 -50 -16 -56" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.8} /></g>
      <path d="M620 1500V640H980V1500Z" fill="#2B3F5C" /><path d="M620 1500V640L560 700V1560Z" fill={ORANGE} stroke="#9E431A" strokeWidth={8} /><rect x={600} y={620} width={400} height={24} fill="#FFFDF6" />
      <Bench y={1700} /><rect x={-20} y={1500} width={1120} height={460} fill={blue ? "#5D7FB8" : "#C2584A"} /><path d="M-20 1500H1100" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={10} />
      <Shadow x={x} y={1512} rx={330} ry={44} /><g transform={`translate(${2 * x} 0) scale(-1 1)`}><Burglar x={x} y={1515} h={980} walk={f} /></g>
    </Pic>
  );
};

export const Clue: React.FC = () => {
  useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.at + 6}>{(f) => <Print f={f} />}</Shot>
      <Shot a={K.at - 5} b={K.work + 6} enter="up">{(f) => <Plant f={f} />}</Shot>
      <Shot a={K.work - 4} b={K.and + 6} enter="iris" ox={700} oy={960}>{(f) => <Worker f={f} />}</Shot>
      <Shot a={K.and - 1} b={K.the + 8} enter="left">{(f) => <Pour f={f} />}</Shot>
      <Shot a={K.the - 3} b={K.now + 13} enter="iris" ox={632} oy={1090} n={12}>{(f) => <Hero f={f} />}</Shot>
      <Shot a={K.now + 1} b={K.zero + 6} enter="up">{(f) => <Same f={f} />}</Shot>
      <Shot a={K.zero - 8} b={K.that + 13} enter="zoom">{(f) => <Numbers f={f} />}</Shot>
      <Shot a={K.that + 1} b={K.so + 6} enter="up">{(f) => <Stone f={f} />}</Shot>
      <Shot a={K.so - 5} b={K.did + 6} enter="left">{(f) => <Missing f={f} />}</Shot>
      <Shot a={K.did - 5} b={K.end + 9}>{(f) => <Thief f={f} />}</Shot>
    </AbsoluteFill>
  );
};
