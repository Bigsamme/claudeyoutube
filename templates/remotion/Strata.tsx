import React, { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import { TAU, clamp01, mix } from "./math";

// Rock cross-sections: <Rock /> is a painted, layered rock face; <Fracture /> is a glowing water-filled crack to put on it (inside an svg).
export const BLUE = "#35C4FF";
export const GOLD = "#FFC93C";
export const OCHRE = [
  "#4A2A17",
  "#7A4A28",
  "#94602F",
  "#6B3D22",
  "#A8743C",
  "#5A331D",
  "#8A5530",
];
export const QUARTZ = [
  "#1B1E26",
  "#2A2D36",
  "#22242C",
  "#353740",
  "#1F2129",
  "#2E2D33",
];

const rgb = (h: string) =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cache = new Map<string, HTMLCanvasElement>();
/** Banded rock painted once per tab: noise-bent strata, side light, hairline cracks and mineral specks. */
const paintRock = (
  w: number,
  h: number,
  palette: string[],
  seed: number,
  band: number,
  contrast: number,
) => {
  const key = [w, h, palette.join(), seed, band, contrast].join("|");
  const old = cache.get(key);
  if (old) return old;
  const T = new Float32Array(65536);
  let s = seed * 9301 + 49297;
  for (let i = 0; i < T.length; i++)
    T[i] = (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const at = (x: number, y: number) => T[((x & 255) + (y & 255) * 256) & 65535];
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x),
      yi = Math.floor(y);
    let u = x - xi,
      v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return mix(
      mix(at(xi, yi), at(xi + 1, yi), u),
      mix(at(xi, yi + 1), at(xi + 1, yi + 1), u),
      v,
    );
  };
  const fbm = (x: number, y: number) =>
    noise(x, y) * 0.55 +
    noise(x * 2.1, y * 2.1) * 0.28 +
    noise(x * 4.3, y * 4.3) * 0.17;
  const W = w >> 1,
    H = h >> 1;
  const cols = palette.map(rgb);
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const c = small.getContext("2d")!;
  const img = c.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = fbm(x / 130, y / 60);
      const yy = (y + x * 0.07 + n * 70) / (band / 2);
      const k = Math.floor(yy),
        fr = yy - k;
      const a = cols[((at(k, 7) * 997) | 0) % cols.length],
        b = cols[((at(k + 1, 7) * 997) | 0) % cols.length];
      const e = clamp01((fr - 0.82) / 0.18);
      const crack =
        Math.abs(fbm(x / 90 + 40, y / 130 + 9) - 0.5) < 0.0035 ? 0.55 : 1;
      const lit =
        (1 +
          contrast *
            ((fr < 0.08 ? 0.35 : 0) -
              (fr > 0.9 ? 0.45 : 0) +
              (noise(x / 3, y / 2) - 0.5) * 0.45 +
              (fbm(x / 22, y / 12) - 0.5) * 0.7)) *
        mix(1, crack, contrast);
      const i = (y * W + x) * 4;
      for (let q = 0; q < 3; q++) img.data[i + q] = mix(a[q], b[q], e) * lit;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";
  o.drawImage(small, 0, 0, w, h);
  for (let i = 0; i < (w * h) / 900; i++) {
    const r = T[i & 65535];
    o.fillStyle =
      r > 0.5
        ? `rgba(255,240,210,${0.18 * contrast})`
        : `rgba(0,0,0,${0.25 * contrast})`;
    o.beginPath();
    o.arc(
      T[(i * 3 + 1) & 65535] * w,
      T[(i * 7 + 5) & 65535] * h,
      0.6 + r * 1.8,
      0,
      TAU,
    );
    o.fill();
  }
  cache.set(key, out);
  return out;
};
/** Rock face. palette: hex colours; band: px per layer; contrast: 0..1 depth of the relief; style places it. */
export const Rock: React.FC<{
  width?: number;
  height?: number;
  palette?: string[];
  seed?: number;
  band?: number;
  contrast?: number;
  style?: React.CSSProperties;
}> = ({
  width = 1080,
  height = 1920,
  palette = OCHRE,
  seed = 3,
  band = 120,
  contrast = 1,
  style,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    ref
      .current!.getContext("2d")!
      .drawImage(paintRock(width, height, palette, seed, band, contrast), 0, 0);
  }, [width, height, palette, seed, band, contrast]);
  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, ...style }}
    />
  );
};

/** Jagged water-filled fracture around 0,0 (about 150 wide, 620 tall). lit 0..1 glow, f drives the glints. */
const EDGE = Array.from({ length: 21 }, (_, i) => {
  const u = i / 20;
  const open = Math.sin(u * Math.PI) ** 0.7 * 46;
  const mid = 34 * Math.sin(u * 7) + 18 * (random(`em${i}`) - 0.5);
  return [
    mid - open * (0.7 + 0.5 * random(`el${i}`)),
    mid + open * (0.7 + 0.5 * random(`er${i}`)),
    (u - 0.5) * 620,
  ] as const;
});
const CRACK =
  "M" +
  EDGE.map(([l, , y]) => `${l.toFixed(1)},${y.toFixed(1)}`).join("L") +
  "L" +
  [...EDGE]
    .reverse()
    .map(([, r, y]) => `${r.toFixed(1)},${y.toFixed(1)}`)
    .join("L") +
  "Z";
export const Fracture: React.FC<{ id: string; f: number; lit?: number }> = ({
  id,
  f,
  lit = 1,
}) => (
  <g opacity={lit}>
    <defs>
      <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#A6EBFF" />
        <stop offset="0.4" stopColor={BLUE} />
        <stop offset="1" stopColor="#0B64B8" />
      </linearGradient>
      <radialGradient id={`${id}h`}>
        <stop offset="0" stopColor={BLUE} stopOpacity="0.6" />
        <stop offset="1" stopColor={BLUE} stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}c`}>
        <path d={CRACK} />
      </clipPath>
    </defs>
    <ellipse
      rx={300}
      ry={430}
      fill={`url(#${id}h)`}
      opacity={0.75 + 0.15 * Math.sin(f / 9)}
    />
    <path
      d={CRACK}
      fill="#1A0D06"
      stroke="#1A0D06"
      strokeWidth={14}
      strokeLinejoin="round"
    />
    <path d={CRACK} fill={`url(#${id}g)`} />
    <g clipPath={`url(#${id}c)`}>
      {Array.from({ length: 9 }, (_, i) => {
        const y = -300 + ((i * 71 + f * 1.1) % 620);
        return (
          <path
            key={i}
            d={`M -110 ${y} q 40 ${-16 + 8 * Math.sin(f / 8 + i)} 80 0 t 80 0 t 80 0`}
            fill="none"
            stroke="#E6FBFF"
            strokeWidth={4}
            opacity={0.35 + 0.25 * Math.sin(f / 6 + i * 2)}
          />
        );
      })}
    </g>
    {[
      [-6, -120],
      [30, 40],
      [-20, 170],
    ].map(([x, y], i) => {
      const k = Math.max(0, Math.sin(f / 7 + i * 2.1)) ** 3;
      return (
        <path
          key={i}
          transform={`translate(${x} ${y}) scale(${k})`}
          d="M0 -34 L5 -5 L34 0 L5 5 L0 34 L-5 5 L-34 0 L-5 -5Z"
          fill="#FFFFFF"
        />
      );
    })}
  </g>
);
