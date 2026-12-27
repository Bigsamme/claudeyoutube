import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { CaptionShade } from "../../../templates/remotion/Film";
import { cue, cueEnd } from "./film";
import { DrawnCave } from "./Tiny";
import { Beam, Bg, Bubbles, Cavern, Chip, Clip, Cluster, Facets, Flash, Motes, Pic, Pt, Shot, Spark, TAU, Tones, clamp01, hit, in2, lin, mix, out3, ramp, random, springAt } from "./kit";

const c = (p: string, n = 0) => cue("water", p, n), e = (p: string, n = 0) => cueEnd("water", p, n);
const T = { cant: c("can't"), all: c("all"), the: c("the mining"), stop: c("stopped"), off: c("off"), back0: c("the water came"), back: e("the water came back"), by: c("by twenty"), y17: e("twenty seventeen"), because: c("because"), always: c("always"), grow: c("grow"), end: 537 };
const LEAD = 45; // plate `cave` frames before the film's first picture

const GateShot: React.FC<{ f: number }> = ({ f }) => {
  const shut = ramp(f, 16, T.cant + 5, in2), bang = hit(f, T.cant + 5, 5), sx = 10 * bang * Math.sin(f * 3), sg = springAt(f, T.all - 9, 9, 150), swing = 9 * Math.exp(-(f - T.all + 4) / 16) * Math.sin((f - T.all + 4) / 2.6);
  const leaf = (d: number) => <g transform={`translate(${d * mix(480, 0, shut)} 0)`}><rect x={d < 0 ? 100 : 540} y={360} width={440} height={1200} fill="none" stroke="#2F3B48" strokeWidth={40} />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={(d < 0 ? 170 : 610) + i * 88} y={360} width={34} height={1200} fill="#5C6E80" /><rect x={(d < 0 ? 170 : 610) + i * 88} y={360} width={10} height={1200} fill="#B9C9D6" /></g>)}<rect x={d < 0 ? 100 : 540} y={900} width={440} height={60} fill="#3E4E5E" /></g>;
  return (
    <>
      <Bg c="#0B3A48" />
      <Pic><Tones />
        <Facets seed="gt" cols={["#1F5F6E", "#2A7080", "#184F5E", "#347F8E"]} />
        <defs><clipPath id="mouth"><path d="M 100 1580 V 760 Q 100 330 540 330 Q 980 330 980 760 V 1580 z" /></clipPath><radialGradient id="mg2" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stopColor="#D9FFFA" /><stop offset="0.4" stopColor="#4FC7C8" /><stop offset="1" stopColor="#063A46" /></radialGradient></defs>
        <g clipPath="url(#mouth)"><rect x={90} y={300} width={900} height={1300} fill="url(#mg2)" />
          <Beam x={210} y={1580} w={110} len={900} rot={24} tone="teal" seed="g1" /><Beam x={860} y={1580} w={120} len={820} rot={-26} tone="teal" seed="g2" /><Cluster x={540} y={1580} r={380} n={9} h={420} tone="teal" seed="g3" /><Cluster x={540} y={330} r={300} n={7} h={300} rot={180} tone="teal" seed="g4" />
          {leaf(-1)}{leaf(1)}</g>
        <path d="M 100 1580 V 760 Q 100 330 540 330 Q 980 330 980 760 V 1580" fill="none" stroke="#0A2A34" strokeWidth={70} /><path d="M 100 1580 V 760 Q 100 330 540 330 Q 980 330 980 760 V 1580" fill="none" stroke="#7FA3AE" strokeWidth={48} strokeDasharray="118 12" />
        <path d="M -20 1570 H 1100 V 1940 H -20 z" fill="#0F4452" /><path d="M -20 1570 H 1100" stroke="#5FB0B8" strokeWidth={12} />
        {bang > 0.05 ? Array.from({ length: 14 }, (_, i) => { const a = random(`gb${i}`) * TAU, r = (f - T.cant - 4) * (16 + 14 * random(`gc${i}`)); return <circle key={i} cx={540 + Math.cos(a) * r} cy={930 + Math.sin(a) * r} r={13} fill="#FFE28A" opacity={bang} />; }) : null}
        <g transform={`translate(${sx} 0)`}>{shut > 0.98 ? <g><rect x={486} y={900} width={108} height={96} rx={16} fill="#E0A21C" stroke="#5E3F05" strokeWidth={8} /><path d="M 508 900 v -30 a 32 32 0 0 1 64 0 v 30" fill="none" stroke="#C9D2DE" strokeWidth={17} /><circle cx={540} cy={944} r={13} fill="#3A2300" /></g> : null}</g>
        {sg > 0 ? <g transform={`translate(540 ${mix(-300, 480, sg)}) rotate(${swing})`}><path d="M -260 -60 L 0 -220 L 260 -60" fill="none" stroke="#1C2A34" strokeWidth={14} /><rect x={-340} y={-60} width={680} height={350} rx={40} fill="#D8342A" stroke="#FFFFFF" strokeWidth={16} /><path d="M 0 118 c 44 62 60 84 60 112 a 60 44 0 0 1 -120 0 c 0 -28 16 -50 60 -112 z" fill="#BFF4FF" stroke="#FFFFFF" strokeWidth={7} transform="translate(0 -4)" /></g> : null}
        <Motes f={f} n={20} c="#D9FFFA" />
      </Pic>
      {sg > 0.5 ? <Chip x={540 - 40 * Math.sin((swing * Math.PI) / 180)} y={mix(-300, 480, sg) + 40} text="CLOSED" size={128} bg="transparent" ink="#FFFFFF" rot={swing} flat /> : null}
    </>
  );
};

const WheelShot: React.FC<{ f: number }> = ({ f }) => {
  const stop = ramp(f, T.stop - 6, T.off + 4, out3), ang = f * 13 - (f > T.stop - 6 ? (f - T.stop + 6) * 13 * stop * 0.5 : 0), a = stop >= 1 ? T.off * 6.4 : ang, on = 1 - ramp(f, T.off - 6, T.off + 4), rise = ramp(f, T.back0 - 8, T.by + 6, (t) => t ** 1.3), lv = mix(1660, 700, rise);
  return (
    <>
      <Bg c="linear-gradient(#BFE9EC, #6FC3CC 30%, #0F6272)" />
      <Pic><Tones />
        <Facets seed="ws" y={520} h={1450} ny={11} cols={["#1C6674", "#257687", "#165564", "#2F8494"]} />
        {/* shaft */}
        <rect x={330} y={520} width={420} height={1420} fill="#04222E" /><path d="M 330 520 V 1940 M 750 520 V 1940" stroke="#8FB9C2" strokeWidth={26} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 330 ${620 + i * 150} H 750`} stroke="#3E6E7A" strokeWidth={14} />)}
        <Cavern id="wcave" x={990} y={1330} w={470} h={430} tone="teal" lit={0.55 + 0.4 * rise} water={clamp01((1545 - lv) / 430)} f={f} />
        <Cavern id="wcav2" x={95} y={1160} w={430} h={380} tone="teal" lit={0.5 + 0.45 * rise} water={clamp01((1350 - lv) / 380)} f={f} />
        {/* pump pipe */}
        <rect x={500} y={430} width={80} height={1240} fill="#8FA3AE" /><rect x={512} y={430} width={16} height={1240} fill="#EAF4F8" />
        {on > 0 ? Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 540 ${1640 - ((i * 134 + f * 24) % 1200)} v -60`} stroke="#35C4F0" strokeWidth={34} strokeLinecap="round" opacity={on} />) : null}
        <g><path d={`M 343 ${lv} ${Array.from({ length: 11 }, (_, i) => `L ${343 + i * 39.4} ${lv + 9 * Math.sin(i * 1.1 + f / 3)}`).join(" ")} V 1940 H 343 z`} fill="#19B4C4" opacity={0.82} /><path d={`M 343 ${lv} ${Array.from({ length: 11 }, (_, i) => `L ${343 + i * 39.4} ${lv + 9 * Math.sin(i * 1.1 + f / 3)}`).join(" ")}`} fill="none" stroke="#E4FFFC" strokeWidth={10} /><Bubbles f={f} n={16} x0={370} x1={710} y0={lv + 10} y1={1930} o={0.9 * rise} v={7} /></g>
        {rise > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M 470 ${lv + 250 + i * 120 - ((f * 6) % 120)} l 70 -60 l 70 60`} fill="none" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, rise * 4) * (0.9 - i * 0.25)} />) : null}
        {/* wheel */}
        <path d="M 200 560 L 320 420 H 760 L 880 560 z" fill="#2F3B48" />
        <g transform="translate(540 330)"><circle r={252} fill="#0A2A34" opacity={0.3} cx={8} cy={16} /><circle r={226} fill="none" stroke="#E0762E" strokeWidth={50} /><circle r={240} fill="none" stroke="#FFC08A" strokeWidth={9} /><g transform={`rotate(${a})`}>{[0, 60, 120, 180, 240, 300].map((d) => <path key={d} d="M 0 -40 L 0 -204" stroke="#B3541A" strokeWidth={32} transform={`rotate(${d})`} />)}<circle cx={0} cy={-226} r={17} fill="#FFF6E2" /></g><circle r={62} fill="#2F3B48" /><circle r={30} fill="#FFC53A" /></g>
        <g transform="translate(850 210)"><rect x={-46} y={-92} width={92} height={184} rx={26} fill="#1C2A34" /><circle cx={0} cy={-42} r={32} fill={on > 0.5 ? "#4A2020" : "#FF3A2A"} /><circle cx={0} cy={42} r={32} fill={on > 0.5 ? "#5CF08A" : "#1E4A2E"} /><circle cx={0} cy={on > 0.5 ? 42 : -42} r={64} fill={on > 0.5 ? "#5CF08A" : "#FF3A2A"} opacity={0.3} /></g>
      </Pic>
      <Chip x={205} y={210} text="OFF" at={T.off - 1} size={104} bg="#D8342A" rot={-6} />
    </>
  );
};

const FloodShot: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Sequence from={T.by} layout="none"><Clip name="flood" offset={0} alt={<DrawnCave f={f} tone={f > T.by + 54 ? "teal" : "warm"} people={false} />} /></Sequence>
    <CaptionShade strength={0.4} color="0,30,40" />
    <Pic>{f > c("best") - 14 ? [[300, 520], [760, 700], [480, 960], [640, 330], [200, 860]].map(([x, y], i) => { const p = clamp01((f - c("best") + 14 - i * 7) / 26); return <Spark key={i} x={x} y={y} r={84 * Math.sin(p * Math.PI)} rot={p * 45} />; }) : null}</Pic>
    <Chip x={540} y={220} text="2017" at={T.y17 - 14} out={T.y17 + 52} size={190} bg="#FFF6E2" ink="#0B5A66" />
  </>
);

/** Close-up of a crystal tip under water. Pairs of molecules settle on it; k = how far it has grown. */
const TipShot: React.FC<{ f: number }> = ({ f }) => {
  const k = ramp(f, T.because + 20, T.grow - 2, lin), g = ramp(f, T.grow - 4, T.grow + 26, out3), len = 1000 + 110 * k + 560 * g, glow = ramp(f, T.grow - 3, T.grow + 16);
  const face = (i: number): Pt => { const u = random(`fx${i}`), y = random(`fy${i}`); return [mix(330, 750, u), 1960 - 1000 - 110 * k + 170 + Math.abs(u - 0.5) * 260 + y * 420]; };
  return (
    <>
      <Bg c="radial-gradient(circle at 50% 30%, #A9F5EC, #2BB0B4 42%, #07505E)" />
      <Pic><Tones />
        <defs><radialGradient id="ca2" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#D8FFD9" /><stop offset="0.5" stopColor="#58C46A" /><stop offset="1" stopColor="#1F7A3C" /></radialGradient><radialGradient id="so2" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFF8CF" /><stop offset="0.5" stopColor="#FFC93C" /><stop offset="1" stopColor="#C77A12" /></radialGradient></defs>
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${180 + i * 230} -20 l 130 0 l ${-300 + i * 170} 1960 l -260 0 z`} fill="#FFFFFF" opacity={0.08 + 0.03 * Math.sin(f / 16 + i)} />)}
        <Beam x={110} y={2000} w={170} len={900} rot={-14} tone="teal" seed="p1" o={0.75} /><Beam x={980} y={2000} w={190} len={980} rot={12} tone="teal" seed="p2" o={0.75} />
        {glow > 0 ? <circle cx={540} cy={1960 - len + 200} r={300 + 340 * glow} fill="#FFFFFF" opacity={0.35 * glow} /> : null}
        <Beam x={540} y={1960} w={440} len={len} tone={glow > 0.5 ? "white" : "teal"} seed="tip9" shine={((f - T.because) % 50) / 34} /><Beam x={540} y={1960} w={440} len={len} tone="white" seed="tip9" o={0.35 + 0.65 * glow} />
        {Array.from({ length: 40 }, (_, i) => { const t0 = T.because - 30 + i * 3.6, p = (f - t0) / 46; if (p < 0 || p > 1.25 || f > T.grow + 6) return null; const q = clamp01(p), z = q * q * (3 - 2 * q), [tx, ty] = face(i), a = random(`tp${i}`) * Math.PI + Math.PI, sx = tx + Math.cos(a) * 620, sy = ty + Math.sin(a) * 760 - 120; const x = mix(sx, tx, z) + 40 * Math.sin(p * 6 + i) * (1 - z), y = mix(sy, ty, z); return <g key={i} opacity={p > 1 ? 1 - (p - 1) * 4 : Math.min(1, p * 5)}><g transform={`translate(${x} ${y}) rotate(${(1 - z) * 260})`}><circle cx={-19} cy={8} r={25} fill="url(#ca2)" /><circle cx={18} cy={-7} r={32} fill="url(#so2)" /></g>{p > 0.98 ? <circle cx={tx} cy={ty} r={36 + (p - 0.98) * 280} fill="none" stroke="#FFFFFF" strokeWidth={8} /> : null}</g>; })}
        <Bubbles f={f} n={18} o={0.6} /><Motes f={f} n={24} c="#E8FFFA" />
        {glow > 0 ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M 540 ${1960 - len} L 520 ${1960 - len - 900} L 560 ${1960 - len - 900} z`} fill="#FFFFFF" opacity={0.4 * glow} transform={`rotate(${i * 45 + f} 540 ${1960 - len})`} />) : null}
        <Spark x={540} y={1965 - len} r={(60 + 20 * Math.sin(f / 3)) * (1 + 1.6 * glow)} />
      </Pic>
    </>
  );
};

export const Water: React.FC = () => {
  const f = useCurrentFrame(), a = T.end - LEAD + 1;
  return (
    <AbsoluteFill style={{ background: "#0F6272" }}>
      <Shot a={0} b={T.the + 8}>{() => <GateShot f={f} />}</Shot>
      <Shot a={T.the - 3} b={T.by + 9} enter="up">{() => <WheelShot f={f} />}</Shot>
      <Shot a={T.by} b={T.because + 9} enter="iris" oy={900} n={9}>{() => <FloodShot f={f} />}</Shot>
      <Shot a={T.because - 1} b={T.end} enter="zoom" oy={900}>{() => <TipShot f={f} />}</Shot>
      <Sequence from={a} layout="none"><AbsoluteFill style={{ opacity: ramp(f, a, a + 16) }}><Clip name="cave" offset={1} alt={<DrawnCave f={f - T.end} />} /><CaptionShade strength={0.45} color="60,20,4" /></AbsoluteFill></Sequence>
      <Flash f={f} at={T.grow + 1} k={0.35} />
    </AbsoluteFill>
  );
};
