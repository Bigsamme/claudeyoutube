import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, hit, hits, ramp, springAt, TAU } from "./math";
import { useTheme } from "./theme";
import { Tag } from "./Type";

// Use these only where they support the shot. Every frame number is on the clock of the Sequence the component sits in.

export const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => {
  const { width, height } = useVideoConfig();
  return <svg width={width} height={height} style={{ position: "absolute", opacity }}>{children}</svg>;
};

/** Film timeline along the top. cuts: frames where ideas start (taller ticks). total: film length. y: baseline px. */
export const TimelineRuler: React.FC<{ cuts: number[]; total: number; y?: number; margin?: number }> = ({ cuts, total, y = 132, margin = 90 }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const c = useTheme();
  const n = 76;
  const x = (f: number) => margin + (f / (total - 1)) * (width - margin * 2);
  return (
    <Svg>
      {new Array(n + 1).fill(0).map((_, i) => {
        const on = (i / n) * (total - 1) <= frame;
        return <rect key={i} x={x((i / n) * (total - 1)) - 1.5} y={y - 11} width={3} height={11} fill={on ? c.accent : c.ink} opacity={on ? 0.9 : 0.35} />;
      })}
      {[0, ...cuts].map((k) => {
        const h = 26 + 14 * hit(frame, k, 7);
        return <rect key={k} x={x(k) - 1.5} y={y - h} width={3} height={h} fill={k <= frame ? c.accent : c.ink} opacity={k <= frame ? 1 : 0.5} />;
      })}
      <path d={`M ${x(frame)} ${y + 8} l 9 15 h -18 z`} fill={c.ink} />
    </Svg>
  );
};

/** Bottom tick row; each event frame sends a bump of light out along the ticks and back over 40 frames. */
export const PulseTicks: React.FC<{ events: number[]; y?: number; margin?: number }> = ({ events, y = 1800, margin = 90 }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const c = useTheme();
  const live = events.filter((e) => e <= frame && frame - e < 40);
  return (
    <Svg>
      {new Array(61).fill(0).map((_, i) => {
        const u = i / 60;
        const glow = live.reduce((m, e) => {
          const p = (frame - e) / 20;
          return Math.max(m, Math.exp(-(((u - (p < 1 ? p : 2 - p)) / 0.035) ** 2)) * (p < 1 ? 1 : 0.6));
        }, 0);
        const base = i % 10 === 0 ? 18 : 9;
        return <rect key={i} x={margin + u * (width - margin * 2) - 1.5} y={y - base / 2 - 11 * glow} width={3} height={base + 22 * glow} fill={glow > 0.15 ? c.accent : c.ink} opacity={0.35 + 0.65 * glow} />;
      })}
    </Svg>
  );
};

/** Corner brackets on a point. r: half-size px. events: frames it snaps in on. turns: frames it rotates 90 degrees on. */
export const Reticle: React.FC<{ x: number; y: number; r?: number; events?: number[]; turns?: number[] }> = ({ x, y, r = 96, events = [], turns = [] }) => {
  const frame = useCurrentFrame();
  const c = useTheme();
  const pulse = hits(frame, events, 5);
  const k = r - 12 * pulse;
  const spin = turns.reduce((s, t) => s + 90 * springAt(frame, t, 14, 90), 0);
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${spin})`} fill="none" stroke={c.ink} strokeWidth={3} opacity={0.65 + 0.35 * pulse}>
        {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d={`M ${-k} ${-k + 24} V ${-k} H ${-k + 24}`} />)}
      </g>
    </Svg>
  );
};

/** Ticked measuring line between two screen points, drawn on by t (0..1). offset: px to the left of the direction of travel. */
export const DimensionLine: React.FC<{ from: [number, number]; to: [number, number]; t: number; offset?: number; label?: string; labelAt?: number }> = ({ from, to, t, offset = 128, label, labelAt = 0 }) => {
  const c = useTheme();
  const n = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uy] = [(to[0] - from[0]) / n, (to[1] - from[1]) / n];
  const [ax, ay] = [from[0] + uy * offset, from[1] - ux * offset];
  const tick = (d: number, h: number) => `M ${ax + ux * d - uy * h} ${ay + uy * d + ux * h} L ${ax + ux * d + uy * h} ${ay + uy * d - ux * h}`;
  if (t <= 0) return null;
  return (
    <>
      <Svg>
        <g stroke={c.ink} strokeWidth={3} fill="none">
          <path d={`M ${ax} ${ay} L ${ax + ux * n * t} ${ay + uy * n * t}`} />
          {new Array(18).fill(0).map((_, i) => ((i / 17) * n <= n * t + 0.5 ? <path key={i} d={tick((i / 17) * n, i === 0 || i === 17 ? 20 : 8)} /> : null))}
        </g>
      </Svg>
      {label ? <Tag text={label} top={ay + uy * n * 0.5 + (-ux * 90) - 26} center={ax + ux * n * 0.5 + uy * 110} size={48} at={labelAt} color={c.ink} /> : null}
    </>
  );
};

/** Leader line from a point to a label: 45 degree run, then straight. to: where the line ends, just under the text. align: side the text hangs from. */
export const Leader: React.FC<{ from: [number, number]; to: [number, number]; at: number; label: string; align?: "left" | "right"; size?: number }> = ({ from, to, at, label, align = "left", size = 44 }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const c = useTheme();
  const run = Math.min(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  const mid = `${from[0] + Math.sign(to[0] - from[0]) * run} ${from[1] + Math.sign(to[1] - from[1]) * run}`;
  if (frame < at) return null;
  return (
    <>
      <Svg>
        <path d={`M ${from[0]} ${from[1]} L ${mid} L ${to[0]} ${to[1]}`} fill="none" stroke={c.accent} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(frame, at, at + 7)} />
        <circle cx={from[0]} cy={from[1]} r={14 + 60 * (1 - hit(frame, at, 6))} fill="none" stroke={c.accent} strokeWidth={3} opacity={hit(frame, at, 9)} />
        <circle cx={from[0]} cy={from[1]} r={13} fill="none" stroke={c.ink} strokeWidth={2.5} />
      </Svg>
      <Tag text={label} top={to[1] - size * 1.5} left={align === "left" ? to[0] + 18 : undefined} right={align === "right" ? width - to[0] + 18 : undefined} size={size} at={at + 4} color={c.ink} />
    </>
  );
};

/** Transition: speed streaks out of a point, for the `length` frames before `cut`. Pair with a camera move. */
export const Hyperflight: React.FC<{ cut: number; x: number; y: number; length?: number }> = ({ cut, x, y, length = 14 }) => {
  const frame = useCurrentFrame();
  const c = useTheme();
  const seeds = useMemo(() => new Array(110).fill(0).map((_, i) => ({ a: random(`sa${i}`) * TAU, r: random(`sr${i}`), s: random(`ss${i}`), w: random(`sw${i}`) })), []);
  const k = frame - cut + length;
  if (k < 0 || frame >= cut) return null;
  const speed = Math.sin(clamp01(k / length) * Math.PI);
  return (
    <Svg>
      {seeds.map((s, i) => {
        const p = (s.r + k * (0.05 + 0.05 * s.s)) % 1;
        const r0 = 130 + p * p * 1250;
        const r1 = r0 + speed * (60 + 380 * p);
        return <line key={i} x1={x + Math.cos(s.a) * r0} y1={y + Math.sin(s.a) * r0} x2={x + Math.cos(s.a) * r1} y2={y + Math.sin(s.a) * r1} stroke={s.w > 0.6 ? c.accent : c.ink} strokeWidth={1 + 2.5 * p} strokeLinecap="round" opacity={speed * p * 0.6} />;
      })}
    </Svg>
  );
};

/** Fades the picture toward the theme's bg behind lower-third type. from: 0..1 height where it starts. strength: 0..1. */
export const Shade: React.FC<{ from?: number; strength?: number }> = ({ from = 0.58, strength = 0.8 }) => {
  const { bg } = useTheme();
  return <AbsoluteFill style={{ opacity: strength, background: `linear-gradient(to bottom, ${bg}00 ${from * 100}%, ${bg} ${from * 100 + 12}%)` }} />;
};
