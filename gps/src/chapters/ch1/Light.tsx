import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp01, mix, ramp } from "../../../../templates/remotion/math";
import a from "../../anchors/a.json";
import { Globe } from "../../kit/geo";
import { ORBIT } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { Label, M, sans, Sat, serif, Svg, Text, W } from "../../kit/ui";

const { cue } = cues("ch1");
const C = 299792.458;
const TRAVEL = 20200 / C;
const stamp = (s: number) => `12:00:0${s.toFixed(9)}`;
export const PLATE_AT = cue("Each satellite") - 10;
export const PLATE_START = 440;

/** Digits in fixed cells so a running clock never jitters. */
const Digits: React.FC<{ x: number; y: number; s: string; size: number; color: string; opacity?: number }> = ({ x, y, s, size, color, opacity = 1 }) => {
  let at = x;
  return <g fontFamily={sans} fontWeight={600} fontSize={size} fill={color} opacity={opacity} textAnchor="middle">{s.split("").map((ch, i) => {
    const w = /\d/.test(ch) ? size * 0.64 : size * 0.32;
    at += w;
    return <text key={i} x={at - w / 2} y={y}>{ch}</text>;
  })}</g>;
};

/** Over Blender shot A: the message, its arrival, and the one multiplication. */
export const Message: React.FC = () => {
  const f = useCurrentFrame();
  const src = Math.max(0, Math.min(a.sat.length - 1, f - PLATE_AT + PLATE_START));
  const [sx, sy] = a.sat[src];
  const open = ramp(f, cue("broadcasts") + 4, cue("message") + 8);
  const sent = cue("sent this") - 3;
  const up = ramp(f, cue("Your phone notes") - 4, cue("notes when") + 6);
  const got = cue("arrives. Multiply") - 3;
  const [tt, sp, ds] = [cue("travel time by") - 3, cue("speed of") - 3, cue("distance. But") - 4];
  const y0 = mix(250, 100, up);
  const h = mix(330, 268, up);
  const bx = mix(sx, M, open);
  const by = mix(sy, y0, open);
  const block = (at: number) => ({ opacity: ramp(f, at, at + 10), k: 0.92 + 0.08 * ramp(f, at, at + 14) });
  const [b1, b2, b3] = [block(tt), block(sp), block(ds)];
  const box = (b: { opacity: number; k: number }, x: number, y: number, w: number, hh: number, fill: string, stroke: string, label: string, sub: string) => (
    <g opacity={b.opacity} transform={`translate(${x + w / 2} ${y + hh / 2}) scale(${b.k})`} textAnchor="middle">
      <rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={16} fill={fill} stroke={stroke} strokeWidth={4} />
      <text y={2} fontFamily={serif} fontSize={56} fill={ORBIT.ink}>{label}</text>
      <text y={43} fontFamily={sans} fontWeight={600} fontSize={32} fill={stroke}>{sub}</text>
    </g>
  );
  return (
    <Svg>
      {/* broadcast rings from the satellite */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = (f - cue("broadcasts") - i * 46) / 60; return t > 0 && t < 1 ? <circle key={i} cx={sx} cy={sy} r={90 + t * 420} fill="none" stroke={ORBIT.blue} strokeWidth={4} opacity={0.5 * (1 - t) * ramp(t, 0, 0.15)} /> : null; })}
      {open > 0 ? <g transform={`translate(${bx} ${by}) scale(${Math.max(0.02, open)})`} opacity={ramp(open, 0, 0.2)}>
        <rect width={750} height={h} rx={26} fill={ORBIT.panel} fillOpacity={0.94} stroke={ORBIT.blue} strokeWidth={4} />
        <g opacity={ramp(f, cue("here's where") - 3, cue("here's where") + 9)}>
          <circle cx={70} cy={mix(94, 74, up)} r={15} fill="none" stroke={ORBIT.blue} strokeWidth={6} /><circle cx={70} cy={mix(94, 74, up)} r={5} fill={ORBIT.blue} />
          <text x={112} y={mix(116, 94, up)} fontFamily={serif} fontSize={72} fill={ORBIT.ink}>I am here</text>
        </g>
        <g opacity={ramp(f, cue("here's the") - 3, cue("here's the") + 9)}>
          <line x1={40} x2={710} y1={mix(160, 126, up)} y2={mix(160, 126, up)} stroke={ORBIT.line} strokeWidth={2} />
          <text x={40} y={mix(214, 174, up)} fontFamily={sans} fontWeight={600} fontSize={34} fill={ORBIT.muted}>Sent at</text>
          <Digits x={38} y={mix(284, 238, up)} s={f < sent ? `11:59:5${(9.999999999 - (sent - f) / 30 - 0.000317 * ((f * 7) % 11)).toFixed(9)}` : stamp(0)} size={62} color={f < sent ? ORBIT.muted : ORBIT.amber} />
        </g>
      </g> : null}
      {up > 0.7 ? <g opacity={ramp(up, 0.75, 1)} transform={`translate(${M} 0)`}>
        <rect y={390} width={750} height={132} rx={26} fill={ORBIT.panel} fillOpacity={0.94} stroke={ORBIT.green} strokeWidth={4} />
        <text x={40} y={436} fontFamily={sans} fontWeight={600} fontSize={34} fill={ORBIT.muted}>Arrived at your phone</text>
        <Digits x={38} y={502} s={stamp(Math.min(TRAVEL, Math.max(0, (TRAVEL * (f - cue("notes when"))) / (got - cue("notes when")))))} size={62} color={f < got ? ORBIT.muted : ORBIT.green} />
      </g> : null}
      <g transform={`translate(${M} 0)`} >
        {box(b1, 0, 546, 345, 116, "#4A3A1E", ORBIT.amber, "Travel time", `${TRAVEL.toFixed(4)} s`)}
        <text x={375} y={622} textAnchor="middle" fontFamily={serif} fontSize={64} fill={ORBIT.ink} opacity={ramp(f, sp - 6, sp + 4)}>×</text>
        {box(b2, 405, 546, 345, 116, "#1B4683", ORBIT.blue, "Speed of light", "299,792 km/s")}
        {box(b3, 60, 684, 690, 116, "#16504F", ORBIT.green, "Distance", "20,200 km")}
        <text x={26} y={760} textAnchor="middle" fontFamily={serif} fontSize={64} fill={ORBIT.ink} opacity={b3.opacity}>=</text>
      </g>
    </Svg>
  );
};

const LAP0 = cue("covers nearly") - 34;
const LAP1 = cue("second. From");
const SCALE = 0.055; // px per km, for everything on the line
const PULSE0 = cue("the signal reaches") - 6;
const SLOW = 25;
const EYE = cue("blink");
/** Light speed: seven and a half laps of Earth, then satellite to phone with every distance to scale. */
export const Speed: React.FC = () => {
  const f = useCurrentFrame();
  const g = ramp(f, cue("From a GPS") - 12, cue("From a GPS") + 28);
  const cx = mix(1330, 250, g);
  const cy = mix(540, 470, g);
  const R = 6371 * SCALE;
  const laps = (C / 40075) * ramp(f, LAP0, LAP1, (t) => t * t * (3 - 2 * t));
  const coilOut = 1 - ramp(f, cue("From a GPS") - 14, cue("From a GPS") + 4);
  const coil = (from: number, to: number) => {
    const n = Math.max(2, Math.ceil((to - from) * 60));
    return new Array(n + 1).fill(0).map((_, i) => {
      const l = mix(from, to, i / n);
      const r = R + 16 + l * 17;
      return `${(cx + Math.sin(l * 2 * Math.PI) * r).toFixed(1)},${(cy - Math.cos(l * 2 * Math.PI) * r).toFixed(1)}`;
    }).join(" ");
  };
  const px = cx + R;
  const sat = px + 20200 * SCALE;
  const p = (f - PULSE0) / (TRAVEL * 30 * SLOW);
  const head = mix(sat - 40, px + 26, clamp01(p));
  const bar = { x: 760, w: 1050 }; // 0.3 s
  const bt = ramp(f, cue("seventy") - 2, cue("seventy") + 22);
  const bl = ramp(f, cue("quicker") - 2, cue("quicker") + 24);
  const lid = clamp01(1 - Math.abs(f - EYE - 4.5) / 4.5); // a 0.3 s blink in real time
  return (
    <>
      <Svg>
        <Globe cam={{ yaw: -20 + f * 0.06, pitch: 24, scale: SCALE, cx, cy }} pal={ORBIT} sea="#2C6FC4" land="#BFD8B8" />
        {coilOut > 0 && laps > 0.01 ? <g opacity={coilOut} fill="none" strokeLinecap="round">
          <polyline points={coil(0, laps)} stroke={ORBIT.amber} strokeWidth={5} opacity={0.6} />
          <polyline points={coil(Math.max(0, laps - 0.22), laps)} stroke="#FFF4D6" strokeWidth={10} />
        </g> : null}
        {g > 0 ? <g opacity={ramp(g, 0.3, 1)}>
          <line x1={px + 30} x2={mix(px + 30, sat - 80, ramp(f, cue("From a GPS"), cue("the signal reaches")))} y1={cy} y2={cy} stroke={ORBIT.line} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
          <Sat x={sat + (1 - g) * 300} y={cy} size={180} rot={90} />
          <rect x={px - 6} y={cy - 27} width={28} height={54} rx={7} fill={ORBIT.ink} stroke={ORBIT.bg} strokeWidth={3} /><rect x={px - 1} y={cy - 20} width={18} height={38} rx={3} fill="#1673FF" />
          {p > 0 && p < 1.25 ? <g opacity={1 - ramp(p, 1.02, 1.25)}>
            <line x1={head} x2={Math.min(sat - 40, head + 220)} y1={cy} y2={cy} stroke={ORBIT.amber} strokeWidth={12} strokeLinecap="round" opacity={0.65} />
            <circle cx={head} cy={cy} r={16} fill="#FFF4D6" />
          </g> : null}
          {p >= 1 && p < 1.9 ? <circle cx={px + 8} cy={cy} r={30 + (p - 1) * 130} fill="none" stroke={ORBIT.amber} strokeWidth={5} opacity={1 - ramp(p, 1, 1.9, (t) => t)} /> : null}
        </g> : null}
        {bt > 0 ? <rect x={bar.x} y={712} width={bar.w * (TRAVEL / 0.3) * bt} height={78} rx={8} fill={ORBIT.amber} /> : null}
        {bl > 0 ? <rect x={bar.x} y={860} width={bar.w * bl} height={78} rx={8} fill={ORBIT.blue} /> : null}
        {bl > 0 ? <g transform="translate(660 899)" opacity={bl} stroke={ORBIT.ink} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M-58 0Q0 ${-62 * (1 - 1.5 * lid)} 58 0Q0 58 -58 0Z`} fill={ORBIT.panel} />
          {lid < 0.6 ? <circle cy={-1} r={18 * (1 - 0.5 * lid)} fill={ORBIT.blue} stroke="none" /> : null}
        </g> : null}
      </Svg>
      <Label y={330} at={cue("light is") - 2} out={cue("From a GPS") - 12} size={44}>Light covers</Label>
      <Text y={385} at={cue("three hundred thousand") - 4} out={cue("From a GPS") - 12} size={170}>299,792 km</Text>
      <Text y={580} at={cue("one second") - 4} out={cue("From a GPS") - 12} size={84} color={ORBIT.amber}>in one second</Text>
      <Label y={700} at={cue("one second") + 8} out={cue("From a GPS") - 12} size={40}>About 7.5 times around the Earth</Label>
      <Text x={(px + sat) / 2} y={cy - 150} at={cue("GPS satellite, the") + 6} size={84} align="center" width={700}>20,200 km</Text>
      <Label x={(px + sat) / 2} y={cy + 40} at={PULSE0} out={cue("quicker") - 4} size={34} align="center" width={700}>{`Slowed down ${SLOW} times`}</Label>
      <Label x={W - 110} y={90} at={cue("From a GPS") + 24} size={30} align="right">Distances to scale, satellite and phone enlarged</Label>
      <Text x={bar.x + bar.w * (TRAVEL / 0.3) + 34} y={704} at={cue("seventy") + 8} size={84} color={ORBIT.amber}>about 0.07 s</Text>
      <Label x={bar.x + 34} y={873} at={cue("quicker") + 16} size={40} color="#0B1E4A">A blink, about 0.3 s</Label>
    </>
  );
};
