import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { hit, mix, ramp } from "../../../../templates/remotion/math";
import track from "../../anchors/c.json";
import { ORBIT, SLATE } from "../../kit/palettes";
import { BlueDot, Dial, Label, Plate, sans, Scene, Svg, Text, W } from "../../kit/ui";
import { cue, HArrow, integrate } from "./common";

const AT = 980;
const LEN = 685;
const O = ORBIT;
const spot = (name: "earth" | "surface" | "sat", f: number) => track[name][Math.max(0, Math.min(track[name].length - 1, f - AT))];
const slow = integrate((f) => 1 / 130 - 0.0026 * ramp(f, 1190, 1290), 1700);
const quick = integrate((f) => 1 / 130 + 0.0034 * ramp(f, 1525, 1565), 1700);

/** Clock and words on a small panel, so they stay readable over the grid. */
const Tag: React.FC<{ x: number; y: number; w: number; t: number; turn: number; color: string; lines: [string, number][] }> = ({ x, y, w, t, turn, color, lines }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={t} transform={`translate(${x} ${y})`}>
      <rect width={w} height={140} rx={24} fill={O.panel} opacity={0.9} />
      <Dial x={74} y={70} r={52} turn={turn} ticks={12} />
      {lines.map(([s, at], i) => <text key={s} x={150} y={lines.length === 1 ? 82 : 58 + i * 48} fontFamily={sans} fontWeight={600} fontSize={36} fill={i === lines.length - 1 ? color : O.ink} opacity={ramp(f, at, at + 10)}>{s}</text>)}
    </g>
  );
};

const Well: React.FC = () => {
  const f = useCurrentFrame();
  const [earth, surf, sat] = [spot("earth", f), spot("surface", f), spot("sat", f)];
  const R = Math.hypot(surf[0] - earth[0], surf[1] - earth[1]);
  const slower = cue("the slower") - 3;
  const you = cue("You're near") - 3;
  const up = cue("twenty thousand") - 4;
  const faster = cue("run faster") - 3;
  const tagS = { x: Math.max(110, surf[0] - R * 1.5 - 560), y: surf[1] + 40 };
  const tagO = { x: Math.max(900, Math.min(1860 - 470, sat[0] - 235)), y: Math.max(60, sat[1] - 290) };
  const p = ramp(f, up, up + 24);
  return (
    <Scene from={AT + 10} to={AT + LEN} pal={O} backdrop={null}>
      <Plate src="gps/shot_c.mp4" at={AT} frames={LEN + 2} />
      <Svg>
        {[0, 14, 28].map((d) => { const t = (f - cue("Mass") - d) / 46; return t > 0 && t < 1 ? <circle key={d} cx={earth[0]} cy={earth[1]} r={R * (1 + 2.4 * t)} fill="none" stroke={O.amber} strokeWidth={5} opacity={(1 - t) * 0.8} /> : null; })}
        <line x1={tagS.x + 430} y1={tagS.y + 70} x2={mix(tagS.x + 430, surf[0] - 26, ramp(f, slower, slower + 16))} y2={mix(tagS.y + 70, surf[1] + 6, ramp(f, slower, slower + 16))} stroke={O.amber} strokeWidth={4} opacity={ramp(f, slower, slower + 6)} />
        <line x1={sat[0]} y1={sat[1] - 60} x2={sat[0]} y2={mix(sat[1] - 60, tagO.y + 138, p)} stroke={O.blue} strokeWidth={4} opacity={p} />
        <Tag {...tagS} w={450} t={ramp(f, slower, slower + 12)} turn={slow(f)} color={O.amber} lines={[["On the surface", slower], ["time runs slower", slower]]} />
        <Tag {...tagO} w={470} t={p} turn={quick(f)} color={O.blue} lines={[["20,200 km up", up], ["time runs faster", faster]]} />
      </Svg>
      {f >= you ? <BlueDot x={surf[0]} y={surf[1]} r={17} at={you} pulse={[you, cue("bottom"), cue("surface")]} /> : null}
      <Text y={100} at={cue("Second,") - 2} out={cue("This is general") - 2} size={140}>Gravity</Text>
      <Text y={100} at={cue("general relativity") - 3} out={cue("So their") - 6} size={92}>General relativity</Text>
      <Text y={215} at={cue("nineteen fifteen") - 3} out={cue("So their") - 6} size={92} color={O.amber}>1915</Text>
      <Label y={984} at={cue("Mass")} size={32} color={O.ink}>Orbit to scale, depth of the dip exaggerated</Label>
      <Text y={100} at={cue("forty-five microseconds") - 3} size={118} color={O.blue}>+45 µs per day</Text>
    </Scene>
  );
};

const S = SLATE;
const ZERO = 480;
const U = 24; // px per microsecond
const X = (v: number) => ZERO + v * U;
const Y = 640;
/** Gravity pulls one way, speed the other: 45 - 7 = 38 on a number line drawn to scale. */
const Balance: React.FC = () => {
  const f = useCurrentFrame();
  const pull = ramp(f, cue("pull in") - 4, cue("directions") + 4);
  const wins = ramp(f, cue("gravity wins") - 2, cue("wins") + 12);
  const minus = ramp(f, cue("minus seven") - 4, cue("leaves") + 4);
  const land = ramp(f, cue("leaves") - 2, cue("thirty-eight") + 2);
  const tug = Math.sin(f / 2.2) * 5 * pull * (1 - wins);
  const knot = 45 * wins - 7 * land;
  const g = pull * 45;
  const arc = Math.sin(minus * Math.PI) * -90;
  return (
    <Scene from={AT + LEN} to={cue("Thirty-eight millionths") - 14} pal={S}>
      <Svg>
        <line x1={110} x2={1810} y1={Y} y2={Y} stroke={S.ink} strokeWidth={4} />
        {[-10, 0, 10, 20, 30, 40, 50].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={Y - 14} y2={Y + 14} stroke={S.ink} strokeWidth={4} /><text x={X(v)} y={Y + 66} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} fill={S.muted}>{v < 0 ? `−${-v}` : v}</text></g>)}
        <HArrow x1={X(0)} x2={X(g)} y={Y - 90} color={S.amber} w={50} />
        <g transform={`translate(${45 * U * minus} ${-84 * minus + arc})`}><HArrow x1={X(0)} x2={X(-7 * pull)} y={Y - 90} color={S.blue} w={50} /></g>
        <line x1={X(knot) + tug} x2={X(knot) + tug} y1={mix(Y, 360, land)} y2={Y} stroke={S.ink} strokeWidth={5} opacity={land} />
        <circle cx={X(knot) + tug} cy={Y} r={30 + 10 * hit(f, cue("thirty-eight"), 10)} fill={S.panel} stroke={S.ink} strokeWidth={9} />
      </Svg>
      <Label x={X(0) + 10} y={Y - 200} at={cue("opposite") - 8} size={44} color={S.amber}>Gravity</Label>
      <Label x={X(0) - 10} y={Y - 200} align="right" at={cue("opposite") - 8} out={cue("minus seven")} size={44} color={S.blue}>Speed</Label>
      <Text x={X(0) + 190} y={Y - 214} at={cue("Forty-five,", 1) - 3} size={76} color={S.amber}>+45</Text>
      <Text x={X(45) + 30} y={Y - 214} at={cue("minus seven") + 5} size={76} color={S.blue}>−7</Text>
      <Text x={X(38)} y={190} align="center" width={900} at={cue("thirty-eight") - 3} size={150}>+38 µs per day</Text>
      <Label x={1810} y={Y + 130} align="right" at={cue("The two") - 6}>Microseconds gained per day</Label>
    </Scene>
  );
};

/* 38 microseconds as distance. World is km above sea level, camera zooms out twice. */
const GROUND = 890;
const RATE = cue("remember") + 6;
const STACK = cue("So thirty-eight");
const FULL = cue("eleven kilometers") - 2;
const DAYS = cue("it builds") - 6;
const EVEREST: [number, number][] = [[-9.5, 0], [-8, 1.6], [-7.1, 1.9], [-5.6, 4.1], [-4.9, 3.9], [-3.4, 6.3], [-2.7, 6.1], [-1.2, 8.1], [-0.7, 8], [0, 8.849], [0.6, 8.1], [1.2, 7.7], [2, 8.1], [2.9, 6.4], [3.7, 6.2], [4.9, 4], [5.8, 3.7], [7.2, 1.7], [8.6, 0]];
const SNOW: [number, number][] = [[-3.4, 6.3], [-2.7, 6.1], [-1.2, 8.1], [-0.7, 8], [0, 8.849], [0.6, 8.1], [1.2, 7.7], [2, 8.1], [2.9, 6.4], [2.2, 6.2], [1.7, 6.9], [1, 5.9], [0.3, 7], [-0.5, 5.7], [-1.2, 6.8], [-2, 5.5], [-2.7, 5.9]];

const Distance: React.FC = () => {
  const f = useCurrentFrame();
  const a = ramp(f, STACK, FULL, Easing.inOut(Easing.quad));
  const b = ramp(f, DAYS, DAYS + 26);
  const s = Math.exp(mix(mix(Math.log(1000), Math.log(65), a), Math.log(9.2), b));
  const n = 38 ** a;
  const x = mix(mix(960, 1290, a), 500, b);
  const w = mix(mix(620, 190, a), 96, b);
  const grow = ramp(f, RATE, RATE + 18);
  const top = GROUND - n * 0.3 * s * grow;
  const ex = x - mix(10.4, 14, b) * s;
  const poly = (pts: [number, number][]) => pts.map(([u, h]) => `${(ex + u * 0.85 * s).toFixed(1)},${(GROUND - h * s).toFixed(1)}`).join(" ");
  const lost = ramp(f, cue("sounds like") - 4, cue("nothing") + 4);
  const day = (i: number) => ramp(f, DAYS + 16 + i * 7, DAYS + 30 + i * 7);
  const one = 1 - ramp(f, STACK - 4, STACK + 8);
  return (
    <Scene from={cue("Thirty-eight millionths") - 14} to={cue("To be fair") - 13} pal={S}>
      <Svg>
        {a > 0.02 ? <g opacity={ramp(f, STACK, STACK + 14)}><polygon points={poly(EVEREST)} fill="#8FA6BE" /><polygon points={poly(SNOW)} fill="#F6FAFD" /></g> : null}
        <line x1={0} x2={W} y1={GROUND} y2={GROUND} stroke={S.ink} strokeWidth={4} opacity={grow} />
        <rect x={x - w / 2} y={top} width={w} height={GROUND - top} fill={S.amber} />
        {new Array(Math.ceil(n - 0.001)).fill(0).map((_, i) => (i ? <line key={i} x1={x - w / 2} x2={x + w / 2} y1={GROUND - i * 0.3 * s} y2={GROUND - i * 0.3 * s} stroke={S.bg} strokeWidth={3 * (1 - b * 0.7)} /> : null))}
        {[1, 2, 3, 4, 5, 6].map((i) => { const h = 11.4 * (i + 1) * s * day(i - 1); return b > 0 ? <rect key={i} x={500 + i * 190 - 48} y={GROUND - h} width={96} height={h} fill={S.amber} /> : null; })}
        <g opacity={one * ramp(f, cue("three hundred") - 4, cue("three hundred") + 8)} stroke={S.ink} strokeWidth={5}>
          <path d={`M1300 ${GROUND - 300}H1340M1300 ${GROUND - 3}H1340M1320 ${GROUND - 300}V${GROUND}`} />
          <circle cx={1320} cy={GROUND - 300 * (((f - cue("three hundred") + 60) % 40) / 40)} r={13} fill={S.glow} stroke="#fff" strokeWidth={4} />
        </g>
      </Svg>
      <div style={{ position: "absolute", inset: 0, scale: String(mix(1, 0.12, lost)), opacity: 1 - ramp(f, cue("nothing") + 8, cue("nothing") + 20) }}>
        <Text x={960} y={410} align="center" at={cue("Thirty-eight millionths") - 3} size={260}>0.000038 s</Text>
      </div>
      <Text x={590} y={680} align="right" at={cue("one microsecond") - 3} out={STACK - 4} size={120}>1 µs</Text>
      <Text x={1380} y={680} at={cue("three hundred") - 3} out={STACK - 4} size={120} color={S.amber}>300 m</Text>
      <Label x={614} y={214} align="center" width={500} at={FULL - 14} out={DAYS - 4}>Mount Everest, 8.8 km</Label>
      <Text x={x - w / 2 - 36} y={Math.max(130, top)} align="right" at={cue("thirty-eight of them") + 4} out={DAYS - 4} size={96}>{`${Math.round(n)} µs`}</Text>
      <Text x={1420} y={130} at={cue("eleven kilometers") - 3} out={DAYS - 4} size={96} color={S.amber}>11.4 km</Text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Label key={i} x={500 + i * 190} y={GROUND + 18} align="center" width={180} at={DAYS + 14 + i * 7} size={36}>{`Day ${i + 1}`}</Label>)}
      <Text x={500} y={GROUND - 200} align="center" width={300} at={DAYS + 24} size={64} color={S.amber}>11 km</Text>
      <Text x={1640} y={GROUND - 835} align="center" width={340} at={DAYS + 60} size={84} color={S.amber}>80 km</Text>
      <Label x={110} y={100} at={DAYS + 20} size={40} color={S.ink}>Error in each measured distance</Label>
    </Scene>
  );
};

export const Gravity: React.FC = () => <><Well /><Balance /><Distance /></>;
