import React, { useMemo } from "react";
import { getStaticFiles, random } from "remotion";
import { sans, serif } from "../../../../templates/remotion/fonts";
import { clamp01, mix, rnd, TAU } from "../../../../templates/remotion/math";

export { sans, serif };
export const W = 1920, H = 1080;
export const hasPlate = (name: string) => getStaticFiles().some((f) => f.name === `plates/${name}.mp4`);
export const fmt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const rad = (d: number) => (d * Math.PI) / 180;
const px = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const blend = (a: string, b: string, t: number) => { const [p, q] = [px(a), px(b)]; return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], clamp01(t)))).join(",")})`; };

/** Full-frame SVG layer. */
export const Pic: React.FC<{ children: React.ReactNode; o?: number; clip?: string }> = ({ children, o = 1, clip }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: o, clipPath: clip }}>{children}</svg>
);
/** Everything inside opens out of a point: r px. */
export const Iris: React.FC<{ x: number; y: number; r: number; children: React.ReactNode }> = ({ x, y, r, children }) => (
  <div style={{ position: "absolute", inset: 0, clipPath: r > 2300 ? undefined : `circle(${Math.max(0, r)}px at ${x}px ${y}px)` }}>{children}</div>
);
export const T: React.FC<{ x: number; y: number; size: number; fill: string; anchor?: "start" | "middle" | "end"; font?: string; o?: number; s?: number; track?: number; children: React.ReactNode }> = ({ x, y, size, fill, anchor = "middle", font = sans, o = 1, s = 1, track = 0, children }) => (
  <text x={0} y={0} transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fill={fill} opacity={o} textAnchor={anchor} fontFamily={font} fontWeight={font === sans ? 600 : 400} letterSpacing={track} style={{ fontVariantNumeric: "tabular-nums" }}>{children}</text>
);
/** Pill label, centred on x,y. s = pop 0..1 */
export const Chip: React.FC<{ x: number; y: number; size?: number; s?: number; bg?: string; ink?: string; w?: number; children: string }> = ({ x, y, size = 40, s = 1, bg = "#14203A", ink = "#FFFFFF", w, children }) => {
  const ww = w ?? children.length * size * 0.66 + size * 1.3;
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp01(s * 1.6)}>
      <rect x={-ww / 2} y={-size * 0.85 + 7} width={ww} height={size * 1.7} rx={size * 0.85} fill="#000" opacity={0.22} />
      <rect x={-ww / 2} y={-size * 0.85} width={ww} height={size * 1.7} rx={size * 0.85} fill={bg} />
      <T x={0} y={size * 0.36} size={size} fill={ink}>{children}</T>
    </g>
  );
};
/** Block arrow from a to b. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; fill: string; o?: number; stroke?: string }> = ({ x1, y1, x2, y2, w = 26, fill, o = 1, stroke }) => {
  const L = Math.hypot(x2 - x1, y2 - y1), a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, h = Math.min(w * 1.7, L);
  if (L < 3) return null;
  return <path transform={`translate(${x1} ${y1}) rotate(${a})`} d={`M 0 ${-w / 2} H ${L - h} V ${-w * 1.15} L ${L} 0 L ${L - h} ${w * 1.15} V ${w / 2} H 0 Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? 4 : 0} strokeLinejoin="round" />;
};
export const Stars: React.FC<{ n?: number; f: number; h?: number; seed?: string; o?: number; dx?: number }> = ({ n = 170, f, h = H, seed = "st", o = 1, dx = 0 }) => {
  const s = useMemo(() => new Array(n).fill(0).map((_, i) => ({ x: random(`${seed}x${i}`) * W, y: random(`${seed}y${i}`) * h, r: 0.8 + 2.4 * random(`${seed}r${i}`) ** 3, p: random(`${seed}p${i}`) * TAU, c: random(`${seed}c${i}`) })), [n, h, seed]);
  return <g opacity={o}>{s.map((q, i) => <circle key={i} cx={(((q.x - dx * (0.3 + q.r * 0.3)) % W) + W) % W} cy={q.y} r={q.r} fill={q.c > 0.8 ? "#FFE2B8" : q.c > 0.55 ? "#BFD6FF" : "#FFFFFF"} opacity={0.55 + 0.4 * Math.sin(f / 14 + q.p)} />)}</g>;
};
export const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number; fill?: string }> = ({ x, y, s = 1, o = 1, fill = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M -120 30 q -40 -6 -34 -38 q 8 -30 44 -26 q 14 -48 66 -44 q 46 6 54 44 q 44 -16 64 18 q 40 4 34 34 q -8 16 -40 14 z" fill={fill} /><path d="M -120 30 q 110 -16 228 -2 q -10 5 -40 4 z" fill="#8FB6D4" opacity={0.35} /></g>
);

// ---- Earth's land, hand-simplified lon/lat outlines ----
const LAND: number[][][] = [
  [[-168, 66], [-162, 70], [-156, 71], [-141, 70], [-128, 70], [-115, 68], [-108, 68], [-95, 68], [-94, 72], [-85, 69], [-82, 67], [-87, 64], [-94, 61], [-94, 58], [-88, 56], [-82, 55], [-80, 51], [-78, 55], [-77, 60], [-73, 62], [-66, 59], [-61, 56], [-56, 52], [-60, 50], [-66, 50], [-65, 47], [-60, 46], [-66, 44], [-70, 43], [-70, 41], [-74, 40], [-76, 36], [-81, 31], [-80, 26], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-78, 9], [-80, 7], [-86, 11], [-94, 16], [-105, 20], [-110, 27], [-114, 31], [-110, 23], [-115, 29], [-118, 34], [-124, 40], [-124, 47], [-130, 54], [-140, 60], [-150, 60], [-158, 57], [-164, 55], [-158, 59], [-165, 61], [-161, 64]],
  [[-73, 78], [-60, 82], [-32, 83], [-18, 79], [-22, 72], [-32, 68], [-42, 60], [-50, 62], [-54, 69], [-58, 75]],
  [[-78, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -3], [-35, -6], [-38, -13], [-40, -21], [-48, -26], [-53, -33], [-57, -35], [-62, -39], [-65, -42], [-67, -47], [-69, -52], [-70, -55], [-74, -51], [-74, -44], [-73, -37], [-71, -30], [-70, -19], [-76, -14], [-81, -6], [-80, 0], [-78, 3]],
  [[-17, 15], [-16, 21], [-10, 29], [-6, 35], [3, 37], [10, 37], [11, 33], [20, 31], [25, 32], [33, 31], [36, 24], [39, 16], [43, 11], [51, 12], [48, 5], [41, -2], [40, -10], [40, -15], [35, -20], [35, -24], [32, -29], [26, -34], [18, -34], [15, -27], [12, -18], [13, -10], [9, -2], [9, 4], [4, 6], [-4, 5], [-8, 4], [-13, 9]],
  [[49, -12], [50, -16], [47, -25], [44, -23], [44, -17]],
  [[-9, 37], [-9, 43], [-2, 43], [-1, 46], [-4, 48], [2, 51], [8, 54], [9, 57], [12, 54], [20, 55], [24, 59], [30, 60], [22, 61], [25, 65], [21, 64], [17, 61], [18, 58], [13, 55.5], [11, 59], [6, 58], [5, 62], [14, 68], [25, 71], [40, 67], [44, 68], [54, 68], [68, 68], [73, 72], [80, 73], [100, 77], [113, 74], [130, 71], [140, 72], [160, 70], [179, 69], [178, 63], [170, 60], [163, 59], [162, 56], [157, 51], [156, 57], [163, 62], [155, 59], [142, 59], [135, 54], [141, 52], [138, 46], [130, 42], [127, 39], [129, 35], [126, 35], [125, 39], [121, 39], [118, 39], [122, 37], [119, 35], [122, 31], [120, 26], [114, 22], [108, 21], [106, 18], [109, 13], [105, 9], [101, 13], [103, 3], [104, 1], [101, 3], [98, 9], [97, 16], [94, 17], [91, 22], [87, 21], [80, 15], [80, 11], [77, 8], [73, 17], [70, 22], [66, 25], [57, 26], [51, 28], [48, 30], [51, 25], [56, 25], [59, 22], [52, 16], [44, 13], [39, 20], [35, 28], [34, 31], [36, 36], [28, 36], [26, 40], [35, 42], [41, 42], [37, 46], [31, 46], [28, 43], [26, 40], [23, 37], [20, 40], [14, 45], [13, 44], [18, 40], [16, 38], [12, 42], [8, 44], [3, 43], [0, 39], [-2, 37], [-6, 36]],
  [[-5, 50], [1, 51], [0, 53], [-2, 56], [-3, 58.5], [-6, 58], [-5, 55], [-3, 54], [-5, 52]], [[-10, 52], [-6, 52], [-6, 55], [-9, 54.5]], [[-24, 65], [-20, 66], [-14, 65], [-18, 63.5]],
  [[130, 32], [136, 34], [140, 35], [142, 39], [145, 43], [141, 45], [140, 40], [136, 37]], [[95, 5], [104, -2], [106, -6], [101, -2]], [[109, 1], [117, 7], [118, 1], [116, -4], [110, -3]], [[105, -6.5], [115, -8.5], [106, -7.5]],
  [[131, -1], [141, -3], [147, -6], [150, -10], [143, -9], [138, -8], [133, -4]],
  [[114, -22], [122, -18], [130, -12], [136, -12], [136, -15], [140, -17], [142, -11], [146, -19], [153, -26], [150, -37], [145, -38], [138, -34], [131, -31], [124, -33], [115, -34]],
  [[173, -35], [178, -38], [175, -41], [171, -44], [167, -46], [172, -41]],
  [[-180, -78], [-150, -77], [-120, -74], [-100, -73], [-75, -73], [-60, -64], [-60, -74], [-40, -78], [-20, -73], [0, -70], [30, -69], [55, -67], [80, -68], [110, -66], [140, -67], [165, -71], [179, -78], [179, -89], [-180, -89]],
];
const DENSE = LAND.map((p) => p.flatMap(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 7)); return new Array(n).fill(0).map((_, k) => [mix(a, c, k / n), mix(b, d, k / n)]); }));
/** Orthographic projection to unit disc: [x, y(down), z]. */
export const ortho = (lon: number, lat: number, lon0: number, lat0: number): [number, number, number] => {
  const [l, p, q] = [rad(lon - lon0), rad(lat), rad(lat0)];
  return [Math.cos(p) * Math.sin(l), -(Math.cos(q) * Math.sin(p) - Math.sin(q) * Math.cos(p) * Math.cos(l)), Math.sin(q) * Math.sin(p) + Math.cos(q) * Math.cos(p) * Math.cos(l)];
};
export const landPath = (cx: number, cy: number, r: number, lon0: number, lat0: number) => DENSE.map((poly) => {
  const q = poly.map(([a, b]) => ortho(a, b, lon0, lat0));
  if (!q.some((v) => v[2] > 0)) return "";
  return "M" + q.map(([x, y, z]) => { const k = z < 0 ? 1 / Math.max(0.001, Math.hypot(x, y)) : 1; return `${(cx + x * k * r).toFixed(1)} ${(cy + y * k * r).toFixed(1)}`; }).join("L") + "Z";
}).join("");
/** Drawn globe with land, light from upper left. */
export const Globe: React.FC<{ cx: number; cy: number; r: number; lon: number; lat?: number; ocean?: [string, string]; land?: string; coast?: string; id: string; air?: string; shade?: number }> = ({ cx, cy, r, lon, lat = 18, ocean = ["#5FB4E0", "#12406F"], land = "#7FAE5C", coast = "#4F7E3E", id, air = "#9FD8FF", shade = 0.55 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}o`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor={ocean[0]} /><stop offset="1" stopColor={ocean[1]} /></radialGradient>
      <radialGradient id={`${id}s`} cx="0.34" cy="0.3" r="0.78"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="0.4" stopColor="#fff" stopOpacity={0} /><stop offset="0.7" stopColor="#04122A" stopOpacity={0.12} /><stop offset="1" stopColor="#04122A" stopOpacity={shade} /></radialGradient>
      <radialGradient id={`${id}a`}><stop offset="0.86" stopColor={air} stopOpacity={0.75} /><stop offset="1" stopColor={air} stopOpacity={0} /></radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r * 1.13} fill={`url(#${id}a)`} />
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id}o)`} />
    <path d={landPath(cx, cy, r, lon, lat)} fill={land} stroke={coast} strokeWidth={r * 0.006} strokeLinejoin="round" />
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id}s)`} />
  </g>
);

const NL = 30, NB = 8;
/** White-hot ball of long iron crystals, turning with t. */
export const IronBall: React.FC<{ cx: number; cy: number; r: number; t: number; id: string; glow?: number }> = ({ cx, cy, r, t, id, glow = 1 }) => {
  const V = useMemo(() => new Array(NB + 1).fill(0).map((_, j) => new Array(NL).fill(0).map((_, i) => [(i + 0.75 * rnd(`v${i}-${j}`) + j * 0.6) * (TAU / NL), ((j === 0 ? 0 : j === NB ? NB : j + 0.42 * rnd(`w${i}-${j}`)) / NB) * Math.PI - Math.PI / 2])), []);
  const cols = ["#FFFFFF", "#FFF8DF", "#FFEDB8", "#FFD988", "#F9BC5C", "#EB9A3E"], roll = t * 0.011, tris: React.ReactNode[] = [];
  const P = ([lo, la]: number[], k: number) => { const l = lo + k + roll, x = Math.cos(la) * Math.sin(l), y = Math.sin(la), z = Math.cos(la) * Math.cos(l); return [x * 0.94 - y * 0.342, x * 0.342 + y * 0.94, z]; };
  for (let j = 0; j < NB; j++) for (let i = 0; i < NL; i++) {
    const w = i === NL - 1 ? TAU : 0, n = (i + 1) % NL, a = P(V[j][i], 0), b = P(V[j][n], w), c = P(V[j + 1][n], w), d = P(V[j + 1][i], 0);
    [[a, b, c], [a, c, d]].forEach((q, k) => {
      if (q[0][2] + q[1][2] + q[2][2] < 0) return;
      const mx = (q[0][0] + q[1][0] + q[2][0]) / 3, my = (q[0][1] + q[1][1] + q[2][1]) / 3;
      const s = clamp01(0.22 + 0.5 * random(`c${i}-${j}-${k}`) + 0.3 * (mx * 0.5 + my * 0.6) + 0.12 * Math.sin(t / 11 + i * 2.1 + j));
      tris.push(<path key={`${i}-${j}-${k}`} d={`M${q.map((v) => `${(cx + v[0] * r).toFixed(1)} ${(cy + v[1] * r).toFixed(1)}`).join("L")}Z`} fill={cols[Math.floor(s * 5.99)]} stroke="#FFFDF0" strokeOpacity={0.75} strokeWidth={r * 0.005} strokeLinejoin="round" />);
    });
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0.5" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="0.62" stopColor="#FFB648" stopOpacity={0.5} /><stop offset="1" stopColor="#FF7A1E" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}s`} cx="0.42" cy="0.38" r="0.66"><stop offset="0" stopColor="#fff" stopOpacity={0.75} /><stop offset="0.45" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.8" stopColor="#F08A2A" stopOpacity={0.22} /><stop offset="1" stopColor="#B4480F" stopOpacity={0.72} /></radialGradient>
        <clipPath id={`${id}c`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.9} fill={`url(#${id}g)`} opacity={glow} />
      <circle cx={cx} cy={cy} r={r} fill="#FFD988" /><g clipPath={`url(#${id}c)`}>{tris}</g><circle cx={cx} cy={cy} r={r} fill={`url(#${id}s)`} />
    </g>
  );
};
/** Slow orange-gold melt filling the frame. */
export const Melt: React.FC<{ f: number; id: string; cool?: number }> = ({ f, id, cool = 0 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}m`} gradientUnits="userSpaceOnUse" cx={960} cy={470} r={1150}><stop offset="0" stopColor={blend("#FFC65A", "#A9D3E8", cool)} /><stop offset="0.45" stopColor={blend("#F0801F", "#5D94B8", cool)} /><stop offset="1" stopColor={blend("#8E2A08", "#1E3F60", cool)} /></radialGradient>
      <radialGradient id={`${id}h`}><stop offset="0" stopColor="#FFD070" stopOpacity={0.6} /><stop offset="1" stopColor="#FFB040" stopOpacity={0} /></radialGradient><radialGradient id={`${id}d`}><stop offset="0" stopColor="#7A1E05" stopOpacity={0.5} /><stop offset="1" stopColor="#7A1E05" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}m)`} />
    {/* hot and dark cells drifting, then flow lines turning round the middle */}
    {new Array(18).fill(0).map((_, i) => {
      const a = random(`mb${i}`) * TAU + f / (260 + 160 * random(`mv${i}`)), d = 330 + 760 * random(`md${i}`), r = 190 + 240 * random(`mz${i}`);
      return <ellipse key={`c${i}`} transform={`translate(${960 + d * 1.15 * Math.cos(a)} ${470 + d * 0.75 * Math.sin(a)}) rotate(${(a * 180) / Math.PI + 90})`} rx={r * 1.5} ry={r * 0.62} fill={`url(#${id}${i % 2 ? "h" : "d"})`} />;
    })}
    {new Array(46).fill(0).map((_, i) => {
      const r = 350 + 820 * Math.sqrt(i / 45), a = random(`mx${i}`) * TAU + f / (150 + r * 0.25), n = 14, sp = 0.35 + 0.7 * random(`my${i}`), w = 5 + 20 * random(`mw${i}`), pt = (k: number, s: number) => { const t = k / n, q = a + sp * t, rr = r + 22 * Math.sin(q * 5 + f / 34 + i) + s * w * Math.sin(Math.PI * t); return `${(960 + rr * Math.cos(q)).toFixed(1)} ${(470 + rr * Math.sin(q)).toFixed(1)}`; };
      return <path key={i} d={`M${new Array(n + 1).fill(0).map((_, k) => pt(k, 0.5)).join("L")}L${new Array(n + 1).fill(0).map((_, k) => pt(n - k, -0.5)).join("L")}Z`} fill={i % 3 === 0 ? "#6E1C05" : i % 3 === 1 ? "#FFD27A" : "#FFF0B8"} opacity={i % 3 === 0 ? 0.26 : 0.4} />;
    })}
  </g>
);
export const Moon: React.FC<{ cx: number; cy: number; r: number; id: string }> = ({ cx, cy, r, id }) => (
  <g transform={`translate(${cx} ${cy}) scale(${r / 100})`}>
    <defs><radialGradient id={`${id}mo`} cx="0.36" cy="0.32" r="0.78"><stop offset="0" stopColor="#FBFAF4" /><stop offset="0.55" stopColor="#CFCDC6" /><stop offset="1" stopColor="#6E6F7A" /></radialGradient><clipPath id={`${id}mc`}><circle r={100} /></clipPath></defs>
    <circle r={100} fill={`url(#${id}mo)`} />
    <g clipPath={`url(#${id}mc)`}>
      <g fill="#7F818C" opacity={0.55}><path d="M -62 -46 q 20 -24 46 -10 q 18 14 4 34 q -14 20 -38 14 q -26 -10 -12 -38 z" /><path d="M 2 -52 q 22 -14 34 6 q 6 20 -16 24 q -22 0 -18 -30 z" /><path d="M 26 -14 q 22 -8 32 10 q 2 24 -20 22 q -22 -6 -12 -32 z" /><path d="M -82 -6 q 18 -10 32 8 q 12 26 -4 44 q -22 4 -30 -16 z" /><path d="M -30 18 q 22 -8 30 10 q 0 22 -22 20 q -18 -8 -8 -30 z" /><path d="M 64 -44 q 14 0 14 14 q -6 14 -18 6 z" /></g>
      {new Array(34).fill(0).map((_, i) => { const a = random(`cr${i}`) * TAU, d = 96 * Math.sqrt(random(`cd${i}`)), q = 2 + 8 * random(`cq${i}`) ** 3; return <g key={i} transform={`translate(${d * Math.cos(a)} ${d * Math.sin(a)})`}><circle r={q} fill="#8D8E96" opacity={0.6} /><circle cx={q * 0.22} cy={q * 0.22} r={q * 0.82} fill="#DEDCD4" opacity={0.85} /></g>; })}
      <g stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1}>{new Array(9).fill(0).map((_, i) => <line key={i} x1={-8} y1={68} x2={-8 + 34 * Math.cos(i * 0.7)} y2={68 + 34 * Math.sin(i * 0.7)} />)}</g><circle cx={-8} cy={68} r={6} fill="#F6F4EC" />
    </g>
  </g>
);
/** Compass / magnet needle. ang 0 = red tip up. */
export const Needle: React.FC<{ x: number; y: number; len: number; ang: number; red?: string; blue?: string; o?: number }> = ({ x, y, len, ang, red = "#E2382E", blue = "#F4EBD8", o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${len / 100})`} opacity={o}>
    <path d="M 0 -50 L 13 0 H -13 Z" fill={red} /><path d="M 0 -50 L 13 0 H 0 Z" fill="#000" opacity={0.18} /><path d="M 0 50 L 13 0 H -13 Z" fill={blue} /><path d="M 0 50 L 13 0 H 0 Z" fill="#000" opacity={0.14} /><circle r={5} fill="#FFF7E2" stroke="#4A3520" strokeWidth={2} />
  </g>
);
/** Gold fills: url(#ID-gold) diagonal, url(#ID-goldv) vertical, url(#ID-ball) sphere. */
export const GoldDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF6C4" /><stop offset="0.28" stopColor="#FFD54A" /><stop offset="0.55" stopColor="#D08A12" /><stop offset="0.74" stopColor="#FFE27A" /><stop offset="1" stopColor="#8E5206" /></linearGradient>
    <linearGradient id={`${id}-goldv`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1AE" /><stop offset="0.12" stopColor="#FFD349" /><stop offset="0.6" stopColor="#DE9A1B" /><stop offset="1" stopColor="#94560A" /></linearGradient>
    <radialGradient id={`${id}-ball`} cx="0.36" cy="0.3" r="0.78"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.22" stopColor="#FFE27A" /><stop offset="0.55" stopColor="#F0AE27" /><stop offset="0.85" stopColor="#A9660C" /><stop offset="1" stopColor="#6B3B05" /></radialGradient>
  </defs>
);
export const Glint: React.FC<{ x: number; y: number; r: number; o?: number; rot?: number }> = ({ x, y, r, o = 1, rot = 0 }) => (o <= 0.01 ? null : <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 100})`} opacity={o} fill="#FFFDEB" d="M 0 -100 Q 6 -6 100 0 Q 6 6 0 100 Q -6 6 -100 0 Q -6 -6 0 -100 Z" />);
export const GoldRing: React.FC<{ x: number; y: number; s?: number; id: string }> = ({ x, y, s = 1, id }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={14} cy={158} rx={150} ry={22} fill="#000" opacity={0.35} />
    <path fillRule="evenodd" d="M -150 0 a 150 150 0 1 0 300 0 a 150 150 0 1 0 -300 0 M -112 -4 a 114 116 0 1 0 228 0 a 114 116 0 1 0 -228 0" fill={`url(#${id}-gold)`} />
    <path fillRule="evenodd" d="M -112 -4 a 114 116 0 1 0 228 0 a 114 116 0 1 0 -228 0 M -96 2 a 104 110 0 1 0 208 0 a 104 110 0 1 0 -208 0" fill="#7A4606" />
    <path d="M -132 -30 A 136 136 0 0 1 -30 -132" fill="none" stroke="#FFFDEB" strokeWidth={11} strokeLinecap="round" /><path d="M 128 44 A 136 136 0 0 1 60 121" fill="none" stroke="#FFF2B0" strokeWidth={7} strokeLinecap="round" />
  </g>
);
export const GoldCoins: React.FC<{ x: number; y: number; s?: number; id: string; n?: number }> = ({ x, y, s = 1, id, n = 7 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={14} cy={108} rx={150} ry={34} fill="#000" opacity={0.35} />
    {new Array(n).fill(0).map((_, i) => { const yy = 96 - i * 31, dx = 9 * rnd(`co${i}`); return (
      <g key={i} transform={`translate(${dx} ${yy})`}><path d="M -124 -26 v 27 a 124 38 0 0 0 248 0 v -27 z" fill={`url(#${id}-gold)`} />{new Array(16).fill(0).map((_, k) => { const q = -1.45 + (k / 15) * 2.9; return <line key={k} x1={124 * Math.sin(q)} x2={124 * Math.sin(q)} y1={-26 + 38 * Math.cos(q)} y2={38 * Math.cos(q)} stroke="#7A4606" strokeWidth={2.5} opacity={0.5} />; })}<ellipse cy={-26} rx={124} ry={38} fill="#FFDB62" stroke="#A8680D" strokeWidth={3} /><ellipse cy={-26} rx={100} ry={29} fill={`url(#${id}-gold)`} opacity={0.75} /></g>); })}
    <path transform={`translate(${9 * rnd(`co${n - 1}`)} ${96 - (n - 1) * 31 - 26}) scale(1 .32)`} d="M 0 -58 L 15 -18 L 56 -18 L 23 8 L 35 48 L 0 24 L -35 48 L -23 8 L -56 -18 L -15 -18 Z" fill="#FFF2B0" stroke="#A8680D" strokeWidth={3} />
  </g>
);
export const GoldBars: React.FC<{ x: number; y: number; s?: number; id: string }> = ({ x, y, s = 1, id }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={20} cy={132} rx={270} ry={30} fill="#000" opacity={0.35} />
    {[[-122, 122], [122, 122], [0, 26]].map(([a, b], i) => (
      <g key={i} transform={`translate(${a} ${b})`}><path d="M -112 0 L -84 -78 H 84 L 112 0 Z" fill={`url(#${id}-goldv)`} /><path d="M -84 -78 L -58 -104 H 108 L 84 -78 Z" fill="#FFF0A6" /><path d="M 84 -78 L 108 -104 L 134 -26 L 112 0 Z" fill="#9A5C0B" /><rect x={-50} y={-54} width={100} height={30} rx={5} fill="#B87713" opacity={0.7} /><path d="M -78 -72 H 40" stroke="#FFFDEB" strokeWidth={5} strokeLinecap="round" /></g>
    ))}
  </g>
);
/** Family car, side view, wheels on y, h = total height px (drawn 230 x 86). */
export const Car: React.FC<{ x: number; y: number; h: number; color: string; flip?: boolean }> = ({ x, y, h, color, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${((flip ? -1 : 1) * h) / 86} ${h / 86})`}>
    <path d="M -112 -20 q -4 -26 14 -30 l 34 -6 q 26 -30 52 -30 h 34 q 24 0 46 32 q 34 4 42 12 q 6 8 4 24 q -2 6 -10 6 h -208 q -8 0 -8 -8 z" fill={color} />
    <path d="M -52 -56 q 20 -22 40 -22 h 6 v 24 h -44 z M 2 -78 h 18 q 16 0 32 24 h -50 z" fill="#CFE9F5" /><path d="M -112 -26 h 224 v 8 h -224 z" fill="#000" opacity={0.14} />
    <rect x={102} y={-40} width={12} height={9} rx={4} fill="#FFF3B0" /><rect x={-113} y={-42} width={9} height={11} rx={4} fill="#C22" />
    {[-64, 66].map((q) => <g key={q}><circle cx={q} cy={-16} r={18} fill="#1B1E26" /><circle cx={q} cy={-16} r={8.5} fill="#C8CDD6" /></g>)}
  </g>
);
