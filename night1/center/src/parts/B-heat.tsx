import React, { useMemo } from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { EarthCut, depthR } from "../../../../templates/remotion/EarthCut";
import { hit, hits, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Chip, Fill, Motes, Stage, curve, poly, rockPath } from "./B-kit";

const c = (p: string, n = 0) => cue("heat", p, n), e = (p: string, n = 0) => cueEnd("heat", p, n);
const T = {
  heat: c("heat"), from1: e("come from"), about: c("about half"), half: e("about half"), left: c("left over"), four: c("four and a half"), years: e("billion years"),
  most: c("most of the rest"), rest: c("rest"), radio: c("radioactive"), elem: c("elements"), elem1: e("elements"), slowly: c("slowly"), breaking: c("breaking"), apart: c("apart"),
  so: c("so the ground"), under: c("under you"), warm: c("warm"), day: c("the day"), made: c("made"), and: c("and we've"), very: c("very"), long: c("long"), fall: c("to fall"),
};
const EMB = "#D8401C", GOLD = "#F5AE2E", INK = "#3A1610", lin = (t: number) => t;
const EX = 560, EY = 440, ER = 320;

/** The bar starts further right while it is empty, then makes room for its labels. */
const side = (f: number) => 250 * (1 - ramp(f, T.about - 12, T.half - 4));

// ---- the heat bar: a glass tube that fills in two halves
const BX = 1110, BW = 140, BY = 160, BH = 700;
const Bar: React.FC<{ f: number }> = ({ f }) => {
  const a = 0.5 * ramp(f, T.about, T.left, Easing.inOut(Easing.quad)), b = 0.45 * ramp(f, T.rest - 4, T.elem1, Easing.inOut(Easing.quad)), inn = springAt(f, 14, 15, 110);
  const y = (q: number) => BY + BH * (1 - q), wob = (q: number, k: number) => Array.from({ length: 9 }, (_, i) => `L${BX + (i * BW) / 8} ${(y(q) + 6 * Math.sin(i * 1.1 + f / 6 + k)).toFixed(1)}`).join("");
  return (
    <Stage style={{ transform: `translate(${side(f)}px, ${(1 - inn) * 1000}px)` }}>
      <defs>
        <clipPath id="htB"><rect x={BX} y={BY} width={BW} height={BH} rx={70} /></clipPath>
        <linearGradient id="htG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0.15" /><stop offset="0.22" stopColor="#FFF" stopOpacity="0.7" /><stop offset="0.34" stopColor="#FFF" stopOpacity="0.08" /><stop offset="1" stopColor="#3A1610" stopOpacity="0.28" /></linearGradient>
      </defs>
      <rect x={BX - 14} y={BY - 2} width={BW + 28} height={BH + 32} rx={84} fill={INK} opacity={0.22} />
      <rect x={BX - 14} y={BY - 14} width={BW + 28} height={BH + 28} rx={84} fill="#FFF8E8" stroke={INK} strokeWidth={7} />
      <g clipPath="url(#htB)">
        <rect x={BX} y={BY} width={BW} height={BH} fill="#E9CFA6" />
        {b > 0 ? <path d={`M${BX} ${y(0.49)}${wob(0.5 + b, 1)}L${BX + BW} ${y(0.49)}Z`} fill={GOLD} /> : null}
        {a > 0 ? <path d={`M${BX} ${y(-0.05)}${wob(a, 0)}L${BX + BW} ${y(-0.05)}Z`} fill={EMB} /> : null}
        {Array.from({ length: 16 }, (_, i) => { const lvl = a + b, q = ((f / (70 + 40 * random(`bb${i}`)) + random(`bc${i}`)) % 1) * lvl; return lvl > 0.04 ? <circle key={i} cx={BX + 18 + 104 * random(`bd${i}`)} cy={y(q)} r={5 + 7 * random(`be${i}`)} fill="#FFF1C0" opacity={0.5 * (1 - q / lvl)} /> : null; })}
        <rect x={BX} y={BY} width={BW} height={BH} fill="url(#htG)" />
      </g>
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={BX - 14} x2={BX - 14 + (i === 5 ? 46 : 26)} y1={y(i / 10)} y2={y(i / 10)} stroke={INK} strokeWidth={i === 5 ? 9 : 5} opacity={i % 10 ? 1 : 0} />)}
    </Stage>
  );
};

// ---- beat 1 and 2: the section glows, then turns back into the young Earth under fire
const HITS = [T.half + 4, T.left + 6, 128, 141, 153, T.four, 180, 193, 207, 219].map((at, i) => { const a = -Math.PI * (0.04 + 0.92 * ((i * 0.382 + 0.2) % 1)), v = a + 0.5 * (random(`ha${i}`) - 0.5); return { at, a, v, r: 17 + 22 * random(`hr${i}`) }; });
const PLATES = Array.from({ length: 30 }, (_, i) => ({ x: random(`px${i}`) * 900, y: (random(`py${i}`) - 0.5) * 640, r: 36 + 66 * random(`pr${i}`) }));
const Origin: React.FC<{ f: number }> = ({ f }) => {
  const mv = ramp(f, 0, 22), cx = mix(470, EX, mv) + 0.36 * side(f) * mv, cy = mix(480, EY, mv), r = mix(330, ER, mv), young = ramp(f, T.from1 - 6, T.about + 14, Easing.inOut(Easing.quad)), bg = ramp(f, 1, 18, Easing.inOut(Easing.quad));
  const quake = hits(f, HITS.map((h) => h.at), 4), sx = quake * 9 * Math.sin(f * 2.7), sy = quake * 7 * Math.cos(f * 2.1), zoom = ramp(f, T.most - 6, T.most + 16, Easing.in(Easing.cubic)), z = 1 + 7 * zoom;
  return (
    <>
      <Fill bg="radial-gradient(circle at 40% 45%, #D8782E 0%, #7A3A1C 60%, #3A1A10 100%)" />
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${mix(334, 1900, bg)}px at ${cx}px ${cy}px)`, background: "radial-gradient(circle at 29% 42%, #FFF9E6 0%, #FCE3B4 42%, #EDB06A 100%)" }} />
      <Stage>
        <defs>
          <radialGradient id="htY" cx="0.4" cy="0.35" r="0.72"><stop offset="0" stopColor="#FFD766" /><stop offset="0.5" stopColor="#F2701E" /><stop offset="1" stopColor="#A81E12" /></radialGradient>
          <radialGradient id="htS" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stopColor="#FFF" stopOpacity="0.25" /><stop offset="0.5" stopColor="#FFF" stopOpacity="0" /><stop offset="1" stopColor="#3A0808" stopOpacity="0.65" /></radialGradient>
          <radialGradient id="htH"><stop offset="0.55" stopColor="#FF7A1E" stopOpacity="0.6" /><stop offset="1" stopColor="#FF9A3A" stopOpacity="0" /></radialGradient>
          <radialGradient id="htI"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.45" stopColor="#FFD24A" stopOpacity="0.9" /><stop offset="1" stopColor="#FF7A1E" stopOpacity="0" /></radialGradient>
          <clipPath id="htE"><circle cx={cx} cy={cy} r={r} /></clipPath>
        </defs>
        <g transform={`translate(${sx + cx} ${sy + cy}) scale(${z}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={r * (1.5 + 0.03 * Math.sin(f / 9))} fill="url(#htH)" opacity={0.75} />
          {/* dust belt of the young solar system, behind and in front of the planet */}
          {Array.from({ length: 70 }, (_, i) => { const a = random(`da${i}`) * TAU + f / (90 + 60 * random(`db${i}`)), q = 1.35 + 0.75 * random(`dq${i}`), x = cx + Math.cos(a) * r * q * 1.15, y = cy + Math.sin(a) * r * q * 0.3 - Math.cos(a) * 90; return Math.sin(a) < 0 ? <path key={i} transform={`translate(${x} ${y}) rotate(${f * 2 + i * 40})`} d={rockPath(`dr${i % 9}`, 5 + 11 * random(`ds${i}`), 6)} fill={i % 3 ? "#A9582A" : "#7A2A18"} opacity={young * 0.8} /> : null; })}
          {/* heat streaming off */}
          {Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU + 0.1, k = ((f + 60 * random(`w${i}`)) % 46) / 46, r0 = r + 12 + 150 * k, p = Array.from({ length: 7 }, (_, j) => { const d = r0 + j * 15, s = 11 * Math.sin(j * 1.15 - f / 4 + i); return [cx + Math.cos(a) * d - Math.sin(a) * s, cy + Math.sin(a) * d + Math.cos(a) * s]; }); return <path key={i} d={curve(p)} fill="none" stroke={i % 2 ? "#E8501E" : "#F59A2A"} strokeWidth={13} strokeLinecap="round" opacity={0.75 * Math.sin(k * Math.PI) * ramp(f, 12, 30) * (1 - 0.6 * young)} />; })}
          {young < 1 ? <g opacity={1}><EarthCut cx={cx} cy={cy} r={r} id="htC" glow={0.75 + 0.15 * Math.sin(f / 7)} crustPx={9} /><circle cx={cx} cy={cy} r={r} fill="none" stroke="#FFE7C0" strokeWidth={5} /></g> : null}
          {young > 0 ? <g opacity={young}>
            <circle cx={cx} cy={cy} r={r} fill="url(#htY)" />
            <g clipPath="url(#htE)">
              {PLATES.map((p, i) => { const x = ((p.x + f * 1.1) % 900) - 450, q = Math.sqrt(Math.max(0.05, 1 - (x / 460) ** 2)); return <path key={i} transform={`translate(${cx + x * 0.86} ${cy + p.y}) scale(${q} 1)`} d={rockPath(`pp${i}`, p.r, 9, 0.35)} fill={i % 3 ? "#6E1E14" : "#8E2C18"} stroke="#FFC24A" strokeWidth={5} opacity={0.82} />; })}
              {HITS.map((h, i) => { const k = f - h.at; return k >= 0 && k < 60 ? <circle key={i} cx={cx + Math.cos(h.a) * r * 0.93} cy={cy + Math.sin(h.a) * r * 0.93} r={h.r * (1.5 + 2.6 * ramp(k, 0, 9, Easing.out(Easing.quad)))} fill="url(#htI)" opacity={1 - ramp(k, 14, 60)} /> : null; })}
            </g>
            <circle cx={cx} cy={cy} r={r + 1} fill="url(#htS)" />
          </g> : null}
          {f < T.most + 8 ? HITS.map((h, i) => {
            const k = f - h.at, ix = cx + Math.cos(h.a) * r, iy = cy + Math.sin(h.a) * r;
            if (k < 0 && k > -24) { const d = -k * 31, x = ix + Math.cos(h.v) * d, y = iy + Math.sin(h.v) * d; return <g key={i}><path d={`M${x - Math.sin(h.v) * h.r * 0.8} ${y + Math.cos(h.v) * h.r * 0.8}L${x + Math.cos(h.v) * 230} ${y + Math.sin(h.v) * 230}L${x + Math.sin(h.v) * h.r * 0.8} ${y - Math.cos(h.v) * h.r * 0.8}Z`} fill="#F2701E" opacity={0.6} /><path transform={`translate(${x} ${y}) rotate(${f * 11})`} d={rockPath(`hr${i}`, h.r * 1.25, 9)} fill="#6B3A2A" stroke="#FFD27A" strokeWidth={5} /></g>; }
            return k >= 0 && k < 26 ? <g key={i} opacity={1 - k / 26}>
              <circle cx={ix} cy={iy} r={h.r * (1 + k * 0.24)} fill="none" stroke="#E8501E" strokeWidth={12 * (1 - k / 26)} />
              {Array.from({ length: 11 }, (_, j) => { const a = h.a + (random(`q${i}${j}`) - 0.5) * 2.4, v = 6 + 10 * random(`qq${i}${j}`); return <circle key={j} cx={ix + Math.cos(a) * v * k} cy={iy + Math.sin(a) * v * k + 0.25 * k * k} r={5 + 6 * random(`qr${i}${j}`)} fill={j % 2 ? "#F2701E" : "#FFC23C"} stroke="#A81E12" strokeWidth={2} />; })}
              <circle cx={ix} cy={iy} r={74 * hit(f, h.at, 3)} fill="#FFFBE6" />
            </g> : null;
          }) : null}
        </g>
      </Stage>
    </>
  );
};

// ---- beat 3: inside the rock, a heavy atom throws out bits of itself
const NX = 540, NY = 440, DEC = [T.radio - 6, T.elem + 4, T.slowly + 6, T.breaking + 2, T.apart + 6];
const BALLS = Array.from({ length: 62 }, (_, i) => { const a = i * 2.39996, q = 21 * Math.sqrt(i + 0.4); return { x: Math.cos(a) * q, y: Math.sin(a) * q, p: random(`np${i}`) > 0.56 }; });
const Ball: React.FC<{ x: number; y: number; p: boolean; r?: number }> = ({ x, y, p, r = 27 }) => <g><circle cx={x} cy={y} r={r} fill={p ? "url(#htP)" : "url(#htN)"} stroke={INK} strokeWidth={r * 0.11} /><circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.22} fill="#FFF" opacity={0.75} /></g>;
const Atoms: React.FC<{ f: number }> = ({ f }) => {
  const grains = useMemo(() => Array.from({ length: 104 }, (_, i) => ({ x: (i % 13) * 160 - 10 + 50 * random(`gx${i}`), y: Math.floor(i / 13) * 152 + 10 + 46 * random(`gy${i}`), d: rockPath(`gr${i}`, 116, 8, 0.3), c: ["#E9B06A", "#DB9048", "#F3CB8C", "#CB7434", "#E2A05A"][Math.floor(random(`gc${i}`) * 5)] })), []);
  const warm = ramp(f, T.radio, T.apart + 16, lin), fl = hits(f, DEC, 7), n = DEC.filter((d) => f >= d).length, next = DEC.find((d) => d > f) ?? 9999, shiver = 1.2 + 6 * ramp(f, next - 11, next, lin);
  return (
    <Stage>
      <defs>
        <radialGradient id="htP" cx="0.36" cy="0.32"><stop offset="0" stopColor="#FF8A5A" /><stop offset="1" stopColor="#C22E16" /></radialGradient>
        <radialGradient id="htN" cx="0.36" cy="0.32"><stop offset="0" stopColor="#FFF3D6" /><stop offset="1" stopColor="#D9A85E" /></radialGradient>
        <radialGradient id="htW"><stop offset="0" stopColor="#FFF0A8" stopOpacity="1" /><stop offset="0.4" stopColor="#FF8A2A" stopOpacity="0.7" /><stop offset="1" stopColor="#FF5A1E" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#8E3E1C" />
      {grains.map((g, i) => { const d = Math.hypot(g.x - NX, g.y - NY), w = hits(f, DEC.map((t) => t + d / 42), 8); return <g key={i} transform={`translate(${g.x + w * 5 * Math.sin(f * 2 + i)} ${g.y + w * 5 * Math.cos(f * 2.4 + i)})`}><path d={g.d} fill={g.c} stroke="#8E3E1C" strokeWidth={7} strokeLinejoin="round" /><path d={g.d} fill="#FF6A1E" opacity={0.12 + 0.3 * warm + 0.4 * w} /><path d="M-50 -34L-8 -52M-58 -8L-46 -22" stroke="#FFF6DC" strokeWidth={6} strokeLinecap="round" opacity={0.4} /></g>; })}
      {/* the same thing happens all through the rock */}
      {[[170, 160], [900, 180], [210, 760], [860, 790], [1480, 880], [1700, 180], [1660, 420]].map(([x, y], i) => { const per = 40 + 11 * (i % 4), k = (f + i * 17) % per, a = random(`sa${i}${Math.floor((f + i * 17) / per)}`) * TAU, h = hit(k, 0, 8); return <g key={i}><circle cx={x} cy={y} r={100 + 60 * h} fill="url(#htW)" opacity={0.45 + 0.5 * h} /><g transform={`translate(${x} ${y}) scale(0.42)`}>{BALLS.slice(0, 22).reverse().map((b, j) => <Ball key={j} {...b} />)}</g>{k < 24 ? <g opacity={1 - k / 24}><path d={`M${x + Math.cos(a) * 40} ${y + Math.sin(a) * 40}L${x + Math.cos(a) * (50 + k * 8)} ${y + Math.sin(a) * (50 + k * 8)}`} stroke="#FFF3B0" strokeWidth={8} strokeLinecap="round" /><circle cx={x + Math.cos(a) * (50 + k * 8)} cy={y + Math.sin(a) * (50 + k * 8)} r={12} fill="#FFFBE0" stroke="#C22E16" strokeWidth={4} /></g> : null}</g>; })}
      <circle cx={NX} cy={NY} r={330 + 60 * warm + 130 * fl} fill="url(#htW)" opacity={0.75 + 0.25 * fl} />
      {DEC.map((d, i) => { const k = (f - d) / 26; return k > 0 && k < 1 ? <circle key={i} cx={NX} cy={NY} r={170 + 560 * k} fill="none" stroke="#FFF3B0" strokeWidth={20 * (1 - k)} opacity={1 - k} /> : null; })}
      <g transform={`translate(${NX} ${NY}) scale(${springAt(f, T.most - 6, 15, 120) * (1 + 0.1 * fl)})`}>
        {BALLS.slice(0, 62 - n * 4).reverse().map((b, i) => <Ball key={62 - i} p={b.p} x={b.x + shiver * Math.sin(f * 1.9 + i * 2)} y={b.y + shiver * Math.cos(f * 2.3 + i * 3)} />)}
      </g>
      {/* each break throws out a clump of four, trailing light */}
      {DEC.map((d, i) => { const k = f - d, a = [-0.6, 2.7, -2.4, 0.35, -1.35][i], q = 150 + 17 * k, x = NX + Math.cos(a) * q, y = NY + Math.sin(a) * q; return k >= 0 && k < 44 ? <g key={i} opacity={1 - ramp(k, 30, 44)}><path d={`M${x - Math.sin(a) * 30} ${y + Math.cos(a) * 30}L${x - Math.cos(a) * Math.min(260, 17 * k)} ${y - Math.sin(a) * Math.min(260, 17 * k)}L${x + Math.sin(a) * 30} ${y - Math.cos(a) * 30}Z`} fill="#FFF3B0" opacity={0.85} /><g transform={`translate(${x} ${y}) rotate(${k * 9})`}><Ball x={-17} y={-17} p /><Ball x={17} y={-17} p={false} /><Ball x={-17} y={17} p={false} /><Ball x={17} y={17} p /></g></g> : null; })}
      <circle cx={NX} cy={NY} r={210 * hits(f, DEC, 2.4)} fill="#FFFBE0" opacity={0.85} />
    </Stage>
  );
};

// ---- beat 4: bare feet on grass, the glow climbs up from below
const G = 520;
const Foot: React.FC<{ x: number; y: number; s?: number; dark?: boolean; wig: number }> = ({ x, y, s = 1, dark, wig }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-92 -700L-84 -250C-82 -190 -92 -140 -104 -92C-120 -40 -108 0 -66 4L250 6C300 8 330 -6 326 -34C322 -60 292 -70 262 -78C190 -96 120 -128 92 -190C84 -230 92 -300 104 -700Z" fill={dark ? "#B87650" : "url(#htF)"} stroke="#7E4528" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-60 -96a26 30 0 0 1 40 -6M150 -92q30 26 82 34" stroke="#8E5638" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${218 + i * 24} -8q-6 -18 4 -34`} stroke="#8E5638" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />)}
    <g transform={`rotate(${-9 * wig} 262 -30)`}><path d="M262 -78C312 -78 352 -58 352 -28C352 2 316 8 262 6Z" fill={dark ? "#B87650" : "#EBB08A"} stroke="#7E4528" strokeWidth={6} strokeLinejoin="round" /><path d="M318 -64Q350 -56 347 -32L324 -38Z" fill="#FFE9DC" stroke="#A8664A" strokeWidth={4} /></g>
    <path d="M-124 -720H132L118 -372Q0 -346 -110 -372Z" fill={dark ? "#212B42" : "#2E3A55"} stroke="#171B26" strokeWidth={6} /><path d="M-111 -408Q0 -382 119 -408L118 -372Q0 -346 -110 -372Z" fill={dark ? "#33415A" : "#465778"} stroke="#171B26" strokeWidth={5} />
  </g>
);
const LAY = [[0, "#7A4A28"], [70, "#A4623A"], [170, "#BE5A2A"], [290, "#D8521E"], [420, "#F07A24"]] as const;
const Feet: React.FC<{ f: number }> = ({ f }) => {
  const up = ramp(f, T.so, T.warm + 4, Easing.inOut(Easing.quad)), edge = (y: number, k: number) => Array.from({ length: 25 }, (_, i) => [i * 84 - 40, G + y + (y ? 12 : 5) * Math.sin(i * 0.7 + k * 1.9)]);
  const blade = (i: number, front: boolean) => { const x = i * 19 + 12 * random(`gb${front}${i}`), h = (front ? 34 : 52) + 34 * random(`gh${front}${i}`), s = 9 * Math.sin(f / 13 + i * 0.5) + 14 * (random(`gs${i}`) - 0.5), y = G + (front ? 16 : 4); return <path key={i} d={`M${x - 6} ${y}Q${x} ${y - h * 0.6} ${x + s} ${y - h}Q${x + 5} ${y - h * 0.5} ${x + 7} ${y}Z`} fill={(front ? ["#5BAA4E", "#78C05A", "#4E9A46"] : ["#3F8A3E", "#357A3A", "#4E9A46"])[i % 3]} />; };
  return (
    <Stage>
      <defs>
        <linearGradient id="htK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9BE" /><stop offset="0.48" stopColor="#FFC988" /></linearGradient>
        <linearGradient id="htF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9AE88" /><stop offset="0.75" stopColor="#E2A37C" /><stop offset="1" stopColor="#F08A4A" /></linearGradient>
        <radialGradient id="htU" gradientUnits="userSpaceOnUse" cx={900} cy={1250} r={mix(320, 860, up)}><stop offset="0" stopColor="#FFF6C0" /><stop offset="0.35" stopColor="#FFC23C" stopOpacity="0.9" /><stop offset="0.7" stopColor="#FF7A1E" stopOpacity="0.55" /><stop offset="1" stopColor="#FF5A1E" stopOpacity="0" /></radialGradient>
        <clipPath id="htL"><path d={poly([...edge(0, 0), [2000, 1200], [-40, 1200]])} /></clipPath>
      </defs>
      <rect width={1920} height={1080} fill="url(#htK)" />
      <circle cx={1520} cy={250} r={105} fill="#FFF8DC" /><circle cx={1520} cy={250} r={165 + 6 * Math.sin(f / 11)} fill="#FFF8DC" opacity={0.35} />
      <path d={curve([[-40, 440], [260, 330], [560, 420], [900, 350], [1240, 430], [1600, 360], [1960, 430]]) + "L1960 560L-40 560Z"} fill="#E8A860" /><path d={curve([[-40, 480], [300, 430], [700, 480], [1100, 420], [1500, 470], [1960, 420]]) + "L1960 560L-40 560Z"} fill="#A9A04A" />
      {Array.from({ length: 102 }, (_, i) => blade(i, false))}
      {LAY.map(([y, col], i) => <path key={i} d={poly([...edge(y, i), [2000, 1200], [-40, 1200]])} fill={col} />)}
      <g clipPath="url(#htL)">
        {Array.from({ length: 74 }, (_, i) => <path key={i} transform={`translate(${random(`fx${i}`) * 1920} ${G + 24 + 560 * random(`fy${i}`)})`} d={rockPath(`fr${i}`, 9 + 20 * random(`fs${i}`), 7)} fill={i % 2 ? "#5A2A14" : "#FFD9A0"} opacity={0.25} />)}
        <rect width={1920} height={1080} fill="url(#htU)" />
        {/* warmth climbing towards the soles */}
        {Array.from({ length: 6 }, (_, i) => { const k = ((f - T.so) / 62 + i / 6) % 1, r = 230 + 520 * k; return f > T.so ? <circle key={i} cx={900} cy={1250} r={r} fill="none" stroke="#FFF1B0" strokeWidth={22 - 12 * k} opacity={0.75 * Math.sin(Math.PI * k) * up} /> : null; })}
        {[-430, -250, 260, 440, 620, -620].map((dx, i) => { const y = 930 - ((f * 2.6 + i * 67) % 330), p = Array.from({ length: 7 }, (_, j) => [900 + dx + 13 * Math.sin(j * 1.1 + f / 6 + i), y - j * 17]); return <g key={i} opacity={up * Math.min(1, (930 - y) / 60, (y - 590) / 60 + 0.2)}><path d={curve(p)} fill="none" stroke="#FFF6D0" strokeWidth={15} strokeLinecap="round" /></g>; })}
      </g>
      <Foot x={690} y={G + 2} s={0.94} dark wig={0} />
      <Foot x={850} y={G + 14} wig={Math.max(0, Math.sin((f - T.warm) / 5)) * ramp(f, T.warm - 4, T.warm + 4) * (1 - ramp(f, T.made, T.made + 10))} />
      <ellipse cx={890} cy={G + 22} rx={mix(120, 330, up)} ry={20} fill="#FFB23C" opacity={0.75 * ramp(f, T.warm - 14, T.warm)} />
      {Array.from({ length: 102 }, (_, i) => blade(i, true))}
      <Motes seed="ft" f={f} n={34} dy={-2.2} color="#FFF3B8" size={6} opacity={0.9 * up} />
    </Stage>
  );
};

// ---- beat 5: the long way down, with a true-scale slice of the Earth beside it
const wall = (s: string) => Array.from({ length: 13 }, (_, i) => 46 * random(`${s}${i % 12}`));
const WL = wall("wl"), WR = wall("wr"), PER = 1320, SX = 1330, ST = 120, SH = 760;
const Shaft: React.FC<{ f: number }> = ({ f }) => {
  const k = f - T.and, off = -((k * 34 + 0.35 * k * k) % PER), far = -((k * 13) % PER);
  const tile = (w: number[], x: number, dir: number, o: number) => Array.from({ length: 25 }, (_, i) => [x + dir * w[i % 12], o + (i * PER) / 12]);
  const dep = depthR(SH, 70), wd = 0.24, q = (r: number, a: number) => [SX + Math.sin(a) * r, ST + SH - Math.cos(a) * r];
  const wedge = (r: number) => poly([[SX, ST + SH], ...Array.from({ length: 9 }, (_, i) => q(r, -wd + (i * wd) / 4))]);
  const s = springAt(f, T.and + 8, 16, 110), pulse = (k % 24) / 24, dim = ramp(f, T.very - 2, T.fall, Easing.inOut(Easing.quad));
  return (
    <Stage>
      <defs>
        <linearGradient id="htD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A1A14" /><stop offset="0.55" stopColor="#B83A18" /><stop offset="1" stopColor="#FFC24A" /></linearGradient>
        <linearGradient id="htR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9582A" /><stop offset="1" stopColor="#D8702A" /></linearGradient>
        <radialGradient id="htO"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.4" stopColor="#FFD766" stopOpacity="0.8" /><stop offset="1" stopColor="#FF8A2A" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#htD)" />
      <ellipse cx={500} cy={1120} rx={520} ry={420 + 14 * Math.sin(f / 6)} fill="url(#htO)" />
      <path d={poly([[0, -20], ...tile(WR, 190, 1.4, far).slice(0, 25), [0, 2700]])} fill="#7A2A18" opacity={0.7} /><path d={poly([[1100, -20], ...tile(WL, 800, -1.4, far), [1100, 2700]])} fill="#7A2A18" opacity={0.7} />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={170 + 650 * random(`sl${i}`)} y={((random(`sm${i}`) * 1500 - k * (50 + 30 * random(`sn${i}`))) % 1500 + 1500) % 1500 - 260} width={4 + 4 * random(`so${i}`)} height={250} rx={3} fill="#FFE2A0" opacity={0.45} />)}
      {[0, 1].map((side) => { const pts = side ? tile(WR, 850, -1, off) : tile(WL, 120, 1, off), x0 = side ? 1960 : -40; return <g key={side}>
        <path d={poly([[x0, off], ...pts, [x0, off + 2 * PER]])} fill="url(#htR)" stroke="#4A160C" strokeWidth={9} strokeLinejoin="round" />
        {side ? Array.from({ length: 16 }, (_, i) => { const y = off + (i * PER) / 8; return y > -120 && y < 1180 ? <path key={`b${i}`} d={curve(Array.from({ length: 9 }, (_, j) => [860 + j * 140, y + 30 * Math.sin(j * 0.9 + (i % 8) * 1.7)]))} fill="none" stroke={["#7A2A18", "#F0A04A", "#8E3E1C", "#E07A34"][i % 4]} strokeWidth={[46, 12, 26, 20][i % 4]} opacity={0.4} /> : null; }) : null}
        {[0, 1].map((t) => Array.from({ length: side ? 34 : 9 }, (_, i) => { const y = off + t * PER + PER * random(`wy${side}${i}`); return y > -60 && y < 1140 ? <path key={`${t}${i}`} transform={`translate(${side ? 900 + 1000 * random(`wx${i}`) : 95 * random(`wz${i}`)} ${y})`} d={rockPath(`wp${side}${i}`, 14 + 34 * random(`ws${i}`), 8)} fill={i % 3 ? "#7A2A18" : "#FFC24A"} opacity={i % 3 ? 0.45 : 0.6} /> : null; }))}
        <path d={poly(pts, false)} fill="none" stroke="#FFB23C" strokeWidth={5} opacity={0.8} transform={`translate(${side ? 12 : -12} 0)`} />
      </g>; })}
      <Person x={490 + 26 * Math.sin(f / 15)} y={mix(200, 620, springAt(f, T.and - 3, 20, 55)) + 12 * Math.sin(f / 9)} h={330} pose="fall" t={f * 1.6} rot={12 * Math.sin(f / 16)} />
      {/* slice from the surface to the centre, true scale */}
      <g opacity={Math.min(1, s * 2)} transform={`translate(0 ${(1 - s) * 140})`}>
        <path d={wedge(SH + 16)} fill={INK} opacity={0.35} transform="translate(12 16)" />
        <path d={wedge(SH)} fill="#5B4636" stroke="#FFF6D8" strokeWidth={16} strokeLinejoin="round" /><path d={wedge(SH - 6)} fill="#C8501E" /><path d={wedge(depthR(SH, 670))} fill="#A93A22" /><path d={wedge(depthR(SH, 2890))} fill="#F2A32B" /><path d={wedge(depthR(SH, 5150))} fill="#FFF3CF" />
        <path d={poly(Array.from({ length: 9 }, (_, i) => q(SH + 4, -wd + (i * wd) / 4)), false)} stroke="#4E9A46" strokeWidth={14} fill="none" />
        <path d={`M${SX} ${ST + SH - dep}V${mix(ST + SH - dep, ST + SH - 14, dim)}`} stroke={INK} strokeWidth={18} strokeLinecap="round" opacity={dim > 0 ? 1 : 0} /><path d={`M${SX} ${ST + SH - dep}V${mix(ST + SH - dep, ST + SH - 14, dim)}`} stroke="#FFFFFF" strokeWidth={9} strokeDasharray="24 16" strokeDashoffset={-f} opacity={dim > 0 ? 1 : 0} />
        <circle cx={SX} cy={ST + SH - dep} r={20 + 46 * pulse} fill="none" stroke="#FFF" strokeWidth={8 * (1 - pulse)} />
        <circle cx={SX} cy={ST + SH - dep} r={19} fill="#F26B2A" stroke="#FFF" strokeWidth={7} />
        <circle cx={SX} cy={ST + SH} r={16 + 10 * hit(f, T.fall, 8)} fill={EMB} stroke="#FFF" strokeWidth={7} />
      </g>
    </Stage>
  );
};

export const Heat: React.FC = () => {
  const f = useCurrentFrame();
  const S1 = T.most + 4, S2 = T.so - 6, S3 = T.and - 6, io = Easing.inOut(Easing.cubic);
  const into = ramp(f, S1, S1 + 14, io), rise = ramp(f, S2, S2 + 14, io), drop = ramp(f, S3, S3 + 14, io), gone = S2 - 2;
  return (
    <>
      {f < S1 + 14 ? <Origin f={f} /> : null}
      {f >= S1 && f < S2 + 14 ? <div style={{ position: "absolute", inset: 0, clipPath: `circle(${into * 1650}px at ${EX}px ${EY}px)`, transform: `translateY(${rise * 1080}px)` }}><Atoms f={f} /></div> : null}
      {f < S2 + 14 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise * 1080}px)` }}><Bar f={f} /></div> : null}
      <Chip x={1180 + side(f)} y={92} at={T.heat - 16} out={gone} size={52} fg="#FFF6D8" bg={INK}>{"EARTH'S HEAT"}</Chip>
      <Chip x={1180 + side(f)} y={510} at={T.heat} out={T.about - 4} size={190} serif fg="#9E1C0C">?</Chip>
      <Chip x={1310} y={580} at={T.half - 6} out={gone} size={120} align="left" fg="#FFFFFF" bg="#B32E12">~50%</Chip>
      <Chip x={1310} y={720} at={T.left} out={gone} size={72} align="left" fg="#FFF6D8" bg={INK}>LEFT OVER</Chip>
      <Chip x={EX} y={864} at={T.four - 2} out={T.most - 4} size={84} fg={INK} bg="#FFD23C">{`${(4.5 * ramp(f, T.four - 2, T.years - 3, Easing.out(Easing.quad))).toFixed(1)} billion years`}</Chip>
      <Chip x={1310} y={310} at={T.radio - 2} out={gone} size={43} align="left" track="0.01em" fg={INK} bg={GOLD}>RADIOACTIVE ROCK</Chip>
      <Chip x={NX} y={790} at={T.elem} out={gone} size={64} fg="#FFF6D8" bg={INK}>URANIUM</Chip>
      {f >= S2 && f < S3 + 14 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${(rise - 1) * 1080 - drop * 1080}px)` }}><Feet f={f} /></div> : null}
      <Chip x={1425} y={740} at={T.warm - 2} out={S3} size={92} fg="#FFFFFF" bg="#8E1E10">STILL WARM</Chip>
      {f >= S3 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - drop) * 1080}px)` }}><Shaft f={f} /></div> : null}
      <Chip x={1190} y={158} at={T.and + 12} size={52} align="right" fg="#FFFFFF" bg={INK}>YOU</Chip>
      <Chip x={1400} y={600} at={T.very} size={62} align="left" fg={INK} bg="#FFD23C">6,300 km</Chip>
      <Chip x={1400} y={688} at={T.long} size={48} align="left" fg="#FFFFFF" bg={INK}>TO GO</Chip>
      <Chip x={1270} y={880} at={T.fall - 14} size={56} align="right" fg="#FFFFFF" bg="#8E1E10">CENTER</Chip>
    </>
  );
};
