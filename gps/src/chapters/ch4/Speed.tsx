import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp } from "../../../../templates/remotion/math";
import { Globe } from "../../kit/geo";
import { SLATE } from "../../kit/palettes";
import { ChapterTitle, Dial, Label, M, Sat, Scene, Svg, Text } from "../../kit/ui";
import { cue, integrate } from "./common";

const P = SLATE;
const BASE = 1 / 110; // turns per frame of an undisturbed clock
const FAST = cue("fast");
const STRONG = cue("strong gravity");
const GPS = cue("GPS satellites");
const speed = (f: number) => 0.85 * ramp(f, FAST - 6, FAST + 26) + 0.12 * ramp(f, GPS, GPS + 24);
const gravity = (f: number) => 0.9 * ramp(f, STRONG - 6, STRONG + 26) - 0.62 * ramp(f, GPS + 6, GPS + 36);
const mine = integrate((f) => BASE * (1 - 0.36 * speed(f) - 0.36 * gravity(f)), 470);
const other = integrate((f) => BASE * (f < 118 ? 1 : 0.45), 470);

const Slider: React.FC<{ y: number; v: number; color: string; t: number }> = ({ y, v, color, t }) => {
  const [a, b] = [130, 850];
  const x = mix(a, b, 0.04 + 0.92 * v);
  return (
    <g opacity={t}>
      <line x1={a} x2={b} y1={y} y2={y} stroke={P.line} strokeWidth={14} strokeLinecap="round" />
      <line x1={a} x2={x} y1={y} y2={y} stroke={color} strokeWidth={14} strokeLinecap="round" />
      <circle cx={x} cy={y} r={30} fill={P.panel} stroke={color} strokeWidth={9} />
    </g>
  );
};

/** Two controls that set how fast a clock runs. */
const Controls: React.FC = () => {
  const f = useCurrentFrame();
  const split = ramp(f, cue("doesn't") - 8, cue("same speed") - 2) * (1 - ramp(f, 198, 222));
  const a = ramp(f, cue("depends") - 8, cue("depends") + 10);
  const b = ramp(f, cue("on how", 1) - 4, cue("on how", 1) + 14);
  const sat = ramp(f, GPS - 2, GPS + 16);
  const [v, g] = [speed(f), gravity(f)];
  const sag = 26 + 104 * g;
  const well = (x: number) => 700 + sag * Math.exp(-(((x - 490) / 130) ** 2));
  const both = hit(f, cue("both") - 2, 14);
  const turn = mine(f);
  return (
    <Scene from={0} to={cue("First,") - 6} pal={P}>
      <Svg>
        {split > 0 ? <g opacity={clamp01(split * 3)}><Dial x={mix(1430, 490, split)} y={540} r={300} turn={other(f)} /></g> : null}
        {/* speed */}
        <g opacity={a}>
          {new Array(9).fill(0).map((_, i) => {
            const L = v * (120 + 150 * random(`l${i}`));
            const p = (f * (0.012 + 0.012 * random(`s${i}`)) + random(`o${i}`)) % 1;
            return <line key={i} x1={430 - p * 230} x2={430 - p * 230 - L * 0.55} y1={252 + i * 11} y2={252 + i * 11} stroke={P.blue} strokeWidth={4} strokeLinecap="round" opacity={v * Math.sin(p * Math.PI)} />;
          })}
          <circle cx={490} cy={296} r={34 * (1 - sat)} fill={P.blue} />
          {sat > 0 ? <Sat x={490} y={296 + 4 * Math.sin(f / 14)} size={210 * sat} /> : null}
        </g>
        <Slider y={415} v={v} color={P.blue} t={a} />
        {/* gravity */}
        <g opacity={b}>
          <polyline points={new Array(73).fill(0).map((_, i) => `${130 + i * 10},${well(130 + i * 10).toFixed(1)}`).join(" ")} fill="none" stroke={P.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={490} cy={well(490) - 14 - 40 * (0.45 + 0.55 * g)} r={14 + 40 * (0.4 + 0.6 * g)} fill={P.amber} />
          {sat > 0 ? <Sat x={770} y={650 + 3 * Math.sin(f / 17)} size={130 * sat} /> : null}
        </g>
        <Slider y={905} v={g} color={P.amber} t={b} />
        <g opacity={sat} fill="none" strokeWidth={8 + 6 * both} strokeLinecap="round">
          {[[415, P.blue, 470], [905, P.amber, 610]].map(([y, c, to]) => <path key={y} d={`M910 ${y}C1030 ${y} 1000 ${to} 1108 ${to}`} stroke={c as string} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, cue("affected") - 4, cue("both"))} />)}
        </g>
        <Dial x={1430} y={540} r={300} turn={turn} sweep={f > FAST - 6 && f < GPS + 14 ? [turn, turn + ((f - FAST + 6) * BASE - (turn - mine(FAST - 6))) * (1 - ramp(f, GPS - 4, GPS + 14))] : undefined} />
      </Svg>
      <Text x={M} y={128} at={cue("depends") - 6} size={76} color={P.blue}>Speed</Text>
      <Text x={M} y={540} at={cue("on how", 1) - 4} size={76} color={P.amber}>Gravity</Text>
      <Label x={1430} y={900} at={FAST + 10} out={GPS - 6} align="center" width={640}>Slower than normal (exaggerated)</Label>
      <ChapterTitle n={4} title="Einstein in orbit" />
    </Scene>
  );
};

/* Light clock. The light covers the same distance per frame in both clocks; the moving one needs a longer path per tick. */
const GAP = 400;
const LEG = 22; // frames per tick at rest
const BETA = 0.68;
const VX = (BETA * GAP) / LEG;
const LEG2 = LEG / Math.sqrt(1 - BETA * BETA);
const GO = 601;
const TOP = 370;
const tri = (t: number) => { const u = ((t % 2) + 2) % 2; return u < 1 ? u : 2 - u; };

const LightClock: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - GO;
  const enter = ramp(f, cue("First,") - 2, cue("First,") + 24);
  const mirrors = (x: number, color: string) => (
    <g>
      <rect x={x - 100} y={TOP - 46} width={200} height={24} rx={5} fill={color} />
      <rect x={x - 100} y={TOP + GAP + 22} width={200} height={24} rx={5} fill={color} />
      <path d={`M${x - 86} ${TOP - 22}V${TOP + GAP + 22}M${x + 86} ${TOP - 22}V${TOP + GAP + 22}`} stroke={P.line} strokeWidth={4} />
    </g>
  );
  const X0 = 640;
  const bx = X0 + Math.max(0, t) * VX;
  const y1 = TOP + GAP * (1 - tri(t / LEG));
  const y2 = t < 0 ? y1 : TOP + GAP * (1 - tri(t / LEG2));
  const path = [`${X0},${TOP + GAP}`];
  for (let k = 1; k * LEG2 < t; k++) path.push(`${X0 + k * LEG2 * VX},${TOP + (k % 2 ? 0 : GAP)}`);
  path.push(`${bx},${y2}`);
  const [n1, n2] = [Math.max(0, Math.floor(t / LEG)), Math.max(0, Math.floor(t / LEG2))];
  const spot = (x: number, y: number) => <><circle cx={x} cy={y} r={34} fill={P.glow} opacity={0.25} /><circle cx={x} cy={y} r={18} fill={P.glow} stroke="#fff" strokeWidth={5} /></>;
  return (
    <Scene from={cue("First,") - 6} to={706} pal={P}>
      <Svg style={{ opacity: enter }}>
        <line x1={300} x2={300} y1={TOP} y2={TOP + GAP} stroke={P.blue} strokeWidth={6} opacity={ramp(f, GO, GO + 20) * 0.6} />
        {t > 0 ? <polyline points={path.join(" ")} fill="none" stroke={P.amber} strokeWidth={8} strokeLinejoin="round" /> : null}
        {mirrors(300, P.ink)}{mirrors(bx, P.ink)}
        {spot(300, y1)}{spot(bx, y2)}
        {new Array(n1).fill(0).map((_, i) => <circle key={i} cx={230 + i * 46} cy={918} r={15} fill={P.blue} />)}
        {new Array(n2).fill(0).map((_, i) => <circle key={i} cx={710 + i * 46} cy={918} r={15} fill={P.amber} />)}
      </Svg>
      <Text y={76} at={cue("First,") - 2} out={cue("This is special")} size={150}>Speed</Text>
      <Text y={86} at={cue("special relativity") - 3} size={110}>Special relativity</Text>
      <Text x={1810} y={86} align="right" at={cue("nineteen oh five") - 3} size={110} color={P.blue}>1905</Text>
      <Text x={900} y={480} at={cue("This is special") + 6} out={cue("A moving") - 12} size={92}>A clock made of light</Text>
      <Label x={904} y={600} at={cue("from nineteen") - 3} out={cue("A moving") - 12} size={44}>One bounce, one tick</Label>
      <Label x={300} y={950} align="center" width={400} at={cue("A moving") - 3} color={P.blue}>Ticks at rest</Label>
      <Label x={710 - 15} y={950} at={cue("A moving") - 3} color={P.amber}>Ticks while moving: longer path, slower clock</Label>
      <Label x={1810} y={222} align="right" at={cue("moving clock")} size={30}>Speed exaggerated</Label>
    </Scene>
  );
};

/* Earth and the GPS orbit at true relative size. */
const C = { x: 1360, y: 540 };
const K = 440 / 26560;
const OrbitSpeed: React.FC = () => {
  const f = useCurrentFrame();
  const from = 704;
  const a = -2.5 + (f - from) * 0.0088;
  const at = (g: number) => [C.x + Math.cos(g) * 440, C.y + Math.sin(g) * 440];
  const [sx, sy] = at(a);
  const km = Math.round((14000 * ramp(f, cue("fourteen thousand") - 4, cue("kilometers an hour"), Easing.out(Easing.cubic))) / 100) * 100;
  const lose = cue("lose about");
  const gd = f / 110;
  const lag = 0.13 * ramp(f, lose - 4, cue("a day") + 4) + 0.0004 * Math.max(0, f - cue("a day"));
  const dials = ramp(f, cue("their clocks") - 4, cue("their clocks") + 14);
  const ground = ramp(f, cue("a clock on the ground") - 14, cue("a clock on the ground") + 4);
  return (
    <Scene from={from} to={cue("Second,") - 2} pal={P}>
      <Svg>
        <circle cx={C.x} cy={C.y} r={440} fill="none" stroke={P.line} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
        <Globe cam={{ yaw: -20 - f * 0.05, pitch: 18, scale: K, cx: C.x, cy: C.y }} pal={P} />
        <path d={`M${at(Math.max(-2.5, a - 1.5)).join(" ")}A440 440 0 0 1 ${sx} ${sy}`} fill="none" stroke={P.blue} strokeWidth={10} strokeLinecap="round" />
        <Sat x={sx} y={sy} size={190} rot={(a * 180) / Math.PI + 90} />
        <g opacity={dials}><Dial x={270} y={760} r={140} turn={gd - lag} sweep={[gd - lag, gd]} /></g>
        <g opacity={ground}><Dial x={650} y={760} r={140} turn={gd} /></g>
      </Svg>
      <Text y={120} at={cue("fourteen thousand") - 4} size={130}>{`${km.toLocaleString("en-US")} km/h`}</Text>
      <Text y={310} at={cue("seven microseconds") - 3} size={130} color={P.blue}>−7 µs per day</Text>
      <Label x={270} y={920} align="center" width={360} at={cue("their clocks") - 2}>In orbit</Label>
      <Label x={460} y={972} align="center" width={700} at={cue("lose about") + 4} size={30}>Clock gap exaggerated, orbit to scale</Label>
      <Label x={650} y={920} align="center" width={360} at={cue("a clock on the ground") - 10}>On the ground</Label>
    </Scene>
  );
};

export const Speed: React.FC = () => <><Controls /><LightClock /><OrbitSpeed /></>;
