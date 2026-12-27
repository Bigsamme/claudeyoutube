import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { add, Cam, cross, dot, Globe, len, lonLat, mul, proj, R_EARTH, R_ORBIT, satAt, sub, unit, V3, WireSphere } from "../../kit/geo";
import { cues } from "../../kit/timing";
import { BlueDot, Dial, Label, Sat, Svg, Text, usePal } from "../../kit/ui";

/**
 * Four real satellites, true ranges, one shared clock error. Radius of every sphere = range + error, so all four miss the receiver by the same
 * length and close on it together. The heavy lines are the exact cuts of the four spheres by one flat plane through the receiver, which the camera faces.
 */
const { cue } = cues("ch3");
const [LON, LAT] = [12, 50];
const YOU = lonLat(LON, LAT);
const FACE = lonLat(LON, LAT - 90, 1); // plane's normal: looking north along the ground, "up" at the receiver is up on screen
const range = (el: number) => { const s = R_EARTH * Math.sin((el * Math.PI) / 180); return Math.sqrt(s * s + R_ORBIT ** 2 - R_EARTH ** 2) - s; };
const SATS = [[266, 20], [288, 56], [70, 64], [98, 30]].map(([az, el]) => {
  const p = satAt(YOU, az, range(el));
  const h = dot(sub(p, YOU), FACE); // distance of the satellite from the plane
  return { p, r: len(sub(p, YOU)), h, c: sub(p, mul(FACE, h)) };
});
export const MEET = cue("single point") + 10 /* 2 frames before "point" */;
const E0 = 4200; // km, enlarged

/** Shared clock error in km of distance. */
export const errorAt = (f: number) => {
  const a = mix(E0, 2700, ramp(f, cue("turn the clock back"), cue("together"), Easing.inOut(Easing.quad)));
  const t = Math.max(0, Math.min(1, (f - cue("Keep going")) / (MEET - cue("Keep going"))));
  return f >= MEET ? 0 : a * (1 - ramp(t, 0, 0.12, Easing.in(Easing.quad)) * (1 - (1 - t) ** 1.45));
};

/** The cut of one sphere, sampled densely where it passes the receiver so that the lines cross exactly there. */
const Slice: React.FC<{ cam: Cam; c: V3; r: number; color: string; width: number; opacity: number }> = ({ cam, c, r, color, width, opacity }) => {
  if (r <= 0 || opacity <= 0) return null;
  const a = unit(sub(YOU, c));
  const b = cross(FACE, a);
  const N = 90;
  const pts = new Array(2 * N + 1).fill(0).map((_, i) => {
    const s = (i - N) / N;
    const g = Math.sign(s) * Math.abs(s) ** 1.8 * (TAU / 2);
    const [x, y] = proj(cam, add(c, add(mul(a, Math.cos(g) * r), mul(b, Math.sin(g) * r))));
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

export const Meet: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const COLORS = [pal.blue, pal.amber, pal.green, "#7A3A86"]; // same four as chapter 2
  const start = cue("Watch");
  const e = errorAt(f);
  const zoom = ramp(f, cue("Keep going"), cue("only one"), Easing.inOut(Easing.cubic)) * (1 - ramp(f, MEET + 40, cue("where you are"), Easing.inOut(Easing.cubic)));
  const turn = 1 - ramp(f, start - 10, cue("each other"), Easing.inOut(Easing.sin));
  const scale = 0.0132 * (0.17 / 0.0132) ** zoom * (1 + 0.03 * ramp(f, cue("where you are"), 2960, Easing.inOut(Easing.sin)));
  const cam: Cam = { yaw: LON + 38 * turn, pitch: LAT - 90 + 26 * turn, scale, cx: 1240, cy: mix(650, 520, zoom), target: YOU };
  const met = ramp(f, MEET, MEET + 14, Easing.out(Easing.cubic));
  const slices = ramp(f, cue("spheres miss") - 14, cue("each other"));
  const far = 1 - ramp(zoom, 0.1, 0.55, (t) => t);
  const lineW = mix(5, 9, zoom);
  const [dx, dy] = proj(cam, YOU);
  const here = cue("where you are") - 3;
  const time = cue("correct time") - 3;
  const lit = (at: number) => ramp(f, at, at + 12);
  const D = { x: 330, y: 400, r: 168 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ maskImage: "linear-gradient(90deg, transparent 540px, #000 760px)" }}>
      <Svg>
        <Globe cam={cam} pal={pal} sea="#C9DDE8" land="#FBF6EB" width={mix(2, 3, zoom)} />
        {SATS.map((s, i) => {
          const grow = ramp(f, start + 2 + i * 13, start + 44 + i * 13, Easing.out(Easing.cubic));
          return far > 0 ? <WireSphere key={i} cam={cam} c={s.p} r={(s.r + e) * grow} color={COLORS[i]} width={mix(3, 1.2, slices)} fill={0.1} grid={0.3 * (1 - 0.6 * slices)} opacity={far} /> : null;
        })}
        {SATS.map((s, i) => <Slice key={i} cam={cam} c={s.c} r={Math.sqrt(Math.max(0, (s.r + e) ** 2 - s.h ** 2))} color={COLORS[i]} width={lineW} opacity={slices} />)}
        {far > 0 ? SATS.map((s, i) => { const [x, y] = proj(cam, s.p); return <Sat key={i} x={x} y={y} size={92 * springAt(f, start - 8 + i * 13, 18)} rot={(i - 1.5) * 14} opacity={far} />; }) : null}
        {/* everything the lines still leave open: this disc touches all four of them, and closes to the dot */}
        {e > 0 ? <circle cx={dx} cy={dy} r={e * scale} fill={pal.glow} fillOpacity={0.28 * slices} stroke={pal.ink} strokeOpacity={slices} strokeWidth={3} strokeDasharray="10 9" /> : null}
      </Svg>
      {f >= MEET && f < MEET + 64 ? <Svg>{[0, 16].map((d) => { const t = (f - MEET - d) / 48; return t > 0 && t < 1 ? <circle key={d} cx={dx} cy={dy} r={30 + 330 * Easing.out(Easing.cubic)(t)} fill="#2F86FF" fillOpacity={0.1 * (1 - t) ** 1.5} stroke="#2F86FF" strokeWidth={mix(9, 2, t)} strokeOpacity={0.7 * (1 - t) ** 1.5} /> : null; })}</Svg> : null}
      {f >= MEET ? <BlueDot x={dx} y={dy} r={mix(17, 27, zoom)} at={MEET - 4} pulse={[here]} /> : null}
      </AbsoluteFill>
      <Svg>
        <circle cx={D.x} cy={D.y} r={D.r + 14} fill="none" stroke={pal.blue} strokeWidth={7} opacity={lit(time)} />
        <circle cx={D.x} cy={D.y} r={D.r + 14 + 28 * ramp(f, time, time + 34, Easing.out(Easing.quad))} fill="none" stroke={pal.blue} strokeWidth={4} opacity={f < time ? 0 : 0.7 * (1 - ramp(f, time, time + 34))} />
        <Dial x={D.x} y={D.y} r={D.r} turn={(e / E0) * 0.19} sweep={[0, (e / E0) * 0.19]} />
      </Svg>
      <Label x={D.x} y={610} at={start - 4} out={time - 6} align="center" width={440}>Phone clock</Label>
      <Text x={D.x} y={626} at={time} size={68} align="center" width={480} color={pal.blue}>The correct time</Text>
      <Label x={110} y={900} at={cue("spheres miss")} out={MEET + 10} size={30} width={470}>Clock error drawn far larger than it really is</Label>
      <Text x={D.x} y={800} at={here} size={68} align="center" width={480} color={pal.blue}>Where you are</Text>
      <Svg><path d={`M${D.x + 215} 842H${dx - 250}L${dx - 30} ${dy + 24}`} fill="none" stroke={pal.blue} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, here + 2, here + 22)} opacity={(1 - zoom) * met * (f >= here ? 1 : 0)} /></Svg>
    </AbsoluteFill>
  );
};
