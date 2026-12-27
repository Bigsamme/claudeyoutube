import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../templates/remotion/math";
import { Cam, Globe, lonLat, proj, R_EARTH } from "../kit/geo";
import { ORBIT, SLATE } from "../kit/palettes";
import { cues } from "../kit/timing";
import { BlueDot, Dial, H, Label, Phone, Plate, Plot, Sat, Scene, Svg, Text, W } from "../kit/ui";
import { cardType, City, CityCam, MapCard, toScreen, YOU } from "./hook/City";

const { cue } = cues("hook");
const LAND = cue("blue dot appears") + 5;
const PUSH = cue("looks simple") - 6;
const PROBLEM = cue("physics problem");

// ---- 0-345: the map, the dot, the hidden problem ----
const lnRamp = (t: number, a: number, b: number) => Math.exp(mix(Math.log(a), Math.log(b), t));
const openCam = (f: number): CityCam => {
  const t = ramp(f, -26, LAND + 6, Easing.out(Easing.cubic));
  const drift = lnRamp(ramp(f, LAND, 345, (q) => q), 1, 1.16);
  return { x: YOU[0] + (1 - t) * 420, y: YOU[1] - (1 - t) * 260, scale: lnRamp(t, 0.2, 5.4) * drift, rot: (1 - t) * -22 };
};
const SKY: [number, number, string][] = [[180, 330, SLATE.blue], [905, 160, SLATE.green], [1650, 175, SLATE.amber], [1400, 930, SLATE.red]];
const SOLVES = [PROBLEM + 14, PROBLEM + 44, PROBLEM + 74, PROBLEM + 104];

const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const last = [...SOLVES].reverse().find((s) => f >= s) ?? SOLVES[0];
  return (
    <Svg>
      {SKY.map(([sx, sy, col], i) => {
        const a = Math.atan2(sy - 540, sx - 960);
        const at = PROBLEM - 14 + i * 4;
        const on = ramp(f, at, at + 14);
        // each second the four position lines are measured afresh, slightly off, and settle through the dot
        const off = f < SOLVES[0] ? (1 - ramp(f, at, SOLVES[0])) * (260 + 60 * i) : 26 * Math.sin(i * 2.3 + last) * Math.max(0, 1 - (f - last) / 14) * (last === SOLVES[0] ? 0 : 1);
        const [px, py] = [960 + Math.cos(a) * off, 540 + Math.sin(a) * off];
        const [nx, ny] = [-Math.sin(a), Math.cos(a)];
        const go = ((f - SOLVES[0] + 300) % 30) / 30;
        return (
          <g key={i} opacity={on}>
            <line x1={px - nx * 520} y1={py - ny * 520} x2={px + nx * 520} y2={py + ny * 520} stroke={col} strokeWidth={30} opacity={0.22} />
            <line x1={px - nx * 520} y1={py - ny * 520} x2={px + nx * 520} y2={py + ny * 520} stroke={col} strokeWidth={5} />
            <line x1={sx} y1={sy} x2={mix(sx, 960, on)} y2={mix(sy, 540, on)} stroke={SLATE.ink} strokeWidth={3} strokeDasharray="4 12" strokeLinecap="round" />
            <circle cx={mix(sx, 960, go)} cy={mix(sy, 540, go)} r={9} fill={col} stroke="#fff" strokeWidth={3} />
            <circle cx={sx} cy={sy} r={86} fill={SLATE.panel} stroke={col} strokeWidth={5} />
            <Sat x={sx} y={sy} size={128} rot={(a * 180) / Math.PI + 90} />
          </g>
        );
      })}
    </Svg>
  );
};

const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const cam = openCam(f);
  const push = ramp(f, PUSH, PUSH + 44, Easing.inOut(Easing.cubic));
  const w = lnRamp(push, 480 + 26 * ramp(f, 0, PUSH), 2700);
  const h = w * 2.02;
  const leave = ramp(f, 330, 356, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ scale: String(1 + leave * 0.35) }}>
      {push < 1 ? (
        <>
          <Svg><City cam={{ ...cam, scale: cam.scale * 0.55 }} cars={false} /></Svg>
          <AbsoluteFill style={{ background: "rgba(222,232,242,0.66)" }} />
          <Phone x={960 - w / 2} y={540 - h / 2} w={w} h={h} rot={(1 - ramp(f, -20, LAND, Easing.out(Easing.cubic))) * -14}>
            <svg width={W} height={H} style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -W / 2, marginTop: -H / 2, overflow: "visible" }}><City cam={cam} /></svg>
          </Phone>
        </>
      ) : <Svg><City cam={cam} /></Svg>}
      {f >= PROBLEM - 14 ? <Problem /> : null}
      <BlueDot x={960} y={540} at={LAND - 6} r={mix(24, 30, push)} accuracy={mix(74, 96, push) * (1 - 0.35 * ramp(f, PROBLEM, SOLVES[0]))} pulse={[LAND, cue("that dot") + 8, ...SOLVES]} />
    </AbsoluteFill>
  );
};

// ---- 345-785: orbit, over Shot A ----
const Orbit: React.FC = () => {
  const f = useCurrentFrame();
  const [far, bil, two] = [cue("twenty thousand"), cue("comparing clocks"), cue("And those clocks")];
  const part = cue("time runs") - 2;
  const pocket = (f - two) / 190;
  const lead = 0.13 * ramp(f, part, 778, (t) => t * t * (3 - 2 * t));
  const tick = Math.floor((f - bil) / 4);
  return (
    <>
      <Text y={120} at={far - 3} out={bil - 12} size={130}>20,000 km</Text>
      <Label y={272} at={far + 24} out={bil - 12} size={38} color={ORBIT.ink}>from the satellite to you</Label>
      <Text y={120} at={bil - 2} out={two - 16} size={112}>0.00000000{f < cue("billionths") ? (tick * 7) % 10 : 1} s</Text>
      <Label y={256} at={cue("billionths") - 3} out={two - 16} size={38} color={ORBIT.ink}>one billionth of a second</Label>
      {f >= two - 6 ? (
        <Svg style={{ opacity: ramp(f, two - 6, two + 6) }}>
          <Dial x={228} y={190} r={118} turn={pocket + lead} sweep={[pocket, pocket + lead]} sweepColor={ORBIT.amber} />
          <g opacity={ramp(f, two + 6, two + 18)}><Dial x={520} y={190} r={118} turn={pocket} /></g>
        </Svg>
      ) : null}
      <Label x={228} width={290} align="center" y={322} at={two} size={36} color={ORBIT.ink}>in orbit</Label>
      <Label x={520} width={290} align="center" y={322} at={two + 10} size={36} color={ORBIT.ink}>in your pocket</Label>
      <Label x={374} width={580} align="center" y={370} at={part + 22} size={30} color={ORBIT.muted}>gap exaggerated</Label>
    </>
  );
};

// ---- 785-1130: the drift ----
const RATE = 11400; // metres of ranging error per day: 38 µs x the speed of light
const [STREET, HOOD, CITY] = [cue("the street,"), cue("neighborhood,"), cue("the city.")];
const KEYS = [cue("Your dot") - 2, cue("wander"), STREET + 4, HOOD, HOOD + 24, CITY + 4, CITY + 20];
const KM = [0.4, 4, 24, 520, 1700, 8600, RATE].map(Math.log);
const lnDist = (f: number) => interpolate(f, KEYS, KM, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const dist = (f: number) => {
  let sum = 0;
  for (let i = -7; i <= 7; i++) sum += lnDist(f + i);
  return f < KEYS[0] - 7 ? 0 : Math.exp(sum / 15);
};
const strayed = (d: number): [number, number] => {
  const a = -0.34 + 0.34 * Math.sin(Math.log(d + 1) * 1.25);
  return [YOU[0] + Math.cos(a) * d, YOU[1] + Math.sin(a) * d];
};
const nice = (m: number) => (m < 100 ? `${Math.round(m)} m` : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
const since = (m: number) => {
  const min = (m / RATE) * 1440;
  return min < 1 ? `${Math.round(min * 60)} seconds` : min < 60 ? `${Math.round(min)} min` : min >= 1439 ? "1 day" : `${Math.floor(min / 60)} h ${String(Math.floor(min % 60)).padStart(2, "0")} min`;
};

const Drift: React.FC = () => {
  const f = useCurrentFrame();
  const slip = cue("the distances") - 4;
  const aside = cue("Your dot") - 26;
  const day = ramp(f, slip + 12, cue("single day") + 14);
  const d = dist(f);
  const [px, py] = strayed(d);
  const over = ramp(f, KEYS[6], KEYS[6] + 34, Easing.in(Easing.quad));
  const mid = ramp(f, aside, aside + 34);
  const base = 6.26 * lnRamp(ramp(f, 785, aside + 20, (t) => t), 1.1, 0.96);
  const cam: CityCam = { x: (YOU[0] + px) / 2, y: (YOU[1] + py) / 2, scale: (1 / (1 / base + d / 880)) * (1 - 0.62 * over), cx: mix(1420, 960, mid), cy: 540 };
  const [tx, ty] = toScreen(cam, ...YOU);
  const [sx, sy] = toScreen(cam, px, py);
  const trail = d > 0 ? new Array(60).fill(0).map((_, i) => toScreen(cam, ...strayed(d * (i / 59) ** 1.6)).map((v) => v.toFixed(1)).join(",")).join(" ") : "";
  const box: [number, number, number, number] = [240, 520, 560, 290];
  return (
    <>
      <Svg><City cam={cam} /></Svg>
      {d > 0 ? (
        <Svg>
          <polyline points={trail} fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={trail} fill="none" stroke={SLATE.blue} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={tx} cy={ty} r={19} fill="#fff" stroke={SLATE.red} strokeWidth={7} />
          <circle cx={tx} cy={ty} r={5} fill={SLATE.red} />
        </Svg>
      ) : null}
      <BlueDot x={sx} y={sy} r={30} accuracy={62} at={-30} pulse={[800, 830, 860, 890, 920, 950, 980]} />
      {f < aside + 40 ? (
        <div style={{ position: "absolute", inset: 0, translate: `${-mid * 1000}px 0px` }}>
          <MapCard x={110} y={150} w={780} h={780} at={slip}>{null}</MapCard>
          <Label x={170} y={198} at={slip + 2}>Slip in each measured distance</Label>
          <Text x={166} y={250} at={slip + 6} size={150}>{(11.4 * day).toFixed(1)} km</Text>
          <Svg style={{ opacity: ramp(f, slip + 6, slip + 18) }}>
            <line x1={box[0]} x2={box[0] + box[2]} y1={box[1] + box[3] * (1 - 10 / 12)} y2={box[1] + box[3] * (1 - 10 / 12)} stroke={SLATE.red} strokeWidth={3} strokeDasharray="10 9" />
            <Plot box={box} xr={[0, 24]} yr={[0, 12]} data={[[0, 0], [24, 11.4]]} t={day} width={8} />
          </Svg>
          <Label x={254} y={504} at={slip + 8} size={30} color={SLATE.red}>10 km</Label>
          <Label x={240} y={830} at={slip + 8} size={32}>{`After ${Math.round(24 * day)} ${Math.round(24 * day) === 1 ? "hour" : "hours"}`}</Label>
        </div>
      ) : null}
      {f >= aside + 26 && f < 1140 ? (
        <MapCard x={110} y={90} w={650} h={220} at={aside + 26} out={1124}>
          <div style={{ position: "absolute", left: 44, top: 32, ...cardType.small, fontSize: 34, whiteSpace: "pre" }}>{`Distance error after ${since(d)}`}</div>
          <div style={{ position: "absolute", left: 42, top: 92, ...cardType.big, fontSize: 104, whiteSpace: "pre" }}>{nice(d)}</div>
        </MapCard>
      ) : null}
    </>
  );
};

// ---- 1130-1341: title ----
const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const back = ramp(f, 1118, 1215, Easing.out(Easing.cubic));
  const cam: Cam = { yaw: -14 + (f - 1118) * 0.03, pitch: -14, scale: lnRamp(back, 0.62, 0.17), cx: 960, cy: 0 };
  cam.cy = 700 + R_EARTH * cam.scale * 0.93;
  const [mx, my] = proj(cam, lonLat(-3, 44));
  const R = R_EARTH * cam.scale;
  const drift = (f - 1118) * 0.35;
  const sats: [number, number, number][] = [[250 + drift, 640 - drift * 0.3, 14], [1690 - drift, 610 - drift * 0.15, -18]];
  const e = cue("And why") - 2;
  return (
    <>
      <Svg>
        <defs>
          <radialGradient id="air" cx="50%" cy="50%" r="50%">
            <stop offset="0.9" stopColor="#8CCBFF" stopOpacity={0.75} /><stop offset="0.93" stopColor="#4FA3FF" stopOpacity={0.34} /><stop offset="1" stopColor="#4FA3FF" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={cam.cx} cy={cam.cy} r={R * 1.11} fill="url(#air)" />
        <Globe cam={cam} pal={ORBIT} sea="#2B6FC4" land="#DCE7D2" width={2} />
        {sats.map(([x, y, rot], i) => {
          const on = ramp(f, 1168 + i * 8, 1192 + i * 8);
          const go = ((f + i * 15) % 45) / 45;
          return (
            <g key={i} opacity={on}>
              <line x1={x} y1={y + 24} x2={mix(x, mx, on)} y2={mix(y + 24, my, on)} stroke={ORBIT.amber} strokeWidth={4} strokeDasharray="4 13" strokeLinecap="round" />
              <circle cx={mix(x, mx, go)} cy={mix(y + 24, my, go)} r={8} fill={ORBIT.amber} />
              <Sat x={x} y={y} size={170} rot={rot} />
            </g>
          );
        })}
      </Svg>
      <BlueDot x={mx} y={my} r={20} at={-10} pulse={[1160, 1205, 1250, 1295]} />
      <Text x={960} align="center" y={112} width={1700} at={cue("So how") - 6} size={152} style={{ lineHeight: 1.02 }}>How GPS actually knows<br />where you are</Text>
      <Text x={960} align="center" y={452} width={1500} at={e} size={74} color={ORBIT.amber}>And why Einstein keeps it working</Text>
    </>
  );
};

export const Hook: React.FC = () => (
    <>
      <Scene from={0} to={358} pal={SLATE} backdrop={null}><Opening /></Scene>
      <Scene from={357} to={785} pal={ORBIT} backdrop={null} fade={12}><Plate src="gps/shot_a.mp4" at={345} start={0} frames={445} /><Orbit /></Scene>
      <Scene from={785} to={1142} pal={SLATE} backdrop={null}><Drift /></Scene>
      <Scene from={1140} to={1400} pal={ORBIT} backdrop="stars" fade={16}><TitleCard /></Scene>
    </>
);
