import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { mono } from "../lib/fonts";
import { AMBER, BONE, clamp01, hit, mix, project, ramp, Rgb, rnd, rotateY, springAt, Vec3 } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

const CORTEX = 26000;
const CEREBELLUM = 2200;
const STEM = 700;
const TOTAL = CORTEX + CEREBELLUM + STEM;

// Front of the brain faces right (+x).
const REGIONS: { p: Vec3; at: number; radius: number }[] = [
  { p: [-0.1, -0.25, 0.35], at: 30, radius: 0.36 }, // hippocampus: memory
  { p: [-0.98, -0.78, 0.2], at: 60, radius: 0.5 }, // cerebellum: coordination
  { p: [0.42, -0.36, 0.35], at: 90, radius: 0.3 }, // amygdala: emotion
  { p: [0.72, -0.08, 0.15], at: 120, radius: 0.32 }, // nucleus accumbens: reward
];

export const Brain: React.FC = () => {
  const frame = useCurrentFrame();
  const points = useMemo(
    () =>
      new Array(TOTAL).fill(0).map((_, i) => {
        let p: Vec3;
        let light = 1;
        if (i < CORTEX) {
          const y0 = 1 - (2 * (i + 0.5)) / CORTEX;
          const r0 = Math.sqrt(1 - y0 * y0);
          const a = i * 2.399963;
          const j = 0.02; // jitter breaks up the even lattice
          const d: Vec3 = [Math.cos(a) * r0 + rnd(`jx${i}`) * j, y0 + rnd(`jy${i}`) * j, Math.sin(a) * r0 + rnd(`jz${i}`) * j];
          const warp = 1.5 * Math.sin(3.1 * d[1] + 2 * d[2]) + 1.1 * Math.sin(4.3 * d[0] - 2.2 * d[1]);
          const fold =
            0.5 * Math.sin(8.5 * d[0] + 2.2 * warp) + 0.5 * Math.sin(9.5 * d[1] - 2.0 * warp + 3 * d[0]);
          const ridge = clamp01((Math.abs(fold) - 0.04) / 0.34); // thin dark sulci between broad gyri
          const fissure = d[1] > -0.2 ? 0.16 * Math.exp(-Math.pow(d[2] / 0.13, 2)) : 0;
          const temporal =
            0.2 * Math.exp(-(Math.pow((d[0] - 0.25) / 0.45, 2) + Math.pow((d[1] + 0.55) / 0.28, 2)));
          const r = 1 + 0.06 * ridge - fissure + temporal;
          p = [
            d[0] * 1.55 * r * (d[0] > 0 ? 0.97 : 1),
            d[1] * (d[1] > 0 ? 1.12 : 0.72) * r + 0.12 + 0.08 * d[0],
            d[2] * 1.12 * r,
          ];
          light = 0.03 + 0.95 * ridge * ridge;
        } else if (i < CORTEX + CEREBELLUM) {
          const j = i - CORTEX;
          const y0 = 1 - (2 * (j + 0.5)) / CEREBELLUM;
          const r0 = Math.sqrt(1 - y0 * y0);
          const a = j * 2.399963;
          p = [
            -1.0 + Math.cos(a) * r0 * 0.56 + rnd(`kx${i}`) * 0.02,
            -0.8 + y0 * 0.38 + rnd(`ky${i}`) * 0.008,
            Math.sin(a) * r0 * 0.78,
          ];
          light = 0.06 + 1.1 * Math.pow(Math.abs(Math.sin(y0 * 17 + Math.cos(a))), 2);
        } else {
          const t = (i - CORTEX - CEREBELLUM) / STEM;
          const a = i * 2.399963;
          const r = mix(0.24, 0.15, t);
          p = [-0.42 - 0.2 * t + Math.cos(a) * r, -0.62 - t * 0.95, Math.sin(a) * r];
          light = 0.55 * (1 - t * 0.7);
        }
        // Region membership uses x/y only, so the lit patch reads clearly from the side.
        const near = REGIONS.map((g) => Math.exp(-Math.pow(Math.hypot(p[0] - g.p[0], p[1] - g.p[1]) / g.radius, 2) * 1.6));
        return {
          p,
          light,
          near,
          from: [rnd(`bx${i}`) * 4, rnd(`by${i}`) * 5, rnd(`bz${i}`) * 3] as Vec3,
          delay: Math.abs(rnd(`bd${i}`)) * 8,
        };
      }),
    [],
  );

  const yaw = 0.42 - frame * 0.0042;
  const back = springAt(frame, 150, 18, 70);
  const camZ = 11.2 - 1.1 * springAt(frame, 0, 18, 80) - 0.5 * springAt(frame, 30, 16, 90) - 0.4 * springAt(frame, 90, 16, 90) + 3.4 * back;
  const spots = REGIONS.map((g) => rotateY(g.p, yaw));

  // The particle hops from region to region, landing on each hit, then returns to centre.
  const stops: { at: number; p: Vec3 }[] = [
    { at: 18, p: [0, 0, 0] },
    ...REGIONS.map((g, i) => ({ at: g.at, p: spots[i] })),
    { at: 165, p: [0, 0, 0] },
  ];
  let hero: Vec3 = [0, 0, 0];
  for (let i = 1; i < stops.length; i++) {
    const k = ramp(frame, stops[i].at - 11, stops[i].at, Easing.in(Easing.quad));
    const arc = Math.sin(k * Math.PI) * 0.25;
    if (k > 0) hero = [0, 1, 2].map((j) => mix(stops[i - 1].p[j], stops[i].p[j], k) + (j === 1 ? arc : 0)) as Vec3;
  }
  const on = REGIONS.map((g) => (frame >= g.at ? 1 : 0));
  const flash = REGIONS.map((g) => hit(frame, g.at, 8));
  const s = spots.map((p) => project(p, camZ));

  return (
    <AbsoluteFill name="Brain">
      <Stage camZ={camZ} dust={0.7}>
        <Particles
          count={TOTAL}
          update={(i, p) => {
            const b = points[i];
            const t = ramp(frame, b.delay, b.delay + 18, Easing.out(Easing.cubic));
            const q = rotateY(b.p, yaw);
            p.x = mix(b.from[0], q[0], t);
            p.y = mix(b.from[1], q[1], t);
            p.z = mix(b.from[2], q[2], t);
            const front = clamp01((q[2] + 0.15) / 0.9);
            let lit = 0;
            for (let r = 0; r < 4; r++) lit = Math.max(lit, on[r] * b.near[r] * (0.75 + 1.3 * flash[r]));
            p.size = 0.027 + 0.012 * lit;
            p.a = (0.05 + 0.55 * front) * b.light * (0.35 + 0.65 * t) * (1 + 1.4 * lit);
            const k = clamp01(lit * 1.5);
            p.c = [0, 1, 2].map((j) => mix(BONE[j], AMBER[j], k)) as Rgb;
          }}
        />
        {REGIONS.map((g, i) => (
          <React.Fragment key={g.at}>
            {on[i] ? <Hero position={spots[i]} size={0.45} power={0.75} /> : null}
            <Shockwave at={g.at} position={spots[i]} radius={1.2} life={18} />
          </React.Fragment>
        ))}
        <Hero position={hero} size={0.95} />
      </Stage>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - ramp(frame, 150, 158) }}>
        <Leader x={s[0].x} y={s[0].y} toX={130} toY={424} t={ramp(frame, 30, 37)} />
        <Leader x={s[1].x} y={s[1].y} toX={130} toY={1296} t={ramp(frame, 60, 67)} />
        <Leader x={s[2].x} y={s[2].y} toX={950} toY={424} t={ramp(frame, 90, 97)} upFirst />
        <Leader x={s[3].x} y={s[3].y} toX={950} toY={1296} t={ramp(frame, 120, 127)} />
      </svg>
      <Interactive.Div
        name="Memory"
        style={{
          position: "absolute",
          left: 90,
          top: 330,
          fontFamily: mono,
          fontSize: 66,
          color: "#F2EBDD",
          opacity: interpolate(frame, [30, 33], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        MEMORY
      </Interactive.Div>
      <Interactive.Div
        name="Coordination"
        style={{
          position: "absolute",
          left: 90,
          top: 1306,
          fontFamily: mono,
          fontSize: 66,
          color: "#F2EBDD",
          opacity: interpolate(frame, [60, 63], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        COORDINATION
      </Interactive.Div>
      <Interactive.Div
        name="Emotion"
        style={{
          position: "absolute",
          right: 90,
          top: 330,
          fontFamily: mono,
          fontSize: 66,
          color: "#F2EBDD",
          opacity: interpolate(frame, [90, 93], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        EMOTION
      </Interactive.Div>
      <Interactive.Div
        name="Reward"
        style={{
          position: "absolute",
          right: 90,
          top: 1306,
          fontFamily: mono,
          fontSize: 66,
          color: "#F2EBDD",
          opacity: interpolate(frame, [120, 123], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        REWARD
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** Line from a lit region up or down to its label, with a 45-degree jog. */
const Leader: React.FC<{ x: number; y: number; toX: number; toY: number; t: number; upFirst?: boolean }> = ({ x, y, toX, toY, t, upFirst }) => {
  const run = Math.min(Math.abs(toX - x), Math.abs(toY - y));
  // `upFirst` goes straight up before the jog, to steer clear of a neighbouring region.
  const kx = upFirst ? x : x + Math.sign(toX - x) * run;
  const ky = upFirst ? toY - Math.sign(toY - y) * run : y + Math.sign(toY - y) * run;
  return (
    <polyline
      points={`${x},${y} ${kx},${ky} ${toX},${toY}`}
      fill="none"
      stroke="#FFA51F"
      strokeWidth={3}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - t}
      opacity={t > 0 ? 0.9 : 0}
    />
  );
};
