import React from "react";
import { random, useVideoConfig } from "remotion";
import { clamp01, mix, TAU } from "./math";

// What the instruments saw, when nobody could see it: earthquakes, sounds, things under water or in the dark. They draw no text; a number belongs to the beat's label. Real curves come from real data; a drawn one is called a reconstruction in the description.

const shake = (t: number) => [7.3, 11.9, 17.1, 23.7].reduce((a, w, i) => a + Math.sin(t * w * TAU * 0.35 + i * 2.1) * (0.5 - 0.1 * i), 0);
/** A signal for the seismograph: quiet noise, then at each `hits` = [second, strength 0..1, seconds it lasts] a burst that dies away. */
export const quake = (hits: number[][]) => (t: number) => 0.018 * shake(t * 1.7 + 5) + hits.reduce((a, [at, k, len]) => a + (t < at ? 0 : k * Math.min(1, (t - at) * 7) * Math.exp(-(t - at) / (len * 0.42)) * shake(t)), 0);

/** Paper on a turning drum with a pen that writes `signal` (-1..1) live. now: seconds written so far; span: seconds of paper in the picture. Fills the box x, y, w, h (screen px). */
export const Seismograph: React.FC<{ signal: (t: number) => number; now: number; span?: number; x?: number; y?: number; w?: number; h?: number; ink?: string }> = ({ signal, now, span = 6, x = 0, y = 0, w, h, ink = "#B3261E" }) => {
  const c = useVideoConfig(), W = w ?? c.width, H = h ?? c.height, pen = W * 0.72, k = pen / span, mid = H * 0.43, amp = H * 0.3, from = now - span - 0.2, N = 900, at = (t: number) => pen + (t - now) * k;
  const line = Array.from({ length: N + 1 }, (_, i) => { const t = from + ((now - from) * i) / N; return `${at(t).toFixed(1)} ${(mid - amp * Math.max(-1.15, Math.min(1.15, signal(t)))).toFixed(1)}`; }).join("L"), tip = mid - amp * Math.max(-1.15, Math.min(1.15, signal(now))), g = H / 26, off = (((now * k) % g) + g) % g;
  return (
    <svg x={x} y={y} width={W} height={H} style={{ position: "absolute", left: x, top: y, overflow: "hidden" }}>
      <defs><linearGradient id="drum" x1="0" y1="0" x2="0" y2="1">{[[0, "#6F675A"], [0.13, "#CFC5B0"], [0.42, "#F6EFDF"], [0.72, "#DCD2BD"], [1, "#4F493F"]].map(([o, s]) => <stop key={o} offset={o as number} stopColor={s as string} />)}</linearGradient></defs>
      <rect width={W} height={H} fill="url(#drum)" />
      <g stroke="#A8694F" opacity={0.3}>{Array.from({ length: 27 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * g}H${W}`} strokeWidth={i % 5 ? 1.2 : 2.6} />)}{Array.from({ length: Math.ceil(W / g) + 2 }, (_, i) => <path key={`v${i}`} d={`M${i * g - off} 0V${H}`} strokeWidth={1.2} />)}</g>
      <path d={`M${line}`} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      <g strokeLinecap="round"><path d={`M${pen + 14} ${tip + 26}L${W + 60} ${mid + H * 0.12}`} stroke="rgba(0,0,0,0.28)" strokeWidth={22} /><path d={`M${pen} ${tip}L${W + 60} ${mid + H * 0.09}`} stroke="#2A2F37" strokeWidth={16} /><path d={`M${pen} ${tip}L${W + 60} ${mid + H * 0.09}`} stroke="#8C97A5" strokeWidth={4} /><circle cx={pen} cy={tip} r={12} fill="#14171C" /></g>
    </svg>
  );
};

/** A sonar or radar screen: the beam turns and things light up as it passes. now: seconds. turn: seconds a round. things: [{ a: degrees from the top, d: 0..1 of the radius, r: size, at: second it first answers }]. It is an svg group: put it into a Layer or an <svg>. */
export const Sonar: React.FC<{ now: number; turn?: number; x: number; y: number; r: number; things?: { a: number; d: number; r?: number; at?: number }[]; color?: string }> = ({ now, turn = 3, x, y, r, things = [], color = "#6CFFB0" }) => {
  const beam = (now / turn) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.07} fill="#0A0F12" stroke="#2A363B" strokeWidth={r * 0.05} /><circle r={r} fill="#04140F" />
      <g fill="none" stroke={color} opacity={0.32} strokeWidth={2.5}>{[0.25, 0.5, 0.75, 1].map((q) => <circle key={q} r={r * q} />)}{[0, 45, 90, 135].map((q) => <path key={q} d={`M${-r} 0H${r}`} transform={`rotate(${q})`} />)}</g>
      <g transform={`rotate(${beam})`}>{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M0 0L${-r * Math.sin(0.03)} ${-r * Math.cos(0.03)}A${r} ${r} 0 0 1 0 ${-r}Z`} transform={`rotate(${-i * 1.7})`} fill={color} opacity={0.34 * (1 - i / 40) ** 2} />)}<path d={`M0 0V${-r}`} stroke={color} strokeWidth={5} /></g>
      {things.map((q, i) => { const n = Math.floor((beam - q.a) / 360), seen = ((n * 360 + q.a) / 360) * turn; if (n < 0 || seen < (q.at ?? 0)) return null; const age = now - seen, a = (q.a * Math.PI) / 180, k = Math.exp(-age / (turn * 0.55)); return <g key={i} transform={`translate(${Math.sin(a) * q.d * r} ${-Math.cos(a) * q.d * r})`}><circle r={(q.r ?? r * 0.045) * (1.25 - 0.25 * k)} fill={color} opacity={0.25 + 0.75 * k} /><circle r={(q.r ?? r * 0.045) * (1 + 3 * clamp01(age / 0.9))} fill="none" stroke={color} strokeWidth={4} opacity={0.8 * (1 - clamp01(age / 0.9))} /></g>; })}
      {Array.from({ length: 34 }, (_, i) => <circle key={`n${i}`} cx={mix(-0.7, 0.7, random(`nx${i}${Math.floor(now * 6)}`)) * r} cy={mix(-0.7, 0.7, random(`ny${i}${Math.floor(now * 6)}`)) * r} r={2} fill={color} opacity={0.35} />)}
    </g>
  );
};
