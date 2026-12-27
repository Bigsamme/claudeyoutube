import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "../film";
import { EARTH_HOT, EarthCut, depthR } from "../../../../templates/remotion/EarthCut";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { Rock } from "../../../../templates/remotion/Strata";
import { Cam, Chip, DEEPBLUE, EMBER, flash, in2, line, Motes, out3, PACIFIC_LAND, Pt, Rings, RockRun, S, Shot, Star } from "./C-kit";

const q = (p: string, n = 0) => cue("slab", p, n), qe = (p: string, n = 0) => cueEnd("slab", p, n);
const T = {
  at: q("at six hundred"), km: qe("seventy kilometers"), depth: q("the depth of"), quake: q("earthquakes"), fiji: q("fiji"), year: qe("twenty eighteen"),
  strange: q("that's strange"), hot: q("too hot"), soft: q("soft"), snap: q("snap"), but: q("but near"), slab: q("a slab"), old: q("old"), floor: qe("ocean floor"), sink: q("is sinking"), mantle: q("mantle"),
  and: q("and it's"), brk: q("break") - 4, some: q("some of these"), going: q("keep going"), all: q("all the way"), down: q("down", 1), pieces: q("pieces"), lost: q("lost seafloor"), oceans: q("from oceans"), dont: q("don't exist"), any: q("anymore"),
};
const Hot: React.FC<{ y?: number }> = ({ y = 0 }) => <><RockRun y={9000 + y} palette={EMBER} /><AbsoluteFill style={{ background: "radial-gradient(circle at 42% 70%, rgba(255,120,40,0.42), rgba(60,10,4,0.4) 75%)" }} /></>;

const Fall: React.FC = () => {
  const f = useCurrentFrame(), y = f * 95 + f * f * 0.5;
  return (
    <>
      <RockRun y={y} palette={DEEPBLUE} /><AbsoluteFill style={{ opacity: ramp(f, 2, 34) }}><Hot y={y} /></AbsoluteFill>
      <S>
        {[0, 1, 2, 3, 4, 5].map((i) => { const ly = 420 + i * 1050 - y; return <g key={i}><rect x={0} y={ly - 40} width={1920} height={80} fill={i < 2 ? "#6FB2FF" : "#FFB05A"} opacity={0.25} /><rect x={0} y={ly - 6} width={1920} height={12} fill="#FFFFFF" /></g>; })}
        {Array.from({ length: 48 }, (_, i) => <rect key={i} x={random(`fx${i}`) * 1900} y={((random(`fy${i}`) * 1900 - f * (110 + 60 * random(`fv${i}`))) % 1900 + 1900) % 1900 - 500} width={3 + 4 * random(`fw${i}`)} height={280 + 300 * random(`fh${i}`)} rx={3} fill="#FFFFFF" opacity={0.3} />)}
        <Person x={800 + 10 * Math.sin(f / 5)} y={730 + 14 * Math.sin(f / 7)} h={500} pose="fall" t={f * 2.4} rot={-10 + 9 * Math.sin(f / 9)} />
      </S>
    </>
  );
};

// 2. the 670 km earthquake under Fiji
const HX = 620, HY = 760, SEA = 170;
const Island: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -120 14 Q -70 -34 -20 -58 Q 10 -74 40 -50 Q 80 -22 124 14 Z" fill="#4E9A4C" /><path d="M -132 16 Q 0 -12 136 16 L 120 30 H -116 Z" fill="#F3DDA4" />
    {[[-62, -18, -5], [66, -20, 6]].map(([a, b, r]) => <g key={a} transform={`translate(${a} ${b}) rotate(${r + 3 * Math.sin(f / 14 + a)})`}><path d="M 0 22 Q 6 -14 0 -50" stroke="#7A4E2B" strokeWidth={8} fill="none" />{[-160, -120, -60, -20, 20].map((k) => <path key={k} transform={`translate(0 -50) rotate(${k})`} d="M 0 0 Q 22 -14 46 6 Q 22 0 0 0 Z" fill="#2F7A3E" stroke="#2F7A3E" strokeWidth={3} />)}</g>)}</g>
);
const Quake: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.km - 6, T.depth + 14), b = springAt(f, T.quake, 11, 150), map = ([lo, la]: Pt): Pt => [(lo - 138) * 9.4 + 6, (-la) * 9.4 - 4];
  const card = springAt(f, T.fiji - 6, 15, 150), fj = map([179, -17.8]), ep = map([179.4, -18.5]);
  return (
    <>
      <Cam x={mix(620, 960, z)} y={mix(720, 540, z)} s={mix(1.9, 1, z)}>
        <div style={{ position: "absolute", left: -500, top: 0, width: 2900, height: 1300, background: "#4A1A10" }} />
        <div style={{ position: "absolute", left: 0, top: SEA, width: 1920, height: 1080, overflow: "hidden" }}><Rock width={1920} height={1080} palette={EMBER} band={170} contrast={0.8} /></div>
        <div style={{ position: "absolute", left: -500, top: 0, width: 2900, height: 1300, background: "linear-gradient(rgba(60,10,4,0) 40%, rgba(255,120,40,0.35))" }} />
        <S>
          <rect x={-500} y={-400} width={2900} height={SEA + 400} fill="#BFE8F6" /><circle cx={1500} cy={60} r={44} fill="#FFF3B8" />
          <path d={`M -500 ${SEA + 70} H 2400 V ${SEA + 106} H -500 Z`} fill="#6E4A34" /><path d={`M -40 ${SEA} ` + Array.from({ length: 13 }, () => `q 40 ${7 * Math.sin(f / 9)} 80 0 t 80 0`).join(" ") + ` V ${SEA + 72} H -40 Z`} fill="#1C93AE" /><path d={`M ${HX - 260} ${SEA + 74} L ${HX - 110} ${SEA + 12} H ${HX + 110} L ${HX + 270} ${SEA + 74} Z`} fill="#6E4A34" /><Island x={HX} y={SEA + 4} f={f} />
          <g stroke="#FFFFFF" strokeLinecap="round"><path d={`M 330 ${SEA + 4} V ${HY}`} strokeWidth={7} />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M 330 ${mix(SEA + 4, HY, i / 14)} h ${i % 7 ? 18 : 40}`} strokeWidth={i % 7 ? 4 : 7} />)}<path d={`M 330 ${HY} H ${HX - 70}`} strokeWidth={6} strokeDasharray="3 16" /></g>
          <Rings f={f} at={[0, 1, 2, 3, 4, 5].map((i) => T.quake + i * 18)} x={HX} y={HY} c="#FFE9B8" v={13} w={13} life={56} />
          <g transform={`translate(${HX} ${HY})`}>
            {b > 0 ? Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30 + 6 * Math.sin(f / 9)}) scale(${b * (1 + 0.08 * Math.sin(f / 2 + i))})`} d={`M -15 -30 L 0 ${i % 2 ? -92 : -140} L 15 -30 Z`} fill={i % 2 ? "#FF7A2E" : "#FFD84A"} />) : null}
            <circle r={30 + 14 * b + 3 * Math.sin(f / 3)} fill="#FFFFFF" /><circle r={18} fill="#FF4A1E" />
          </g>
          <g opacity={1 - ramp(f, T.quake - 24, T.quake - 10)}><Person x={760} y={HY + 60 - 200 * (1 - ramp(f, T.at - 6, T.at + 26, out3))} h={170} pose="float" t={f} /></g>
          <Motes f={f} c="#FFC48A" />
        </S>
      </Cam>
      {card > 0.01 ? <S><g transform={`translate(${mix(2000, 1050, card)} 240) rotate(${2 - 3 * card})`}>
        <rect x={8} y={14} width={480} height={450} rx={28} fill="#1E0804" opacity={0.45} /><rect width={480} height={450} rx={28} fill="#0F7F96" stroke="#FFFFFF" strokeWidth={8} /><clipPath id="cs2m"><rect x={4} y={4} width={472} height={442} rx={24} /></clipPath>
        <g clipPath="url(#cs2m)">{[1, 2, 3, 4].map((i) => <path key={i} d={`M 0 ${i * 90} H 480 M ${i * 96} 0 V 450`} stroke="#5FC0D0" strokeWidth={2} opacity={0.6} />)}{PACIFIC_LAND.map((p, i) => <path key={i} d={line(p.map(map))} fill="#F1E3B4" stroke="#8A7A48" strokeWidth={2.5} strokeLinejoin="round" />)}
          {[[178, -17.8, 11], [179.4, -16.6, 8], [167, -15.4, 6], [168.4, -17.7, 5], [160, -9, 7], [156, -7, 7]].map(([a, c, r], i) => <circle key={i} cx={map([a, c])[0]} cy={map([a, c])[1]} r={r} fill="#F1E3B4" stroke="#8A7A48" strokeWidth={2} />)}
          <Rings f={f} at={[0, 1, 2, 3].map((i) => T.fiji + i * 16)} x={ep[0]} y={ep[1]} c="#FFD84A" v={3.2} w={8} life={30} /></g>
        <g transform={`translate(${fj[0]} ${fj[1] - 6 - 150 * (1 - springAt(f, T.fiji, 12, 160))}) scale(0.9)`}><path d="M 0 0 C -12 -34 -36 -46 -36 -76 A 36 36 0 0 1 36 -76 C 36 -46 12 -34 0 0 Z" fill="#FF4A1E" stroke="#FFFFFF" strokeWidth={5} /><circle cy={-76} r={14} fill="#FFFFFF" /></g>
      </g></S> : null}
      {flash(f, T.quake, 0.35)}
    </>
  );
};

// 3. hot rock sags, cold rock snaps
const Bars: React.FC = () => {
  const f = useCurrentFrame(), sag = 210 * ramp(f, T.hot - 10, T.soft + 12), load = springAt(f, T.strange + 8, 16, 110), br = springAt(f, T.snap + 1, 11, 130), bend = 14 * ramp(f, T.soft - 10, T.snap) * (1 - br);
  const rig = (cx: number) => <g>{[-250, 250].map((d) => <g key={d}><path d={`M ${cx + d - 44} 640 h 88 l 26 230 h -140 z`} fill="#D8C7BC" /><path d={`M ${cx + d + 8} 640 h 36 l 26 230 h -46 z`} fill="#8A6F64" /><path d={`M ${cx + d - 30} 640 L ${cx + d} 596 L ${cx + d + 30} 640 Z`} fill="#F4EAE4" /></g>)}</g>;
  const ram = (cx: number, y: number) => <g><rect x={cx - 34} y={-40} width={68} height={y - 80} fill="#B9C2CA" /><rect x={cx + 8} y={-40} width={26} height={y - 80} fill="#7D8993" /><rect x={cx - 120} y={y - 170} width={240} height={120} rx={16} fill="#4B5863" /><rect x={cx - 120} y={y - 170} width={240} height={26} rx={12} fill="#93A1AD" /><path d={`M ${cx - 46} ${y - 52} h 92 l -28 50 h -36 z`} fill="#DCE4EA" /></g>;
  const top = 500, L = 430, R = 1140, bar = (s: number) => `M ${R - 310} ${top} Q ${R - 130} ${top + s * 0.25} ${R - 60} ${top + s * 0.8} Q ${R} ${top + s * 1.12} ${R + 60} ${top + s * 0.8} Q ${R + 130} ${top + s * 0.25} ${R + 310} ${top} V ${top + 96} Q ${R + 130} ${top + 96 + s * 0.3} ${R + 60} ${top + 90 + s} Q ${R} ${top + 80 + s * 1.3} ${R - 60} ${top + 90 + s} Q ${R - 130} ${top + 96 + s * 0.3} ${R - 310} ${top + 96} Z`;
  const jag = "l 16 24 l -26 22 l 22 24 l -12 26";
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, #0F5A66 0%, #1A7C88 38%, #C4532A 46%, #E8763A 70%, #A83A1C 100%)" }} />
      <S>
        <defs><linearGradient id="cs3h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="0.5" stopColor="#FF8A2B" /><stop offset="1" stopColor="#D93A12" /></linearGradient><linearGradient id="cs3c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#BDEBEE" /><stop offset="0.35" stopColor="#4FA3AE" /><stop offset="1" stopColor="#1D5863" /></linearGradient><radialGradient id="cs3g"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} /><stop offset="1" stopColor="#FF8A2B" stopOpacity={0} /></radialGradient></defs>
        <path d="M 860 0 L 760 1080 H 1920 V 0 Z" fill="#E8763A" opacity={0.35} /><rect x={0} y={866} width={1920} height={220} fill="#2A0C08" opacity={0.55} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${i * 58 - 20} 0 l 26 ${40 + 60 * random(`ic${i}`)} l 26 ${-(40 + 60 * random(`ic${i}`))} z`} fill="#D9FBFF" opacity={0.75} />)}
        <circle cx={R} cy={620} r={480} fill="url(#cs3g)" opacity={0.65 + 0.08 * Math.sin(f / 5)} />
        {rig(L)}{rig(R)}
        <path d={bar(sag)} fill="url(#cs3h)" stroke="#FFF0B8" strokeWidth={6} strokeLinejoin="round" />
        {[-34, 6, 40].map((d, i) => { const k = ramp(f, T.soft + i * 4, T.soft + 40 + i * 6); return <path key={d} d={`M ${R + d - 13} ${top + 74 + sag * 1.1} q 9 ${60 * k} 4 ${110 * k} q 10 ${16 * k} 18 0 q -5 ${-50 * k} 6 ${-110 * k} z`} fill="#E9571A" />; })}
        {ram(R, mix(300, top + sag * 0.96 + 4, load))}
        {[-1, 1].map((d) => <g key={d} transform={`translate(0 ${bend * 0.6 + 58 * br}) rotate(${d * (1.2 * (bend / 14) + 15 * br)} ${L + d * 250} ${top + 96})`}><path d={d < 0 ? `M ${L - 310} ${top} H ${L} ${jag} H ${L - 310} Z` : `M ${L + 310} ${top} H ${L} ${jag} H ${L + 310} Z`} fill="url(#cs3c)" stroke="#E9FFFF" strokeWidth={br > 0 ? 5 : 0} strokeLinejoin="round" />{[0, 1, 2].map((k) => <path key={k} d={`M ${L + d * (70 + k * 80)} ${top + 22 + k * 14} l ${d * 44} 20`} stroke="#0F4650" strokeWidth={5} opacity={0.5} />)}</g>)}
        {br <= 0 ? <path d={`M ${L - 306} ${top + 3} H ${L + 306}`} stroke="#E9FFFF" strokeWidth={6} /> : null}
        {ram(L, mix(300, top + bend + 70 * br + 2, load))}
        {f > T.snap ? Array.from({ length: 16 }, (_, i) => { const t = (f - T.snap) / 26, vx = (random(`sv${i}`) - 0.5) * 760; return <path key={i} transform={`translate(${L + vx * t} ${top + 40 - 420 * random(`sh${i}`) * t + 760 * t * t}) rotate(${i * 40 + f * 14})`} d="M -14 10 L 0 -16 L 16 8 Z" fill="#CFF4F6" />; }) : null}
        <Star x={L} y={top + 50} r={260 * hit(f, T.snap + 1, 5)} />
        <Motes f={f} c="#FFF0D0" />
      </S>
    </>
  );
};

// 4, 5. a cold plate dives under Fiji, then breaks
const PLATE = "M 2000 322 L 1220 322 C 960 330 850 470 720 660 C 660 748 600 830 530 920";
const JAG: Pt[] = [[-84, -10], [-46, 14], [-20, -12], [10, 12], [38, -10], [84, 8]];
const Dive: React.FC = () => {
  const f = useCurrentFrame(), g = mix(0.42, 1, ramp(f, T.but - 20, T.mantle + 8, (t) => 1 - (1 - t) ** 1.6)), br = springAt(f, T.brk, 12, 150), z = ramp(f, T.and - 4, T.brk - 8), gap = 0.012 * br, bp = 0.836;
  const seg = (w: number, c: string, extra?: object) => <><path d={PLATE} fill="none" stroke={c} strokeWidth={w} pathLength={1} strokeDasharray={`${Math.min(g, bp - gap)} 2`} {...extra} />{g > bp ? <g transform={`translate(${-16 * br} ${26 * br})`}><path d={PLATE} fill="none" stroke={c} strokeWidth={w} pathLength={1} strokeDasharray={`0 ${bp + gap} ${g - bp - gap} 2`} {...extra} /></g> : null}</>;
  return (
    <Cam x={mix(960, 830, z)} y={mix(540, 700, z)} s={mix(1, 1.9, z)}>
      <div style={{ position: "absolute", left: 0, top: 240, width: 1920, height: 1080, overflow: "hidden" }}><Rock width={1920} height={1080} palette={["#8A3216", "#B4481C", "#D9642A", "#A23C18", "#E88038", "#74260F"]} band={170} contrast={0.7} /></div>
      <div style={{ position: "absolute", left: 0, top: 240, width: 1920, height: 1080, background: "linear-gradient(rgba(60,10,4,0.25), rgba(255,150,50,0.4))" }} />
      <S>
        <defs><linearGradient id="cs4s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#35B4CB" /><stop offset="1" stopColor="#0D5C7E" /></linearGradient></defs>
        <rect x={0} y={-300} width={1920} height={460} fill="#CDEFFA" /><circle cx={1330} cy={80} r={44} fill="#FFF3B8" />
        <path d={`M -40 150 ` + Array.from({ length: 13 }, () => `q 40 ${8 * Math.sin(f / 9)} 80 0 t 80 0`).join(" ") + ` V 380 H -40 Z`} fill="url(#cs4s)" />
        <g fill="none" stroke="#FFD08A" strokeWidth={9} strokeLinecap="round" opacity={0.5}>{[[260, 700], [1180, 760], [1480, 700], [900, 960]].map(([x, y], i) => <path key={i} d={`M ${x - 90} ${y + 50} q 0 -110 100 -110 q 110 0 100 100 q -8 70 -80 60`} strokeDasharray="40 22" strokeDashoffset={-f * 2} />)}</g>
        {seg(196, "#5FD6E0", { opacity: 0.2 })}{seg(140, "#0B4A55")}{seg(118, "#1F8C99")}{seg(64, "#37B0BA")}{seg(8, "#CFFBFF", { opacity: 0.55 })}
        {Array.from({ length: 16 }, (_, i) => { const u = ((i / 16 + f * 0.0016) % 1) * g; return <path key={i} d={PLATE} fill="none" stroke="#0B4A55" strokeWidth={100} pathLength={1} strokeDasharray={`0 ${u} 0.0035 2`} opacity={0.4 * (1 - br)} />; })}
        <path d="M 0 262 Q 200 250 380 230 L 470 162 H 650 L 780 236 Q 960 262 1100 318 Q 1010 356 930 420 Q 500 440 0 424 Z" fill="#7A5238" /><path d="M 0 262 Q 200 250 380 230 L 470 162 H 650 L 780 236 Q 960 262 1100 318" fill="none" stroke="#C79A6A" strokeWidth={10} /><path d="M 0 330 Q 500 350 960 370" stroke="#523420" strokeWidth={7} fill="none" opacity={0.6} />
        <Island x={560} y={158} s={0.95} f={f} />
        {br > 0 ? <g transform="translate(714 672) rotate(34)"><path d={line([...JAG, ...JAG.slice().reverse().map(([x, y]) => [x, y + 26 * br] as Pt)])} fill="#FFF3B0" /><path d={line(JAG, false)} stroke="#FFFFFF" strokeWidth={8} fill="none" /></g> : null}
        <Rings f={f} at={[0, 1, 2].map((i) => T.brk + i * 6)} x={714} y={680} c="#FFFFFF" v={20} w={12} life={40} />
        <Star x={714} y={680} r={260 * hit(f, T.brk, 5)} />
        {f > T.brk ? Array.from({ length: 12 }, (_, i) => { const t = (f - T.brk) / 22, a = random(`bk${i}`) * TAU; return <path key={i} transform={`translate(${714 + Math.cos(a) * 190 * t} ${680 + Math.sin(a) * 150 * t}) rotate(${i * 50 + f * 9}) scale(${Math.max(0, 1 - t)})`} d="M -14 10 L 0 -16 L 16 8 Z" fill="#8FEAF0" />; }) : null}
        <Motes f={f} c="#FFE0A8" />
      </S>
    </Cam>
  );
};

// 6. down to the core
const CR = 1530, CY = 90 + CR;
const Chunk: React.FC<{ x: number; y: number; r: number; s: number; o?: number }> = ({ x, y, r, s, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} strokeLinejoin="round"><path d="M -170 -30 Q -60 -74 40 -40 Q 120 -14 176 -34 L 186 26 Q 110 52 30 26 Q -60 -4 -160 40 Z" fill="#1F8C99" stroke="#0B4A55" strokeWidth={10} /><path d="M -170 -30 Q -60 -74 40 -40 Q 120 -14 176 -34 L 178 -16 Q 116 6 36 -20 Q -60 -52 -168 -8 Z" fill="#7FE6EC" />{[-90, 0, 90].map((k) => <path key={k} d={`M ${k} -34 l 12 28 l -10 22`} stroke="#0B4A55" strokeWidth={6} fill="none" opacity={0.6} />)}</g>
);
const Sink: React.FC = () => {
  const f = useCurrentFrame(), cmb = CY - depthR(CR, 2890), t = ramp(f, T.some - 6, T.down + 6, (k) => 0.35 * k + 0.65 * k * k * (3 - 2 * k)), y = mix(150, cmb - 34, t), land = springAt(f, T.down + 4, 13, 120);
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(#0E2A3C, #2A0C08 40%)" }} />
      <S>
        <EarthCut id="cs6" cx={800} cy={CY} r={CR} colors={{ ...EARTH_HOT, crust: "#1C93AE" }} glow={0.75} crustPx={12} />
        <g fill="none" stroke="#FFC27A" strokeWidth={8} strokeLinecap="round" opacity={0.32}>{[-34, -20, 20, 34].map((a, i) => <g key={a} transform={`rotate(${a} 800 ${CY})`}><path d={`M ${800 - 80} ${cmb - 60} C ${800 - 90} ${cmb - 520} ${800 + 90} ${cmb - 520} ${800 + 80} ${cmb - 60}`} strokeDasharray="60 30" strokeDashoffset={(i % 2 ? 1 : -1) * f * 3} /></g>)}</g>
        <circle cx={800} cy={CY} r={depthR(CR, 670)} fill="none" stroke="#FFE2B0" strokeWidth={4} strokeDasharray="6 16" opacity={0.7} /><circle cx={800} cy={CY} r={depthR(CR, 2890)} fill="none" stroke="#FFF0B8" strokeWidth={9} />
        {[[-23, 0.62, 24], [25, 0.5, -18], [36, 0.28, 30], [-34, 0.34, -26]].map(([a, k, r], i) => { const d = clamp01(k + 0.0028 * (f - T.some)); return <g key={a} transform={`rotate(${a} 800 ${CY})`}><Chunk x={800} y={mix(150, cmb - 26, d)} r={r} s={0.42 + 0.05 * i} o={0.9} /></g>; })}
        {[0.06, 0.13, 0.2].map((k) => <Chunk key={k} x={800 + 46 * Math.sin((t - k) * 5)} y={mix(150, cmb - 34, Math.max(0, t - k))} r={-24 + 40 * (t - k)} s={0.9} o={0.16 * Math.min(1, t * 6)} />)}
        <Chunk x={800 + 46 * Math.sin(t * 5)} y={y} r={mix(-24 + 40 * t, 0, land)} s={0.95} />
        <Rings f={f} at={[T.down + 5, T.down + 12]} x={780} y={cmb - 10} c="#FFF0B8" v={9} life={30} />
        <Person x={1090} y={mix(300, cmb - 50, t)} h={170} pose="fall" t={f * 1.4} rot={10 * Math.sin(f / 10)} />
      </S>
      <Chip text="CORE" x={800} y={870} at={T.all - 2} size={64} tone="hot" />
    </>
  );
};

// 7. a map of an ocean that is gone folds up and sinks
const MW = 1160, MH = 640, N = 8;
const spiral = Array.from({ length: 60 }, (_, i) => { const a = i * 0.32, r = 4 + i * 0.95; return [Math.cos(a) * r, Math.sin(a) * r] as Pt; });
const Shell: React.FC<{ x: number; y: number; s: number; a: number }> = ({ x, y, s, a }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><circle r={64} fill="#F3D9A8" /><path d={line(spiral, false)} fill="none" stroke="#8A5A34" strokeWidth={7} strokeLinecap="round" />{Array.from({ length: 14 }, (_, i) => <path key={i} transform={`rotate(${i * 25.7})`} d="M 44 0 Q 54 4 62 0" stroke="#B98A54" strokeWidth={5} fill="none" />)}</g>;
const Ghost: React.FC = () => {
  const f = useCurrentFrame(), th = (84 * TAU / 360) * ramp(f, T.oceans + 2, T.dont + 8), c = Math.cos(th), sn = Math.sin(th), w = MW / N, open = 0.72 + 0.28 * springAt(f, T.pieces - 6, 16, 90), fall = ramp(f, T.dont, len("slab") + 6, in2), stone = ramp(f, T.dont - 6, T.any);
  const W = w * (c + 0.1 * sn), x0 = 800 - (W * N) / 2, k = mix(1, 0.62, fall);
  return (
    <>
      <Hot y={-f * 2 + 1400 * fall} />
      <S>
        <defs>
          <radialGradient id="cs7g" cx="0.5" cy="1" r="0.9"><stop offset="0" stopColor="#FFE08A" /><stop offset="0.35" stopColor="#FF9A3A" stopOpacity={0.75} /><stop offset="1" stopColor="#FF6A1E" stopOpacity={0} /></radialGradient>
          <linearGradient id="cs7o" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#48C6CC" /><stop offset="1" stopColor="#0C6A7C" /></linearGradient>
          <g id="cs7map">
            <rect width={MW} height={MH} fill="url(#cs7o)" />
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -80 ${50 + i * 72} ` + Array.from({ length: 11 }, () => `q 30 ${-20 - 7 * Math.sin(f / 7 + i)} 60 0 t 60 0`).join(" ")} fill="none" stroke="#D9FFFA" strokeWidth={5} opacity={0.38} />)}
            <path d="M 0 0 H 330 Q 300 70 230 92 Q 250 160 170 190 Q 190 270 110 300 Q 130 390 60 430 Q 80 520 0 560 Z" fill="#E6C78E" stroke="#8A6238" strokeWidth={7} /><path d={`M ${MW} 60 Q 1050 90 1068 180 Q 980 210 1010 300 Q 930 350 990 430 Q 900 500 930 ${MH} H ${MW} Z`} fill="#E6C78E" stroke="#8A6238" strokeWidth={7} />
            <path d="M 480 40 L 560 190 L 520 330 L 600 470 L 570 640" fill="none" stroke="#0A3E4A" strokeWidth={9} strokeDasharray="26 16" />
            <Shell x={400} y={430} s={1.15} a={f / 3} /><Shell x={740} y={150} s={0.85} a={-f / 4} /><Shell x={700} y={520} s={0.6} a={50} />
            <g transform={`translate(${760 + 34 * Math.sin(f / 18)} 340)`}><path d="M -90 0 Q -20 -56 70 -6 L 120 -44 L 110 6 L 122 50 L 70 14 Q -20 56 -90 0 Z" fill="#D9FFFA" /><circle cx={-52} cy={-8} r={7} fill="#0A3E4A" /></g>
            <path d="M 300 250 q 34 -60 68 0 q -6 26 -34 32 q -28 -6 -34 -32 z M 334 226 v 54 M 318 232 l 10 48 M 350 232 l -10 48" fill="#F6B9A0" stroke="#A3523A" strokeWidth={5} />
            <rect x={8} y={8} width={MW - 16} height={MH - 16} fill="none" stroke="#FFFFFF" strokeWidth={12} opacity={0.75} />
          </g>
          {Array.from({ length: N }, (_, i) => <clipPath key={i} id={`cs7c${i}`}><rect x={i * w - 0.6} y={0} width={w + 1.2} height={MH} /></clipPath>)}
        </defs>
        <rect x={0} y={420} width={1920} height={660} fill="url(#cs7g)" opacity={0.75 + 0.1 * Math.sin(f / 6)} />
        <g transform={`translate(800 ${470 + 520 * fall + 10 * Math.sin(f / 14)}) rotate(${mix(-3, 16, fall)}) scale(${k * open}) translate(-800 ${-MH / 2})`}>
          <rect x={x0 - 24} y={30} width={W * N + 60} height={MH} fill="#1E0804" opacity={0.35} />
          {Array.from({ length: N }, (_, i) => { const d = i % 2 ? -1 : 1; return <g key={i} transform={`matrix(${W / w} ${d * 0.4 * sn} 0 1 ${x0 + i * W} ${i % 2 ? 0.4 * sn * w : 0})`}><g transform={`translate(${-i * w} 0)`} clipPath={`url(#cs7c${i})`}><use href="#cs7map" opacity={0.94} /><rect x={i * w - 1} width={w + 2} height={MH} fill="#0B3A44" opacity={0.55 * stone} /><rect x={i * w - 1} width={w + 2} height={MH} fill={d > 0 ? "#FFFFFF" : "#04252E"} opacity={(d > 0 ? 0.14 : 0.42) * sn} /></g></g>; })}
        </g>
        {Array.from({ length: 22 }, (_, i) => { const t = ((f * 0.022 + random(`bu${i}`)) % 1), up = ramp(f, T.oceans, T.dont); return <circle key={i} cx={360 + 880 * random(`bx${i}`)} cy={700 - 760 * t + 300 * fall} r={6 + 14 * random(`bz${i}`)} fill="none" stroke="#CFFBFF" strokeWidth={4} opacity={up * (1 - t)} />; })}
        <Motes f={f} c="#FFE0A8" up={1 + 5 * fall} />
      </S>
    </>
  );
};

export const Slab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#3A1610" }}>
      <Shot a={0} b={T.at + 6} exit="up" n={10} shake={3}><Fall /></Shot>
      <Shot a={T.at - 4} b={T.strange + 6} enter="fromBottom" n={10} exit="down" m={12} shake={13 * hit(f, T.quake, 22)}><Quake /></Shot>
      <Chip text="670 KM" x={330} y={850} at={T.km - 18} out={T.strange - 1} size={92} tone="ice" />
      <Chip text="M7.9" x={800} y={660} at={T.quake + 3} out={T.strange - 1} size={92} tone="hot" />
      <Chip text="FIJI" x={1160} y={630} at={T.fiji} out={T.strange - 1} size={60} tone="teal" />
      <Chip text="2018" x={1290} y={800} at={T.year - 22} out={T.strange - 1} size={116} tone="ice" />
      <Shot a={T.strange - 6} b={T.but + 8} enter="fromTop" n={12} shake={9 * hit(f, T.snap + 1, 7)}><Bars /></Shot>
      <Chip text="COLD" x={430} y={870} at={T.strange + 14} out={T.but - 8} size={76} tone="teal" />
      <Chip text="HOT" x={1140} y={870} at={T.hot - 4} out={T.but - 8} size={76} tone="hot" />
      <Shot a={T.but - 5} b={T.some + 14} enter="iris" ox={1140} oy={600} n={13} shake={14 * hit(f, T.brk, 9)}><Dive /></Shot>
      <Chip text="OLD, COLD OCEAN FLOOR" x={1200} y={540} at={T.old - 2} out={T.and - 10} size={56} tone="teal" />
      <Shot a={T.some + 2} b={T.pieces + 8} enter="zoom" n={12}><Sink /></Shot>
      <Shot a={T.pieces - 6} b={len("slab")} enter="iris" ox={780} oy={720} n={14}><Ghost /></Shot>
      <Chip text="LOST OCEAN" x={800} y={850} at={T.lost - 2} out={T.dont} size={76} tone="teal" />
    </AbsoluteFill>
  );
};
