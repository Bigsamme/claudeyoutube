import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { sans } from "../../../../templates/remotion/fonts";
import { clamp01, mix, ramp, rnd, springAt, TAU } from "../../../../templates/remotion/math";

export { clamp01, mix, ramp, rnd, springAt, TAU, random };
export type P2 = [number, number];
export const poly = (p: P2[], close = true) => `M ${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}${close ? " Z" : ""}`;
/** Smooth curve through points. */
export const curve = (p: P2[], close = false) => {
  const n = p.length, g = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += ` C ${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return close ? d + " Z" : d;
};
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const lerpC = (a: string, b: string, t: number) => { const [p, q] = [hx(a), hx(b)]; return "#" + p.map((v, i) => Math.round(mix(v, q[i], clamp01(t))).toString(16).padStart(2, "0")).join(""); };

export const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, ...style }}>{children}</svg>
);

/** "CO₂" with a real subscript in the film font (Inter has no ₂ in the loaded subset). */
export const sub = (text: string) => (text.includes("₂") ? <span>{text.split("₂")[0]}<span style={{ fontSize: "0.62em", position: "relative", top: "0.22em" }}>2</span>{text.split("₂")[1]}</span> : text);

/** Solid pill with a short label, centred on x. */
export const Chip: React.FC<{ x: number; y: number; text: string; at: number; out?: number; size?: number; bg?: string; fg?: string }> = ({ x, y, text, at, out, size = 52, bg = "#0E1B2E", fg = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 14, 200), o = out === undefined ? 1 : 1 - ramp(f, out, out + 6);
  return (
    <div style={{ position: "absolute", left: x - 500, top: y, width: 1000, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 2) * o, scale: `${0.7 + 0.3 * s}` }}>
      <div style={{ background: bg, color: fg, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1, padding: `${size * 0.3}px ${size * 0.5}px`, borderRadius: size * 0.42, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,.35)", fontVariantNumeric: "tabular-nums" }}>{sub(text)}</div>
    </div>
  );
};

/** Huge outlined number or word, readable on any picture. */
export const Big: React.FC<{ x?: number; y: number; text: string; at: number; out?: number; size?: number; fg?: string; edge?: string }> = ({ x = 540, y, text, at, out, size = 170, fg = "#FFFFFF", edge = "#0B1424" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 13, 190), o = out === undefined ? 1 : 1 - ramp(f, out, out + 6);
  return (
    <div style={{ position: "absolute", left: x - 520, width: 1040, top: y, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: "-0.03em", color: fg, WebkitTextStroke: `${Math.max(12, size * 0.11)}px ${edge}`, paintOrder: "stroke fill", whiteSpace: "nowrap", opacity: Math.min(1, s * 2) * o, scale: `${1.35 - 0.35 * s}`, fontVariantNumeric: "tabular-nums", textShadow: "0 12px 40px rgba(0,0,0,.45)" }}>{sub(text)}</div>
  );
};

export const Tree: React.FC<{ x: number; y: number; s: number; a?: string; b?: string; sway?: number }> = ({ x, y, s, a = "#2F6B2C", b = "#5FA03C", sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
    <path d="M -5 4 C -3 -30 -4 -50 -2 -66 L 4 -66 C 4 -46 5 -24 8 4 Z" fill="#4A3020" />
    <path d="M 1 -44 L 24 -66 M 0 -36 L -22 -60" stroke="#4A3020" strokeWidth={4} />
    <ellipse cx={0} cy={-74} rx={50} ry={20} fill={a} /><circle cx={-26} cy={-80} r={24} fill={a} /><circle cx={27} cy={-82} r={25} fill={a} /><circle cx={0} cy={-98} r={31} fill={a} />
    <ellipse cx={-14} cy={-106} rx={20} ry={13} fill={b} opacity={0.85} /><ellipse cx={20} cy={-94} rx={16} ry={10} fill={b} opacity={0.7} /><ellipse cx={-32} cy={-88} rx={12} ry={8} fill={b} opacity={0.6} />
  </g>
);

/** Round house with a thatched roof. lit 0..1: window and door light. */
export const Hut: React.FC<{ x: number; y: number; s: number; lit?: number; wall?: string; roof?: string; glow?: boolean }> = ({ x, y, s, lit = 0, wall = "#B9764A", roof = "#7A5A34", glow = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow && lit > 0 ? <ellipse cx={8} cy={-28} rx={110} ry={74} fill="#FFB347" opacity={0.13 * lit} /> : null}
    <path d="M -46 0 L -44 -52 L 44 -52 L 46 0 Z" fill={wall} /><path d="M 10 -52 L 44 -52 L 46 0 L 12 0 Z" fill="#000" opacity={0.18} />
    <path d="M -64 -44 Q -26 -66 0 -116 Q 26 -66 64 -44 Q 0 -30 -64 -44 Z" fill={roof} /><path d="M 0 -116 Q 26 -66 64 -44 Q 34 -36 8 -36 Z" fill="#000" opacity={0.2} />
    {[-40, -22, -4, 16, 36].map((q) => <path key={q} d={`M ${q * 0.1} -108 Q ${q * 0.6} -66 ${q} -40`} stroke="#000" strokeOpacity={0.16} strokeWidth={2.5} fill="none" />)}
    <path d="M -12 0 V -30 Q 0 -40 12 -30 V 0 Z" fill="#2A1A14" />
    <rect x={20} y={-34} width={16} height={16} rx={2} fill="#1E1620" /><rect x={20} y={-34} width={16} height={16} rx={2} fill="#FFD27A" opacity={lit} />
    <rect x={-37} y={-34} width={16} height={16} rx={2} fill="#1E1620" /><rect x={-37} y={-34} width={16} height={16} rx={2} fill="#FFD27A" opacity={lit} />
  </g>
);

/** Bubbles that climb from y0 to y1 for ever. path(p, k): x at height p (0 bottom..1 top) for lane k (-1..1). */
export const Bubbles: React.FC<{ n: number; seed: string; y0: number; y1: number; path: (p: number, k: number) => number; r?: [number, number]; rise?: number; t: number; color?: string; grow?: number; opacity?: number }> = ({ n, seed, y0, y1, path, r = [5, 13], rise = 0.012, t, color = "#FFFFFF", grow = 0, opacity = 1 }) => {
  const b = useMemo(() => new Array(n).fill(0).map((_, i) => ({ o: random(`${seed}o${i}`), k: rnd(`${seed}k${i}`), v: 0.7 + 0.6 * random(`${seed}v${i}`), r: mix(r[0], r[1], random(`${seed}r${i}`) ** 2) })), [n, seed, r[0], r[1]]);
  return (
    <g opacity={opacity}>
      {b.map((q, i) => {
        const p = (((q.o + t * rise * q.v) % 1) + 1) % 1, rr = q.r * (1 + grow * p) * Math.min(1, p * 12, (1 - p) * 12);
        const x = path(p, q.k) + Math.sin(t * 0.13 * q.v + i) * 6, y = mix(y0, y1, p);
        return <g key={i}><circle cx={x} cy={y} r={rr} fill={color} fillOpacity={0.34} stroke={color} strokeWidth={2.6} /><circle cx={x - rr * 0.34} cy={y - rr * 0.36} r={rr * 0.24} fill="#fff" /></g>;
      })}
    </g>
  );
};

/** Foam or gas made of overlapping soft balls. pts: [x, y, r]. Dark underside, bright top. */
export const Puff: React.FC<{ pts: [number, number, number][]; hi?: string; mid?: string; lo?: string; opacity?: number }> = ({ pts, hi = "#FFFFFF", mid = "#DDEBF8", lo = "#9DB8D6", opacity = 1 }) => (
  <g opacity={opacity}>
    {pts.map(([x, y, r], i) => <circle key={`a${i}`} cx={x} cy={y + r * 0.16} r={r * 1.04} fill={lo} />)}
    {pts.map(([x, y, r], i) => <circle key={`b${i}`} cx={x} cy={y - r * 0.02} r={r * 0.94} fill={mid} />)}
    {pts.map(([x, y, r], i) => <circle key={`c${i}`} cx={x + r * 0.16} cy={y - r * 0.24} r={r * 0.62} fill={hi} />)}
  </g>
);

export type Look = { sky: string[]; far: string; near: string; grass: string; grassHi: string; soil: string; rock: string[]; water: string[]; treeA: string; treeB: string; sun: string; dim: number };
export const DAY: Look = { sky: ["#3F9BE0", "#8CCBF2", "#E3F4FA"], far: "#7FB6A6", near: "#5E9F62", grass: "#4F9A3A", grassHi: "#8CC653", soil: "#B5532E", rock: ["#9A5B3C", "#7C4631", "#5E3528", "#40262A"], water: ["#4FC3E8", "#1D86BE", "#0E4E86"], treeA: "#2F6B2C", treeB: "#63A43E", sun: "#FFF3B8", dim: 0 };
export const DUSK: Look = { sky: ["#2A1B57", "#8B3E8C", "#F2856B"], far: "#5C3B77", near: "#432C5E", grass: "#355B45", grassHi: "#6E8C55", soil: "#8A3F3A", rock: ["#74434A", "#5B3543", "#43293C", "#2C1C30"], water: ["#7A6BC2", "#3C4C9C", "#1B2A66"], treeA: "#23423A", treeB: "#4C6B49", sun: "#FFD0A0", dim: 0.1 };
export const MORNING: Look = { ...DAY, sky: ["#5FB4EA", "#BFE4F4", "#FFF1D2"], far: "#9CCBC4", near: "#74B383", sun: "#FFFBE0" };

export const SURF = 600, BOT = 1180;
export const bowl: P2[] = [[110, 600], [168, 690], [232, 800], [280, 930], [318, 1060], [372, 1150], [450, 1180], [640, 1180], [712, 1150], [764, 1050], [806, 920], [850, 800], [912, 690], [970, 600]];
export const BOWL = curve(bowl) + " Z";
/** x of the left and right lake wall at height y */
export const wallX = (y: number): P2 => {
  const f = (pts: P2[]) => { for (let i = 0; i < pts.length - 1; i++) if (y >= pts[i][1] && y <= pts[i + 1][1]) return mix(pts[i][0], pts[i + 1][0], (y - pts[i][1]) / (pts[i + 1][1] - pts[i][1] || 1)); return pts[y < pts[0][1] ? 0 : pts.length - 1][0]; };
  return [f(bowl.slice(0, 7)), f([...bowl.slice(7)].reverse())];
};
const FUNNEL = "M 372 1150 C 420 1300 440 1500 462 1760 C 472 1900 470 2020 440 2160 L 650 2160 C 616 2020 612 1900 620 1760 C 640 1500 662 1300 712 1150 C 660 1190 430 1190 372 1150 Z";

/** The drawn cut through the lake: 1080 wide, y -400..2600, water surface at SURF, flat floor at BOT, magma from 2120. gasTop: y of the gas layer's top. slots: under (behind water), water (inside the lake), over (in front). */
export const Section: React.FC<{ id: string; look: Look; t: number; gasTop: number; gasColor?: string; gasA?: number; heat?: number; wave?: number; under?: React.ReactNode; water?: React.ReactNode; over?: React.ReactNode; milk?: number }> = ({ id, look: L, t, gasTop, gasColor = "#F2F6D8", gasA = 0.75, heat = 1, wave = 0, under, water, over, milk = 1 }) => {
  const g = useMemo(() => {
    const stones = new Array(110).fill(0).map((_, i) => ({ x: -180 + random(`sx${i}`) * 1440, y: 700 + random(`sy${i}`) * 1800, r: 7 + 22 * random(`sr${i}`) ** 2, a: random(`sa${i}`) * 180, c: random(`sc${i}`) })).filter((s) => { const [l, r] = wallX(Math.min(1180, s.y)); return s.y > 1240 ? Math.abs(s.x - 540) > 190 : s.x < l - 44 || s.x > r + 44; });
    const shards = new Array(46).fill(0).map((_, i) => { const y = 1215 + random(`hy${i}`) * 900, w = mix(120, 70, clamp01((y - 1200) / 500)); const x = 540 + rnd(`hx${i}`) * w, r = 10 + 20 * random(`hr${i}`); return { d: poly([0, 1, 2, 3, 4].map((k): P2 => { const a = (k / 5) * TAU + rnd(`ha${i}${k}`) * 0.5, q = r * (0.7 + 0.5 * random(`hq${i}${k}`)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })), c: random(`hc${i}`) }; });
    const hill = (seed: string, base: number, amp: number) => curve(new Array(15).fill(0).map((_, i): P2 => [-260 + i * 114, base - amp * (0.35 + 0.65 * random(`${seed}${i}`))])) + " L 1400 760 L -260 760 Z";
    return { stones, shards, far: hill("far", 520, 190), near: hill("nea", 575, 120) };
  }, []);
  const top = `M -400 470 C -260 430 -120 400 -20 436 C 40 458 76 540 110 600`, topR = `M 970 600 C 1004 520 1030 430 1110 402 C 1220 376 1360 440 1500 470`;
  const gt = gasTop, ph = t * 0.09;
  const gasEdge = curve(new Array(12).fill(0).map((_, i): P2 => [90 + i * 82, gt + Math.sin(i * 1.3 + ph) * 7 + Math.sin(i * 2.7 - ph * 1.6) * 4]));
  const surf = (k: number, dy = 0) => new Array(20).fill(0).map((_, i): P2 => [104 + i * 45.9, SURF + dy + Math.sin(i * 0.9 + t * 0.12 + k) * 3 + wave * Math.sin(i * 1.7 + t * 0.9 + k) * 20 * Math.sin((i / 19) * Math.PI)]);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">{L.sky.map((c, i) => <stop key={i} offset={[0.1, 0.62, 1][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${id}rock`} x1="0" y1="0" x2="0" y2="1">{L.rock.map((c, i) => <stop key={i} offset={[0, 0.25, 0.6, 1][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${id}wat`} gradientUnits="userSpaceOnUse" x1="0" y1={SURF} x2="0" y2={BOT}>{L.water.map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${id}gas`} gradientUnits="userSpaceOnUse" x1="0" y1={gt - 30} x2="0" y2={BOT}><stop offset="0" stopColor={gasColor} stopOpacity={0.35 * gasA} /><stop offset="0.35" stopColor={gasColor} stopOpacity={0.8 * gasA} /><stop offset="1" stopColor={gasColor} stopOpacity={gasA} /></linearGradient>
        <linearGradient id={`${id}fun`} gradientUnits="userSpaceOnUse" x1="0" y1="1150" x2="0" y2="2160"><stop offset="0" stopColor={lerpC(L.rock[2], "#2A1A22", 0.4)} /><stop offset="0.6" stopColor={lerpC("#4A1E1C", "#7A2A16", heat)} /><stop offset="1" stopColor={lerpC("#7A2A16", "#F0651E", heat)} /></linearGradient>
        <radialGradient id={`${id}mag`} gradientUnits="userSpaceOnUse" cx="540" cy="2330" r="620"><stop offset="0" stopColor="#FFF0A0" /><stop offset="0.28" stopColor="#FFB52E" /><stop offset="0.6" stopColor="#F0561A" /><stop offset="0.85" stopColor="#A3230F" stopOpacity="0.8" /><stop offset="1" stopColor="#A3230F" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}cham`} gradientUnits="userSpaceOnUse" cx="540" cy="2340" r="480"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.4" stopColor="#FFB42C" /><stop offset="0.75" stopColor="#F2661C" /><stop offset="1" stopColor="#B52A10" /></radialGradient>
        <radialGradient id={`${id}sun`}><stop offset="0" stopColor={L.sun} /><stop offset="0.25" stopColor={L.sun} stopOpacity="0.75" /><stop offset="1" stopColor={L.sun} stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}bowl`}><path d={BOWL} /></clipPath>
      </defs>
      <rect x={-500} y={-700} width={2080} height={1500} fill={`url(#${id}sky)`} />
      <circle cx={820} cy={130} r={300} fill={`url(#${id}sun)`} /><circle cx={820} cy={130} r={62} fill={L.sun} />
      {[[180, 170, 1], [640, 290, 0.75], [980, 60, 0.9], [330, -120, 1.2]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + t * 0.35 * s} ${y}) scale(${s})`} opacity={0.8 - L.dim * 3}><ellipse cx={0} cy={0} rx={130} ry={24} fill="#fff" /><circle cx={-46} cy={-16} r={34} fill="#fff" /><circle cx={6} cy={-30} r={44} fill="#fff" /><circle cx={58} cy={-12} r={30} fill="#fff" /></g>
      ))}
      <path d={g.far} fill={L.far} /><path d={g.near} fill={L.near} />
      {/* lake surface running back to the far shore */}
      <path d="M 104 602 C 160 566 250 546 360 540 L 720 540 C 830 546 920 566 976 602 Z" fill={lerpC(L.water[0], "#FFFFFF", 0.18)} />
      {new Array(9).fill(0).map((_, i) => { const y = 548 + i * 5.6, w = 40 + 60 * random(`gl${i}`), x = 250 + random(`gx${i}`) * 560 + Math.sin(t * 0.06 + i) * 26; return <rect key={i} x={x - w / 2} y={y} width={w} height={2.6} rx={1.3} fill="#fff" opacity={0.55} />; })}
      {[250, 318, 402, 650, 742, 812].map((x, i) => <Tree key={x} x={x} y={545 + Math.abs(x - 540) * 0.03} s={0.42 + 0.12 * random(`bt${i}`)} a={L.treeA} b={L.treeB} />)}
      {/* cut ground */}
      <path d={`${top} L 970 600 ${topR.replace("M", "L")} L 1500 3400 L -400 3400 Z`} fill={`url(#${id}rock)`} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const y = 760 + i * 185, d = i < 3 ? 46 : 18; return <path key={i} d={`M -400 ${y - 60} C -100 ${y - 40} 120 ${y - 10} 330 ${y + d} M 750 ${y + d} C 960 ${y - 10} 1180 ${y - 40} 1500 ${y - 60}`} stroke={i % 2 ? "#000" : L.rock[0]} strokeOpacity={i % 2 ? 0.2 : 0.55} strokeWidth={i % 3 ? 10 : 24} fill="none" />; })}
      {g.stones.map((s, i) => <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.a})`}><ellipse rx={s.r * 1.4} ry={s.r} fill={s.c > 0.5 ? L.rock[0] : L.rock[3]} opacity={0.65} /><ellipse cx={-s.r * 0.3} cy={-s.r * 0.35} rx={s.r * 0.7} ry={s.r * 0.35} fill="#fff" opacity={0.1} /></g>)}
      <path d={top} stroke={L.soil} strokeWidth={62} fill="none" /><path d={topR} stroke={L.soil} strokeWidth={62} fill="none" />
      <path d={top} stroke={L.grass} strokeWidth={30} fill="none" /><path d={topR} stroke={L.grass} strokeWidth={30} fill="none" />
      <path d={top} stroke={L.grassHi} strokeWidth={9} fill="none" transform="translate(2 -13)" /><path d={topR} stroke={L.grassHi} strokeWidth={9} fill="none" transform="translate(-2 -13)" />
      {/* old volcano pipe and magma */}
      <circle cx={540} cy={2330} r={620} fill={`url(#${id}mag)`} opacity={0.35 + 0.65 * heat} />
      <path d={FUNNEL} fill={`url(#${id}fun)`} stroke="#000" strokeOpacity={0.35} strokeWidth={8} />
      {g.shards.map((s, i) => <path key={i} d={s.d} fill={s.c > 0.5 ? "#000" : "#E8A070"} opacity={s.c > 0.5 ? 0.24 : 0.2} />)}
      <path d={curve(new Array(18).fill(0).map((_, i): P2 => { const a = (i / 18) * TAU, q = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5) + 0.012 * Math.sin(t * 0.07 + i * 2); return [540 + Math.cos(a) * 470 * q, 2400 + Math.sin(a) * 290 * q]; }), true)} fill={`url(#${id}cham)`} stroke="#3A0E0A" strokeOpacity={0.55} strokeWidth={16} />
      {new Array(9).fill(0).map((_, i) => { const x = 540 + Math.sin(i * 2.4 + t * 0.012) * 330, y = 2250 + i * 36, w = 90 + 120 * random(`mg${i}`); return <path key={i} d={`M ${x - w} ${y} q ${w / 2} ${-26} ${w} 0 t ${w} 0`} stroke={i % 2 ? "#FFF3A8" : "#D9400F"} strokeWidth={10 + 8 * random(`mw${i}`)} strokeLinecap="round" fill="none" opacity={0.6} />; })}
      {under}
      {/* water */}
      <g clipPath={`url(#${id}bowl)`}>
        <rect x={60} y={520} width={960} height={700} fill={`url(#${id}wat)`} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${230 + i * 170 + Math.sin(t * 0.03 + i) * 20} 590 l 70 0 l ${-60 + i * 30} 420 l -130 0 Z`} fill="#fff" opacity={0.07 * (1 - L.dim * 5)} />)}
        <g opacity={milk}>
          <path d={`${gasEdge} L 1000 1220 L 80 1220 Z`} fill={`url(#${id}gas)`} />
          <path d={gasEdge} stroke={lerpC(gasColor, "#FFFFFF", 0.5)} strokeWidth={6} strokeOpacity={0.8} fill="none" />
        </g>
        {water}
        <path d={BOWL} fill="none" stroke="#04162C" strokeOpacity={0.35} strokeWidth={34} />
      </g>
      <path d={curve(surf(0))} stroke="#FFFFFF" strokeWidth={8} strokeOpacity={0.9} fill="none" strokeLinecap="round" />
      <Tree x={34} y={474} s={1.15} a={L.treeA} b={L.treeB} sway={Math.sin(t * 0.05) * 1.2} /><Tree x={-64} y={428} s={0.95} a={L.treeA} b={L.treeB} /><Tree x={1040} y={450} s={1.2} a={L.treeA} b={L.treeB} sway={Math.sin(t * 0.05 + 1) * 1.2} /><Tree x={1130} y={410} s={1} a={L.treeA} b={L.treeB} />
      {over}
    </g>
  );
};

export const BOTTLE = "M -46 -760 L -46 -640 C -46 -560 -140 -520 -140 -400 L -140 -40 Q -140 0 -100 0 L 100 0 Q 140 0 140 -40 L 140 -400 C 140 -520 46 -560 46 -640 L 46 -760 Z";
/** Glass bottle, 280 wide and 800 tall, foot at (x, y). cap: 0 on, >0 px it has flown up; fizz 0..1; valve: small tap instead of a cap. */
export const Bottle: React.FC<{ id: string; x: number; y: number; s: number; t: number; cap?: number; capRot?: number; capX?: number; fizz?: number; valve?: number; shake?: number; level?: number; water?: string[]; showCap?: boolean }> = ({ id, x, y, s, t, cap = 0, capRot = 0, capX = 0, fizz = 0, valve, shake = 0, level = 0, water = ["#5CC9EA", "#1D86BE", "#0E4E86"], showCap = true }) => (
  <g transform={`translate(${x + Math.sin(t * 2.4) * shake} ${y}) scale(${s})`}>
    <defs>
      <clipPath id={`${id}c`}><path d={BOTTLE} /></clipPath>
      <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">{water.map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient>
      <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.14" stopColor="#fff" stopOpacity="0.08" /><stop offset="0.8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#001428" stopOpacity="0.45" /></linearGradient>
    </defs>
    <ellipse cx={14} cy={6} rx={170} ry={22} fill="#000" opacity={0.28} />
    <path d={BOTTLE} fill="#D8F2F8" opacity={0.42} />
    <g clipPath={`url(#${id}c)`}>
      <rect x={-160} y={-600 + level} width={320} height={620} fill={`url(#${id}w)`} />
      <rect x={-160} y={-606 + level} width={320} height={10} fill="#fff" opacity={0.8} />
      {fizz > 0 ? <Bubbles n={34} seed={`${id}b`} y0={-10} y1={-590 + level - fizz * 160} path={(p, k) => k * mix(120, 34, clamp01((p - 0.62) * 4))} r={[5, 15]} rise={0.02 + 0.05 * fizz} t={t} grow={0.8} opacity={Math.min(1, fizz * 1.6)} /> : null}
    </g>
    <path d={BOTTLE} fill={`url(#${id}g)`} /><path d={BOTTLE} fill="none" stroke="#EAFBFF" strokeWidth={9} strokeOpacity={0.9} />
    <rect x={-112} y={-380} width={20} height={300} rx={10} fill="#fff" opacity={0.55} />
    {valve !== undefined ? (
      <g><rect x={-54} y={-792} width={108} height={46} rx={10} fill="#C9A24A" /><rect x={-16} y={-846} width={32} height={60} rx={6} fill="#A8822F" /><rect x={14} y={-838} width={64} height={24} rx={8} fill="#C9A24A" /><g transform={`translate(0 -852) rotate(${valve * 90})`}><rect x={-44} y={-10} width={88} height={20} rx={10} fill="#D8412F" /></g></g>
    ) : showCap ? (
      <g transform={`translate(${capX} ${-764 - cap}) rotate(${capRot})`}><path d={`M -62 12 L -56 -34 Q 0 -54 56 -34 L 62 12 ${new Array(8).fill(0).map((_, i) => `L ${62 - 7.75 - i * 15.5} ${i % 2 ? 12 : 24}`).join(" ")} Z`} fill="#D8412F" /><path d="M -48 -28 Q 0 -46 48 -28 L 46 -18 Q 0 -34 -46 -18 Z" fill="#fff" opacity={0.45} /></g>
    ) : null}
  </g>
);

export const lerpLook = (a: Look, b: Look, t: number): Look => {
  const c = (p: string, q: string) => lerpC(p, q, t), l = (p: string[], q: string[]) => p.map((v, i) => c(v, q[i]));
  return { sky: l(a.sky, b.sky), far: c(a.far, b.far), near: c(a.near, b.near), grass: c(a.grass, b.grass), grassHi: c(a.grassHi, b.grassHi), soil: c(a.soil, b.soil), rock: l(a.rock, b.rock), water: l(a.water, b.water), treeA: c(a.treeA, b.treeA), treeB: c(a.treeB, b.treeB), sun: c(a.sun, b.sun), dim: mix(a.dim, b.dim, t) };
};
/** Camera for the section: world point (cx, cy) sits at the middle of the picture area. keys: [frame, scale, cx, cy], eased between. */
export const camAt = (f: number, keys: [number, number, number, number][]) => {
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], t = a === b ? 0 : ramp(f, a[0], b[0]);
  return [mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)] as const;
};
export const Cam: React.FC<{ c: readonly [number, number, number]; dx?: number; dy?: number; children: React.ReactNode }> = ({ c, dx = 0, dy = 0, children }) => (
  <g transform={`translate(${540 + dx} ${800 + dy}) scale(${c[0]}) translate(${-c[1]} ${-c[2]})`}>{children}</g>
);
/** screen position of a world point under camera c */
export const toScreen = (c: readonly [number, number, number], x: number, y: number): P2 => [540 + (x - c[1]) * c[0], 800 + (y - c[2]) * c[0]];

const CLIFF: P2[] = [[968, 640], [975, 600], [978, 520], [1002, 430], [986, 316], [1030, 268], [1130, 246], [1500, 236], [1500, 660]];
export const SLAB: P2[] = [[975, 604], [930, 600], [906, 552], [924, 470], [898, 396], [930, 326], [986, 296], [1002, 430], [978, 520]];
/** Rock cliff on the right bank. slide 0..1: its front slab breaks off and drops into the water; a dotted outline shows where it was. */
export const Cliff: React.FC<{ look: Look; slide?: number; ghost?: number; t: number }> = ({ look: L, slide = 0, ghost = 0, t }) => {
  const parts: P2[][] = [[SLAB[5], SLAB[6], SLAB[7], [924, 440], SLAB[4]], [[924, 440], SLAB[7], SLAB[8], [914, 520], SLAB[3]], [[914, 520], SLAB[8], SLAB[0], SLAB[1], SLAB[2]]];
  return (
    <g>
      <path d={poly(CLIFF)} fill={lerpC(L.rock[0], "#000000", 0.18)} /><path d="M 986 316 L 1030 268 L 1130 246 L 1500 236 L 1500 262 L 1130 276 L 1040 294 Z" fill={L.grass} /><path d="M 1030 268 L 1130 246 L 1500 236" stroke={L.grassHi} strokeWidth={8} fill="none" />
      {[[1040, 330, 60], [1030, 420, 90], [1050, 500, 60], [1100, 380, 80]].map(([x, y, w], i) => <path key={i} d={`M ${x} ${y} l ${w} ${14 - i * 6} l ${w * 0.4} 30`} stroke="#000" strokeOpacity={0.3} strokeWidth={6} fill="none" />)}
      <Tree x={1064} y={264} s={0.9} a={L.treeA} b={L.treeB} sway={Math.sin(t * 0.05) * 1.2} />
      {parts.map((p, i) => { const q = clamp01(slide * 1.5 - (2 - i) * 0.22), k = q * q; return k < 1 ? <g key={i} transform={`translate(${-190 * q - i * 30 * q} ${k * (330 + (2 - i) * 170)}) rotate(${-34 * q * (1 + i * 0.4)} 950 450)`}><path d={poly(p)} fill={L.rock[0]} stroke={L.rock[0]} strokeWidth={3} strokeLinejoin="round" /><path d={`M ${p[0][0]} ${p[0][1]} L ${p[p.length - 1][0]} ${p[p.length - 1][1]} L ${p[p.length - 1][0] + 26} ${p[p.length - 1][1] + 6} L ${p[0][0] + 26} ${p[0][1] + 8} Z`} fill="#fff" opacity={0.2} /><path d={`M ${p[1][0] - 30} ${p[1][1] + 20} l -14 40 l 22 26`} stroke="#000" strokeOpacity={0.35} strokeWidth={5} fill="none" /></g> : null; })}
      {ghost > 0 ? <path d={poly(SLAB)} fill="#fff" fillOpacity={0.1 * ghost} stroke="#fff" strokeWidth={7} strokeDasharray="4 17" strokeLinecap="round" strokeDashoffset={-t * 0.6} opacity={ghost} /> : null}
    </g>
  );
};

/** Soft see-through gas: one shared gradient, many ellipses [x, y, r, opacity]. */
export const Mist: React.FC<{ id: string; pts: [number, number, number, number][]; color?: string; flat?: number }> = ({ id, pts, color = "#E6F1FF", flat = 0.7 }) => (
  <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={0.95} /><stop offset="0.45" stopColor={color} stopOpacity={0.6} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    {pts.map(([x, y, r, o], i) => (o > 0.01 ? <ellipse key={i} cx={x} cy={y} rx={r} ry={r * flat} fill={`url(#${id})`} opacity={o} /> : null))}
  </g>
);

/** Moonlit sky with stars and a moon. */
export const NightSky: React.FC<{ id: string; f: number; moon?: P2; r?: number; low?: string }> = ({ id, f, moon = [820, 300], r = 74, low = "#4E7DB0" }) => (
  <g>
    <defs>
      <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081A3C" /><stop offset="0.45" stopColor="#1C427A" /><stop offset="0.8" stopColor={low} /></linearGradient>
      <radialGradient id={`${id}m`}><stop offset="0" stopColor="#CFE3FF" stopOpacity="0.55" /><stop offset="1" stopColor="#CFE3FF" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}s)`} />
    {new Array(70).fill(0).map((_, i) => <circle key={i} cx={random(`${id}x${i}`) * 1080} cy={random(`${id}y${i}`) * 800} r={1.4 + 2.6 * random(`${id}r${i}`) ** 2} fill="#fff" opacity={0.35 + 0.35 * random(`${id}o${i}`) + 0.25 * Math.sin(f * 0.12 + i * 2)} />)}
    <circle cx={moon[0]} cy={moon[1]} r={r * 4.4} fill={`url(#${id}m)`} /><circle cx={moon[0]} cy={moon[1]} r={r} fill="#FBF6E2" />
    {[[-0.3, -0.2, 0.22], [0.28, 0.1, 0.17], [-0.05, 0.42, 0.15], [0.3, -0.42, 0.1]].map(([a, b, c], i) => <circle key={i} cx={moon[0] + a * r} cy={moon[1] + b * r} r={c * r} fill="#D9D3BC" />)}
  </g>
);

/** A bank of cloud that sweeps down over the whole picture between frames a and b (fully covered at the middle). Swap the picture under it at (a+b)/2. */
export const MistWipe: React.FC<{ f: number; a: number; b: number; hi?: string; mid?: string; lo?: string }> = ({ f, a, b, hi = "#EAF3FF", mid = "#B9D0EC", lo = "#7F9FC8" }) => {
  if (f < a || f > b) return null;
  const y = mix(-2500, 2300, (f - a) / (b - a)), ball = (top: number, s: string): [number, number, number][] => new Array(9).fill(0).map((_, i) => [i * 145 - 40, top + rnd(`${s}${i}`) * (top === 100 ? 70 : 190), (top === 100 ? 150 : 120) + 130 * random(`${s}r${i}`) ** 2]);
  return <Full><g transform={`translate(0 ${y})`}><rect x={-60} y={120} width={1200} height={2000} fill={mid} /><Puff pts={ball(100, "wa")} hi={hi} mid={mid} lo={lo} /><Puff pts={[...ball(1700, "wd"), ...ball(1300, "we"), ...ball(900, "wf"), ...ball(500, "wg"), ...ball(2090, "wb")]} hi={hi} mid={mid} lo={lo} /></g></Full>;
};
