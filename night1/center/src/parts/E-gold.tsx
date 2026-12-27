import React, { useMemo } from "react";
import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { Plate } from "../../../../templates/remotion/Film";
import { EarthCut } from "../../../../templates/remotion/EarthCut";
import { clamp01, hit, mix, ramp, rnd, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Chip, Cloud, Glint, Globe, GoldBars, GoldCoins, GoldDefs, GoldRing, H, hasPlate, Iris, landPath, Pic, rad, serif, T, W } from "./E-kit";

const Velvet: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <defs>
      <radialGradient id={`${id}v`} cx="0.5" cy="0.42" r="0.8"><stop offset="0" stopColor="#17696A" /><stop offset="0.5" stopColor="#0C4448" /><stop offset="1" stopColor="#041E24" /></radialGradient>
      <linearGradient id={`${id}f`}><stop offset="0" stopColor="#021317" stopOpacity={0} /><stop offset="0.45" stopColor="#021317" stopOpacity={0.55} /><stop offset="0.55" stopColor="#5FC3BC" stopOpacity={0.32} /><stop offset="1" stopColor="#5FC3BC" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}v)`} />
    {new Array(11).fill(0).map((_, i) => <path key={i} d={`M ${i * 200 - 160} -20 q ${60 + 50 * rnd(`f${i}`)} 500 ${-40 + 60 * rnd(`g${i}`)} 1120 h 190 q ${60 * rnd(`h${i}`)} -600 -40 -1120 z`} fill={`url(#${id}f)`} opacity={0.75} />)}
  </g>
);
const SPOTS: [number, number, number][] = [[520, 470, 265], [930, 500, 255], [1380, 490, 330]];
/** Treasure drawn in SVG at the promised plate positions. at: landing frame of ring, coins, bars. */
const Loot: React.FC<{ f: number; at: number[]; id: string }> = ({ f, at, id }) => {
  const d = at.map((a) => (1 - springAt(f, a - 4, 14, 190)) * -760);
  return <g><GoldRing x={520} y={440 + d[0]} s={1.05} id={id} /><GoldCoins x={930} y={490 + d[1]} s={1.05} id={id} /><GoldBars x={1390} y={466 + d[2]} s={1.02} id={id} /></g>;
};

const Torch: React.FC<{ f: number }> = ({ f }) => {
  const t = cue("gold", "treasure"), burst = springAt(f, t - 3, 14, 60), real = hasPlate("treasure"), k = ramp(f, 0, t - 4, (q) => q);
  const bx = 960 + mix(720, 0, k) * Math.cos(k * 9 + 0.5), by = 470 + 230 * Math.sin(k * 11 + 1) * (1 - k), r = 250 + 2100 * burst;
  return (
    <>
      <Pic><GoldDefs id="gt" /><Velvet id="gt" />{real ? null : <Loot f={f} at={[-90, -90, -90]} id="gt" />}</Pic>
      {real ? <Plate name="treasure" offset={0} /> : null}
      <Pic>
        <defs><radialGradient id="tor" gradientUnits="userSpaceOnUse" cx={bx} cy={by} r={r}><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.16} /><stop offset="0.55" stopColor="#0A2226" stopOpacity={0.1} /><stop offset="1" stopColor="#01090C" stopOpacity={0.88 * (1 - burst * 0.95)} /></radialGradient><radialGradient id="tbr"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.3" stopColor="#FFD75A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFB020" stopOpacity={0} /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#tor)" />
        {burst < 0.6 ? <path d={`M ${W + 60} ${H + 160} L ${bx - r * 0.55} ${by + r * 0.4} L ${bx + r * 0.6} ${by - r * 0.4} Z`} fill="#FFF0B8" opacity={0.1 * (1 - burst)} /> : null}
        {f >= t - 3 ? <g transform="translate(960 480)" opacity={0.8 * hit(f, t + 2, 12)}><circle r={900 * burst} fill="url(#tbr)" />{new Array(20).fill(0).map((_, i) => <path key={i} transform={`rotate(${i * 18 + f * 0.6})`} d={`M -8 -120 L ${-34 - 14 * (i % 3)} ${-1200 * burst - 120} H ${34 + 14 * (i % 3)} L 8 -120 Z`} fill="#FFE88A" opacity={i % 2 ? 0.35 : 0.6} />)}</g> : null}
        {[[408, 330], [640, 520], [930, 300], [1040, 470], [1300, 420], [1490, 520]].map(([x, y], i) => <Glint key={i} x={x} y={y} r={90} rot={f * 2} o={burst * clamp01(Math.sin(f / 4 + i * 1.9))} />)}
      </Pic>
    </>
  );
};

const CX = 960, CY = 480;
const Sink: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("gold", "when") - 6, sank = cueEnd("gold", "sank"), R = 390, core = R * 0.546, form = ramp(f, a + 40, sank), cool = ramp(f, sank + 4, sank + 34);
  const D = useMemo(() => new Array(120).fill(0).map((_, i) => ({ a: random(`da${i}`) * TAU, r: core + (R - core) * Math.sqrt(random(`dr${i}`)), s: random(`ds${i}`), g: random(`dg${i}`) < 0.5, z: 7 + 13 * random(`dz${i}`) })), [core]);
  const pie = ramp(f, cue("gold", "most") - 4, cue("gold", "ended")), R2 = 440, end = -90 + 354 * pie, lab = springAt(f, cue("gold", "most") + 6), lab2 = springAt(f, cue("gold", "ended"));
  const arc = (r: number, p: number, q: number) => `M ${CX + r * Math.cos(rad(p))} ${CY + r * Math.sin(rad(p))} A ${r} ${r} 0 ${q - p > 180 ? 1 : 0} 1 ${CX + r * Math.cos(rad(q))} ${CY + r * Math.sin(rad(q))}`;
  return (
    <Pic>
      <GoldDefs id="gs" /><Velvet id="gs" />
      <defs><radialGradient id="mol" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={R}><stop offset="0" stopColor="#FFF2B0" /><stop offset="0.45" stopColor="#FF9A2B" /><stop offset="0.85" stopColor="#D8400F" /><stop offset="1" stopColor="#7E1A06" /></radialGradient><radialGradient id="hal"><stop offset="0.55" stopColor="#FF8A2A" stopOpacity={0.75} /><stop offset="1" stopColor="#FF8A2A" stopOpacity={0} /></radialGradient><clipPath id="mclip"><circle cx={CX} cy={CY} r={R} /></clipPath></defs>
      <circle cx={CX} cy={CY} r={R * 1.6} fill="url(#hal)" opacity={0.8 * (1 - cool) + 0.2} />
      <circle cx={CX} cy={CY} r={R} fill="url(#mol)" />
      <g clipPath="url(#mclip)">
        {new Array(22).fill(0).map((_, i) => { const q = random(`ba${i}`) * TAU + f / 160, d = R * (0.62 + 0.4 * random(`bd${i}`)); return <path key={i} transform={`translate(${CX + d * Math.cos(q)} ${CY + d * Math.sin(q)}) rotate(${(q * 180) / Math.PI + 90}) scale(${1 + 0.15 * Math.sin(f / 9 + i)})`} d="M -80 0 q 40 -34 84 -14 q 50 18 80 4 q -30 44 -84 26 q -50 -10 -80 -16 z" fill={i % 2 ? "#FFC04A" : "#7E1A06"} opacity={0.42} />; })}
      </g>
      {cool > 0 ? <g opacity={cool}><EarthCut cx={CX} cy={CY} r={R} id="gsc" crustPx={9} glow={0.45} /></g> : null}
      <circle cx={CX} cy={CY} r={core * (0.1 + 0.9 * form)} fill="url(#gs-ball)" />
      <g clipPath="url(#mclip)" opacity={1 - cool}>
        {D.map((d, i) => { const t = clamp01((f - a - 8 - d.s * 34) / 48) ** 2, r = mix(d.r, core * 0.5 * random(`de${i}`), t); if (t >= 1) return null; const x = CX + r * Math.cos(d.a + 0.25 * t), y = CY + r * Math.sin(d.a + 0.25 * t); return <g key={i} transform={`translate(${x} ${y}) rotate(${(d.a * 180) / Math.PI + 90})`}><path d={`M 0 ${-d.z * (1.2 + 3.5 * t)} Q ${d.z} ${-d.z * 0.3} ${d.z} ${d.z * 0.3} A ${d.z} ${d.z} 0 0 1 ${-d.z} ${d.z * 0.3} Q ${-d.z} ${-d.z * 0.3} 0 ${-d.z * (1.2 + 3.5 * t)} Z`} fill={d.g ? "url(#gs-gold)" : "#5F6A78"} stroke={d.g ? "#FFF6C4" : "#C6D0DC"} strokeWidth={2} /></g>; })}
      </g>
      {cool < 0.9 ? <g opacity={1 - cool}><Chip x={300} y={330} size={46} s={springAt(f, a + 26)} bg="#FFD349" ink="#3A2203">GOLD</Chip><Chip x={300} y={440} size={46} s={springAt(f, a + 32)} bg="#DDE4EC" ink="#1B2430">IRON</Chip><path d="M 390 385 C 560 385 640 430 780 470" fill="none" stroke="#FFF2B8" strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-f * 2} opacity={springAt(f, a + 36)} /></g> : null}
      {pie > 0 ? <g fill="none">
        <circle cx={CX} cy={CY} r={R2} stroke="#021317" strokeOpacity={0.6} strokeWidth={42} /><path d={arc(R2, -90, end)} stroke="url(#gs-gold)" strokeWidth={42} />
        {pie > 0.97 ? <path d={arc(R2, 265.5, 269)} stroke="#E8F4F2" strokeWidth={42} /> : null}
        <Glint x={CX + R2 * Math.cos(rad(end))} y={CY + R2 * Math.sin(rad(end))} r={80} rot={f * 3} o={1 - ramp(f, 250, 262)} />
        <circle cx={CX} cy={CY} r={core * (1 + 0.5 * ((f / 30) % 1))} stroke="#FFE27A" strokeWidth={6} opacity={cool * (1 - ((f / 30) % 1))} />
      </g> : null}
      {lab > 0 ? <g opacity={clamp01(lab)}><T x={1450} y={400} size={62} fill="#FFE27A" anchor="start" font={serif}>Most gold</T><T x={1450} y={468} size={44} fill="#FFFFFF" anchor="start">in the core</T><path d="M 1430 420 H 1330 L 1130 480" fill="none" stroke="#FFFDEB" strokeWidth={5} /><circle cx={1130} cy={480} r={9} fill="#FFFDEB" /></g> : null}
      {lab2 > 0 ? <g opacity={clamp01(lab2)}><T x={470} y={140} size={44} fill="#FFFFFF" anchor="end">everything else</T><path d="M 490 126 H 780 L 906 62" fill="none" stroke="#FFFDEB" strokeWidth={5} /></g> : null}
    </Pic>
  );
};

const Skin: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("gold", "enough"), p = ramp(f, cue("gold", "cover") - 34, cueEnd("gold", "earth", 1) - 4, (t) => t * t * (3 - 2 * t)), R = 400 * mix(0.92, 1.03, ramp(f, a - 34, 440)), lon = -30 + f * 0.7, bulge = (p - 0.5) * 2 * R;
  const edge = `M ${CX} ${CY - R} A ${Math.max(1, Math.abs(bulge))} ${R} 0 0 ${bulge > 0 ? 1 : 0} ${CX} ${CY + R}`;
  return (
    <Pic>
      <GoldDefs id="gk" /><Velvet id="gk" />
      <defs><clipPath id="skc"><path d={`${edge} A ${R} ${R} 0 0 1 ${CX} ${CY - R} Z`} /></clipPath><radialGradient id="skh"><stop offset="0.6" stopColor="#FFD75A" stopOpacity={0.7} /><stop offset="1" stopColor="#FFD75A" stopOpacity={0} /></radialGradient></defs>
      <circle cx={CX} cy={CY} r={R * 1.55} fill="url(#skh)" opacity={p} />
      <Globe cx={CX} cy={CY} r={R} lon={lon} lat={14} id="skg" />
      <g clipPath="url(#skc)"><circle cx={CX} cy={CY} r={R} fill="url(#gk-ball)" /><path d={landPath(CX, CY, R, lon, 14)} fill="#FFF0A0" fillOpacity={0.45} stroke="#8E5206" strokeWidth={4} /><path d={landPath(CX - 4, CY - 5, R, lon, 14)} fill="none" stroke="#FFFBE0" strokeWidth={3} opacity={0.75} /><ellipse cx={CX - R * 0.36} cy={CY - R * 0.46} rx={R * 0.32} ry={R * 0.16} transform={`rotate(-38 ${CX - R * 0.36} ${CY - R * 0.46})`} fill="#FFFFFF" opacity={0.42} /></g>
      {p > 0.01 && p < 0.99 ? <><path d={edge} fill="none" stroke="#FFFBE0" strokeWidth={16} /><path d={edge} fill="none" stroke="#FFB020" strokeWidth={34} opacity={0.4} />{new Array(9).fill(0).map((_, i) => { const q = -0.8 + i * 0.2; return <Glint key={i} x={CX + bulge * Math.sqrt(1 - q * q)} y={CY + R * q} r={44 + 30 * Math.sin(f / 2 + i * 2)} o={0.9} rot={f * 4} />; })}</> : null}
      {p > 0.95 ? [[-200, -220], [170, -120], [60, 230]].map(([q, r], i) => <Glint key={i} x={CX + q} y={CY + r} r={110} rot={f * 2} o={clamp01(Math.sin(f / 5 + i * 2))} />) : null}
    </Pic>
  );
};

const Street: React.FC<{ f: number }> = ({ f }) => {
  const M = 112, G = 884, p = ramp(f, cue("gold", "layer") - 6, cue("gold", "meters") + 2, (t) => 1 - (1 - t) ** 2), y = G - 4 * M * p, cam = ramp(f, 430, 500);
  return (
    <Pic>
      <GoldDefs id="gq" />
      <defs><linearGradient id="sks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5DB3DC" /><stop offset="1" stopColor="#FDEBC4" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#sks)" /><Cloud x={360 + f * 0.2} y={150} s={1.1} /><Cloud x={1420 + f * 0.2} y={210} s={0.8} />
      <g transform={`translate(960 884) scale(${mix(1.05, 1, cam)}) translate(-960 -884)`}>
        {["#C96F4A", "#E7C88F", "#8FA8A0", "#D58F78", "#F0DDB8", "#A9584A", "#7F97AE"].map((c, i) => { const x = -80 + i * 300, h = [640, 720, 600, 700, 650, 730, 620][i]; return (
          <g key={i}><rect x={x} y={G - h} width={300} height={h} fill={c} /><rect x={x} y={G - h - 26} width={300} height={30} fill="#5A3E34" /><rect x={x + 288} y={G - h} width={12} height={h} fill="#000" opacity={0.14} />
            {[0, 1, 2].flatMap((r) => [0, 1].map((k) => <g key={`${r}${k}`}><rect x={x + 44 + k * 122} y={G - h + 50 + r * 176} width={86} height={112} rx={5} fill="#FFF8E6" /><rect x={x + 52 + k * 122} y={G - h + 58 + r * 176} width={70} height={96} fill={(i + r + k) % 3 ? "#5D8CA8" : "#FFE39A"} /></g>))}
            <rect x={x + 106} y={G - 190} width={92} height={190} rx={8} fill="#4B2F2A" /></g>); })}
        {/* the gold */}
        {p > 0 ? <g><path d={`M -60 ${y + 6} ${new Array(12).fill(0).map((_, i) => `q 42.5 ${-10 * Math.sin(f / 5 + i) * (1.3 - p)} 85 0 t 85 0`).join(" ")} V ${G + 6} H -60 Z`} fill="url(#gq-goldv)" /><rect x={-60} y={y} width={2100} height={16} fill="#FFFBE0" opacity={0.9} />
          {new Array(18).fill(0).map((_, i) => <path key={i} d={`M ${i * 116 - 40} ${G} L ${i * 116 + 60 + 40 * rnd(`gl${i}`)} ${y + 20}`} stroke="#FFF6C4" strokeWidth={6 + 26 * random(`gm${i}`)} opacity={0.24} />)}
          {[200, 760, 1490].map((x, i) => <Glint key={i} x={x} y={y + 14} r={90} rot={f * 3} o={clamp01(Math.sin(f / 5 + i * 2))} />)}</g> : null}
        <rect x={-60} y={G} width={2100} height={300} fill="#4A4F5C" /><rect x={-60} y={G} width={2100} height={26} fill="#A8A296" />{new Array(12).fill(0).map((_, i) => <rect key={i} x={i * 180} y={1010} width={100} height={12} fill="#F4EFE0" />)}
        {/* double-decker, 4.4 m */}
        <g transform={`translate(${mix(1800, 1130, springAt(f, 428, 18, 70))} ${G + 44})`}><ellipse cx={0} cy={4} rx={560} ry={18} fill="#000" opacity={0.3} />
          <path d={`M -520 -46 V ${-4.4 * M + 24} q 0 -24 24 -24 H 500 q 26 0 30 30 L 540 -46 Z`} fill="#CF2A24" /><rect x={-520} y={-262} width={1056} height={16} fill="#FFF3D8" />
          {new Array(8).fill(0).map((_, i) => <rect key={i} x={-492 + i * 124} y={-450} width={108} height={122} rx={8} fill="#BFE3F0" />)}{new Array(7).fill(0).map((_, i) => <rect key={i} x={-492 + i * 124} y={-222} width={108} height={106} rx={8} fill="#BFE3F0" />)}<rect x={384} y={-226} width={120} height={176} rx={8} fill="#8FC4D8" />
          <rect x={-520} y={-96} width={1058} height={12} fill="#8E1713" />{[-330, 330].map((q) => <g key={q}><circle cx={q} cy={-44} r={52} fill="#1C1F27" /><circle cx={q} cy={-44} r={24} fill="#C9CED6" /></g>)}</g>
        <Person x={470} y={G + 52} h={1.75 * M} pose="lookup" t={f} />
        {/* 4 m gauge */}
        <g opacity={clamp01(p * 3)}><rect x={262} y={y} width={18} height={G - y} fill="#14203A" />{[0, 1, 2, 3, 4].map((m) => (G - m * M >= y - 2 ? <rect key={m} x={240} y={G - m * M - 5} width={62} height={10} fill="#14203A" /> : null))}</g>
      </g>
      <Chip x={271} y={326} size={86} s={springAt(f, cue("gold", "four") + 2, 13, 160)} bg="#14203A" ink="#FFE27A" w={250}>4 m</Chip>
    </Pic>
  );
};

const Things: React.FC<{ f: number }> = ({ f }) => {
  const at = [cue("gold", "ring"), cue("gold", "coin"), cue("gold", "bar")], real = hasPlate("treasure"), sh = ramp(f, cue("gold", "just") - 6, cue("gold", "little") + 8), hit3 = at.map((a) => hit(f, a + 1, 9));
  const up = springAt(f, cue("gold", "just") - 2, 17, 50), [gx, gy] = [430, 520], lab = springAt(f, cue("gold", "left") - 2);
  return (
    <>
      <Pic><GoldDefs id="gh" /><Velvet id="gh" /></Pic>
      <AbsoluteFill style={{ transform: `translate(${mix(0, gx - 960, sh)}px, ${mix(0, gy - 470, sh)}px) scale(${mix(1, 0.022, sh)})`, transformOrigin: "960px 470px", opacity: 1 - ramp(f, 652, 657), borderRadius: 900 * sh, overflow: sh > 0 ? "hidden" : undefined }}>
        {real ? <><Sequence from={cue("gold", "every") - 12} layout="none"><Plate name="treasure" offset={62} rate={0.78} /></Sequence><Pic><defs><mask id="spm"><rect width={W} height={H} fill="#fff" />{SPOTS.map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r * 1.12 * springAt(f, at[i] - 3, 15, 170)} fill="#777" /><circle cx={x} cy={y} r={r * springAt(f, at[i] - 3, 15, 170)} fill="#000" /></g>)}</mask></defs><rect width={W} height={H} fill="#021216" opacity={0.86 * (1 - ramp(f, at[2] + 8, at[2] + 40))} mask="url(#spm)" /></Pic></> : <Pic><GoldDefs id="gi" /><Loot f={f} at={at} id="gi" /></Pic>}
      </AbsoluteFill>
      <Pic>
        <defs><radialGradient id="ghh"><stop offset="0.55" stopColor="#FFC83A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFC83A" stopOpacity={0} /></radialGradient></defs>
        {SPOTS.map(([x, y, r], i) => <g key={i} opacity={hit3[i] * (1 - sh)}><ellipse cx={x} cy={y + 130} rx={r * (1.5 - hit3[i] * 0.6)} ry={60 * (1.5 - hit3[i] * 0.6)} fill="none" stroke="#FFE27A" strokeWidth={8} /></g>)}
        {SPOTS.map(([x, y, r], i) => <Glint key={i} x={x - r * 0.35} y={y - r * 0.45} r={100} rot={f * 2} o={f > at[i] ? (1 - sh) * clamp01(Math.sin((f - at[i]) / 5)) : 0} />)}
        {up > 0 ? <g transform={`translate(${mix(2500, 1270, up)} 490)`}><circle r={640} fill="url(#ghh)" opacity={0.7 + 0.2 * Math.sin(f / 7)} /><circle r={420} fill="url(#gh-ball)" />
          {new Array(9).fill(0).map((_, i) => <path key={i} transform={`rotate(${-24 + 5 * Math.sin(f / 30 + i)})`} d={`M ${-Math.sqrt(1 - ((i - 4) / 4.7) ** 2) * 410} ${(i - 4) * 84} q 210 ${40 * Math.sin(f / 18 + i)} 410 0 t ${Math.sqrt(1 - ((i - 4) / 4.7) ** 2) * 820 - 410} 0`} fill="none" stroke={i % 2 ? "#FFF6C4" : "#A9660C"} strokeWidth={14} opacity={0.35} strokeLinecap="round" />)}
          <ellipse cx={-150} cy={-200} rx={130} ry={66} transform="rotate(-38 -150 -200)" fill="#fff" opacity={0.45} /><T x={0} y={30} size={84} fill="#4A2803" font={serif}>core gold</T></g> : null}
        {f > 648 ? <g><circle cx={gx} cy={gy} r={95 * (1 + 0.08 * Math.sin(f / 6))} fill="url(#ghh)" opacity={0.8} /><path d={`M ${gx - 15} ${gy + 9} l 5 -19 l 15 -5 l 12 12 l -5 16 z`} fill="url(#gh-gold)" stroke="#FFF6C4" strokeWidth={2} /><Glint x={gx - 2} y={gy - 8} r={36 + 14 * Math.sin(f / 4)} rot={f * 3} />
          <circle cx={gx} cy={gy} r={64 + 60 * (1 - clamp01(lab))} fill="none" stroke="#FFFDEB" strokeWidth={6} strokeDasharray="22 14" strokeDashoffset={f} opacity={clamp01(lab)} /><T x={gx} y={gy + 142} size={54} fill="#FFFFFF" font={serif} o={clamp01(lab)}>all our gold</T></g> : null}
      </Pic>
    </>
  );
};

export const Gold: React.FC = () => {
  const f = useCurrentFrame(), a = cue("gold", "when") - 12, b = cue("gold", "by") - 8, c = cue("gold", "in", 1) - 10, d = cue("gold", "every") - 12, ez = (t: number) => t * t;
  return (
    <>
      {f < a + 20 ? <Torch f={f} /> : null}
      {f >= a && f < b + 18 ? <Iris x={930} y={480} r={ramp(f, a, a + 18, ez) * 1400}><Sink f={f} /></Iris> : null}
      {f >= b && f < c + 18 ? <Iris x={CX} y={CY} r={ramp(f, b, b + 16, ez) * 1400}><Skin f={f} /></Iris> : null}
      {f >= c && f < d + 18 ? <Iris x={CX} y={CY} r={ramp(f, c, c + 16, ez) * 1400}><Street f={f} /></Iris> : null}
      {f >= d ? <Iris x={520} y={470} r={ramp(f, d, d + 16, ez) * 1900}><Things f={f} /></Iris> : null}
    </>
  );
};
