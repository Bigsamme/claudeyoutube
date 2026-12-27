import React, { useMemo } from "react";
import { AbsoluteFill, Freeze, random, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../templates/remotion/math";
import { LAND } from "../../../gps/src/kit/land";

export { sans, serif };
export const W = 1080, H = 1920;
export type Pt = [number, number];
export const out3 = (t: number) => 1 - (1 - t) ** 3;
export const lin = (t: number) => t;
export const S: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, ...style }}>{children}</svg>;

/** One piece of on-screen text that pops in. x, y: centre (or left/right edge with align) and middle of the line. edge: outline colour, so it reads on any picture. */
export const T: React.FC<{ x: number; y: number; size: number; at?: number; out?: number; color?: string; edge?: string; w?: number; align?: "l" | "c" | "r"; font?: string; rot?: number; track?: string; op?: number; children: React.ReactNode }> = ({ x, y, size, at = -99, out, color = "#FFFFFF", edge, w = 10, align = "c", font = sans, rot = 0, track = "-0.01em", op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = at < -50 ? 1 : springAt(f, at - 1, 14, 200), o = out === undefined ? 1 : 1 - ramp(f, out, out + 6);
  return (
    <div style={{ position: "absolute", left: align === "l" ? x : align === "c" ? x - 700 : x - 1400, width: 1400, top: y - size * 0.6, textAlign: align === "l" ? "left" : align === "c" ? "center" : "right", fontFamily: font, fontWeight: font === serif ? 400 : 600, fontSize: size, lineHeight: 1.2, letterSpacing: track, whiteSpace: "nowrap", color, WebkitTextStroke: edge ? `${w}px ${edge}` : undefined, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums", opacity: Math.min(1, s * 1.8) * o * op, rotate: `${rot}deg`, scale: `${0.6 + 0.4 * s}`, transformOrigin: align === "l" ? "0% 50%" : align === "c" ? "50% 50%" : "100% 50%" }}>{children}</div>
  );
};
export const num = (n: number) => Math.round(n).toLocaleString("en-US");

/** The old scene, frozen on its last frame, is pushed away by a ring of sound from (x, y) during the first `n` frames of the new one. */
export const RingWipe: React.FC<{ from: React.FC; last: number; x?: number; y?: number; n?: number; color?: string; children: React.ReactNode }> = ({ from: Old, last, x = 540, y = 800, n = 13, color = "#FFF6DC", children }) => {
  const f = useCurrentFrame();
  const r = 60 + 1700 * ramp(f, 0, n, (t) => t * t * 0.55 + t * 0.45);
  return (
    <AbsoluteFill>
      {children}
      {f < n ? (
        <>
          <AbsoluteFill style={{ clipPath: `path(evenodd, "M 0 0 H ${W} V ${H} H 0 Z M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z")` }}><Freeze frame={last}><Old /></Freeze></AbsoluteFill>
          <S><circle cx={x} cy={y} r={r + 34} fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={90} /><circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={16} /></S>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- maps ---------------- */
export const KRAK: Pt = [105.42, -6.1], RODR: Pt = [63.42, -19.72], BATAVIA: Pt = [106.83, -6.13], NYC: Pt = [-74.0, 40.71], LAX: Pt = [-118.24, 34.05];
const D = Math.PI / 180;
/** Azimuthal equidistant map: true distances and true circles round `c`. rot: degrees the map is turned clockwise. Returns screen px. */
export type View = { c: Pt; x: number; y: number; k: number; rot?: number };
export const aeqd = (v: View) => {
  const [l0, p0] = [v.c[0] * D, v.c[1] * D], sp = Math.sin(p0), cp = Math.cos(p0), cr = Math.cos((v.rot ?? 0) * D), sr = Math.sin((v.rot ?? 0) * D);
  return ([lo, la]: Pt): Pt => {
    const l = lo * D - l0, p = la * D, cc = sp * Math.sin(p) + cp * Math.cos(p) * Math.cos(l);
    const c = Math.acos(Math.max(-1, Math.min(1, cc))), k = c < 1e-6 ? 6371 : (6371 * c) / Math.sin(c);
    const X = k * Math.cos(p) * Math.sin(l) * v.k, Y = -k * (cp * Math.sin(p) - sp * Math.cos(p) * Math.cos(l)) * v.k;
    return [v.x + X * cr - Y * sr, v.y + X * sr + Y * cr];
  };
};
const cut = (poly: Pt[], step: number): Pt[] => poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); return Array.from({ length: n }, (_, k): Pt => [mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)]); });
/** Breaks straight edges into small coves so hand-drawn coasts look like coasts. */
export const rough = (poly: Pt[], step: number, amp: number, seed: string): Pt[] => cut(poly, step).map(([x, y], i) => [x + (random(`${seed}x${i}`) - 0.5) * amp, y + (random(`${seed}y${i}`) - 0.5) * amp]);
export const d = (pts: Pt[], close = true) => { // rounded path through midpoints
  if (!close) return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}`;
  const m = pts.map((p, i): Pt => { const q = pts[(i + 1) % pts.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  return `M${m[m.length - 1].map((v) => v.toFixed(1)).join(" ")}${pts.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[i][0].toFixed(1)} ${m[i][1].toFixed(1)}`).join("")}Z`;
};
export const JAVA: Pt[] = [[105.2, -6.8], [105.25, -6.62], [105.42, -6.75], [105.62, -6.84], [105.66, -6.6], [105.83, -6.45], [105.83, -6.25], [105.9, -6.06], [106.0, -5.9], [106.1, -5.89], [106.17, -6.02], [106.35, -5.97], [106.55, -6.03], [106.7, -6.02], [106.83, -6.1], [107.0, -6.05], [107.02, -5.93], [107.3, -5.95], [107.6, -6.2], [108.0, -6.28], [108.3, -6.25], [108.55, -6.72], [109, -6.85], [110, -6.9], [110.4, -6.95], [110.9, -6.4], [111.5, -6.65], [112.6, -6.9], [112.75, -7.3], [113, -7.7], [114.4, -7.75], [114.4, -8.6], [113.5, -8.4], [112, -8.3], [111, -8.25], [110, -7.95], [109, -7.7], [108.5, -7.8], [107.8, -7.7], [106.8, -7.42], [106.4, -7.38], [106.5, -7.0], [106.25, -6.93], [105.9, -6.86], [105.5, -6.86]];
export const SUMATRA: Pt[] = [[102.3, -3.9], [103.5, -5.0], [104.0, -5.3], [104.55, -5.93], [104.6, -5.55], [104.75, -5.6], [105.0, -5.82], [105.15, -5.75], [105.22, -5.47], [105.35, -5.5], [105.6, -5.82], [105.75, -5.88], [105.82, -5.6], [105.86, -5.0], [105.87, -4.3], [105.95, -3.9], [106.05, -3.2], [105.6, -2.5], [104.9, -2.3], [104.5, -1.7], [103.5, -1.0], [103.4, 0], [102.5, 0.6], [101.5, 1.7], [100.4, 2.6], [99, 3.5], [98, 4.3], [97.5, 5.2], [95.4, 5.6], [95.6, 4.8], [97, 3.3], [98.5, 1.9], [99, 0.3], [100.4, -1], [101, -2.2]];
export const BANGKA: Pt[] = [[105.2, -1.9], [105.8, -1.6], [106.2, -2.3], [106.8, -3.0], [106.1, -2.85]];
const USA_: Pt[] = [[-124.7, 48.4], [-122.8, 49], [-95.2, 49], [-94.6, 48.7], [-89.6, 48], [-88.4, 47.9], [-87.8, 47.4], [-84.8, 46.6], [-84.7, 45.8], [-83.4, 45.2], [-82.5, 43], [-83.1, 42], [-81.7, 41.5], [-79, 42.7], [-79, 43.3], [-76.4, 43.5], [-75, 45], [-71.5, 45], [-70.3, 46.2], [-69.2, 47.4], [-68, 47.2], [-67, 44.8], [-70, 43.7], [-70.8, 42.6], [-70, 41.8], [-71.4, 41.4], [-73.8, 40.9], [-74, 40.4], [-74.9, 39], [-75.6, 39.4], [-75.2, 38], [-76, 36.9], [-75.6, 35.3], [-77.9, 33.9], [-79.3, 33.1], [-81.2, 31.8], [-81.4, 30.4], [-80.1, 27], [-80.4, 25.3], [-81.2, 25.2], [-82.7, 27.6], [-82.8, 29.1], [-84, 30.1], [-85.4, 29.7], [-88, 30.3], [-89.4, 30.2], [-89.4, 29.1], [-91.4, 29.4], [-94, 29.7], [-97.1, 27.8], [-97.3, 25.9], [-99.2, 26.5], [-101.4, 29.8], [-103.2, 29], [-104.6, 29.6], [-106.5, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.4, 33.8], [-120.6, 34.6], [-122.4, 37.2], [-123.8, 39.3], [-124.3, 40.4], [-124.1, 43.5], [-124.1, 46.2]];
export const USA = USA_;
const WORLD = LAND.map((p, i) => ({ p, i })).filter(({ i, p }) => !(p[0][0] === 95 && p[0][1] === 5) && !(p[0][0] === 106 && p[0][1] === -6) && i >= 0).map(({ p, i }) => rough(p as Pt[], 2.4, 0.9, `w${i}`));
export const LANDS: Pt[][] = [...WORLD, SUMATRA, JAVA, BANGKA];
/** World coasts as one path, projected by pr. Points further than `far` km from view centre c are dropped. */
export const coast = (pr: (p: Pt) => Pt, c: Pt, far: number, lands = LANDS) => lands.map((poly) => {
  const keep = poly.some(([lo, la]) => Math.acos(Math.max(-1, Math.min(1, Math.sin(la * D) * Math.sin(c[1] * D) + Math.cos(la * D) * Math.cos(c[1] * D) * Math.cos((lo - c[0]) * D)))) * 6371 < far);
  return keep ? d(poly.map(pr)) : "";
}).join("");

/** Point on the globe seen from (lon, lat) = (yaw, pitch): x, y in unit radius (y down), z towards the viewer. */
export const orb = (yaw: number, pitch: number) => ([lo, la]: Pt): [number, number, number] => {
  const l = (lo - yaw) * D, p = la * D, q = pitch * D, x = Math.cos(p) * Math.sin(l), a = Math.cos(p) * Math.cos(l), b = Math.sin(p);
  return [x, -(b * Math.cos(q) - a * Math.sin(q)), a * Math.cos(q) + b * Math.sin(q)];
};
const FINE = LANDS.map((p) => cut(p, 5));
const ANTI: Pt = [KRAK[0] - 180, -KRAK[1]];
/** Point at angular distance a (deg) and bearing b (deg) from p. */
export const from = (p: Pt, a: number, b: number): Pt => {
  const la = p[1] * D, A = a * D, B = b * D, y = Math.asin(Math.sin(la) * Math.cos(A) + Math.cos(la) * Math.sin(A) * Math.cos(B));
  return [p[0] + Math.atan2(Math.sin(B) * Math.sin(A) * Math.cos(la), Math.cos(A) - Math.sin(la) * Math.sin(y)) / D, y / D];
};
void ANTI;
/** Shaded blue-and-white Earth. rings: [angle from Krakatoa in deg, strength]. */
export const Globe: React.FC<{ x: number; y: number; r: number; yaw: number; pitch: number; id: string; rings?: [number, number][]; clouds?: number }> = ({ x, y, r, yaw, pitch, id, rings = [], clouds = 0 }) => {
  const pr = orb(yaw, pitch);
  const land = FINE.map((poly) => {
    let seen = false;
    const pts = poly.map((p): Pt => { const [a, b, z] = pr(p); if (z > 0) { seen = true; return [x + a * r, y + b * r]; } const h = Math.hypot(a, b) || 1; return [x + (a / h) * r, y + (b / h) * r]; });
    return seen ? d(pts, false) + "Z" : "";
  }).join("");
  const line = (pts: Pt[]) => { let s = "", on = false; for (const p of pts) { const [a, b, z] = pr(p); if (z > 0.0) { s += `${on ? "L" : "M"}${(x + a * r).toFixed(1)} ${(y + b * r).toFixed(1)}`; on = true; } else on = false; } return s; };
  const cl = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ lo: random(`cl${i}`) * 360, la: (random(`ca${i}`) - 0.5) * 130, n: 4 + Math.floor(random(`cn${i}`) * 5), s: 0.5 + random(`cs${i}`) })), []);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sea`} cx="36%" cy="30%" r="82%"><stop offset="0" stopColor="#4FC3EC" /><stop offset="0.5" stopColor="#1C83C6" /><stop offset="1" stopColor="#0B3F86" /></radialGradient>
        <radialGradient id={`${id}sh`} cx="34%" cy="28%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity={0.26} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /><stop offset="0.78" stopColor="#04143C" stopOpacity={0.25} /><stop offset="1" stopColor="#020A26" stopOpacity={0.78} /></radialGradient>
        <radialGradient id={`${id}air`} cx="50%" cy="50%" r="50%"><stop offset="0.86" stopColor="#7FD4FF" stopOpacity={0.75} /><stop offset="0.92" stopColor="#58B4F5" stopOpacity={0.28} /><stop offset="1" stopColor="#58B4F5" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}land`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9D08A" /><stop offset="0.5" stopColor="#6FAE5C" /><stop offset="1" stopColor="#D9C58A" /></linearGradient>
        <clipPath id={`${id}clip`}><circle cx={x} cy={y} r={r} /></clipPath>
      </defs>
      <circle cx={x} cy={y} r={r * 1.15} fill={`url(#${id}air)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}sea)`} />
      <path d={[-60, -30, 0, 30, 60].map((la) => line(Array.from({ length: 73 }, (_, i): Pt => [i * 5, la]))).join("") + Array.from({ length: 12 }, (_, k) => line(Array.from({ length: 35 }, (_, i): Pt => [k * 30, -85 + i * 5]))).join("")} fill="none" stroke="#BFE9FF" strokeOpacity={0.22} strokeWidth={2} />
      <path d={land} fill={`url(#${id}land)`} stroke="#F3E9BC" strokeWidth={2.5} strokeOpacity={0.8} />
      <g clipPath={`url(#${id}clip)`}>
        {cl.flatMap((c, i) => Array.from({ length: c.n }, (_, k) => { const [a, b, z] = pr([c.lo + clouds + k * 6, c.la + Math.sin(k * 1.4 + i) * 3]); return z > 0.1 ? <ellipse key={`${i}-${k}`} cx={x + a * r} cy={y + b * r} rx={r * 0.075 * c.s * (0.35 + 0.65 * z)} ry={r * 0.026 * c.s} transform={`rotate(${(a * b * 60).toFixed(0)} ${x + a * r} ${y + b * r})`} fill="#fff" opacity={0.42} /> : null; }))}
      </g>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}sh)`} />
      {rings.map(([a, k], i) => {
        if (k <= 0.02) return null;
        const p = line(Array.from({ length: 91 }, (_, j) => from(KRAK, a, j * 4)));
        const q = line(Array.from({ length: 91 }, (_, j) => from(KRAK, Math.max(1, a - 5), j * 4)));
        return <g key={i} fill="none" strokeLinecap="round" opacity={k}><path d={q} stroke="#FFD98A" strokeOpacity={0.4} strokeWidth={r * 0.075} /><path d={p} stroke="#FFC24A" strokeOpacity={0.55} strokeWidth={r * 0.05} /><path d={p} stroke="#FFFBE8" strokeWidth={r * 0.017} /></g>;
      })}
    </g>
  );
};
export const Stars: React.FC<{ n?: number; f?: number }> = ({ n = 130, f = 0 }) => <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * H} r={0.8 + random(`sr${i}`) * 2.4} fill="#EAF4FF" opacity={0.35 + 0.35 * Math.sin(f / 9 + i * 2.1) + 0.2} />)}</>;

export const Rose: React.FC<{ x: number; y: number; r: number; rot: number; ink: string; paper: string }> = ({ x, y, r, rot, ink, paper }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r * 0.78} fill={paper} fillOpacity={0.55} stroke={ink} strokeWidth={3} /><circle r={r * 0.66} fill="none" stroke={ink} strokeWidth={1.5} />
    {[45, 135, 225, 315, 0, 90, 180, 270].map((a, i) => { const L = i < 4 ? r * 0.6 : r; return <g key={a} transform={`rotate(${a})`}><path d={`M 0 ${-L} L ${r * 0.14} ${-r * 0.14} L 0 0 Z`} fill={a === 0 ? "#C8412B" : ink} /><path d={`M 0 ${-L} L ${-r * 0.14} ${-r * 0.14} L 0 0 Z`} fill={paper} stroke={ink} strokeWidth={1.5} /></g>; })}
  </g>
);

/* ---------------- people ---------------- */
export type Limbs = { al: Pt; ar: Pt; ll: Pt; lr: Pt; lean?: number; head?: number };
export const POSE = {
  stand: { al: [12, 4], ar: [-12, -4], ll: [4, 0], lr: [-4, 0] }, cover: { al: [126, 226], ar: [-126, -226], ll: [9, 3], lr: [-9, -3], lean: 3, head: 8 },
  hear: { al: [14, 6], ar: [-122, -222], ll: [6, 0], lr: [-8, 0], lean: 4, head: 5 }, scope: { al: [-96, -112], ar: [-86, -128], ll: [8, 0], lr: [-10, 0], lean: 2, head: -4 }, talk: { al: [20, 10], ar: [-50, -110], ll: [4, 0], lr: [-4, 0] }, up: { al: [150, 170], ar: [-150, -170], ll: [6, 0], lr: [-6, 0] },
} satisfies Record<string, Limbs>;
/** The film's traveller (templates Person, orange jacket) with free joint angles and a straw hat. x, y: feet; h: px. */
export const Man: React.FC<{ x: number; y: number; h: number; p: Limbs; flip?: boolean; jacket?: string; pants?: string; hat?: boolean; skin?: string; t?: number; hold?: React.ReactNode; hair?: string }> = ({ x, y, h, p, flip, jacket = "#F26B2A", pants = "#2E3A55", hat = true, skin = "#C98A62", t = 0, hold, hair = "#2C1B14" }) => {
  const w = Math.sin(t / 8) * 1.6, dark = "#171B26";
  const limb = (sx: number, sy: number, a: Pt, L: Pt, wd: number, c: string, end: React.ReactNode, k = 0) => (
    <g transform={`translate(${sx} ${sy}) rotate(${a[0] + k})`}><line x1={0} y1={0} x2={0} y2={L[0]} stroke={c} strokeWidth={wd} strokeLinecap="round" />
      <g transform={`translate(0 ${L[0]}) rotate(${a[1] - a[0]})`}><line x1={0} y1={0} x2={0} y2={L[1]} stroke={c} strokeWidth={wd * 0.88} strokeLinecap="round" /><g transform={`translate(0 ${L[1]})`}>{end}</g></g></g>
  );
  const hand = <circle cx={0} cy={4} r={6.6} fill={skin} />, boot = <path d="M -7 -4 h 13 q 11 3 11 11 h -24 z" fill={dark} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${((flip ? -1 : 1) * h) / 200} ${h / 200})`}>
      {limb(7, -88, p.lr, [40, 38], 17, pants, boot)}{limb(-7, -88, p.ll, [40, 38], 17, pants, boot)}
      <g transform={`rotate(${(p.lean ?? 0) + w * 0.4} 0 -88)`}>
        <path d="M -19 -146 q 19 -9 38 0 l 1 60 q -20 7 -40 0 z" fill={jacket} /><path d="M -19.5 -108 h 39.5 v 7 h -39.5 z" fill="#FFF3C8" opacity={0.85} /><path d="M 6 -148 l 13 2 l 1 60 q -7 3 -14 3 z" fill="#000" opacity={0.13} />
        <g transform={`translate(0 -150) rotate(${p.head ?? 0})`}>
          <rect x={-5} y={-8} width={10} height={14} fill={skin} /><ellipse cx={0} cy={-23} rx={16.5} ry={18.5} fill={skin} /><ellipse cx={-3} cy={-21} rx={3.4} ry={5} fill="#000" opacity={0.14} />
          <circle cx={6} cy={-23} r={1.9} fill={dark} /><circle cx={13} cy={-23} r={1.7} fill={dark} /><path d="M 5 -13 q 5 3 8 0" fill="none" stroke={dark} strokeWidth={1.7} strokeLinecap="round" />
          <path d="M -17 -20 q -3 -24 18 -24 q 17 0 16 14 q -12 -6 -22 -4 q -7 3 -7 14 z" fill={hair} />
          {hat ? <><path d="M -15 -33 q 1 -19 16 -19 q 14 0 15 19 z" fill="#E9C46F" /><path d="M -15 -37 q 16 5 31 0 v 5 h -31 z" fill="#8C3B22" /><ellipse cx={1} cy={-32} rx={28} ry={5} fill="#D9AE55" /></> : null}
        </g>
        {limb(-16, -139, p.al, [27, 26], 13, jacket, hand, w)}{limb(16, -139, p.ar, [27, 26], 13, jacket, hand, -w)}
        {hold}
      </g>
    </g>
  );
};
export const shake = (f: number, at: number, amp: number, decay = 7): Pt => { const k = hit(f, at, decay) * amp; return [Math.sin(f * 2.7) * k, Math.cos(f * 3.3) * k]; };
export { clamp01, hit, mix, ramp, springAt, TAU };
