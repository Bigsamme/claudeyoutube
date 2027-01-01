import React from "react";
import { useCurrentFrame } from "remotion";
import { hit, mix, ramp } from "../../../../templates/remotion/math";
import { cues } from "../../kit/timing";
import { BlueDot, Label, Sat, serif, Svg, Text, usePal } from "../../kit/ui";
import { COL, RANGE } from "./geom";

const { cue, end } = cues("ch2");
const NAME = cue("trilateration") - 4;
const PAIR = cue("People often say") - 6;
const K = 0.0215; // px per km for the flat ranges
const FROM = [212, 268, 322]; // screen direction of each satellite from the dot, degrees
const DOT_Y = 790;
const rad = (d: number) => (d * Math.PI) / 180;

/** Where the phone sits in the trilateration sketch: centred first, then in the right half. */
export const splitDot = (frame: number): [number, number] => [mix(960, 1430, ramp(frame, PAIR, PAIR + 34)), DOT_Y];

const Protractor: React.FC<{ x: number; y: number; from: number; to: number; t: number; r?: number }> = ({ x, y, from, to, t, r = 120 }) => {
  const pal = usePal();
  const at = (d: number, k: number) => `${(x + Math.cos(rad(d)) * k).toFixed(1)} ${(y + Math.sin(rad(d)) * k).toFixed(1)}`;
  const now = mix(from, to, t);
  if (t <= 0) return null;
  const n = Math.floor(Math.abs(now - from) / 10);
  return (
    <g stroke={pal.red} fill="none">
      <path d={`M${x} ${y}L${at(from, r)}A${r} ${r} 0 0 ${to > from ? 1 : 0} ${at(now, r)}Z`} fill={pal.red} fillOpacity={0.14} strokeWidth={5} />
      {new Array(n).fill(0).map((_, i) => <path key={i} d={`M${at(from + Math.sign(to - from) * (i + 1) * 10, r)}L${at(from + Math.sign(to - from) * (i + 1) * 10, r - 16)}`} strokeWidth={3} />)}
    </g>
  );
};

/** Two flat sketches side by side: angles from two stations (struck out), distances from three satellites (kept). */
export const Split: React.FC = () => {
  const frame = useCurrentFrame();
  const pal = usePal();
  const [cx, cy] = splitDot(frame);
  const rule = ramp(frame, PAIR + 24, PAIR + 54);
  const strike = ramp(frame, cue("never measures an angle"), cue("never measures an angle") + 22);
  const dist = cue("distances") - 3;
  const works = cue("It works entirely");
  const [A, B, T] = [[215, 830], [800, 830], [480, 350]];
  const angA = (Math.atan2(T[1] - A[1], T[0] - A[0]) * 180) / Math.PI;
  const angB = (Math.atan2(T[1] - B[1], T[0] - B[0]) * 180) / Math.PI;
  const see = cue("Triangulation measures");
  const ang = cue("angles.") - 4;
  const word = 104;
  return (
    <>
      <Svg>
        {/* distances */}
        {FROM.map((d, i) => {
          const r = RANGE[i] * K;
          const [sx, sy] = [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r];
          const t = ramp(frame, NAME - 16 + i * 7, NAME + 10 + i * 7);
          const again = ramp(frame, works + i * 9, works + 34 + i * 9);
          const pulse = hit(frame, dist + i * 3, 12);
          const arc = (k: number, half: number) => {
            const at = (e: number) => `${(sx + Math.cos(rad(d + 180 + e)) * r * k).toFixed(1)} ${(sy + Math.sin(rad(d + 180 + e)) * r * k).toFixed(1)}`;
            return `M${at(-half)}A${r * k} ${r * k} 0 0 1 ${at(half)}`;
          };
          const travel = again > 0 && again < 1 ? again : t < 1 ? t : 0;
          return (
            <g key={i} opacity={Math.min(1, t * 3)}>
              {[0.4, 0.6, 0.8].map((k) => <path key={k} d={arc(k, 16)} fill="none" stroke={COL[i]} strokeWidth={3} opacity={0.4 * ramp(t, k - 0.2, k)} />)}
              {travel ? <path d={arc(Math.max(0.05, travel), 16)} fill="none" stroke={COL[i]} strokeWidth={6} /> : null}
              <path d={arc(1, 18)} fill="none" stroke={COL[i]} strokeWidth={6 + 5 * pulse} opacity={ramp(t, 0.85, 1)} />
              <line x1={sx} y1={sy} x2={mix(sx, cx, t)} y2={mix(sy, cy, t)} stroke={COL[i]} strokeWidth={5 + 5 * pulse} />
              <Sat x={sx} y={sy} size={128} />
            </g>
          );
        })}
        <line x1={960} y1={540 - 400 * rule} x2={960} y2={540 + 400 * rule} stroke={pal.line} strokeWidth={3} opacity={rule > 0 ? 1 : 0} />
        {/* angles */}
        <g opacity={1 - 0.62 * strike} strokeLinecap="round">
          <line x1={A[0]} y1={A[1]} x2={mix(A[0], B[0], ramp(frame, PAIR + 14, PAIR + 44))} y2={B[1]} stroke={pal.ink} strokeWidth={5} opacity={frame > PAIR + 14 ? 1 : 0} />
          {[[A, angA, 0], [B, angB, 180]].map(([p, a], i) => {
            const [x, y] = p as number[];
            const t = ramp(frame, see - 4 + i * 8, see + 22 + i * 8);
            const o = ramp(frame, PAIR + 18 + i * 14, PAIR + 30 + i * 14);
            return (
              <g key={i} opacity={o}>
                {t > 0 ? <line x1={x} y1={y} x2={mix(x, T[0], t)} y2={mix(y, T[1], t)} stroke={pal.ink} strokeWidth={5} strokeDasharray="2 14" /> : null}
                <Protractor x={x} y={y} from={i ? -180 : 0} to={a as number} t={ramp(frame, ang - 8 + i * 9, ang + 20 + i * 9)} />
                <path d={`M${x - 24} ${y + 40}L${x} ${y - 14}L${x + 24} ${y + 40}Z`} fill={pal.ink} stroke={pal.ink} strokeWidth={4} strokeLinejoin="round" />
              </g>
            );
          })}
          {[[A, angA / 2, Math.abs(angA)], [B, (angB - 180) / 2, 180 - Math.abs(angB)]].map(([p, half, deg], i) => {
            const [x, y] = p as number[];
            const h = half as number;
            return <text key={i} x={x + Math.cos(rad(h)) * 180} y={y + Math.sin(rad(h)) * 180 + 16} textAnchor="middle" fontFamily={serif} fontSize={54} fill={pal.red} opacity={ramp(frame, ang + 6 + i * 9, ang + 18 + i * 9)}>{`${Math.round(deg as number)}°`}</text>;
          })}
        </g>
      </Svg>
      <div style={{ opacity: 1 - 0.62 * strike }}>{frame >= see ? <BlueDot x={T[0]} y={T[1]} r={20} at={see + 18} /> : null}</div>
      <Text x={cx} y={118} at={NAME} size={word} align="center">Trilateration</Text>
      <Text x={490} y={118} at={cue("triangulation,") - 4} size={word} align="center" color={strike > 0.5 ? pal.muted : pal.ink}>Triangulation</Text>
      <Svg><line x1={200} y1={184} x2={200 + 580 * strike} y2={184} stroke={pal.red} strokeWidth={10} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} /></Svg>
      <Label x={490} y={935} at={ang} size={48} align="center" color={pal.red}>Angles</Label>
      <Label x={cx} y={935} at={dist} size={48} align="center" color={pal.ink}>Distances</Label>
    </>
  );
};
export const SPLIT_END = end("distances") + 6;
