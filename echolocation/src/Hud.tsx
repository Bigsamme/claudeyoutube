import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { ALL_CALLS, at, CUTS, TOTAL } from "./data";
import { clamp01, hit, ramp, springAt, TAU } from "./math";
import { AMBER, BONE } from "./Type";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {children}
  </svg>
);

const lastCall = (frame: number) => {
  let p = -999;
  for (const c of ALL_CALLS) if (c <= frame) p = c;
  return p;
};

/** Film timeline along the top, with taller ticks where each idea starts and an indicator riding the playhead. */
export const TopRuler: React.FC = () => {
  const frame = useCurrentFrame();
  const n = 76;
  const x = (f: number) => 90 + (f / (TOTAL - 1)) * 900;
  return (
    <Svg>
      {new Array(n + 1).fill(0).map((_, i) => {
        const f = (i / n) * (TOTAL - 1);
        const on = f <= frame;
        return <rect key={i} x={x(f) - 1.5} y={132 - 11} width={3} height={11} fill={on ? AMBER : BONE} opacity={on ? 0.85 : 0.26} />;
      })}
      {[0, ...CUTS].map((c) => (
        <rect key={c} x={x(c) - 1.5} y={132 - 26 - 14 * hit(frame, c, 7)} width={3} height={26 + 14 * hit(frame, c, 7)} fill={c <= frame ? AMBER : BONE} opacity={c <= frame ? 1 : 0.4} />
      ))}
      <path d={`M ${x(frame)} 140 l 9 15 h -18 z`} fill="#FFE2B0" />
    </Svg>
  );
};

/** Range gauge along the bottom: every call sends a bump of light out along the ticks and back. */
export const RangeTicks: React.FC = () => {
  const frame = useCurrentFrame();
  const live = ALL_CALLS.filter((c) => c <= frame && frame - c < 40);
  return (
    <Svg>
      {new Array(61).fill(0).map((_, i) => {
        const u = i / 60;
        let glow = 0;
        for (const c of live) {
          const p = (frame - c) / 20;
          const head = p < 1 ? p : 2 - p;
          glow = Math.max(glow, Math.exp(-(((u - head) / 0.035) ** 2)) * (p < 1 ? 1 : 0.6));
        }
        const base = i % 10 === 0 ? 18 : 9;
        return <rect key={i} x={90 + u * 900 - 1.5} y={1800 - base / 2 - 11 * glow} width={3} height={base + 22 * glow} fill={glow > 0.15 ? AMBER : BONE} opacity={0.28 + 0.7 * glow} />;
      })}
    </Svg>
  );
};

/** Corner brackets on the point of interest, snapping in on every call. */
export const Reticle: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, y] = at(frame).focus;
  const pulse = hit(frame, lastCall(frame), 5);
  const next = CUTS.find((c) => c > frame) ?? 99999;
  const flying = ramp(frame, next - 14, next - 5) * (1 - ramp(frame, next - 4, next));
  const r = 96 - 12 * pulse + 60 * flying;
  const l = 24;
  const spin = CUTS.reduce((s, c) => s + 90 * springAt(frame, c - 10, 14, 90), 0);
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${spin})`} fill="none" stroke="#FFD9A0" strokeWidth={3} opacity={0.6 + 0.4 * pulse}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M ${-r} ${-r + l} V ${-r} H ${-r + l}`} />
        ))}
      </g>
    </Svg>
  );
};

/** Speed streaks while the camera flies between sets. */
export const Hyperflight: React.FC = () => {
  const frame = useCurrentFrame();
  const seeds = useMemo(() => new Array(110).fill(0).map((_, i) => ({ a: random(`sa${i}`) * TAU, r: random(`sr${i}`), s: random(`ss${i}`), w: random(`sw${i}`) })), []);
  const cut = CUTS.find((c) => frame >= c - 14 && frame < c);
  if (cut === undefined) return null;
  const [x, y] = at(frame).hero;
  const speed = Math.sin(clamp01((frame - cut + 14) / 14) * Math.PI);
  return (
    <Svg>
      {seeds.map((s, i) => {
        const p = (s.r + (frame - cut + 14) * (0.05 + 0.05 * s.s)) % 1;
        const r0 = 130 + p * p * 1250;
        const r1 = r0 + speed * (60 + 380 * p);
        return (
          <line
            key={i}
            x1={x + Math.cos(s.a) * r0}
            y1={y + Math.sin(s.a) * r0}
            x2={x + Math.cos(s.a) * r1}
            y2={y + Math.sin(s.a) * r1}
            stroke={s.w > 0.6 ? AMBER : BONE}
            strokeWidth={1 + 2.5 * p}
            strokeLinecap="round"
            opacity={speed * p * 0.55}
          />
        );
      })}
    </Svg>
  );
};

/** Charcoal texture: soft seeded smoke, screened over the 3D so the blacks read as obsidian and not as empty. */
export const Charcoal: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const w = 170;
    const h = 260;
    const grid = (n: string, step: number) => (x: number, y: number) => {
      const gx = x / step;
      const gy = y / step;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const s = (t: number) => t * t * (3 - 2 * t);
      const v = (a: number, b: number) => random(`${n}-${a}-${b}`);
      const top = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * s(gx - x0);
      const bot = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * s(gx - x0);
      return top + (bot - top) * s(gy - y0);
    };
    const layers: [ReturnType<typeof grid>, number][] = [[grid("a", 54), 0.5], [grid("b", 24), 0.28], [grid("c", 10), 0.15], [grid("d", 4), 0.07]];
    const ctx = ref.current!.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = layers.reduce((s, [f, k]) => s + f(x + y * 0.35, y) * k, 0);
        const v = Math.max(0, n - 0.30) * 62;
        const i = (y * w + x) * 4;
        img.data[i] = v * 1.02;
        img.data[i + 1] = v * 0.93;
        img.data[i + 2] = v * 0.9;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, []);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", overflow: "hidden" }}>
      <canvas ref={ref} width={170} height={260} style={{ position: "absolute", left: -100, top: -120, width: 1320, height: 2200, translate: `${70 * Math.sin(frame * 0.004)}px ${-frame * 0.09}px` }} />
    </AbsoluteFill>
  );
};

/** Darkens the lower third just enough for type to hold over moving 3D. */
export const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(6,6,8,0.45) 0%, rgba(6,6,8,0) 13%, rgba(6,6,8,0) 58%, rgba(6,6,8,0.76) 69%, rgba(6,6,8,0.80) 90%, rgba(6,6,8,0.88) 100%)" }} />
);
