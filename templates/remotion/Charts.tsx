import React from "react";
import { useCurrentFrame } from "remotion";
import { Svg } from "./Hud";
import { hit, ramp } from "./math";
import { useTheme } from "./theme";
import { Tag } from "./Type";

/** Signal-strength bars with a label above. x: centre, y: base. level: 0..1. */
export const Meter: React.FC<{ x: number; y: number; level: number; label: string; color?: string; at?: number }> = ({ x, y, level, label, color, at = 0 }) => {
  const c = useTheme();
  return (
    <>
      <Svg>
        {new Array(7).fill(0).map((_, i) => {
          const on = i < level * 7;
          return <rect key={i} x={x - 73 + i * 22} y={y - 12 - i * 7} width={13} height={12 + i * 7} fill={on ? (color ?? c.accent) : c.ink} opacity={on ? 1 : 0.25} />;
        })}
      </Svg>
      <Tag text={label} top={y - 108} center={x} at={at} color={color ?? c.accent} />
    </>
  );
};

/** Two-part range on one log axis, e.g. hearing range against a bat call. min/split/max in the data's unit; first/second 0..1 draw each part on. */
export const LogRangeBar: React.FC<{ y: number; min: number; split: number; max: number; first: number; second: number; labels: [string, string]; ends: [string, string]; at: number; left?: number; width?: number }> = ({
  y, min, split, max, first, second, labels, ends, at, left = 90, width = 900,
}) => {
  const frame = useCurrentFrame();
  const c = useTheme();
  const s = left + (Math.log(split / min) / Math.log(max / min)) * width;
  const right = left + width;
  return (
    <>
      <Tag text={labels[0]} top={y - 62} left={left} size={36} at={at} color={c.ink} />
      <Tag text={labels[1]} top={y - 62} center={(s + right) / 2} size={36} at={at + 10} />
      <Svg opacity={ramp(frame, at - 2, at + 3)}>
        <rect x={left} y={y} width={(s - 4 - left) * first} height={26} fill={c.ink} opacity={0.75} />
        <rect x={s + 4} y={y} width={(right - s - 4) * second} height={26} fill={c.accent} />
        {new Array(41).fill(0).map((_, i) => <rect key={i} x={left + (i * width) / 40 - 1.5} y={y + 40} width={3} height={i % 10 ? 9 : 18} fill={c.ink} opacity={0.5} />)}
      </Svg>
      <Tag text={ends[0]} top={y + 70} left={left} size={30} at={at + 4} color={c.muted} />
      <Tag text={ends[1]} top={y + 70} center={s} size={30} at={at + 10} color={c.muted} />
    </>
  );
};

/** Waveform that draws on while its frequency climbs. t: 0..1 drawn. cycles: [steady, added by the end]. */
export const SweepWave: React.FC<{ y: number; t: number; cycles?: [number, number]; amp?: number; left?: number; width?: number }> = ({ y, t, cycles = [5, 13], amp = 34, left = 90, width = 900 }) => {
  const c = useTheme();
  const pt = (u: number) => [left + width * u, y - amp * Math.sin(2 * Math.PI * (cycles[0] * u + cycles[1] * u ** 3))];
  const pts: string[] = [];
  for (let u = 0; u < t; u += 0.002) pts.push(pt(u).join(","));
  const tip = pt(t);
  return (
    <Svg>
      <polyline points={[...pts, tip.join(",")].join(" ")} fill="none" stroke={c.soft} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={tip[0]} cy={tip[1]} r={9} fill={c.ink} />
    </Svg>
  );
};

/** One mark per event on a time axis; shows a rate speeding up. events: frames. span: frames across the full width. */
export const EventRaster: React.FC<{ events: number[]; span: number; y: number; left?: number; width?: number }> = ({ events, span, y, left = 90, width = 900 }) => {
  const frame = useCurrentFrame();
  const c = useTheme();
  return (
    <Svg>
      <rect x={left} y={y} width={width} height={2} fill={c.ink} opacity={0.4} />
      {events.map((e) => {
        const h = 52 + 14 * hit(frame, e, 4);
        return frame >= e ? <rect key={e} x={left + ((e - events[0]) / span) * (width - 7)} y={y - h} width={4} height={h} fill={c.accent} /> : null;
      })}
    </Svg>
  );
};

/** ECG trace that draws on. beats: frames of each heartbeat. length: frames across the full width. */
export const HeartMonitor: React.FC<{ beats: number[]; length: number; y: number; left?: number; width?: number }> = ({ beats, length, y, left = 90, width = 900 }) => {
  const frame = useCurrentFrame();
  const c = useTheme();
  const g = (t: number, m: number, w: number, h: number) => h * Math.exp(-(((t - m) / w) ** 2));
  const pts: [number, number][] = [];
  for (let x = 0; x <= width; x += 4) {
    const t = (x / width) * length;
    if (t > frame) break;
    pts.push([left + x, y - beats.reduce((s, b) => s + g(t - b, -3, 1.1, 10) + g(t - b, 0, 0.55, 78) + g(t - b, 1.4, 0.6, -26) + g(t - b, 6.5, 1.9, 16), 0)]);
  }
  const tip = pts[pts.length - 1];
  return (
    <Svg>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={c.accent} strokeWidth={4} strokeLinejoin="round" />
      {tip ? <circle cx={tip[0]} cy={tip[1]} r={9} fill={c.ink} /> : null}
    </Svg>
  );
};
