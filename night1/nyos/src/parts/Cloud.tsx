import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CaptionShade, Plate } from "../../../../templates/remotion/Film";
import { cue, cueEnd } from "../film";
import { Big, Chip, clamp01, curve, Full, Hut, lerpC, Mist, MistWipe, mix, NightSky, P2, Puff, ramp, random, rnd, springAt, TAU, Tree } from "./common";

const c = (p: string) => cue("cloud", p), e = (p: string) => cueEnd("cloud", p);
const lin = (t: number) => t;
const Hills: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M -60 ${y + 60} L 90 ${y - 90} L 240 ${y - 20} L 420 ${y - 170} L 590 ${y - 60} L 780 ${y - 140} L 940 ${y - 10} L 1140 ${y - 110} L 1140 2000 L -60 2000 Z`} fill="#31597F" />
    <path d={`M -60 ${y + 130} C 160 ${y + 10} 330 ${y + 150} 540 ${y + 90} C 760 ${y + 20} 900 ${y + 140} 1140 ${y + 50} L 1140 2000 L -60 2000 Z`} fill="#1D4260" />
  </g>
);

/* ---------- 2: invisible, heavier than air */
const LUMP: [number, number, number][] = [[250, 640, 120], [380, 540, 150], [540, 470, 170], [700, 540, 155], [840, 640, 120], [330, 700, 110], [540, 680, 150], [750, 700, 115]];
const Heavy: React.FC<{ f: number }> = ({ f }) => {
  const inv = c("invisible"), hv = c("heavier"), v = ramp(f, inv - 2, inv + 20), s = springAt(f, hv - 14, 16, 130), a = -15 * springAt(f, hv + 1, 7, 60), R = 300;
  const outline = curve([[128, 700], [140, 580], [240, 520], [250, 430], [360, 385], [430, 305], [560, 290], [680, 330], [740, 400], [840, 430], [870, 530], [960, 600], [945, 720], [850, 800], [700, 812], [540, 835], [380, 815], [220, 805]], true);
  const bob = Math.sin(f * 0.06) * 8;
  const pan = (d: number) => { const r = (a * Math.PI) / 180, x = 540 + d * R * Math.cos(r), y = 1010 + d * R * Math.sin(r); return [x, y] as P2; };
  const [L, Rr] = [pan(-1), pan(1)];
  const box = (p: P2, col: string[], gas: boolean) => (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${Math.sin(f * 0.1 + p[0]) * 1.5})`}>
      <path d="M 0 0 L -120 250 M 0 0 L 120 250" stroke="#E7D9A8" strokeWidth={6} />
      <path d="M -140 250 H 140 Q 120 296 60 296 H -60 Q -120 296 -140 250 Z" fill="#C9A24A" stroke="#8A6B25" strokeWidth={5} />
      <path d="M -88 80 L -58 54 H 118 L 88 80 Z" fill={col[0]} /><path d="M 88 80 L 118 54 V 222 L 88 250 Z" fill={col[2]} /><rect x={-88} y={80} width={176} height={170} fill={col[1]} />
      {new Array(gas ? 26 : 9).fill(0).map((_, i) => <circle key={i} cx={-70 + random(`gx${gas}${i}`) * 140 + Math.sin(f * 0.13 + i) * 5} cy={100 + random(`gy${gas}${i}`) * 132 + Math.cos(f * 0.11 + i * 2) * 5} r={gas ? 9 : 8} fill="#fff" opacity={0.5} />)}
      <rect x={-88} y={80} width={176} height={170} fill="none" stroke="#fff" strokeWidth={5} opacity={0.7} />
    </g>
  );
  return (
    <>
      <Full>
        <NightSky id="hs" f={f} moon={[880, 210]} r={62} /><Hills y={900} />
        {new Array(12).fill(0).map((_, i) => <Tree key={i} x={30 + i * 95} y={1010 + 26 * Math.sin(i * 1.9)} s={0.7 + 0.25 * random(`ht${i}`)} a="#16384C" b="#2C5A72" />)}
        <path d="M -60 1430 C 260 1380 760 1390 1140 1440 L 1140 2000 L -60 2000 Z" fill="#12304A" />
        <g transform={`translate(0 ${bob})`}>
          <Puff pts={LUMP.map(([x, y, r], i) => [x + rnd(`li${i}`) * 60 * v, y, r * (1 + 0.05 * Math.sin(f * 0.1 + i))])} hi="#F4F9FF" mid="#C6DAF2" lo="#7C9CC6" opacity={1 - v} />
          <path d={outline} fill="#CFE3FF" fillOpacity={0.09 * v} stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeDasharray="4 24" strokeDashoffset={-f * 1.1} opacity={v} />
        </g>
        {s > 0 ? <g transform={`translate(0 ${(1 - s) * 1100})`}>
          <path d="M 526 1010 L 516 1470 H 564 L 554 1010 Z" fill="#A8822F" /><path d="M 400 1490 Q 540 1430 680 1490 Z" fill="#C9A24A" stroke="#8A6B25" strokeWidth={5} />
          <path d={`M ${L[0]} ${L[1]} L 540 992 L ${Rr[0]} ${Rr[1]} L 540 1030 Z`} fill="#C9A24A" stroke="#8A6B25" strokeWidth={5} strokeLinejoin="round" />
          {box(L, ["#FFC2B4", "#E8654C", "#B8432F"], true)}{box(Rr, ["#D9F1FF", "#4FA6DC", "#2D7FB4"], false)}
          <circle cx={540} cy={1010} r={26} fill="#F2D27C" stroke="#8A6B25" strokeWidth={5} />
        </g> : null}
      </Full>
      {s > 0.5 ? <><Chip x={L[0]} y={L[1] + 310} text="CO₂" at={hv - 8} out={c("so it") - 1} size={62} bg="#8E2A1A" /><Chip x={Rr[0]} y={Rr[1] + 310} text="AIR" at={hv - 8} out={c("so it") - 1} size={62} bg="#0F4F7C" /></> : null}
    </>
  );
};

/* ---------- 3: down the valley like water */
const SLOPE: P2[] = [[-120, 470], [60, 500], [190, 590], [270, 760], [400, 830], [560, 850], [650, 980], [720, 1120], [880, 1170], [1010, 1200], [1100, 1330], [1200, 1420]];
const slopeY = (x: number) => { let i = 0; while (i < SLOPE.length - 2 && x > SLOPE[i + 1][0]) i++; const [a, b] = [SLOPE[i], SLOPE[i + 1]], t = clamp01((x - a[0]) / (b[0] - a[0])); return mix(a[1], b[1], t * t * (3 - 2 * t)); };
const Slope: React.FC<{ f: number }> = ({ f }) => {
  const a = c("so it"), wat = c("like water"), front = mix(-60, 1300, ramp(f, a - 6, c("valleys") + 6, (t) => 0.35 * t + 0.65 * t * t)), blue = ramp(f, wat - 4, wat + 8) * (1 - ramp(f, wat + 24, wat + 34));
  const xs = new Array(46).fill(0).map((_, i) => -80 + i * 27), th = (x: number) => 118 * clamp01((front - x) / 150) ** 0.6 * (1 + 0.10 * Math.sin(x * 0.03 - f * 0.28) + 0.06 * Math.sin(x * 0.07 - f * 0.4));
  const pts = xs.filter((x) => x < front), topL = pts.map((x): P2 => [x, slopeY(x) - th(x)]);
  const flow = pts.length > 2 ? `${curve(topL)} L ${[...pts].reverse().map((x) => `${x} ${slopeY(x) + 12}`).join(" L ")} Z` : "";
  const ground = `M -120 470 L ${new Array(66).fill(0).map((_, i) => { const x = -110 + i * 20; return `${x} ${slopeY(x).toFixed(1)}`; }).join(" L ")} L 1200 2100 L -120 2100 Z`;
  const hi = lerpC("#F2F8FF", "#A8E6FF", blue), body = lerpC("#BCD3EE", "#2E93CE", blue);
  const tree = (x: number, s: number, i: number) => <Tree key={i} x={x} y={slopeY(x) + 10} s={s} a="#1B4A52" b="#3E7F7C" sway={(front > x ? 3 : 1) * Math.sin(f * 0.09 + i)} />;
  return (
    <Full>
      <defs><linearGradient id="slg" x1="0" y1="0" x2="0" y2="1"><stop offset="0.2" stopColor="#4A5E4E" /><stop offset="0.45" stopColor="#3B3F48" /><stop offset="1" stopColor="#1A1E2C" /></linearGradient><linearGradient id="slf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hi} /><stop offset="1" stopColor={body} /></linearGradient></defs>
      <NightSky id="ss" f={f} moon={[800, 330]} r={84} />
      <g transform={`translate(${-(f - a) * 0.35} 0)`}><Hills y={760} /></g>
      <g transform={`translate(540 900) scale(${1.06 + 0.0008 * (f - a)}) translate(${-540 - (f - a) * 0.12} -900)`}>
        {tree(330, 1.9, 1)}{tree(505, 2.3, 2)}{tree(800, 2.1, 3)}{tree(960, 2.5, 4)}{tree(120, 1.7, 0)}
        <path d={ground} fill="url(#slg)" /><path d={ground.split(" L 1200 2100")[0]} stroke="#6D9A6A" strokeWidth={20} fill="none" strokeLinejoin="round" />
        {new Array(40).fill(0).map((_, i) => { const x = random(`qx${i}`) * 1160 - 60, y = slopeY(x) + 70 + random(`qy${i}`) * 700, r = 10 + 26 * random(`qr${i}`); return <ellipse key={i} cx={x} cy={y} rx={r * 1.5} ry={r} fill={i % 2 ? "#5B6172" : "#23283A"} opacity={0.55} transform={`rotate(${rnd(`qa${i}`) * 30} ${x} ${y})`} />; })}
        {[[455, 40], [600, 46], [735, 34], [925, 50], [235, 34]].map(([x, r], i) => <g key={i}><ellipse cx={x} cy={slopeY(x)} rx={r * 1.4} ry={r} fill="#7C8799" /><ellipse cx={x - r * 0.3} cy={slopeY(x) - r * 0.4} rx={r * 0.8} ry={r * 0.35} fill="#B9C6D8" opacity={0.7} /></g>)}
        {flow ? <><path d={flow} fill="url(#slf)" opacity={0.86} />
          {[0.3, 0.55, 0.8].map((q, k) => <path key={k} d={curve(topL.map(([x, y]) => [x, mix(y, slopeY(x), q)]))} stroke="#fff" strokeOpacity={0.55} strokeWidth={8 - k * 2} strokeDasharray={`${70 + k * 30} ${60 + k * 34}`} strokeDashoffset={-f * (15 - k * 3)} strokeLinecap="round" fill="none" />)}
          <path d={curve(topL)} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
          <Puff pts={new Array(12).fill(0).map((_, i): [number, number, number] => { const x = front - 30 - i * 15 + rnd(`fpx${i}`) * 20; return [x, slopeY(x) - 24 - 70 * random(`fpy${i}`) * clamp01(i / 5) - 12 * Math.sin(f * 0.5 + i), 24 + 26 * random(`fpr${i}`)]; })} hi="#FFFFFF" mid={hi} lo={body} />
          <Mist id="slm" pts={new Array(18).fill(0).map((_, i): [number, number, number, number] => { const x = ((i * 71 + f * 13) % 1240) - 60; return [x, slopeY(x) - 105, 90, x < front - 40 ? 0.45 : 0]; })} /></> : null}
      </g>
    </Full>
  );
};

/* ---------- 4: 23 km */
const PATH: P2[] = [[290, 400], [430, 520], [610, 590], [690, 720], [570, 850], [370, 910], [290, 1030], [400, 1150], [580, 1190], [660, 1310], [560, 1440]];
const SEG = (() => { const f: P2[] = []; for (let i = 0; i < PATH.length - 1; i++) for (let k = 0; k < 12; k++) { const g = (q: number) => PATH[Math.max(0, Math.min(PATH.length - 1, q))], t = k / 12, [a, b, d, h] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; f.push([0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - h[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + h[j]) * t ** 3)) as P2); } f.push(PATH[PATH.length - 1]); const L = [0]; for (let i = 1; i < f.length; i++) L.push(L[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1])); return { f, L }; })();
const along = (p: number): P2 => { const d = clamp01(p) * SEG.L[SEG.L.length - 1]; let i = 0; while (i < SEG.L.length - 2 && SEG.L[i + 1] < d) i++; const t = (d - SEG.L[i]) / (SEG.L[i + 1] - SEG.L[i] || 1); return [mix(SEG.f[i][0], SEG.f[i + 1][0], t), mix(SEG.f[i][1], SEG.f[i + 1][1], t)]; };
const TOWNS: [number, number, string?][] = [[0.13, -86, "NYOS"], [0.27, 92, "CHA"], [0.44, -92, "SUBUM"], [0.61, 84], [0.7, -84], [0.82, 88], [0.93, -90]];
const ValleyMap: React.FC<{ f: number }> = ({ f }) => {
  const a = c("it reached"), end = e("twenty-three"), p = ramp(f, a - 8, end - 2, (t) => 0.5 * t + 0.5 * t * t * (3 - 2 * t)), line = curve(PATH), [hx, hy] = along(p), z = 1.12 - 0.12 * ramp(f, a - 14, a + 30);
  return (
    <>
      <Full>
        <rect width={1080} height={1920} fill="#1C4A52" />
        <g transform={`translate(400 700) scale(${z}) translate(-400 -700)`}>
          {new Array(16).fill(0).map((_, i) => { const x = random(`mx${i}`) * 1100, y = random(`my${i}`) * 1900; return [0, 1, 2, 3].map((k) => <path key={`${i}${k}`} d={curve(new Array(9).fill(0).map((_, j): P2 => { const w = (j / 9) * TAU, r = (190 - k * 46) * (0.8 + 0.4 * random(`mr${i}${j}`)); return [x + Math.cos(w) * r, y + Math.sin(w) * r]; }), true)} fill={["#235862", "#2C6769", "#38786F", "#4B8B77"][k]} opacity={0.5} />); })}
          {[[430, "#1A4450"], [330, "#15394A"], [230, "#112F42"], [140, "#0D2639"]].map(([w, col], i) => <path key={i} d={line} stroke={col as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.7} />)}
          <path d={line} stroke="#3C83B0" strokeWidth={9} fill="none" />
          {new Array(44).fill(0).map((_, i) => { const [x, y] = along(random(`tp${i}`)), s = rnd(`ts${i}`), q = 120 + 150 * Math.abs(s); return <circle key={i} cx={x + Math.sign(s) * q} cy={y + rnd(`tq${i}`) * 90} r={13 + 10 * random(`tr${i}`)} fill={i % 2 ? "#1B5A4C" : "#2A7059"} />; })}
          {[[122, "#8FB3DA", 0.35], [92, "#C9DDF4", 0.6], [54, "#FFFFFF", 0.85]].map(([w, col, o], i) => <path key={i} d={line} pathLength={1} strokeDasharray={`${p} 2`} stroke={col as string} strokeWidth={(w as number) + 7 * Math.sin(f * 0.3 + i)} strokeLinecap="round" fill="none" opacity={o as number} />)}
          <Puff pts={new Array(16).fill(0).map((_, i): [number, number, number] => { const [x, y] = along(p - i * 0.012); return [x + rnd(`px${i}`) * 44, y + rnd(`py${i}`) * 40 + 5 * Math.sin(f * 0.4 + i), 26 + 20 * random(`pr${i}`)]; })} />
          <ellipse cx={262} cy={370} rx={150} ry={112} fill="#7A4630" /><ellipse cx={262} cy={370} rx={128} ry={92} fill="#2F93C9" /><ellipse cx={262} cy={362} rx={96} ry={62} fill="#1D6FA8" />
          <Puff pts={[[300, 395, 44], [340, 430, 50], [250, 380, 40], [290, 350, 34]]} opacity={0.95} />
          {TOWNS.map(([q, d], i) => { const [x, y] = along(q), h = clamp01((p - q) * 22), k = springAt(f, a - 2 + i * 2, 14, 170); return <g key={i}>{h > 0 && h < 1 ? <circle cx={x + d} cy={y - 24} r={40 + 90 * h} fill="none" stroke="#fff" strokeWidth={7} opacity={1 - h} /> : null}<Mist id={`tm${i}`} pts={[[x + d * 0.7, y, 120, h * 0.8]]} />{[-1, 1, 0].map((j) => <Hut key={j} x={x + d + j * 44} y={y + (j ? -16 : 16)} s={0.62 * k} lit={1 - h} wall="#B9764A" roof="#8A6A3C" />)}</g>; })}
          <circle cx={hx} cy={hy} r={16} fill="#fff" opacity={0.6} />
        </g>
      </Full>
      {TOWNS.map(([q, d, n], i) => { const [x, y] = along(q); return n ? <Chip key={i} x={x + d + (d > 0 ? 150 : -20)} y={y + 34} text={n} at={a + 2 + i * 3} size={40} bg="#0B2233" /> : null; })}
      <Big x={740} y={200} text={`${Math.round(23 * p)} km`} at={a - 4} size={190} edge="#0B2233" />
    </>
  );
};

/* ---------- 5 + 6: the room, then the quiet house */
const Room: React.FC<{ f: number }> = ({ f }) => {
  const a = c("it pushed"), out = c("breathe") - 3, level = mix(1500, 560, ramp(f, a - 2, out + 14, lin)), on = 1 - ramp(f, out - 3, out + 3), fl = on * (1 + 0.1 * Math.sin(f * 1.3) + 0.07 * Math.sin(f * 2.1)), top = (x: number) => level + 12 * Math.sin(x * 0.012 + f * 0.14) + 7 * Math.sin(x * 0.03 - f * 0.2);
  const edge = curve(new Array(14).fill(0).map((_, i): P2 => [-40 + i * 90, top(-40 + i * 90)]));
  return (
    <g>
      <defs><radialGradient id="rml" gradientUnits="userSpaceOnUse" cx="540" cy="900" r="900"><stop offset="0" stopColor="#FFD78A" /><stop offset="0.4" stopColor="#D98B4C" /><stop offset="1" stopColor="#6E3A2A" /></radialGradient><linearGradient id="rmg" gradientUnits="userSpaceOnUse" x1="0" y1={level} x2="0" y2="1700"><stop offset="0" stopColor="#E9F3FF" stopOpacity="0.55" /><stop offset="1" stopColor="#8FB2DC" stopOpacity="0.93" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#rml)" />
      {new Array(9).fill(0).map((_, i) => <path key={i} d={`M 0 ${470 + i * 118} q 270 ${rnd(`w${i}`) * 26} 540 0 t 540 0`} stroke="#5A2E20" strokeOpacity={0.25} strokeWidth={6} fill="none" />)}
      <path d="M -20 -20 H 1100 V 300 Q 540 420 -20 300 Z" fill="#6B4A28" />{new Array(20).fill(0).map((_, i) => <path key={i} d={`M ${i * 58} -20 L ${540 + (i * 58 - 540) * 1.05} ${330 + 34 * (1 - ((i - 9.5) / 9.5) ** 2)}`} stroke="#3E2814" strokeWidth={9} opacity={0.6} />)}
      <path d="M -20 318 Q 540 440 1100 318" stroke="#3E2814" strokeWidth={26} fill="none" />
      <g><rect x={690} y={520} width={270} height={290} rx={12} fill="#3E2417" /><rect x={712} y={542} width={226} height={246} fill="#17386A" /><circle cx={870} cy={610} r={26} fill="#FBF6E2" />{[[740, 580], [780, 690], [830, 740], [915, 700], [765, 630]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="#fff" />)}<path d="M 825 542 V 788 M 712 665 H 938" stroke="#3E2417" strokeWidth={13} /></g>
      <path d="M 120 560 V 760 M 90 560 H 330" stroke="#3E2417" strokeWidth={12} /><path d="M 150 566 q 70 150 0 230 q 100 20 150 -10 q -20 -120 10 -220 Z" fill="#B8453A" /><path d="M 178 566 q 50 130 4 236" stroke="#E9B25A" strokeWidth={12} fill="none" />
      <path d="M -20 1500 Q 540 1460 1100 1500 V 1940 H -20 Z" fill="#7A4229" /><path d="M -20 1500 Q 540 1460 1100 1500" stroke="#A8613A" strokeWidth={14} fill="none" />
      <ellipse cx={540} cy={1590} rx={430} ry={62} fill="#A33B30" /><ellipse cx={540} cy={1590} rx={330} ry={44} fill="#E3A94C" /><ellipse cx={540} cy={1590} rx={240} ry={30} fill="#A33B30" />
      <path d="M 300 1190 L 270 1560 M 780 1190 L 810 1560" stroke="#4A2A18" strokeWidth={34} strokeLinecap="round" /><rect x={230} y={1150} width={620} height={52} rx={14} fill="#6B3E22" /><rect x={230} y={1150} width={620} height={16} rx={8} fill="#A56A3C" />
      <path d="M 640 1150 q -46 -110 20 -120 h 60 q 66 10 20 120 Z" fill="#B5532E" /><rect x={652} y={1010} width={76} height={26} rx={10} fill="#8A3A20" /><path d="M 636 1090 q 52 22 108 0" stroke="#F0B878" strokeWidth={9} fill="none" />
      <ellipse cx={430} cy={1146} rx={92} ry={20} fill="#C9A24A" /><rect x={394} y={960} width={72} height={186} rx={12} fill="#FFF3D6" /><path d="M 394 972 q 10 70 18 8 q 12 100 22 4 h 32 v -14 h -72 Z" fill="#E6D3A4" /><path d="M 430 962 V 930" stroke="#2A1A14" strokeWidth={7} strokeLinecap="round" />
      {fl > 0.02 ? <g transform={`translate(430 938) scale(${fl})`}><circle r={330} cy={-40} fill="#FFE39A" opacity={0.16} /><circle r={180} cy={-40} fill="#FFE39A" opacity={0.25} /><path d={`M 0 8 C -40 -8 -34 -60 ${Math.sin(f * 0.7) * 8} -118 C 34 -60 40 -8 0 8 Z`} fill="#FF9A2E" /><path d="M 0 4 C -20 -6 -16 -40 0 -70 C 16 -40 20 -6 0 4 Z" fill="#FFF3B0" /></g>
        : <path d={`M 430 926 C ${410 + 10 * Math.sin(f * 0.1)} 860 ${456 + 10 * Math.sin(f * 0.13)} 800 ${430 + 16 * Math.sin(f * 0.09)} 720`} stroke="#D8E2EE" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.6 * (1 - ramp(f, out + 6, out + 34))} />}
      <rect width={1080} height={1920} fill="#0B1E40" opacity={0.72 * (1 - on)} />
      <path d={`${edge} L 1140 1960 L -40 1960 Z`} fill="url(#rmg)" /><path d={edge} stroke="#fff" strokeWidth={10} fill="none" opacity={0.9} />
      {new Array(22).fill(0).map((_, i) => { const x = ((random(`dx${i}`) * 1200 + f * (3 + 3 * random(`dv${i}`))) % 1200) - 60, y = level + 60 + random(`dy${i}`) * 1000; return <ellipse key={i} cx={x} cy={y} rx={70 + 60 * random(`dr${i}`)} ry={12} fill="#fff" opacity={0.2} />; })}
    </g>
  );
};
const HouseNight: React.FC<{ f: number }> = ({ f }) => {
  const a = c("and most"), sl = c("asleep"), z = ramp(f, a - 8, a + 22), s = Math.exp(mix(Math.log(4), Math.log(0.82), z)) * (1 - 0.0004 * (f - a)), cx = mix(540, 540, z), cy = mix(1120, 990, z);
  const off = (i: number) => 1 - ramp(f, sl - 24 + i * 7, sl - 14 + i * 7);
  return (
    <Full>
      <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>
        <g transform="translate(540 960) scale(1.32) translate(-540 -960)"><NightSky id="hn" f={f} moon={[225, 330]} r={62} /><Hills y={800} /></g>
        {[[-20, 985, 1.0, 0], [1130, 975, 1.0, 1], [120, 1075, 1.25, 2], [985, 1070, 1.2, 3]].map(([x, y, q, i]) => <Hut key={i} x={x} y={y} s={q * 1.4} lit={off(i)} wall="#5A4A52" roof="#3E4552" />)}
        {[[210, 960, 1.2], [1040, 940, 1.4], [-70, 960, 1.6]].map(([x, y, q], i) => <Tree key={i} x={x} y={y + 40} s={q} a="#12343F" b="#29566A" sway={Math.sin(f * 0.04 + i)} />)}
        <path d="M -200 1040 C 200 990 800 1000 1300 1050 L 1300 2300 L -200 2300 Z" fill="#17384C" />
        <path d="M 236 1500 L 246 790 H 834 L 844 1500 Z" fill="#6E5148" /><path d="M 660 790 H 834 L 844 1500 H 660 Z" fill="#000" opacity={0.22} />
        {new Array(8).fill(0).map((_, i) => <path key={i} d={`M 244 ${880 + i * 80} q 150 ${rnd(`hw${i}`) * 18} 300 0 t 296 0`} stroke="#3A2A2A" strokeOpacity={0.35} strokeWidth={5} fill="none" />)}
        <svg x={405} y={880} width={270} height={480} viewBox="0 0 1080 1920"><Room f={f} /></svg>
        <g opacity={z}><path d="M 540 880 V 1360 M 405 1120 H 675" stroke="#33221E" strokeWidth={13} /></g><rect x={395} y={870} width={290} height={500} rx={10} fill="none" stroke="#33221E" strokeWidth={24} /><rect x={372} y={1366} width={336} height={30} rx={8} fill="#8A6A5A" />
        <path d="M 130 850 Q 400 640 540 300 Q 680 640 950 850 Q 540 960 130 850 Z" fill="#4C4A4E" /><path d="M 540 300 Q 680 640 950 850 Q 770 890 600 898 Z" fill="#000" opacity={0.25} />
        {new Array(15).fill(0).map((_, i) => <path key={i} d={`M ${540 + (i - 7) * 5} ${330 + Math.abs(i - 7) * 8} Q ${540 + (i - 7) * 26} 660 ${540 + (i - 7) * 54} ${880 - Math.abs(i - 7) * 7}`} stroke="#8FA3BC" strokeOpacity={0.3} strokeWidth={6} fill="none" />)}
        <rect x={405} y={880} width={270} height={480} fill="#0A1830" opacity={0.12 * z + 0.7 * ramp(f, sl - 20, sl + 14)} />
        <path d="M -200 1480 C 300 1440 800 1450 1300 1490 L 1300 2300 L -200 2300 Z" fill="#0F2A3C" />
        {new Array(30).fill(0).map((_, i) => <path key={i} d={`M ${i * 38 - 20} 1500 q ${6 + 5 * Math.sin(f * 0.06 + i)} -34 ${12 + 5 * Math.sin(f * 0.06 + i)} -${46 + 20 * random(`gr${i}`)}`} stroke="#2A5A66" strokeWidth={7} strokeLinecap="round" fill="none" />)}
        <Mist id="hnm" pts={new Array(12).fill(0).map((_, i): [number, number, number, number] => [((i * 140 + f * 1.6) % 1500) - 200, 1520 + 40 * Math.sin(i), 260, 0.4 * z])} flat={0.35} />
      </g>
    </Full>
  );
};

export const Cloud: React.FC = () => {
  const f = useCurrentFrame();
  const t2 = c("it's invisible"), t3 = c("so it"), t4 = c("it reached"), t5 = c("it pushed"), t6 = c("and most");
  const iris = ramp(f, t4 - 11, t4 + 2), slide = ramp(f, t5 - 9, t5 + 3);
  return (
    <AbsoluteFill style={{ background: "#0C2140" }}>
      {f < t2 ? <><Plate name="spill" fallback="linear-gradient(#10264a, #37659a 40%, #cfe2f7 55%, #0a1c38)" /><CaptionShade strength={0.35} color="4,14,34" /></> : null}
      {f >= t2 && f < t3 + 5 ? <Heavy f={f} /> : null}
      {f >= t3 + 5 && f < t4 + 2 ? <Slope f={f} /> : null}
      {f >= t4 - 11 && f < t5 + 3 ? <AbsoluteFill style={{ clipPath: iris < 1 ? `circle(${iris * 1500}px at 700px 900px)` : undefined }}><ValleyMap f={f} /></AbsoluteFill> : null}
      {f >= t5 - 9 && f < t6 - 8 ? <AbsoluteFill style={{ translate: `0 ${(1 - slide) * 1920}px` }}><Full><Room f={f} /></Full></AbsoluteFill> : null}
      {f >= t5 && f < t6 - 6 ? (() => { const lv = mix(1500, 560, ramp(f, t5 - 2, c("breathe") + 11, lin)); return <><Big x={625} y={Math.min(850, lv - 160)} text="AIR" at={t5 + 6} out={t6 - 16} size={130} edge="#4A2415" /><Big x={250} y={1290} text="CO₂" at={t5 + 17} out={t6 - 16} size={150} edge="#23406B" /></>; })() : null}
      {f >= t6 - 8 ? <HouseNight f={f} /> : null}
      <MistWipe f={f} a={t2 - 9} b={t2 + 9} /><MistWipe f={f} a={t3 - 4} b={t3 + 14} />
    </AbsoluteFill>
  );
};
