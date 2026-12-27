import React, { useMemo } from "react";
import { AbsoluteFill, Easing, getStaticFiles, random, useCurrentFrame } from "remotion";
import { Plate } from "../../../templates/remotion/Film";
import { sans } from "../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../templates/remotion/math";

export { clamp01, hit, mix, ramp, springAt, TAU, random };
export const W = 1080, H = 1920;
export const out3 = Easing.out(Easing.cubic), in2 = Easing.in(Easing.quad), lin = (t: number) => t;
export const fmt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export type Pt = [number, number];
export const poly = (p: Pt[], close = true) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + (close ? "Z" : "");
export const jag = (x0: number, y0: number, x1: number, y1: number, n: number, amp: number, seed: string): Pt[] => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, L = Math.hypot(x1 - x0, y1 - y0) || 1, q = (random(seed + i) - 0.5) * 2 * amp;
  return [mix(x0, x1, u) - ((y1 - y0) / L) * q, mix(y0, y1, u) + ((x1 - x0) / L) * q];
});

/** Full-frame svg layer. */
export const Pic: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>{children}</svg>;
export const Bg: React.FC<{ c: string }> = ({ c }) => <AbsoluteFill style={{ background: c }} />;
/** svg camera: world point (x, y) at screen (tx, ty), zoomed by s. */
export const Cam: React.FC<{ x: number; y: number; s?: number; tx?: number; ty?: number; rot?: number; children: React.ReactNode }> = ({ x, y, s = 1, tx = 540, ty = 800, rot = 0, children }) => <g transform={`translate(${tx} ${ty}) rotate(${rot}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;

/** One picture from scene frame a to b. It enters over the one before (let that one run n frames longer). push: the way it slides in; exit: leaves in its last n frames. */
export const Shot: React.FC<{ a: number; b: number; enter?: "cut" | "iris" | "up" | "down" | "left" | "right" | "zoom"; exit?: "up" | "down" | "left" | "right" | "zoom"; n?: number; ox?: number; oy?: number; children: (f: number) => React.ReactNode }> = ({ a, b, enter = "cut", exit, n = 10, ox = 540, oy = 800, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const e = 1 - ramp(f, a - 1, a + n, out3), q = exit ? ramp(f, b - n - 1, b, in2) : 0;
  let x = 0, y = 0, s = 1, clip: string | undefined, o = 1;
  if (enter === "iris" && f < a + n) clip = `circle(${30 + 1700 * ramp(f, a - 1, a + n, in2)}px at ${ox}px ${oy}px)`;
  if (enter === "up") y += e * H;
  if (enter === "down") y -= e * H;
  if (enter === "left") x += e * W;
  if (enter === "right") x -= e * W;
  if (enter === "zoom") { s = 1 + 0.5 * e; o = clamp01((f - a + 1) / 5); }
  if (exit === "up") y -= q * H;
  if (exit === "down") y += q * H;
  if (exit === "left") x -= q * W;
  if (exit === "right") x += q * W;
  if (exit === "zoom") s *= 1 + 4 * q * q;
  return <AbsoluteFill style={{ overflow: "hidden", clipPath: clip, opacity: o, transform: x || y || s !== 1 ? `translate(${x}px,${y}px) scale(${s})` : undefined, transformOrigin: `${ox}px ${oy}px` }}>{children(f)}</AbsoluteFill>;
};

/** Short label on a solid pill, centre x, y. at/out in the scene clock. */
export const Chip: React.FC<{ x: number; y: number; text: string; at?: number; out?: number; size?: number; bg?: string; ink?: string; border?: string; rot?: number; flat?: boolean }> = ({ x, y, text, at = -30, out, size = 60, bg = "#0E2238", ink = "#FFFFFF", border, rot = 0, flat }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 6)) return null;
  const s = springAt(f, at - 1, 14, 210) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, in2));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${Math.max(0.01, s)})`, background: bg, color: ink, border: border ? `${Math.max(4, size * 0.08)}px solid ${border}` : undefined, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "0.02em", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", padding: `${size * 0.22}px ${size * 0.48}px`, borderRadius: size * 0.36, boxShadow: flat ? undefined : "0 12px 34px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.2)" }}>{text}</div>;
};

export const hasPlate = (name: string) => getStaticFiles().some((q) => q.name === `plates/${name}.mp4`);
/** Blender clip, or the drawn stand-in until it is rendered. offset = plate frame shown when the enclosing Sequence starts. */
export const Clip: React.FC<{ name: string; offset: number; alt: React.ReactNode; style?: React.CSSProperties }> = ({ name, offset, alt, style }) => (hasPlate(name) ? <Plate name={name} offset={offset} style={{ filter: "contrast(1.14) saturate(1.12)", ...(style?.filter ? style : {}) }} /> : <>{alt}</>);

export const Motes: React.FC<{ f: number; n?: number; c?: string; up?: number; dx?: number; seed?: string; o?: number; r?: number }> = ({ f, n = 34, c = "#FFFFFF", up = 0.8, dx = 0, seed = "m", o = 0.6, r = 4 }) => (
  <g fill={c}>{Array.from({ length: n }, (_, i) => { const q = (k: number) => random(`${seed}${i}-${k}`); return <circle key={i} cx={(((q(0) * 1160 + f * dx * (0.5 + q(3)) + 24 * Math.sin(f / 34 + i)) % 1160) + 1160) % 1160 - 40} cy={((((q(1) * 2000 - f * up * (0.5 + q(3))) % 2000) + 2000) % 2000) - 40} r={r * (0.35 + q(2))} opacity={o * (0.4 + 0.6 * Math.abs(Math.sin(f / 23 + i * 1.7)))} />; })}</g>
);
/** Rising bubbles with a glint. */
export const Bubbles: React.FC<{ f: number; n?: number; seed?: string; o?: number; r?: number; v?: number; x0?: number; x1?: number; y0?: number; y1?: number }> = ({ f, n = 24, seed = "b", o = 0.7, r = 13, v = 5, x0 = 0, x1 = W, y0 = 0, y1 = H }) => (
  <g>{Array.from({ length: n }, (_, i) => { const q = (k: number) => random(`${seed}${i}-${k}`), L = y1 - y0, p = (((q(1) * L - f * v * (0.5 + q(3))) % L) + L) % L, R = r * (0.35 + q(2)); return <g key={i} opacity={o * Math.min(1, p / 60, (L - p) / 60)} transform={`translate(${mix(x0, x1, q(0)) + 9 * Math.sin(f / 7 + i)} ${y0 + p})`}><circle r={R} fill="#FFFFFF" fillOpacity={0.16} stroke="#FFFFFF" strokeWidth={2} /><circle cx={-R * 0.35} cy={-R * 0.35} r={R * 0.24} fill="#FFFFFF" /></g>; })}</g>
);
export const Spark: React.FC<{ x: number; y: number; r: number; o?: number; c?: string; rot?: number }> = ({ x, y, r, o = 1, c = "#FFFFFF", rot = 0 }) => r < 0.6 ? null : <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 34})`} d="M0 -34 L4 -4 L34 0 L4 4 L0 34 L-4 4 L-34 0 L-4 -4Z" fill={c} opacity={o} />;

// ---- selenite, drawn. Put <Tones/> once in the svg.
const TONE = {
  warm: ["#C8692A", "#F3B878", "#FFF1DA", "#FFFFFF", "#8E3F17"], white: ["#8FB2C9", "#CFE2EE", "#F7FCFF", "#FFFFFF", "#5F8096"], teal: ["#1F8F98", "#7FD9D6", "#DEFFFA", "#FFFFFF", "#0B5F6B"],
  dark: ["#0A2B3C", "#123F52", "#1E586C", "#3F8296", "#061B28"], rose: ["#A8321F", "#EE8A66", "#FFDCC8", "#FFFFFF", "#6E1A10"],
} as const;
export type Tone = keyof typeof TONE;
export const Tones: React.FC = () => (
  <defs>{(Object.keys(TONE) as Tone[]).map((k) => TONE[k].slice(0, 3).map((c, i) => (
    <linearGradient key={k + i} id={`sel-${k}-${i}`} x1="0" y1="1" x2={i === 1 ? "0.3" : "0"} y2="0"><stop offset="0" stopColor={TONE[k][Math.max(0, i - 1)]} /><stop offset="0.45" stopColor={c} /><stop offset="1" stopColor={TONE[k][Math.min(3, i + 1)]} /></linearGradient>
  )))}</defs>
);
/** Giant selenite beam. x, y = middle of its foot; w wide, len long, rot degrees from upright. Streaked faces, chisel tip, inner veils. */
export const Beam: React.FC<{ x: number; y: number; w: number; len: number; rot?: number; tone?: Tone; seed?: string; o?: number; plain?: boolean; shine?: number }> = ({ x, y, w, len, rot = 0, tone = "warm", seed = "a", o = 1, plain, shine }) => {
  if (len < 2) return null;
  const T = TONE[tone], t = Math.min(1, len / (w * 1.25)), q = (n: number) => random(`${seed}q${n}`);
  const m = 0.24 + 0.2 * q(1), n = m + 0.34 + 0.1 * q(2), ap = m + 0.2;
  const X = (u: number) => (u - 0.5) * w, Y = (d: number) => -(len - d * w * t);
  const face = (a: Pt[], fill: string, op = 1) => <path d={poly(a)} fill={fill} fillOpacity={op} />;
  const L: Pt[] = [[X(0), 0], [X(0), Y(0.95)], [X(m), Y(0.5)], [X(m), 0]], C: Pt[] = [[X(m), 0], [X(m), Y(0.5)], [X(ap), Y(0)], [X(n), Y(0.28)], [X(n), 0]], R: Pt[] = [[X(n), 0], [X(n), Y(0.28)], [X(1), Y(0.72)], [X(1), 0]];
  const tip: Pt[] = [[X(0), Y(0.95)], [X(m), Y(0.5)], [X(ap), Y(0)], [X(0.12), Y(0.62)]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      {face(L, `url(#sel-${tone}-0)`)}{face(C, `url(#sel-${tone}-2)`)}{face(R, `url(#sel-${tone}-1)`)}{face(tip, T[3], 0.75)}
      {plain ? null : Array.from({ length: 6 }, (_, i) => { const u = 0.05 + 0.9 * q(10 + i), a = q(20 + i) * 0.5, b = a + 0.2 + 0.4 * q(30 + i); return <line key={i} x1={X(u)} x2={X(u)} y1={-(len - w) * a} y2={-Math.max(0, len - w * 1.05) * Math.min(1, b)} stroke={i % 3 ? "#FFFFFF" : T[4]} strokeOpacity={i % 3 ? 0.65 : 0.28} strokeWidth={Math.max(1, w * 0.014)} strokeLinecap="round" />; })}
      {plain ? null : [0, 1, 2].map((i) => { const c = (0.15 + 0.27 * i + 0.1 * q(40 + i)) * (len - w), u = X(0.2 + 0.5 * q(50 + i)); return c > 0 ? <path key={i} d={`M ${u - w * 0.18} ${-c} l ${w * 0.4} ${-w * 0.34} l ${w * 0.06} ${w * 0.12} l ${-w * 0.34} ${w * 0.36} z`} fill="#FFFFFF" opacity={0.28} /> : null; })}
      <path d={poly([[X(m), 0], [X(m), Y(0.5)], [X(ap), Y(0)], [X(n), Y(0.28)], [X(n), 0]], false)} fill="none" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={Math.max(1.2, w * 0.018)} strokeLinejoin="round" />
      <path d={poly([[X(0), 0], [X(0), Y(0.95)], [X(ap), Y(0)], [X(1), Y(0.72)], [X(1), 0]], false)} fill="none" stroke={T[4]} strokeOpacity={0.55} strokeWidth={Math.max(1, w * 0.014)} strokeLinejoin="round" />
      {shine !== undefined && shine > 0 && shine < 1 ? <path d={`M ${X(0.02)} ${-(len - w) * shine} l ${w * 0.96} ${-w * 0.4} v ${-w * 0.35} l ${-w * 0.96} ${w * 0.4} z`} fill="#FFFFFF" opacity={0.75} /> : null}
    </g>
  );
};
/** Beams growing out of a line, fanned. */
export const Cluster: React.FC<{ x: number; y: number; r: number; n?: number; h: number; w?: number; rot?: number; fan?: number; tone?: Tone; seed: string; o?: number; g?: number; plain?: boolean }> = ({ x, y, r, n = 7, h, w = 0.16, rot = 0, fan = 60, tone = "warm", seed, o = 1, g = 1, plain = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>{Array.from({ length: n }, (_, k) => { const i = (k * 5) % n, u = n > 1 ? i / (n - 1) - 0.5 : 0, L = h * (0.45 + 0.55 * random(`${seed}h${i}`)) * (1 - Math.abs(u) * 0.5) * g; return <Beam key={i} x={u * 2 * r} y={12} w={h * w * (0.7 + 0.6 * random(`${seed}w${i}`)) * Math.min(1, 0.3 + g)} len={L} rot={u * fan + 14 * (random(`${seed}r${i}`) - 0.5)} tone={tone} seed={seed + i} plain={plain} />; })}</g>
);

/** Rock wall made of jittered facets, seen flat on. */
export const Facets: React.FC<{ x?: number; y?: number; w?: number; h?: number; nx?: number; ny?: number; seed?: string; cols: string[]; edge?: string }> = ({ x = -20, y = -20, w = 1120, h = 1960, nx = 8, ny = 14, seed = "fc", cols, edge = "#000000" }) => {
  const c = useMemo(() => {
    const p = (i: number, j: number): Pt => [x + ((i + (i > 0 && i < nx ? (random(`${seed}x${i},${j}`) - 0.5) * 0.8 : 0)) * w) / nx, y + ((j + (j > 0 && j < ny ? (random(`${seed}y${i},${j}`) - 0.5) * 0.8 : 0)) * h) / ny];
    return Array.from({ length: nx * ny }, (_, k) => { const i = k % nx, j = Math.floor(k / nx), q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; const l = random(`${seed}l${k}`); return { a: poly([q[0], q[1], q[2]]), b: poly([q[0], q[2], q[3]]), ca: cols[Math.floor(l * cols.length)], cb: cols[Math.floor(((l * 7.3) % 1) * cols.length)] }; });
  }, [x, y, w, h, nx, ny, seed, cols.join()]);
  return <g stroke={edge} strokeOpacity={0.12} strokeWidth={2}>{c.map((q, i) => <React.Fragment key={i}><path d={q.a} fill={q.ca} /><path d={q.b} fill={q.cb} /></React.Fragment>)}</g>;
};

/** Glass thermometer. x, y = centre of the bulb; h = tube length; t = 0..1 filled. */
export const Thermo: React.FC<{ x: number; y: number; h: number; t: number; w?: number; color?: string }> = ({ x, y, h, t, w = 80, color = "#E8412C" }) => (
  <g>
    <rect x={x - w / 2 - 10} y={y - h - w / 2 - 10} width={w + 20} height={h + w} rx={w / 2 + 10} fill="#0B1420" opacity={0.4} /><circle cx={x} cy={y} r={w * 0.95 + 10} fill="#0B1420" opacity={0.4} />
    <rect x={x - w / 2} y={y - h - w / 2} width={w} height={h + w / 2} rx={w / 2} fill="#FFFFFF" /><circle cx={x} cy={y} r={w * 0.95} fill="#FFFFFF" />
    <rect x={x - w * 0.27} y={y - h * t} width={w * 0.54} height={h * t + 4} rx={w * 0.2} fill={color} /><circle cx={x} cy={y} r={w * 0.72} fill={color} /><circle cx={x - w * 0.24} cy={y - w * 0.24} r={w * 0.17} fill="#FFFFFF" opacity={0.6} />
    {Array.from({ length: 11 }, (_, i) => <rect key={i} x={x + w * 0.5 + 14} y={y - w - ((h - w) * i) / 10 - 3} width={i % 5 ? 20 : 36} height={6} rx={3} fill="#FFFFFF" opacity={0.9} />)}
    <rect x={x - w * 0.36} y={y - h} width={w * 0.1} height={h * 0.85} rx={4} fill="#DCE8F0" />
  </g>
);

/** Pointing finger with a nail. The tip is at x, y; the hand comes from the right (rot 0). s = scale; finger about 90 px thick at s = 1. */
export const Finger: React.FC<{ x: number; y: number; s?: number; rot?: number; sleeve?: string }> = ({ x, y, s = 1, rot = 0, sleeve = "#2F6FB5" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 470 330 Q 560 250 620 60 L 1500 60 L 1500 520 L 620 520 Q 500 480 470 330 z" fill={sleeve} />
    <path d="M 640 60 q -60 230 0 460 l 60 0 q -50 -230 0 -460 z" fill="#FFFFFF" opacity={0.85} />
    <path d="M 0 6 Q 4 -44 70 -48 L 300 -40 Q 420 -60 560 10 Q 660 60 660 260 Q 660 440 560 440 L 380 430 Q 300 430 280 380 Q 270 340 300 320 Q 240 310 244 262 Q 246 224 290 214 Q 240 200 244 150 Q 248 104 300 98 L 330 70 L 70 52 Q 2 46 0 6 z" fill="#E8AC86" />
    <path d="M 300 98 Q 380 92 430 120 M 290 214 Q 370 206 430 226 M 300 320 Q 370 312 420 326" fill="none" stroke="#B87350" strokeWidth={9} strokeLinecap="round" />
    <path d="M 70 52 L 330 70 Q 420 70 450 100 Q 330 70 60 34 z" fill="#C98660" opacity={0.6} />
    <path d="M 20 -34 Q 130 -46 300 -32" fill="none" stroke="#FBD3B6" strokeWidth={11} strokeLinecap="round" opacity={0.8} />
    <path d="M 176 -36 q -10 34 4 70 M 200 -34 q -8 30 2 62" fill="none" stroke="#C07C58" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <path d="M -16 -8 Q -14 -46 34 -52 L 96 -50 Q 112 -36 94 -24 L 30 -16 Q -4 -10 -16 -8 z" fill="#FBE3DA" stroke="#C98A74" strokeWidth={4} />
    <path d="M 6 -34 q 30 -10 70 -9" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" />
  </g>
);

/** Cave opening with crystals inside: a lumpy dark-to-glowing room. w wide, centre x, y. lit 0..1 lamps; water 0..1 filled. */
export const Cavern: React.FC<{ id: string; x: number; y: number; w: number; h: number; lit?: number; water?: number; tone?: Tone; f?: number; g?: number }> = ({ id, x, y, w, h, lit = 1, water = 0, tone = "warm", f = 0, g = 1 }) => {
  const p = useMemo(() => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU, k = 0.88 + 0.16 * random(`${id}c${i}`); return [Math.cos(a) * 0.5 * k, Math.sin(a) * 0.5 * k] as Pt; }), [id]);
  const d = poly(p.map(([a, b]) => [x + a * w, y + b * h]));
  const lv = y + h / 2 - h * water;
  return (
    <g>
      <defs><clipPath id={`${id}-c`}><path d={d} /></clipPath><radialGradient id={`${id}-g`} cx="0.5" cy="0.62" r="0.7"><stop offset="0" stopColor={tone === "warm" ? "#FFD089" : "#8CE8E4"} /><stop offset="0.55" stopColor={tone === "warm" ? "#D9682A" : "#18828E"} /><stop offset="1" stopColor={tone === "warm" ? "#6A2410" : "#063A4A"} /></radialGradient></defs>
      <path d={d} fill="#0A1118" stroke="#1C0F0A" strokeWidth={w * 0.03} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-c)`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={`url(#${id}-g)`} opacity={lit} />
        <g opacity={0.25 + 0.75 * lit}>
          <Cluster x={x} y={y - h * 0.44} r={w * 0.3} n={7} h={h * 0.42} rot={180} fan={50} tone={tone} seed={id + "t"} g={g} />
          <Beam x={x - w * 0.38} y={y + h * 0.5} w={w * 0.1} len={h * 0.95 * g} rot={34} tone={tone} seed={id + "1"} plain={w < 500} /><Beam x={x + w * 0.36} y={y + h * 0.48} w={w * 0.11} len={h * 0.85 * g} rot={-36} tone={tone} seed={id + "2"} plain={w < 500} /><Beam x={x - w * 0.02} y={y + h * 0.5} w={w * 0.08} len={h * 0.6 * g} rot={-8} tone={tone} seed={id + "3"} plain={w < 500} />
          <Cluster x={x} y={y + h * 0.46} r={w * 0.36} n={9} h={h * 0.36} fan={80} tone={tone} seed={id + "b"} g={g} />
        </g>
        {water > 0 ? <><path d={`M ${x - w} ${lv} ${Array.from({ length: 24 }, (_, i) => `L ${x - w / 2 + (i * w) / 23} ${lv + Math.sin(i * 0.9 + f / 6) * h * 0.008}`).join(" ")} V ${y + h} H ${x - w} z`} fill="#0F8FA8" opacity={0.5} /><rect x={x - w / 2} y={lv - h * 0.006} width={w} height={h * 0.014} fill="#BFF6FF" opacity={water < 0.99 ? 0.8 : 0} /></> : null}
      </g>
    </g>
  );
};
export const Flash: React.FC<{ f: number; at: number; k?: number; c?: string; d?: number }> = ({ f, at, k = 0.9, c = "#FFFFFF", d = 4 }) => <AbsoluteFill style={{ background: c, opacity: k * hit(f, at, d) }} />;
