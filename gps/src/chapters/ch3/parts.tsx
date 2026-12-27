import React from "react";
import { TAU } from "../../../../templates/remotion/math";
import { usePal } from "../../kit/ui";

/** Quartz tuning fork standing on two leads, inside an <svg>. (x, y): middle of the fork, h: its height in px. flex: -1..1 bends the tines apart / together (enlarged). */
export const Fork: React.FC<{ x: number; y: number; h: number; flex?: number; ghost?: number }> = ({ x, y, h, flex = 0, ghost = 0 }) => {
  const pal = usePal();
  const k = h / 600;
  // One tine as a bent strip: root at y=110, tip at y=-300. inner/outer are x offsets at the root.
  const tine = (s: number, a: number, b: number, top: number, bottom: number, f: number) => {
    const bend = (v: number) => f * 26 * Math.max(0, (110 - v) / 410) ** 1.9;
    const n = 12;
    const side = (u: number) => new Array(n + 1).fill(0).map((_, i) => { const v = bottom + ((top - bottom) * i) / n; return `${(s * (u + bend(v))).toFixed(2)} ${v.toFixed(1)}`; });
    return `M${side(a).join("L")}L${side(b).reverse().join("L")}Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round">
      {[-1, 1].map((s) => <path key={s} d={`M${s * 38} 262V360`} stroke="#8E8B86" strokeWidth={13} strokeLinecap="round" />)}
      {ghost > 0 ? [-1, 1].flatMap((g) => [-1, 1].map((s) => <path key={`${g}${s}`} d={tine(s, 24, 104, -300, 110, g)} fill="none" stroke={pal.blue} strokeWidth={3} opacity={0.4 * ghost} />)) : null}
      <path d="M-104 108H104V190Q104 214 84 222L72 280H-72L-84 222Q-104 214 -104 190Z" fill="#CFE3EA" stroke={pal.ink} strokeWidth={5} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={tine(s, 24, 104, -300, 112, flex)} fill="#DDEDF2" stroke={pal.ink} strokeWidth={5} />
          <path d={tine(s, 44, 84, -200, 104, flex)} fill="#D9A441" />
          <path d={tine(s, 44, 84, -286, -222, flex)} fill="#EBC675" />
          <path d={tine(s, 30, 36, -290, 100, flex)} fill="#fff" opacity={0.9} />
        </g>
      ))}
      <path d="M-101 110H101" stroke="#D6E8EF" strokeWidth={12} />
      <path d="M-24 106H24" stroke={pal.ink} strokeWidth={5} />
      <path d="M-64 104V150L-38 180V262M64 104V150L38 180V262" fill="none" stroke="#D9A441" strokeWidth={16} />
    </g>
  );
};

/** Price tag on a string, hanging from (x, y). */
export const Tag: React.FC<{ x: number; y: number; text: string; swing?: number; opacity?: number; w?: number }> = ({ x, y, text, swing = 0, opacity = 1, w = 150 }) => {
  const pal = usePal();
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing})`} opacity={opacity}>
      <path d="M0 0V54" stroke={pal.ink} strokeWidth={3} />
      <path d={`M${-w / 2} 76L${-w / 2 + 34} 44H${w / 2 - 34}L${w / 2} 76V160H${-w / 2}Z`} fill={pal.panel} stroke={pal.ink} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={60} r={6} fill={pal.ink} />
      <text x={0} y={138} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={600} fontSize={58} fill={pal.amber}>{text}</text>
    </g>
  );
};

/** Lattice power pylon: feet on (x, y), h tall. */
export const Pylon: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => {
  const pal = usePal();
  const w = (v: number) => (v < 0.55 ? 0.17 - 0.22 * v : 0.049 - 0.03 * (v - 0.55)) * h; // half width at height v
  const lv = [0, 0.2, 0.37, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
  const p = (v: number, s: number) => `${(x + s * w(v)).toFixed(1)} ${(y - v * h).toFixed(1)}`;
  return (
    <g fill="none" stroke={pal.ink} strokeLinejoin="round">
      <path strokeWidth={6} d={[-1, 1].map((s) => `M${lv.map((v) => p(v, s)).join("L")}`).join("")} />
      <path strokeWidth={3} d={lv.slice(1).map((v, i) => `M${p(lv[i], -1)}L${p(v, 1)}M${p(lv[i], 1)}L${p(v, -1)}M${p(v, -1)}L${p(v, 1)}`).join("")} />
      {PYLON_ARMS.map(([v, a]) => <path key={v} strokeWidth={5} d={`M${x - a * h} ${y - v * h}H${x + a * h}L${x} ${y - (v + 0.07) * h}Z`} />)}
      {PYLON_ARMS.flatMap(([v, a]) => [-1, 1].map((s) => <path key={`${v}${s}`} strokeWidth={7} d={`M${x + s * a * h} ${y - v * h}v${h * 0.045}`} />))}
    </g>
  );
};
export const PYLON_ARMS: [number, number][] = [[0.66, 0.24], [0.84, 0.18]];

/** Phone mast with three panel antennas and a dish. */
export const Mast: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => {
  const pal = usePal();
  const lv = new Array(9).fill(0).map((_, i) => i / 8);
  const p = (v: number, s: number) => `${x + s * (46 - 30 * v)} ${y - v * h}`;
  return (
    <g fill="none" stroke={pal.ink} strokeLinejoin="round">
      <path strokeWidth={6} d={`M${p(0, -1)}L${p(1, -1)}M${p(0, 1)}L${p(1, 1)}`} />
      <path strokeWidth={3} d={lv.slice(1).map((v, i) => `M${p(lv[i], i % 2 ? 1 : -1)}L${p(v, i % 2 ? -1 : 1)}M${p(v, -1)}L${p(v, 1)}`).join("")} />
      <path strokeWidth={5} d={`M${x - 62} ${y - h * 0.93}H${x + 62}M${x} ${y - h}v-46`} />
      {[-62, 0, 62].map((d) => <rect key={d} x={x + d - 12} y={y - h * 0.93 - 52} width={24} height={104} rx={5} fill={pal.panel} strokeWidth={4} />)}
      <circle cx={x + 44} cy={y - h * 0.62} r={26} fill={pal.panel} strokeWidth={4} />
    </g>
  );
};

/** Bank front: steps, columns, pediment. glow 0..1 lights the windows. */
export const Bank: React.FC<{ x: number; y: number; w: number; glow?: number }> = ({ x, y, w, glow = 0 }) => {
  const pal = usePal();
  const h = w * 0.42;
  return (
    <g stroke={pal.ink} strokeWidth={5} strokeLinejoin="round" fill={pal.panel}>
      <rect x={x - w * 0.42} y={y - h - 40} width={w * 0.84} height={h} fill="#D5E0EA" />
      {[-0.27, -0.09, 0.09, 0.27].map((d) => <rect key={d} x={x + d * w - w * 0.045} y={y - h - 4} width={w * 0.09} height={h * 0.62} fill="#7E94AB" strokeWidth={3} />)}
      {[-0.27, -0.09, 0.09, 0.27].map((d) => <rect key={d} x={x + d * w - w * 0.045} y={y - h - 4} width={w * 0.09} height={h * 0.62} fill={pal.glow} opacity={glow} stroke="none" />)}
      {[-0.36, -0.18, 0, 0.18, 0.36].map((d) => <rect key={d} x={x + d * w - w * 0.026} y={y - h - 40} width={w * 0.052} height={h} />)}
      <rect x={x - w * 0.46} y={y - h - 66} width={w * 0.92} height={30} />
      <path d={`M${x - w * 0.5} ${y - h - 66}L${x} ${y - h - 66 - w * 0.2}L${x + w * 0.5} ${y - h - 66}Z`} />
      <circle cx={x} cy={y - h - 66 - w * 0.075} r={w * 0.036} />
      <rect x={x - w * 0.47} y={y - 40} width={w * 0.94} height={20} />
      <rect x={x - w * 0.51} y={y - 20} width={w * 1.02} height={20} />
    </g>
  );
};

/** Sine wave path between x0 and x1 around y. */
export const wave = (x0: number, x1: number, y: number, amp: number, length: number, phase: number) => {
  const n = Math.max(2, Math.round((x1 - x0) / 7));
  return `M${new Array(n + 1).fill(0).map((_, i) => { const x = x0 + ((x1 - x0) * i) / n; return `${x.toFixed(1)} ${(y + amp * Math.sin((x / length) * TAU - phase)).toFixed(1)}`; }).join("L")}`;
};
