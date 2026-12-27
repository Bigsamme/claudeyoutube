import React from "react";
import { useCurrentFrame } from "remotion";
import { at, CALLS, Q, SCENES } from "./data";
import { serif } from "./fonts";
import { clamp01, hit, ramp, springAt } from "./math";
import { AMBER, BONE, Line, PALE, Tag } from "./Type";

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", opacity }}>
    {children}
  </svg>
);

/** Local clock for a scene: `L` turns a film cue into the Sequence's own frame, `end` is when type must clear. */
const useScene = (i: number) => {
  const frame = useCurrentFrame();
  const s = SCENES[i];
  return { frame, film: frame + s.start, L: (cue: number) => cue - s.start, end: s.length - 11 };
};

export const BatType: React.FC = () => {
  const { frame, L, end } = useScene(0);
  const x = (hz: number) => 90 + (Math.log10(hz / 20) / 4) * 900; // 20 Hz to 200 kHz, log scale
  const you = ramp(frame, L(Q.tooHigh), L(Q.tooHigh) + 14);
  const bat = ramp(frame, L(Q.tooHigh) + 10, L(Q.tooHigh) + 22);
  return (
    <>
      <Line text="Hunting in" top={1290} size={150} at={-20} out={L(Q.so) - 5} />
      <Line text="total darkness." top={1445} size={150} at={[L(Q.total), L(Q.darkness)]} out={L(Q.so) - 5} />
      <Line text="It screams." top={1265} size={176} at={[L(Q.so) + 4, L(Q.screams)]} out={end} color={AMBER} />
      <Tag text="YOU HEAR" top={1500} left={90} size={36} at={L(Q.tooHigh)} out={end} color={BONE} />
      <Tag text="BAT CALL" top={1500} right={90} size={36} at={L(Q.tooHigh) + 10} out={end} />
      <Svg opacity={(1 - ramp(frame, end, end + 6)) * ramp(frame, L(Q.tooHigh) - 2, L(Q.tooHigh) + 3)}>
        <rect x={90} y={1562} width={(x(20000) - 94) * you} height={26} fill={BONE} opacity={0.75} />
        <rect x={x(20000) + 4} y={1562} width={(990 - x(20000) - 4) * bat} height={26} fill={AMBER} />
        {new Array(41).fill(0).map((_, i) => (
          <rect key={i} x={90 + i * 22.5 - 1.5} y={1602} width={3} height={i % 10 ? 9 : 18} fill={BONE} opacity={0.45} />
        ))}
      </Svg>
      <Tag text="20 HZ" top={1632} left={90} size={30} at={L(Q.tooHigh) + 4} out={end} color="#B9B1A2" />
      <Tag text="20,000 HZ" top={1632} center={x(20000)} size={30} at={L(Q.tooHigh) + 10} out={end} color="#B9B1A2" />
    </>
  );
};

export const EchoType: React.FC = () => {
  const { frame, film, L, end } = useScene(1);
  const [mx, my] = at(film).focus;
  const pop = hit(frame, L(Q.echo), 9);
  return (
    <>
      <Tag text="MOTH" top={my + 285} center={mx} size={38} at={L(Q.moth)} out={L(Q.bounces) + 6} color={BONE} />
      <Line text="Sound goes out." top={1290} size={146} at={[L(Q.sound), L(Q.sound) + 14, L(Q.out)]} out={end} />
      <Line text="Echo comes back." top={1440} size={146} at={[L(Q.bounces) - 4, L(Q.bounces) + 4, L(Q.back)]} out={end} color={PALE} />
      <Svg opacity={1 - ramp(frame, end, end + 6)}>
        {frame >= L(Q.sound) ? <circle cx={104} cy={1662} r={12} fill={AMBER} /> : null}
        {frame >= L(Q.echo) - 3 ? <circle cx={320} cy={1662} r={12 + 12 * pop} fill={PALE} /> : null}
      </Svg>
      <Tag text="CALL" top={1640} left={134} size={36} at={L(Q.sound)} out={end} />
      <Tag text="ECHO" top={1640} left={350} size={36} at={L(Q.echo) - 3} out={end} color={PALE} />
    </>
  );
};

export const DistanceType: React.FC = () => {
  const { frame, film, L, end } = useScene(2);
  const { bat, moth } = at(film).marks;
  const ms = 10 * clamp01((film - Q.ten) / 52); // matches the round trip in the 3D
  const n = Math.hypot(moth[0] - bat[0], moth[1] - bat[1]);
  const ux = (moth[0] - bat[0]) / n;
  const uy = (moth[1] - bat[1]) / n;
  // Dimension line runs parallel to the flight path, offset to its upper left.
  const off = 128;
  const ax = bat[0] + uy * off;
  const ay = bat[1] - ux * off;
  const t = ramp(film, Q.less - 4, Q.two + 4);
  const tick = (d: number, h: number) => `M ${ax + ux * d - uy * h} ${ay + uy * d + ux * h} L ${ax + ux * d + uy * h} ${ay + uy * d - ux * h}`;
  const show = springAt(film, Q.ten - 2, 16, 150);
  const gone = ramp(frame, end, end + 7, (k) => k * k);
  return (
    <>
      <Line text="Delay gives" top={1290} size={150} at={[L(Q.delay), L(Q.delay) + 10]} out={L(Q.ten) - 8} />
      <Line text="distance." top={1445} size={150} at={L(Q.distance)} out={L(Q.ten) - 8} color={AMBER} />
      <div style={{ position: "absolute", left: 90, top: 1262, height: 262, overflow: "hidden", fontFamily: serif, fontSize: 230, lineHeight: 1.12, letterSpacing: "-0.03em", color: BONE, whiteSpace: "nowrap" }}>
        <div style={{ translate: `0px ${(1 - show) * 270 - gone * 270}px`, fontVariantNumeric: "tabular-nums" }}>{film >= Q.ten - 4 ? `${Math.round(ms)} ms` : ""}</div>
      </div>
      <Tag text="THERE + BACK" top={1404} left={610} size={36} at={L(Q.ten) + 14} out={end} color={PALE} />
      <Line text="Under two metres." top={1525} size={136} at={[L(Q.less), L(Q.two), L(Q.two) + 5]} out={end} color={AMBER} />
      <Svg opacity={1 - ramp(frame, end, end + 6)}>
        {t > 0 ? (
          <g stroke="#FFE2B0" strokeWidth={3} fill="none">
            <path d={`M ${ax} ${ay} L ${ax + ux * n * t} ${ay + uy * n * t}`} />
            {new Array(18).fill(0).map((_, i) => ((i / 17) * n <= n * t + 0.5 ? <path key={i} d={tick((i / 17) * n, i === 0 || i === 17 ? 20 : 8)} /> : null))}
          </g>
        ) : null}
      </Svg>
      <Tag text="1.7 M" top={ay + uy * n * 0.5 - 62} left={ax + ux * n * 0.5 - 190} size={48} at={L(Q.two)} out={end} color="#FFE2B0" />
    </>
  );
};

const Meter: React.FC<{ x: number; y: number; level: number; label: string; color: string }> = ({ x, y, level, label, color }) => (
  <>
    <Svg>
      {new Array(7).fill(0).map((_, i) => {
        const h = 12 + i * 7;
        const on = i < level * 7;
        return <rect key={i} x={x - 73 + i * 22} y={y - h} width={13} height={h} fill={on ? color : BONE} opacity={on ? 1 : 0.22} />;
      })}
    </Svg>
    <div style={{ position: "absolute" }}>
      <Tag text={label} top={y - 108} center={x} size={34} at={-10} color={color} />
    </div>
  </>
);

export const SizeType: React.FC = () => {
  const { frame, film, L, end } = useScene(3);
  const { small, large } = at(film).marks;
  const first = CALLS.Size[0] + 22 + 10;
  const second = CALLS.Size[1] + 20 + 8;
  const bump = Math.max(hit(film, first, 14), hit(film, second, 14));
  const up = ramp(film, first, first + 8);
  return (
    <>
      <Line text="Strength gives" top={1290} size={150} at={[L(Q.strength), L(Q.strength) + 15]} out={L(Q.bigger) - 7} />
      <Line text="size." top={1445} size={150} at={L(Q.size)} out={L(Q.bigger) - 7} color={AMBER} />
      <Line text="Bigger target," top={1290} size={150} at={[L(Q.bigger), L(Q.bigger) + 8]} out={end} />
      <Line text="louder echo." top={1445} size={150} at={[L(Q.louder), L(Q.louder) + 10]} out={end} color={AMBER} />
      {film >= first ? (
        <div style={{ position: "absolute", opacity: up * (1 - ramp(frame, end, end + 6)) }}>
          <Meter x={small[0] + 10} y={small[1] - 105} level={0.16 + 0.12 * bump} label="FAINT" color={PALE} />
          <Meter x={large[0]} y={large[1] - 232} level={0.75 + 0.25 * bump} label="LOUD" color={AMBER} />
        </div>
      ) : null}
    </>
  );
};

export const PitchType: React.FC = () => {
  const { frame, film, L, end } = useScene(4);
  const pts: string[] = [];
  const head = clamp01((film - Q.pitch) / (Q.closer + 8 - Q.pitch));
  // A tone whose frequency climbs as the moth approaches.
  for (let u = 0; u <= head; u += 0.002) pts.push(`${90 + 900 * u},${1668 - 34 * Math.sin(2 * Math.PI * (5 * u + 13 * u ** 3))}`);
  const tip = pts[pts.length - 1]?.split(",").map(Number);
  return (
    <>
      <Line text="Pitch gives" top={1290} size={150} at={[L(Q.pitch), L(Q.pitch) + 14]} out={L(Q.higher) - 8} />
      <Line text="motion." top={1445} size={150} at={L(Q.motion)} out={L(Q.higher) - 8} color={AMBER} />
      <Line text="Higher means" top={1290} size={150} at={[L(Q.higher), L(Q.higher) + 10]} out={end} />
      <Line text="closer." top={1445} size={150} at={L(Q.closer)} out={end} color={AMBER} />
      <Svg opacity={1 - ramp(frame, end, end + 6)}>
        <polyline points={pts.join(" ")} fill="none" stroke={PALE} strokeWidth={4} strokeLinejoin="round" />
        {tip ? <circle cx={tip[0]} cy={tip[1]} r={9} fill="#FFFFFF" /> : null}
      </Svg>
    </>
  );
};

export const RateType: React.FC = () => {
  const { frame, film, L, end } = useScene(5);
  const count = Math.round(10 + 190 * ramp(film, Q.upTo, Q.hundred + 14, (t) => t * t));
  const show = springAt(film, Q.upTo - 2, 16, 150);
  const gone = ramp(frame, end, end + 7, (k) => k * k);
  const span = Q.second + 4 - CALLS.Rate[0];
  return (
    <>
      <Line text="Faster." top={1290} size={170} at={L(Q.faster)} out={L(Q.upTo) - 8} />
      <Line text="And faster." top={1455} size={170} at={[L(Q.andFaster) - 7, L(Q.andFaster)]} out={L(Q.upTo) - 8} color={AMBER} />
      <div style={{ position: "absolute", left: 84, top: 1238, height: 350, overflow: "hidden", fontFamily: serif, fontSize: 310, lineHeight: 1.12, letterSpacing: "-0.03em", color: AMBER, whiteSpace: "nowrap" }}>
        <div style={{ translate: `0px ${(1 - show) * 360 - gone * 360}px`, fontVariantNumeric: "tabular-nums" }}>{film >= Q.upTo - 4 ? count : ""}</div>
      </div>
      <Tag text={"CALLS PER\nSECOND"} top={1424} left={565} size={46} at={L(Q.hundred) + 8} out={end} color={BONE} />
      <Svg opacity={1 - ramp(frame, end, end + 6)}>
        {/* One mark per call: the gaps close up as the bat closes in. */}
        <rect x={90} y={1704} width={900} height={2} fill={BONE} opacity={0.35} />
        {CALLS.Rate.map((c) => (film >= c ? <rect key={c} x={90 + ((c - CALLS.Rate[0]) / span) * 893} y={1704 - 52 - 14 * hit(film, c, 4)} width={4} height={52 + 14 * hit(film, c, 4)} fill={AMBER} /> : null))}
      </Svg>
    </>
  );
};

export const PictureType: React.FC = () => {
  const { L, end } = useScene(6);
  return (
    <>
      <Line text="Echoes become" top={1290} size={150} at={[L(Q.echoes), L(Q.echoes) + 16]} out={end} />
      <Line text="a picture." top={1445} size={150} at={[L(Q.picture) - 8, L(Q.picture)]} out={end} color={AMBER} />
    </>
  );
};

export const CloseType: React.FC = () => {
  const { frame, L } = useScene(7);
  const rule = ramp(frame, L(Q.name) + 4, L(Q.name) + 26);
  return (
    <>
      <Line text="Echolocation." top={1290} size={184} at={L(Q.name)} />
      <Svg>
        <rect x={94} y={1514} width={890 * rule} height={3} fill={AMBER} />
      </Svg>
      <Line text="Seeing, with sound." top={1540} size={126} at={[L(Q.seeing), L(Q.withSound) - 6, L(Q.withSound)]} color={AMBER} />
    </>
  );
};
