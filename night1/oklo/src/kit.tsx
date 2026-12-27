import React, { useMemo } from "react";
import { clamp01, hit, mix, poly, ramp, random, springAt, TAU, H, W, type Pt } from "../../../templates/remotion/shorts/scene";

export * from "../../../templates/remotion/shorts/scene";
export const U5 = "#1F8CFF", INK = "#14263A", CREAM = "#FFF6E3";

const BALL: Record<string, [string, string, string]> = {
  u5: ["#D6F1FF", "#2F97FF", "#0B3FA8"], u8: ["#F1F4F6", "#9AA7B2", "#56636F"], nt: ["#FFFFFF", "#FFD84A", "#D98A00"], pu: ["#FFE1C9", "#FF7A2E", "#A8340A"],
  gn: ["#E2FFD9", "#4DB95A", "#1B6B33"], vi: ["#F3E2FF", "#A866F0", "#5522A0"], rd: ["#FFDCD6", "#F0503C", "#97190F"], ye: ["#FFF7CC", "#F2BF27", "#A87204"], wh: ["#FFFFFF", "#EEF6FB", "#A9BDCC"], tl: ["#D9FFFA", "#23B5A8", "#0B6660"],
};
export type Kind = "u5" | "u8" | "nt" | "pu" | "gn" | "vi" | "rd" | "ye" | "wh" | "tl";
/** Gradients for balls, glows and rock. Put once in every svg that uses them. */
export const Defs: React.FC = () => (
  <defs>
    {Object.entries(BALL).map(([k, c]) => <radialGradient key={k} id={`ok-${k}`} cx="0.36" cy="0.3" r="0.78"><stop offset="0" stopColor={c[0]} /><stop offset="0.42" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient>)}
    <radialGradient id="ok-glow"><stop offset="0" stopColor="#DDF4FF" stopOpacity="1" /><stop offset="0.28" stopColor="#4FB2FF" stopOpacity="0.85" /><stop offset="0.62" stopColor="#1467FF" stopOpacity="0.35" /><stop offset="1" stopColor="#1467FF" stopOpacity="0" /></radialGradient>
    <radialGradient id="ok-warm"><stop offset="0" stopColor="#FFFBE0" stopOpacity="1" /><stop offset="0.35" stopColor="#FFD55A" stopOpacity="0.8" /><stop offset="1" stopColor="#FF9A2E" stopOpacity="0" /></radialGradient>
    <radialGradient id="ok-shade"><stop offset="0" stopColor="#1A1008" stopOpacity="0.45" /><stop offset="1" stopColor="#1A1008" stopOpacity="0" /></radialGradient>
  </defs>
);
export const Glow: React.FC<{ x: number; y: number; r: number; o?: number; warm?: boolean }> = ({ x, y, r, o = 1, warm }) => o <= 0.01 ? null : <circle cx={x} cy={y} r={r} fill={`url(#ok-${warm ? "warm" : "glow"})`} opacity={Math.min(1, o)} />;
export const Shadow: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry = rx * 0.16, o = 1 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#ok-shade)" opacity={o} />;
export const Ball: React.FC<{ x: number; y: number; r: number; k?: Kind; o?: number }> = ({ x, y, r, k = "u5", o = 1 }) => r < 0.5 ? null : <circle cx={x} cy={y} r={r} fill={`url(#ok-${k})`} opacity={o} />;

/** Atom core made of packed balls. sx, sy stretch it; blue for 235, grey for 238. */
export const Core: React.FC<{ x: number; y: number; r: number; k?: Kind; k2?: Kind; n?: number; sx?: number; sy?: number; rot?: number; o?: number; seed?: string; f?: number }> = ({ x, y, r, k = "u5", k2 = "wh", n = 34, sx = 1, sy = 1, rot = 0, o = 1, seed = "co", f = 0 }) => {
  const b = useMemo(() => Array.from({ length: n }, (_, i) => { const q = Math.sqrt((i + 0.5) / n), a = i * 2.39996; return { x: Math.cos(a) * q * 0.8, y: Math.sin(a) * q * 0.8, z: 1 - q, p: random(`${seed}${i}`) }; }).sort((p, q) => p.z - q.z), [n, seed]);
  const br = 1.35 / Math.sqrt(n);
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx * r} ${sy * r})`} opacity={o}>{b.map((q, i) => <circle key={i} cx={q.x + 0.018 * Math.sin(f / 3 + i * 2)} cy={q.y + 0.018 * Math.cos(f / 3.4 + i * 3)} r={br * (0.92 + 0.14 * q.z)} fill={`url(#ok-${q.p < 0.36 ? k2 : k})`} />)}</g>;
};
/** Neutron with a speed tail behind it. (dx, dy) = direction, tail = px. */
export const Neutron: React.FC<{ x: number; y: number; r?: number; dx?: number; dy?: number; tail?: number; o?: number }> = ({ x, y, r = 24, dx = 0, dy = 0, tail = 0, o = 1 }) => {
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  return <g opacity={o}>{tail > 2 ? <><path d={`M${x - uy * r * 0.9} ${y + ux * r * 0.9}L${x - ux * tail} ${y - uy * tail}L${x + uy * r * 0.9} ${y - ux * r * 0.9}Z`} fill="#FFB020" opacity={0.45} /><path d={`M${x - uy * r * 0.5} ${y + ux * r * 0.5}L${x - ux * tail * 0.65} ${y - uy * tail * 0.65}L${x + uy * r * 0.5} ${y - ux * r * 0.5}Z`} fill="#FFF0A8" opacity={0.8} /></> : null}<circle cx={x} cy={y} r={r + 5} fill="#7A4A00" opacity={0.35} /><Ball x={x} y={y} r={r} k="nt" /></g>;
};
export const Water: React.FC<{ x: number; y: number; r: number; rot?: number; o?: number }> = ({ x, y, r, rot = 0, o = 1 }) => <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}><Ball x={-r * 0.82} y={r * 0.62} r={r * 0.56} k="wh" /><Ball x={r * 0.82} y={r * 0.62} r={r * 0.56} k="wh" /><Ball x={0} y={0} r={r} k="rd" /></g>;
export const Burst: React.FC<{ x: number; y: number; f: number; at: number; r?: number; c?: string; n?: number; d?: number }> = ({ x, y, f, at, r = 160, c = "#FFFFFF", n = 14, d = 14 }) => {
  const p = (f - at) / d; if (p < 0 || p >= 1) return null; const e = 1 - (1 - p) ** 3;
  return <g><circle cx={x} cy={y} r={r * e} fill="none" stroke={c} strokeWidth={r * 0.13 * (1 - p)} opacity={1 - p} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + 0.3, q = r * (0.5 + 0.8 * e), l = r * 0.36 * (1 - p); return <path key={i} d={`M${x + Math.cos(a) * q} ${y + Math.sin(a) * q}L${x + Math.cos(a) * (q + l)} ${y + Math.sin(a) * (q + l)}`} stroke={c} strokeWidth={r * 0.06} strokeLinecap="round" opacity={1 - p * p} />; })}</g>;
};
/** Big hand-painted cross, drawn stroke by stroke from `at`. */
export const Cross: React.FC<{ x: number; y: number; r: number; f: number; at: number; w?: number; c?: string; n?: number }> = ({ x, y, r, f, at, w = 50, c = "#E3281E", n = 5 }) => {
  const a = ramp(f, at, at + n), b = ramp(f, at + n, at + 2 * n), k = 1 + 0.12 * hit(f, at + 2 * n, 4);
  const S = (d: string, t: number) => t <= 0 ? null : <><path d={d} stroke="#FFFFFF" strokeWidth={w + 18} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} fill="none" /><path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} fill="none" /></>;
  return <g transform={`translate(${x} ${y}) scale(${k * r})`}><g transform={`scale(${1 / r})`}>{S(`M${-r} ${-r}Q${-r * 0.1} ${r * 0.1} ${r} ${r}`, a)}{S(`M${r} ${-r}Q${r * 0.1} ${r * 0.05} ${-r} ${r}`, b)}</g></g>;
};

/** Boulder with facets; g 0..1.3 lights blue cracks inside it. s = half width px. */
export const Boulder: React.FC<{ x: number; y: number; s: number; g?: number; seed?: string; tone?: "red" | "grey" | "brown" | "moon"; rot?: number; ry?: number }> = ({ x, y, s, g = 0, seed = "bo", tone = "red", rot = 0, ry = 0.78 }) => {
  const m = useMemo(() => {
    const n = 13, out = Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU, q = 0.86 + 0.24 * random(`${seed}o${i}`); return [Math.cos(a) * q, Math.sin(a) * q * ry]; });
    const inn = Array.from({ length: 7 }, (_, i): Pt => { const a = (i / 7) * TAU + 0.2, q = 0.42 + 0.22 * random(`${seed}i${i}`); return [Math.cos(a) * q - 0.05, Math.sin(a) * q * ry - 0.08]; });
    const near = (p: Pt) => inn.reduce((b, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? q : b);
    const facets = out.map((p, i) => { const q = out[(i + 1) % n], a = near(p), b = near(q), mid = Math.atan2((p[1] + q[1]) / 2, (p[0] + q[0]) / 2); return { d: a === b ? poly([p, q, a]) : poly([p, q, b, a]), l: 0.5 + 0.5 * Math.cos(mid + 2.2) }; });
    const cracks = out.filter((_, i) => i % 2 === 0).map((p) => poly([p, near(p), [near(p)[0] * 0.35 + 0.06, near(p)[1] * 0.35]], false));
    return { out, inn, facets, cracks };
  }, [seed, ry]);
  const C = { red: ["#7A3320", "#D9814F", "#B95A35"], grey: ["#4A5560", "#A9B4BD", "#7B8791"], brown: ["#4E3626", "#A87B55", "#7D573B"], moon: ["#7E8288", "#E6E8EA", "#BFC3C7"] }[tone];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {g > 0.02 ? <Glow x={0} y={0} r={s * 2.1} o={0.75 * g} /> : null}
      <g transform={`scale(${s})`}>
        <path d={poly(m.out)} fill={C[2]} stroke={C[0]} strokeWidth={0.05} strokeLinejoin="round" />
        {m.facets.map((q, i) => <React.Fragment key={i}><path d={q.d} fill={C[0]} /><path d={q.d} fill={C[1]} opacity={0.15 + 0.85 * q.l} /></React.Fragment>)}
        <path d={poly(m.inn)} fill={C[2]} /><path d={poly(m.inn)} fill={C[1]} opacity={0.4} />
        {g > 0.02 ? <g opacity={Math.min(1, g)}><path d={poly(m.inn)} fill={U5} opacity={0.55} />{m.cracks.map((c, i) => <path key={i} d={c} fill="none" stroke="#1467FF" strokeWidth={0.12} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />)}{m.cracks.map((c, i) => <path key={i} d={c} fill="none" stroke="#DFF6FF" strokeWidth={0.045} strokeLinecap="round" strokeLinejoin="round" />)}<path d={poly(m.inn)} fill="none" stroke="#DFF6FF" strokeWidth={0.045} strokeLinejoin="round" /></g> : <>{m.cracks.map((c, i) => <path key={i} d={c} fill="none" stroke={C[0]} strokeWidth={0.02} opacity={0.6} />)}</>}
      </g>
    </g>
  );
};

/** Wavy rock layers over the full width from y to the bottom. cols top to bottom; hs = height of each. */
export const Layers: React.FC<{ y: number; cols: string[]; hs: number[]; seed?: string; x0?: number; x1?: number; amp?: number; drop?: (i: number) => number }> = ({ y, cols, hs, seed = "ly", x0 = -20, x1 = 1100, amp = 16, drop }) => {
  let t = y;
  const ys = hs.map((q) => { const o = t; t += q; return o; });
  const line = (i: number, yy: number) => Array.from({ length: 13 }, (_, k) => { const x = mix(x0, x1, k / 12); return [x, yy + amp * (Math.sin(x / 150 + i * 2.1) + 0.6 * Math.sin(x / 61 + i * 5))] as Pt; });
  return <g>{ys.map((yy, i) => { const d = drop ? drop(i) : 0, l = line(i, yy), last = i === ys.length - 1; return (
    <g key={i} transform={d ? `translate(0 ${d})` : undefined}>
      <path d={poly([...l, [x1, yy + hs[i] + (last ? 0 : 60)], [x0, yy + hs[i] + (last ? 0 : 60)]])} fill={cols[i % cols.length]} /><path d={poly(l, false)} fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={7} />
      {Array.from({ length: Math.round((hs[i] * (x1 - x0)) / 16000) }, (_, k) => { const q = (n: number) => random(`${seed}${i}-${k}-${n}`), px = mix(x0 + 20, x1 - 40, q(0)), py = yy + 34 + q(1) * Math.max(10, hs[i] - 40), w = 16 + 46 * q(2); return k % 3 ? <path key={k} d={`M${px} ${py}q${w / 2} ${-7 + 14 * q(3)} ${w} 0`} stroke="#000" strokeOpacity={0.16} strokeWidth={5} strokeLinecap="round" fill="none" /> : <ellipse key={k} cx={px} cy={py} rx={w * 0.34} ry={w * 0.2} fill="#FFF" opacity={0.14} />; })}
    </g>
  ); })}</g>;
};

/** Upright glass gauge 0..4 %. x = middle, y0 bottom, h height; v = value in percent; need = draw the 3 % line (0..1). */
export const Gauge: React.FC<{ x: number; y: number; h: number; v: number; need?: number; w?: number; f?: number; dark?: boolean }> = ({ x, y, h, v, need = 1, w = 190, f = 0, dark }) => {
  const Y = (p: number) => y - (h * p) / 4, ink = dark ? "#FFFFFF" : INK, t = Y(v);
  return (
    <g>
      <rect x={x - w / 2 - 16} y={y - h - 16} width={w + 32} height={h + 32} rx={40} fill="#FFFFFF" stroke={INK} strokeWidth={10} /><rect x={x - w / 2} y={y - h} width={w} height={h} rx={26} fill="#DCE9F2" />
      {v > 0.01 ? <><path d={`M${x - w / 2} ${t}q${w / 4} ${-9 * Math.sin(f / 5)} ${w / 2} 0t${w / 2} 0V${y - 26}q0 26 -26 26H${x - w / 2 + 26}q-26 0 -26 -26Z`} fill={U5} /><rect x={x - w / 2 + 18} y={t + 14} width={18} height={Math.max(0, y - t - 40)} rx={9} fill="#FFFFFF" opacity={0.45} /></> : null}
      {Array.from({ length: Math.max(0, Math.round(v * 9)) }, (_, i) => { const q = (n: number) => random(`gb${i}-${n}`); return <Ball key={i} x={x - w / 2 + 26 + q(0) * (w - 52)} y={Math.min(y - 22, mix(y - 22, t + 24, q(1)))} r={15} k="u5" />; })}
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={x + w / 2 + 26} y={Y(i / 2) - 4} width={i % 2 ? 26 : 46} height={8} rx={4} fill={ink} />)}
      {need > 0.02 ? <path d={`M${x - w / 2 - 60} ${Y(3)}h${(w + 160) * need}`} stroke="#E3281E" strokeWidth={14} strokeLinecap="round" strokeDasharray="34 24" /> : null}
    </g>
  );
};

/** Burglar in silhouette with a glowing sack. x, y = feet; h px. walk = frame. */
export const Burglar: React.FC<{ x: number; y: number; h: number; walk?: number; glow?: number; c?: string }> = ({ x, y, h, walk = 0, glow = 1, c = "#131A2B" }) => {
  const a = Math.sin(walk / 3) * 26, leg = (r: number, k: number) => <g transform={`rotate(${r} 0 -92)`}><path d={`M0 -92V-46`} stroke={c} strokeWidth={24} strokeLinecap="round" /><g transform={`rotate(${k} 0 -46)`}><path d="M0 -46V-6h15" stroke={c} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g></g>;
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(walk / 3)) * 8}) scale(${h / 220})`}>
      <Glow x={-58} y={-132} r={120} o={0.8 * glow} />
      {leg(a, Math.max(0, a) * 0.9 + 8)}{leg(-a, Math.max(0, -a) * 0.9 + 8)}
      <path d="M-24 -84L-16 -160Q10 -178 36 -156L26 -84Z" fill={c} />
      <path d="M-20 -178Q-66 -196 -92 -150Q-112 -96 -70 -84Q-24 -78 -18 -124Z" fill="#24508C" stroke={c} strokeWidth={6} />{[[-66, -132], [-44, -112], [-72, -106], [-48, -146]].map(([p, q], i) => <Ball key={i} x={p} y={q} r={12} k="u5" o={0.5 + 0.5 * glow} />)}
      <path d="M-10 -150L-24 -178L-14 -190" stroke={c} strokeWidth={15} strokeLinecap="round" fill="none" strokeLinejoin="round" /><path d="M26 -146L50 -122L70 -136" stroke={c} strokeWidth={15} strokeLinecap="round" fill="none" strokeLinejoin="round" />
      <circle cx={26} cy={-190} r={24} fill={c} /><path d="M2 -198Q8 -226 32 -222Q52 -216 50 -196Z" fill={c} /><path d="M14 -194h36v10h-36z" fill="#F2F6FA" /><circle cx={30} cy={-189} r={3.4} fill={c} /><circle cx={43} cy={-189} r={3.4} fill={c} />
    </g>
  );
};
/** Magnifying glass: ring at x, y with radius r and a handle at angle `a`. Children are clipped to the lens. */
export const Lens: React.FC<{ id: string; x: number; y: number; r: number; a?: number; bg?: string; children?: React.ReactNode; ring?: string }> = ({ id, x, y, r, a = 48, bg = "#F6FBFF", children, ring = "#2A3A4C" }) => (
  <g>
    <g transform={`translate(${x} ${y}) rotate(${a})`}><rect x={r} y={-r * 0.1} width={r * 0.95} height={r * 0.2} rx={r * 0.1} fill="#8A4A1C" stroke={ring} strokeWidth={6} /><rect x={r} y={-r * 0.07} width={r * 0.2} height={r * 0.14} fill="#E5B33A" /></g>
    <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
    <circle cx={x} cy={y} r={r} fill={bg} /><g clipPath={`url(#${id})`}>{children}<path d={`M${x - r * 0.75} ${y - r * 0.2}Q${x - r * 0.6} ${y - r * 0.75} ${x - r * 0.05} ${y - r * 0.82}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={r * 0.07} strokeLinecap="round" fill="none" /></g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={ring} strokeWidth={r * 0.13} /><circle cx={x} cy={y} r={r} fill="none" stroke="#E9EFF4" strokeWidth={r * 0.05} />
  </g>
);
/** Lab sample jar, open or lidded. x, y = middle of the base. */
export const Jar: React.FC<{ x: number; y: number; w: number; h: number; lid?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, lid = true, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w * 0.4} ${-h}V${-h * 0.88}Q${-w / 2} ${-h * 0.84} ${-w / 2} ${-h * 0.74}V${-w * 0.1}Q${-w / 2} 0 ${-w * 0.4} 0H${w * 0.4}Q${w / 2} 0 ${w / 2} ${-w * 0.1}V${-h * 0.74}Q${w / 2} ${-h * 0.84} ${w * 0.4} ${-h * 0.88}V${-h}Z`} fill="#EAF7FF" fillOpacity={0.75} stroke="#5E7C93" strokeWidth={8} strokeLinejoin="round" />
    {children}
    <path d={`M${-w * 0.36} ${-h * 0.68}V${-h * 0.14}`} stroke="#FFFFFF" strokeWidth={w * 0.07} strokeLinecap="round" opacity={0.85} />
    {lid ? <><rect x={-w * 0.46} y={-h * 1.1} width={w * 0.92} height={h * 0.15} rx={10} fill="#E8743B" stroke="#9E431A" strokeWidth={6} /><rect x={-w * 0.4} y={-h * 1.07} width={w * 0.8} height={h * 0.035} rx={5} fill="#FFC39B" /></> : null}
  </g>
);
export const Full: React.FC<{ c: string }> = ({ c }) => <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={c} />;
export const pop = (f: number, at: number, damp = 12, st = 190) => springAt(f, at - 3, damp, st);
export const lim = clamp01;
