import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { clamp01, hit, hits, mix, ramp, springAt } from "../../../templates/remotion/math";
import { add, Cam, cross, len, mul, proj, R_EARTH, Ring, Ring3, sub, unit, V3, WireSphere } from "../kit/geo";
import { PAPER } from "../kit/palettes";
import { cues } from "../kit/timing";
import { BlueDot, ChapterTitle, Dial, Label, Sat, Scene, serif, Svg, Text, usePal } from "../kit/ui";
import { Earth } from "./ch2/Earth";
import { CIRCLE, COL, EAST, FAR, LAT, LON, NORTH, PHONE, RANGE, SATS, UP } from "./ch2/geom";
import { GapFigure, groundPoint } from "./ch2/GapFigure";
import { Split, SPLIT_END, splitDot } from "./ch2/Split";

const { cue, end } = cues("ch2");
const km = (v: number) => `${(Math.round(v / 100) * 100).toLocaleString("en-US")} km`;
const outCubic = Easing.out(Easing.cubic);

// ---------------------------------------------------------------- times
const SAT_IN = [cue("So now") + 2, cue("Add a second") - 2, cue("A third satellite") + 4, cue("fourth satellite") - 6];
const LINE = [cue("one distance") - 2, cue("second satellite") + 8, end("third satellite") - 2, cue("fourth satellite") + 6];
const SAY = [[cue("twenty-one"), end("twenty-one thousand kilometers")], [cue("twenty-three"), end("twenty-three thousand kilometers")], [cue("gives you a third") - 6, cue("third sphere")]];
const SWEEP = cue("anywhere that's") - 14;
const PUT = cue("Put all") - 2;
const GIANT = cue("giant sphere") - 4;
const TWO = cue("second sphere") - 8;
const RINGED = cue("they make a circle") - 4;
const ROUND = cue("still thousands") - 4;
const THREE = cue("third sphere") - 12;
const CUTS = cue("cuts through") - 2;
const POINT = [cue("just two") + 1, cue("two points") + 6];
const TOSS = cue("throw away") - 3;
const SPACE = cue("far out in space") - 3;
const GROUND = cue("The other one");
const SPLIT = cue("This is called trilateration") - 14;
const UNKNOWN = cue("Three distances") - 4;
const AXIS = [cue("how far north") + 10, cue("east,") - 6, cue("how high up") + 6];
const CLOCK = cue("perfect clock") - 8;
const SLIP = cue("it doesn't") + 1;
const MISS = cue("in practice") - 10;
const WRONG = cue("Every one of them");
const GAP = cue("a gap.") - 2;
const CLUE = cue("a clue.") - 2;
const FOUR = cue("With four");
const POS = cue("exact position") - 3;
const TIME = cue("same time") + 6;
const B = 0.3; // km too long: one microsecond of clock error

// ---------------------------------------------------------------- camera: always aimed at the phone; px, py say where the phone sits on screen
type Key = [number, number, number, number, number, number]; // frame, yaw, pitch, px per km, px, py
const KEYS: Key[] = [
  [0, -92, 6, 0.066, 1420, 850],
  [78, -90, 5, 0.066, 1420, 850],
  [160, -82, -22, 0.034, 1200, 880],
  [SWEEP - 28, -79, -22, 0.035, 1200, 880],
  [SWEEP + 20, -78, -22, 0.0238, 1250, 915],
  [SAT_IN[1] - 14, -70, -24, 0.0238, 1250, 915],
  [SAT_IN[1] + 66, -74, -24, 0.0218, 890, 965],
  [SAT_IN[2] - 14, -83, -21, 0.0218, 880, 965],
  [SAT_IN[2] + 50, -92, -20, 0.0218, 850, 955],
  [GROUND - 6, -88, -22, 0.0218, 860, 960],
  [GROUND + 76, -78, 8, 0.12, 960, 560],
  [SPLIT + 24, -80, 8, 0.124, 960, 560],
  [SPLIT + 25, -94, -20, 0.0218, 860, 950],
  [UNKNOWN - 6, -90, -22, 0.0225, 860, 950],
  [AXIS[0] - 4, -105, -12, 0.086, 820, 660],
  [SLIP + 6, -112, -9, 0.09, 820, 660],
  [MISS + 58, LON, LAT, 400, 800, 510],
  [2969, LON, LAT, 412, 800, 510],
];
const camera = (frame: number): Cam => {
  const i = Math.max(1, KEYS.findIndex((k) => k[0] >= frame) < 0 ? KEYS.length - 1 : KEYS.findIndex((k) => k[0] >= frame));
  const [a, b] = [KEYS[i - 1], KEYS[i]];
  const t = ramp(frame, a[0], b[0], Easing.inOut(Easing.quad));
  const v = (j: number) => mix(a[j], b[j], t);
  return { yaw: v(1), pitch: v(2), scale: Math.exp(mix(Math.log(a[3]), Math.log(b[3]), t)), cx: v(4), cy: v(5), target: PHONE };
};

// ---------------------------------------------------------------- pieces of the figure
/** Line from the satellite to the phone, its length counted up as it is spoken. t: 0..1 drawn. */
const Range: React.FC<{ cam: Cam; i: number; t: number; big: number; count: number; label: number; width: number; opacity: number; side: 1 | -1; along?: number }> = ({ cam, i, t, big, count, label, width, opacity, side, along = 0.5 }) => {
  const pal = usePal();
  const [sx, sy] = proj(cam, SATS[i]);
  const [px, py] = proj(cam, PHONE);
  const far = Math.hypot(sx - px, sy - py);
  const L = Math.min(1, 2600 / far); // do not draw a line a million px long when zoomed in
  const [ax, ay] = [px + (sx - px) * L, py + (sy - py) * L];
  const [mx, my] = [mix(sx, px, along), mix(sy, py, along)];
  const size = mix(38, 66, big);
  if (t <= 0 || opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      <line x1={ax} y1={ay} x2={mix(ax, px, t)} y2={mix(ay, py, t)} stroke={COL[i]} strokeWidth={width} strokeLinecap="round" />
      {label > 0 ? <text x={mx + side * 26} y={my + size * (i === 2 ? 1.05 : 0.34)} textAnchor={side > 0 ? "start" : "end"} fontFamily={serif} fontSize={size} fill={COL[i]} stroke={pal.bg} strokeWidth={11} strokeLinejoin="round" style={{ paintOrder: "stroke" }} opacity={label}>{km(RANGE[i] * count)}</text> : null}
    </g>
  );
};

const [AXA, FACE] = [unit(sub(PHONE, SATS[0])), unit([Math.cos((-78 * Math.PI) / 180), Math.sin((-78 * Math.PI) / 180), -0.4])];
const E0 = unit(cross(FACE, AXA));
const F0 = cross(AXA, E0);
/** Great circle of sphere 1 through the phone, turned chi radians about the first distance line. */
const swept = (chi: number) => {
  const e = add(mul(E0, Math.cos(chi)), mul(F0, Math.sin(chi)));
  return { e, ring: { c: SATS[0], n: cross(AXA, e), r: RANGE[0] } as Ring3 };
};
const onSwept = (e: V3, psi: number): V3 => add(SATS[0], mul(add(mul(AXA, Math.cos(psi)), mul(e, Math.sin(psi))), RANGE[0]));

/** The distance line swings right round to draw a circle, then that circle turns about the line and fills out the sphere. */
const SweepSphere: React.FC<{ cam: Cam }> = ({ cam }) => {
  const frame = useCurrentFrame();
  if (frame < SWEEP || frame > GIANT + 50) return null;
  const psi = ramp(frame, SWEEP, PUT - 4) * 2 * Math.PI;
  const chi = ramp(frame, PUT, GIANT + 14, Easing.inOut(Easing.quad)) * Math.PI;
  const gone = 1 - ramp(frame, GIANT + 14, GIANT + 46);
  const depth = proj(cam, SATS[0])[2];
  const front = (p: V3) => proj(cam, p)[2] >= depth;
  const now = swept(chi);
  const n = Math.max(1, Math.round((psi / (2 * Math.PI)) * 120));
  const trail = new Array(n + 1).fill(0).map((_, k) => proj(cam, onSwept(now.e, (psi * k) / n)));
  const runs = trail.reduce<{ on: boolean; d: string[] }[]>((all, p) => {
    const s = `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    const last = all[all.length - 1];
    last?.d.push(s);
    if (!last || last.on !== p[2] >= depth) all.push({ on: p[2] >= depth, d: [s] });
    return all;
  }, []);
  const tip = trail[n];
  const [sx, sy] = proj(cam, SATS[0]);
  const arm = 1 - ramp(frame, PUT - 8, PUT + 6);
  return (
    <g opacity={gone}>
      {chi > 0 ? new Array(12).fill(0).map((_, k) => ((k * Math.PI) / 12 < chi ? <Ring key={k} cam={cam} ring={swept((k * Math.PI) / 12).ring} stroke={COL[0]} width={2.5} solid={front} hidden={0.35} /> : null)) : null}
      {chi > 0 && chi < Math.PI ? <Ring cam={cam} ring={now.ring} stroke={COL[0]} width={7} solid={front} hidden={0.5} /> : null}
      {chi === 0 ? runs.map((r, k) => <polyline key={k} points={r.d.join(" ")} fill="none" stroke={COL[0]} strokeWidth={7} strokeDasharray={r.on ? undefined : "17.5 21"} opacity={r.on ? 1 : 0.5} />) : null}
      {arm > 0 ? <g opacity={arm}><line x1={sx} y1={sy} x2={tip[0]} y2={tip[1]} stroke={COL[0]} strokeWidth={6} /><circle cx={tip[0]} cy={tip[1]} r={17} fill={PAPER.panel} stroke="#1673FF" strokeWidth={7} /></g> : null}
    </g>
  );
};

/** Places you might be: hollow dots scattered over sphere 1. */
const MAYBE = new Array(18).fill(0).map((_, i): V3 => {
  const z = 1 - (2 * (i + 0.5)) / 18;
  const a = i * 2.39996 + random(`m${i}`) * 0.5;
  const k = Math.sqrt(1 - z * z);
  return add(SATS[0], mul([k * Math.cos(a), k * Math.sin(a), z], RANGE[0]));
});
const Maybe: React.FC<{ cam: Cam }> = ({ cam }) => {
  const frame = useCurrentFrame();
  const from = cue("You're somewhere") - 2;
  if (frame < from || frame > SAT_IN[1] + 20) return null;
  const depth = proj(cam, SATS[0])[2];
  return (
    <g>
      {MAYBE.map((p, i) => {
        const [x, y, z] = proj(cam, p);
        const s = springAt(frame, from + i * 3, 13, 150) * (1 - ramp(frame, SAT_IN[1] - 4, SAT_IN[1] + 12));
        return <circle key={i} cx={x} cy={y} r={(z > depth ? 15 : 11) * s * (1 + 0.12 * Math.sin(frame / 7 + i * 2))} fill={PAPER.panel} stroke="#1673FF" strokeWidth={z > depth ? 6 : 4} opacity={z > depth ? 1 : 0.45} />;
      })}
    </g>
  );
};

/** North, east and up arrows standing on a square of flat ground at the phone. */
const Axes: React.FC<{ cam: Cam; opacity: number }> = ({ cam, opacity }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0) return null;
  const at = (n: number, e: number, u: number) => proj(cam, add(PHONE, add(mul(NORTH, n), add(mul(EAST, e), mul(UP, u)))));
  const pt = (p: V3) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const plane = ramp(frame, cue("three unknowns") - 4, cue("three unknowns") + 24, outCubic);
  const S = 2900 * plane;
  const names = ["north", "east", "up"];
  return (
    <g opacity={opacity}>
      {plane > 0 ? (
        <g>
          <polygon points={[at(S, S, 0), at(S, -S, 0), at(-S, -S, 0), at(-S, S, 0)].map(pt).join(" ")} fill={PAPER.panel} fillOpacity={0.5} stroke={PAPER.ink} strokeWidth={3} />
          {[-0.5, 0, 0.5].map((k) => <path key={k} d={`M${pt(at(S * k, -S, 0))}L${pt(at(S * k, S, 0))}M${pt(at(-S, S * k, 0))}L${pt(at(S, S * k, 0))}`} stroke={PAPER.ink} strokeWidth={1.5} opacity={0.35} />)}
        </g>
      ) : null}
      {AXIS.map((f, i) => {
        const t = ramp(frame, f - 6, f + 14, outCubic);
        if (t <= 0) return null;
        const L = 4100 * t;
        const tip = at(i === 0 ? L : 0, i === 1 ? L : 0, i === 2 ? L : 0);
        const o = at(0, 0, 0);
        const d = Math.hypot(tip[0] - o[0], tip[1] - o[1]) || 1;
        const [ux, uy] = [(tip[0] - o[0]) / d, (tip[1] - o[1]) / d];
        const w = 8 + 5 * hit(frame, f + 8, 10);
        return (
          <g key={i}>
            <line x1={o[0]} y1={o[1]} x2={tip[0]} y2={tip[1]} stroke={PAPER.ink} strokeWidth={w} />
            <path d={`M${tip[0] + ux * 26} ${tip[1] + uy * 26}L${tip[0] - uy * 15} ${tip[1] + ux * 15}L${tip[0] + uy * 15} ${tip[1] - ux * 15}Z`} fill={PAPER.ink} />
            <text x={tip[0] + ux * 48} y={tip[1] + uy * 48 + (Math.abs(uy) > 0.8 ? (uy < 0 ? -6 : 46) : 20)} textAnchor={Math.abs(ux) < 0.35 ? "middle" : ux > 0 ? "start" : "end"} fontFamily={serif} fontSize={68} fill={PAPER.ink} stroke={PAPER.bg} strokeWidth={12} strokeLinejoin="round" style={{ paintOrder: "stroke" }} opacity={ramp(frame, f, f + 10)}>{names[i]}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Text lying along sphere i's curve in the close-up, `along` px from its nearest point to the phone, `off` px to one side. */
const OnCurve: React.FC<{ cam: Cam; i: number; b: number; along: number; off: number; opacity: number; children: string }> = ({ cam, i, b, along, off, opacity, children }) => {
  if (opacity <= 0) return null;
  const mid = groundPoint(cam, i, b);
  const [a, c] = [groundPoint(cam, i, b, -50), groundPoint(cam, i, b, 50)];
  let g = Math.atan2(c[1] - a[1], c[0] - a[0]);
  const [x, y] = [mid[0] + Math.cos(g) * along, mid[1] + Math.sin(g) * along];
  if (Math.cos(g) < 0) g += Math.PI;
  return <text transform={`translate(${x} ${y}) rotate(${(g * 180) / Math.PI})`} y={off} textAnchor="middle" fontFamily={serif} fontSize={46} fill={COL[i]} opacity={opacity}>{children}</text>;
};

// ---------------------------------------------------------------- the chapter
export const Ch2: React.FC = () => (
  <Scene from={0} to={99999} pal={PAPER} backdrop="paper"><Figure /></Scene>
);

const Figure: React.FC = () => {
  const frame = useCurrentFrame();
  const pal = usePal();
  const cam = camera(frame);
  const zoomed = clamp01((Math.log(cam.scale) - Math.log(0.3)) / (Math.log(6) - Math.log(0.3))); // 0 globe, 1 ground
  const away = ramp(frame, SPLIT, SPLIT + 18) * (1 - ramp(frame, SPLIT_END - 4, SPLIT_END + 8)); // the split page
  const fig = 1 - ramp(frame, SPLIT, SPLIT + 18) * (1 - ramp(frame, SPLIT_END + 5, SPLIT_END + 22));
  const split = frame > SPLIT && frame < SPLIT_END + 14;

  // spheres
  const ground = ramp(frame, GROUND + 10, GROUND + 56);
  const back = ramp(frame, SPLIT_END, SPLIT_END + 24) * (1 - ramp(frame, UNKNOWN - 4, UNKNOWN + 40)); // return as faint shells after the split page
  const sphere = frame < SPLIT + 25 ? 1 - ground : back;
  const grow = [ramp(frame, GIANT, GIANT + 26), ramp(frame, TWO, TWO + 40, outCubic), ramp(frame, THREE, THREE + 36, outCubic)];
  const both = cue("both at once");
  const flash = [hits(frame, [cue("at its center"), both], 12), hits(frame, [both + 8], 12), hits(frame, [CUTS], 12)];
  const ringOn = ramp(frame, RINGED, RINGED + 44, Easing.inOut(Easing.quad));
  const [ringDepth] = [proj(cam, CIRCLE.c)[2]];
  const quiet = 1 - 0.6 * ramp(frame, RINGED - 10, RINGED + 20); // grids step back once the circle matters

  // marker running round the circle
  const lap = ramp(frame, ROUND, end("around.") + 14, Easing.inOut(Easing.quad));
  const u0 = unit(sub(PHONE, CIRCLE.c));
  const v0 = cross(CIRCLE.n, u0);
  const lapAt = add(CIRCLE.c, add(mul(u0, Math.cos(lap * 2 * Math.PI) * CIRCLE.r), mul(v0, Math.sin(lap * 2 * Math.PI) * CIRCLE.r)));
  const lapP = proj(cam, lapAt);
  const lapO = ramp(frame, ROUND - 8, ROUND) * (1 - ramp(frame, SAT_IN[2] - 6, SAT_IN[2] + 8));

  // clock and close-up
  const slip = ramp(frame, SLIP, SLIP + 20);
  const sway = 1 + 0.2 * Math.sin((frame - cue("isn't random")) / 11) * ramp(frame, cue("isn't random") - 2, cue("isn't random") + 12) * (1 - ramp(frame, CLUE + 26, CLUE + 50));
  const b = B * slip * sway;
  const trace = ramp(frame, cue("three would be enough") - 4, cue("three would be enough") + 30);
  const four = ramp(frame, LINE[3], LINE[3] + 34);
  const ideal = [0, 1, 2].map((i) => ramp(frame, WRONG - 2 + i * 9, WRONG + 12 + i * 9) * (1 - ramp(frame, cue("you get a gap") - 14, cue("you get a gap")))) as number[];
  const arrows = ramp(frame, cue("wrong size") - 6, cue("wrong size") + 16, outCubic);
  const arrowsO = 1 - ramp(frame, GAP - 16, GAP);
  const shade = ramp(frame, GAP, GAP + 20);
  const beams = ramp(frame, MISS + 44, MISS + 70);

  // the phone's dot
  const p0 = proj(cam, PHONE);
  const p1 = splitDot(frame);
  const k = ramp(frame, SPLIT + 2, SPLIT + 30) * (1 - ramp(frame, SPLIT_END - 6, SPLIT_END + 20));
  const [dx, dy] = [mix(p0[0], p1[0], k), mix(p0[1], p1[1], k)];
  const dotR = 15 + 5 * ramp(frame, GROUND + 20, GROUND + 60) - 4 * ramp(frame, SPLIT_END, SPLIT_END + 20) + 6 * ramp(frame, UNKNOWN, UNKNOWN + 50);

  const farP = proj(cam, FAR);
  const farO = 1 - ramp(frame, end("in space") - 4, end("in space") + 18);
  const toss = [ramp(frame, TOSS, TOSS + 8), ramp(frame, TOSS + 7, TOSS + 15)];
  const tick = Math.floor(frame / 30) + ramp(frame % 30, 0, 5, outCubic);
  const dialAt = ramp(frame, CLOCK, CLOCK + 14, outCubic);
  const [dlx, dly, dlr] = [1610, 330, 150];
  const err = 0.13 * (b / B);

  return (
    <>
      <Svg style={{ opacity: fig }}>
        <g opacity={1 - zoomed}>{zoomed < 1 ? <Earth cam={cam} /> : null}</g>
        {sphere > 0 ? [0, 1, 2].map((i) => (grow[i] > 0 ? (
          <WireSphere key={i} cam={cam} c={SATS[i]} r={RANGE[i] * (i ? grow[i] : 1)} color={COL[i]} width={3.5 + 5 * flash[i]} fill={0.13 + 0.12 * flash[i]} grid={0.55 * quiet} opacity={sphere * (i ? 1 : grow[0]) * (frame > SPLIT + 25 ? 0.6 : 1)} />
        ) : null)) : null}
        <SweepSphere cam={cam} />
        {ringOn > 0 && sphere > 0 && frame < SPLIT + 25 ? (
          <g opacity={sphere}><Ring cam={cam} ring={CIRCLE} stroke={pal.red} width={9 + 5 * hits(frame, [cue("circle."), cue("That's better") + 14, CUTS + 20], 10)} t={ringOn} solid={(p) => proj(cam, p)[2] >= ringDepth} hidden={0.55} /></g>
        ) : null}
        {[0, 1, 2].map((i) => (
          <Range key={i} cam={cam} i={i} t={ramp(frame, LINE[i], LINE[i] + 26)}
            count={ramp(frame, SAY[i][0] - 4, SAY[i][1] - 6)} label={ramp(frame, SAY[i][0] - 6, SAY[i][0] + 4) * (1 - ramp(frame, GROUND, GROUND + 20) + (frame > SPLIT + 25 ? ramp(frame, UNKNOWN + i * 7, UNKNOWN + 10 + i * 7) : 0)) * (1 - ramp(frame, cue("three unknowns") - 14, cue("three unknowns")))}
            big={Math.max(ramp(frame, SAY[i][0] - 6, SAY[i][0] + 6) * (1 - ramp(frame, SAY[i][1] + 8, SAY[i][1] + 34)), hit(frame, UNKNOWN + 6 + i * 7, 14) * (frame > UNKNOWN + 6 ? 1 : 0))}
            width={mix(6, 3, zoomed) + 5 * hits(frame, [cue("What does that") + 4, cue("tell you"), cue("So three") + 14 + i * 6], 9)} opacity={(1 - zoomed) * (1 - 0.7 * ramp(frame, AXIS[0] - 16, AXIS[0] + 4))} side={i === 0 ? -1 : 1} along={i === 2 ? 0.42 : 0.5} />
        ))}
        <Maybe cam={cam} />
        {lapO > 0 ? (
          <g opacity={lapO}>
            <circle cx={lapP[0]} cy={lapP[1]} r={18} fill={pal.panel} stroke="#1673FF" strokeWidth={8} opacity={lapP[2] >= ringDepth ? 1 : 0.6} />
          </g>
        ) : null}
        {zoomed < 1 ? [0, 1, 2].map((i) => {
          const [x, y] = proj(cam, SATS[i]);
          const t = ramp(frame, SAT_IN[i], SAT_IN[i] + 20, outCubic);
          const c = i === 0 ? ramp(frame, cue("satellite at its center") + 2, cue("satellite at its center") + 40) : 0;
          return t > 0 && Math.abs(x) < 4000 && Math.abs(y) < 4000 ? (
            <g key={i} opacity={t * (1 - zoomed)}>
              {c > 0 && c < 1 ? <circle cx={x} cy={y} r={50 + c * 90} fill="none" stroke={COL[0]} strokeWidth={5} opacity={1 - c} /> : null}
              <Sat x={x} y={y - (1 - t) * 60} size={118} rot={[-14, 12, 20][i]} />
            </g>
          ) : null;
        }) : null}
        {frame >= POINT[0] - 2 && frame < GROUND + 40 ? (
          <g opacity={farO}>
            {[0, 1].map((j) => {
              const q = j ? farP : p0;
              const s = springAt(frame, POINT[j], 12, 150);
              return <circle key={j} cx={q[0]} cy={q[1]} r={(j ? 46 : 40) * s} fill="none" stroke={pal.ink} strokeWidth={6} opacity={j ? 1 : 1 - ramp(frame, GROUND + 6, GROUND + 26)} />;
            })}
            <circle cx={farP[0]} cy={farP[1]} r={19 * springAt(frame, POINT[1], 12, 150)} fill={pal.ink} />
            {toss.map((t, j) => (t > 0 ? <line key={j} x1={farP[0] - 40} y1={farP[1] - 40 * (j ? -1 : 1)} x2={farP[0] - 40 + 80 * t} y2={farP[1] + (j ? 40 - 80 * t : -40 + 80 * t)} stroke={pal.red} strokeWidth={13} strokeLinecap="round" /> : null))}
            <text x={farP[0] + 68} y={farP[1] - 34} fontFamily={serif} fontSize={56} fill={pal.red} stroke={pal.bg} strokeWidth={12} strokeLinejoin="round" style={{ paintOrder: "stroke" }} opacity={ramp(frame, SPACE, SPACE + 10)}>{`${km(len(FAR) - R_EARTH)} up`}</text>
          </g>
        ) : null}
      </Svg>

      {lapO > 0 ? <Label x={1840} y={90} at={ROUND} out={SAT_IN[2] - 8} size={40} align="right" color={pal.red}><span style={{ fontFamily: serif, fontWeight: 400, fontSize: 84 }}>{km(Math.round((lap * 2 * Math.PI * CIRCLE.r) / 1000) * 1000)}</span>{"\naround the circle"}</Label> : null}

      {split ? <div style={{ opacity: away }}><Split /></div> : null}

      {frame >= cue("three would be enough") - 4 ? (
        <GapFigure b={b} show={[trace, trace, trace, four]} scale={cam.scale} cx={cam.cx} cy={cam.cy} view={{ yaw: cam.yaw, pitch: cam.pitch }} gap={shade * (1 + 0.5 * hits(frame, [CLUE, FOUR], 14))} ideal={[ideal[0], ideal[1], ideal[2], 0]} beams={beams} beamLength={[500, 210, 220, 430]} dot={false} width={7}>
          {arrows > 0 && arrowsO > 0 ? [0, 1, 2].map((i) => {
            const e = groundPoint(cam, i, b);
            const [vx, vy] = [e[0] - cam.cx, e[1] - cam.cy];
            const d = Math.hypot(vx, vy);
            const [ux, uy] = [vx / d, vy / d];
            const L = mix(34, d - 26, arrows);
            const [tx, ty] = [cam.cx + ux * L, cam.cy + uy * L];
            return <g key={i} opacity={arrowsO}><line x1={cam.cx + ux * 34} y1={cam.cy + uy * 34} x2={tx} y2={ty} stroke={COL[i]} strokeWidth={6} /><path d={`M${tx + ux * 22} ${ty + uy * 22}L${tx - uy * 13} ${ty + ux * 13}L${tx + uy * 13} ${ty - ux * 13}Z`} fill={COL[i]} /></g>;
          }) : null}
          <OnCurve cam={cam} i={1} b={0} along={560} off={-18} opacity={ideal[1]}>right size</OnCurve>
          <OnCurve cam={cam} i={1} b={b} along={320} off={48} opacity={arrows * arrowsO}>too large</OnCurve>
        </GapFigure>
      ) : null}

      <Svg><Axes cam={cam} opacity={1 - ramp(frame, SLIP + 4, SLIP + 30)} /></Svg>
      <BlueDot x={dx} y={dy} r={dotR} at={-30} pulse={[60, cue("Say the"), cue("on both"), POINT[0], cue("on the ground"), cue("where you're standing"), cue("be enough"), cue("three would be enough") + 22, cue("one clean point") + 4, POS + 6]} />

      {frame >= CLOCK ? (
        <>
          <Svg style={{ opacity: dialAt }}>
            <Dial x={dlx} y={dly + (1 - dialAt) * 30} r={dlr} turn={tick / 60 + err} sweep={[tick / 60, tick / 60 + err]} />
          </Svg>
          <Label x={dlx} y={dly + dlr + 24} at={CLOCK + 4} out={SLIP + 2} size={40} align="center" color={pal.ink}>Perfect clock</Label>
          <Label x={dlx} y={dly + dlr + 24} at={SLIP + 10} size={40} align="center" color={pal.amber}>Clock error</Label>
        </>
      ) : null}
      <Label x={110} y={950} at={MISS + 62} size={34}>Straight down at the ground, error enlarged</Label>
      <Text x={1480} y={650} at={POS} size={104}>Position</Text>
      <Text x={1480} y={790} at={TIME} size={104}>Time</Text>
      <ChapterTitle n={2} title="Trilateration, not triangulation" />
    </>
  );
};
