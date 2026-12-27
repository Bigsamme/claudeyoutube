import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { mono, serif } from "../lib/fonts";
import { AMBER, BONE, clamp01, mix, ramp, Rgb, rnd, rotateY, springAt, TAU, Vec3 } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

// 70 BPM accelerating to 120 BPM. From local 60 (frame 660) the heart is on the beat grid.
const BEATS = [0, 24, 43, 60, 75, 90, 105];
const N = 12000;

export const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const points = useMemo(
    () =>
      new Array(N).fill(0).map((_, i) => {
        const t = (i * 0.61803399 * TAU) % TAU;
        const r = Math.sqrt((i + 0.5) / N);
        const hx = (16 * Math.pow(Math.sin(t), 3)) / 16;
        const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
        const dome = Math.sqrt(1 - r * r);
        const side = i % 2 ? 1 : -1;
        const n = 0.02;
        const p: Vec3 = [
          hx * r * 1.45 + rnd(`cx${i}`) * n,
          (hy * r + 0.12) * 1.45 + rnd(`cy${i}`) * n,
          side * dome * 0.72 + rnd(`cz${i}`) * n,
        ];
        const vein = Math.pow(1 - Math.abs(Math.sin(p[0] * 3.2 + Math.sin(p[1] * 4 + p[2] * 2) * 1.3)), 5);
        // The outline curve bunches points along the midline; thin them so no seam shows.
        const even = Math.min(1, 0.08 + 1.7 * Math.sin(t) ** 2);
        return { p, r, vein, even, from: [rnd(`gx${i}`) * 4, rnd(`gy${i}`) * 5, rnd(`gz${i}`) * 3] as Vec3, delay: Math.abs(rnd(`gd${i}`)) * 6 };
      }),
    [],
  );
  const last = BEATS.filter((b) => b <= frame).pop() ?? 0;
  const age = frame - last;
  // Lub-dub: a big contraction and a smaller echo 4 frames later.
  const pulse = Math.exp(-age / 3.2) + 0.45 * (age >= 4 ? Math.exp(-(age - 4) / 3) : 0);
  const yaw = 0.5 * Math.sin(frame * 0.035 - 0.6);
  const gone = ramp(frame, 109, 119, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill name="Body">
      <Stage camZ={12.2 - 1.7 * springAt(frame, 0, 18, 80) - 0.9 * springAt(frame, 60, 13, 100) - 0.12 * pulse}>
        <Particles
          count={N}
          update={(i, p) => {
            const b = points[i];
            const t = ramp(frame, b.delay, b.delay + 14, Easing.out(Easing.cubic));
            const swell = (1 + 0.13 * pulse) * (1 - gone);
            const q = rotateY([b.p[0] * swell, b.p[1] * swell, b.p[2] * swell], yaw);
            p.x = mix(b.from[0], q[0], t);
            p.y = mix(b.from[1], q[1], t);
            p.z = mix(b.from[2], q[2], t);
            const front = 0.2 + 0.8 * clamp01((q[2] + 0.4) / 1);
            const flow = clamp01(1 - Math.abs(b.r - age * 0.1) * 3.2);
            const k = clamp01(b.vein * 1.2 + flow);
            p.size = 0.028 + 0.014 * flow;
            p.a = (0.2 + 0.3 * b.r + 0.75 * b.vein + 0.8 * flow) * front * b.even * 1.5 * (0.4 + 0.6 * t);
            p.c = [0, 1, 2].map((j) => mix(BONE[j], AMBER[j], k)) as Rgb;
          }}
        />
        {BEATS.map((at) => (
          <Shockwave key={at} at={at} radius={3} power={0.4} life={18} />
        ))}
        <Hero size={0.85 + 0.35 * pulse} />
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 1330, width: 940, height: 215, overflow: "hidden" }}>
        <Interactive.Div
          name="BPM"
          style={{
            fontFamily: serif,
            fontSize: 190,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [4, 16], ["0px 215px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          +20–50 BPM
        </Interactive.Div>
      </div>
      <Interactive.Div
        name="Dry mouth"
        style={{
          position: "absolute",
          left: 98,
          top: 1575,
          fontFamily: mono,
          fontSize: 58,
          color: "#FFA51F",
          opacity: interpolate(frame, [75, 78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        DRY MOUTH
      </Interactive.Div>
      <Interactive.Div
        name="Red eyes"
        style={{
          position: "absolute",
          right: 98,
          top: 1575,
          fontFamily: mono,
          fontSize: 58,
          color: "#FFA51F",
          opacity: interpolate(frame, [90, 93], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        RED EYES
      </Interactive.Div>
    </AbsoluteFill>
  );
};
