import React from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../../templates/remotion/math";
import { SLATE } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, H, Label, Svg, Text, W } from "../../kit/ui";

const { cue } = cues("ch1");
const PM = 100; // px per metre
const TOP = 210; // kerb; two 3 m lanes below it
const BOT = TOP + 6 * PM;

const Car: React.FC<{ x: number; y: number; dir: 1 | -1; color: string }> = ({ x, y, dir, color }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`} stroke={SLATE.ink} strokeWidth={4} strokeLinejoin="round">
    <rect x={-222} y={-82} width={452} height={184} rx={44} fill="#14263C" opacity={0.16} stroke="none" />
    <rect x={-225} y={-92} width={450} height={184} rx={46} fill={color} />
    <path d="M70 -74Q112 0 70 74L22 62Q42 0 22 -62Z" fill="#33495F" />
    <path d="M-150 -70Q-172 0 -150 70L-112 58Q-124 0 -112 -58Z" fill="#33495F" />
    <rect x={-104} y={-64} width={120} height={128} rx={18} fill="#fff" fillOpacity={0.22} stroke="none" />
    <path d="M206 -72v30M206 42v30" stroke="#FFF3C4" strokeWidth={12} strokeLinecap="round" />
  </g>
);

/** A street from straight above, 100 px to the metre: one 3 m lane is ten nanoseconds. */
export const Street: React.FC = () => {
  const f = useCurrentFrame();
  const from = cue("So to") - 10;
  const zoom = mix(1.12, 1, ramp(f, from, from + 50));
  const wrong = 1 - ramp(f, cue("right side") - 4, cue("right side") + 14);
  const wob = Math.sin(f / 5) * 18 * wrong;
  const dx = 640 + wob;
  const dy = mix(BOT + 84, TOP - 84, wrong) + Math.cos(f / 6) * 10 * wrong;
  const m = ramp(f, cue("ten billionths") - 4, cue("ten billionths") + 18);
  const y1 = BOT + 84;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, scale: String(zoom) }}>
        <Svg>
          <rect width={W} height={H} fill="#CAD6E1" />
          {/* pavements */}
          <rect y={0} width={W} height={TOP} fill="#EDF2F6" /><rect y={BOT} width={W} height={H - BOT} fill="#EDF2F6" />
          <g stroke="#CFDAE4" strokeWidth={3}>{new Array(20).fill(0).map((_, i) => <path key={i} d={`M${i * 100 + 20} 0V${TOP}M${i * 100 + 20} ${BOT}V${H}`} />)}</g>
          <path d={`M0 ${TOP}H${W}M0 ${BOT}H${W}`} stroke="#8FA3B7" strokeWidth={12} />
          <path d={`M-40 ${TOP + 300}H${W}`} stroke="#fff" strokeWidth={12} strokeDasharray="120 90" />
          {[180, 1120, 1700].map((x, i) => [TOP - 120, BOT + 150].map((y) => <g key={`${i}${y}`}><circle cx={x + (y > 500 ? 130 : 0)} cy={y} r={70} fill="#8DBB94" /><circle cx={x - 12 + (y > 500 ? 130 : 0)} cy={y - 14} r={44} fill="#A9D0AC" /></g>))}
          <Car x={W + 420 - (f - from) * 15} y={TOP + 150} dir={-1} color="#E07A5F" />
          <Car x={W + 1900 - (f - from) * 15} y={TOP + 150} dir={-1} color="#F2C14E" />
          <Car x={-500 + (f - from) * 17} y={TOP + 450} dir={1} color="#7FB2E5" />
          {/* two people on the correct pavement */}
          {[0, 1].map((i) => { const x = 1420 + i * 70 + (f - from) * 1.1; return <g key={i} transform={`translate(${x} ${BOT + 80 + i * 44})`}><ellipse rx={18} ry={32} fill={i ? "#7A5AA6" : "#2F6B5E"} /><circle r={15} fill={random(`h${i}`) > 0.5 ? "#4A3426" : "#6B4A32"} /></g>; })}
          {m > 0 ? <g stroke={SLATE.amber} strokeWidth={9} strokeLinecap="round" fill="none">
            <circle cx={dx} cy={dy} r={300 * m} fill="#2F86FF" fillOpacity={0.16} stroke={SLATE.blue} strokeWidth={4} />
            <path d={`M${dx} ${y1}V${y1 - 300 * m}M${dx - 30} ${y1 - 300 * m}h60`} />
          </g> : null}
        </Svg>
        <BlueDot x={dx} y={dy} r={30} pulse={[cue("right side") + 14, cue("measure time")]} />
      </div>
      <Label x={dx + 80} y={TOP - 108} at={cue("put you") - 2} out={cue("right side") - 4} size={42} color={SLATE.red}>Wrong side</Label>
      <Label x={dx + 80} y={BOT + 60} at={cue("right side") + 8} out={cue("ten billionths") - 6} size={42} color={SLATE.green}>Right side</Label>
      <Text x={1000} y={y1 - 330} at={cue("ten billionths") + 2} size={120} color={SLATE.amber}>10 ns = 3 m</Text>
      <Label x={1006} y={y1 - 186} at={cue("ten billionths") + 14} size={40} color={SLATE.ink}>One lane of the road</Label>
    </>
  );
};
